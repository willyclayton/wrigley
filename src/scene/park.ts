import { clothMat, flagGeo, WIND_YAW } from './cloth';
import { deckEnd } from './deckEnds';
import { standEnd } from './standEnds';
import { poleScreen } from './poleScreen';
import { copyOf } from './canvas';
import { rackW, WIN, winBoardTexture, winExtra } from './win';
import { lightConcourse } from './concourseLight';
import { OldConcourse, paverTexture, whiteBlockTexture, whiteSoffitTexture } from './concourseOld';
import { Concourse2016 } from './concourse2016';
import { A as A24, Concourse2024, STANDS as STANDS24, columnNumber, commonBrickTexture, paverBandTexture, paverTexture24, shopGlassTexture } from './concourse2024';
import { seat, seatEarly, seatOf, gaze, walkBay, walkFor } from './arrival';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { P2, Station, V, densify, dist, flatPoly, hash, lerp, lerp2, lettered, ribbon, smooth } from './geom';
import * as T from './textures';
import { COACH, OLD_LIP, type Bowl, bowl, bowlLine, bowlY, dugoutRun, dugoutSpan, frontOffset, moved, oldFront, onDeck, roofBack } from './foul';
import { glowTexture, nightGlow } from './daylight';
import { HDR } from './light';
import { buildEarlyPark } from './parkEarly';
import { Crowd, Span, buildSeating, strollers } from './seating';
import { staff } from './staff';
import { W3_ROOF, W3_STAND } from './waveland';
import { buildScoreboard } from './scoreboard';
import { Path, STEEL16 } from './exterior';
import { BAYS, bayLine, bayOf, bayYear, buildFacade, facadeEra } from './facade';
import { bleacherGateSpec, bleacherStreet, carayStatue, endPanelTex, statue, streetEnds2006 } from './bleacherStreet';
import { brickBond, brickBondNormal } from './texturesExt';
import { registerCache } from './cache';
import { buildLightTowers } from './lightTowers';
import { DORMERS, GREEN16, REAR_NEW, angledPoles, buildUpperRear, elevator, rearGlazed, rearOpenArches, rearWall, roofPoles, sectionAt, stripOpen, teamFlags } from './upperRear';

/** The video boards give their own light: brighter than paper in the scene's light, so that they stay readable by day. */
const BOARD_GAIN = new THREE.Color().setScalar(HDR ? 1.7 : 1);

/** The featured game's final line score, shown on the left-field video board. */
export interface ParkOpts { home: string; vis: string; year?: number;
  /** Share of the seats taken, 0-1, from the featured game (main.ts crowdShare); left out, the park is about 70% full. */
  crowd?: number;
  /** The featured game's first pitch, minutes after midnight (main.ts gameStart): when the crowd walks in (context.ts walkShare). */
  start?: number;
  /** How long the featured game ran, in minutes (Retrosheet's time of game): when the crowd walks out. */
  dur?: number;
  /** The featured game's date, yyyymmdd: the season the ivy shows (ivyTurning). */
  date?: string }

/** Is the ivy turning on this date? From 21 September to the end of the season it shows patches of red and yellow among the
 *  green: 30 September 1988 (research/img/p2/interior/1988_cf-wall-door-basket_reagan1.jpg). The day it starts is an
 *  assumption (no photograph between 4 September, green in 1995, and the 30th has been found), and so is carrying 1988's
 *  week to every year. Bare vines in April (April 1996 and April 2005 photographs, research/catalog/interior.md 1.1) and
 *  bare trees are not drawn: no game the model shows falls before July. Trees are left green in late September (an assumption). */
export const ivyTurning = (date?: string) => !!date && date.slice(4) >= '0921';

// ---------------------------------------------------------------------------------------------
// Plan geometry (feet, field coordinates). Traced from the OpenStreetMap outline of the park and
// squared up against the published foul-line and center-field distances.
// ---------------------------------------------------------------------------------------------

/** Front (field-side) and back (street-side) edge of the grandstand, left-field corner round to right-field corner. */
const STAND_AXES: [P2, P2][] = [
  [[-5, 357], [-164, 373]],   // left-field end: the mapped outline runs (-6,356) to (-163,372), a few feet inside the Waveland wall
  [[-6, 300], [-180, 303]],
  [[-9, 235], [-191, 232]],
  [[-24, 162], [-202, 165]],
  [[-46, 138], [-207, 125]],
  [[-50, 62], [-218, 62]],
  [[-52, 0], [-218, -22]],
  [[-51, -30], [-206, -100]],
  [[-43, -43], [-157, -157]],
  [[-30, -51], [-100, -203]],
  [[0, -52], [-22, -219]],
  [[62, -50], [67, -223]],
  [[138, -46], [132, -210]],
  [[162, -24], [192, -194]],
  [[235, -9], [258, -177]],
  [[300, -6], [312, -163]],
  [[353, -5], [346, -153]],   // right-field end: mapped outline (345,-153), a few feet inside the Sheffield wall
];
/** The street wall in plan, left-field end round to Sheffield: the outline of the building in OpenStreetMap (way 1265638385, read
 *  27 December 2026), in the same frame as the plan above. The back edges of STAND_AXES are too coarse for it: they put a kink in the
 *  west side and cut the Clark and Addison corner up to 6.6 ft short. The roof edge in the 2022 aerial
 *  (public/photos/aerial-clark-addison-2022.jpg) runs straight down the west side and round the corner as this line does.
 *  The point (-207.3,126) is put in on that aerial, where the map has one straight line of 115 ft. The frame has stood since the
 *  1920s, so the line serves every year of this stand: an assumption before the 2022 photograph. */
const STREET_WALL: P2[] = [[-162.9, 371.5], [-178.6, 304.1], [-190.9, 231.2], [-198.4, 188.8], [-207.3, 126], [-213.3, 74.7], [-216.4, 36], [-217.9, 2.6], [-218.5, -29.2], [-216.2, -54.4], [-210.6, -79], [-202.2, -104.8], [-190.8, -126.2], [-179, -142.1], [-164.9, -158.6], [-146.6, -174.4], [-133.6, -184], [-117.4, -194], [-94.4, -204.5], [-70.2, -212], [-48, -215.6], [-33.5, -216.8], [16, -219.7], [66.8, -222.6], [89.2, -220.6], [126.7, -211], [226, -185], [326.9, -158.4], [344.7, -153.4]];
/** Upper deck and its roof in plan, from the mapped roof outline: the front edge is not parallel to the stand. It closes in
 *  on the field toward the left-field corner (68 ft from the line there, 107-123 ft by the infield) and the deck is 57-61 ft deep. */
const DECK_FRONT: P2[] = [[-64, 376], [-68, 354], [-107, 147], [-115, 75], [-123, -22], [-118, -47], [-110, -69], [-102, -83], [-90, -94], [-71, -109], [-54, -116], [34, -125], [67, -124], [94, -120], [320, -59], [357, -49]];
const DECK_BACK: P2[] = [[-126, 384], [-129, 366], [-168, 141], [-180, -10], [-180, -39], [-176, -67], [-164, -94], [-147, -120], [-120, -144], [-91, -164], [-64, -172], [22, -181], [66, -183], [90, -181], [137, -168], [334, -116], [372, -106]];
/** The upper deck stops about 30 ft short of the right-field corner (mapped roof end (320,-59) to (334,-116)). */
const DECK_END_U = 322;
function hitLine(s: Station, line: P2[]): number | null {
  const D = dist(s.a, s.b) || 1, dx = (s.b[0] - s.a[0]) / D, dy = (s.b[1] - s.a[1]) / D; let best: number | null = null;
  for (let i = 0; i < line.length - 1; i++) {
    const p = line[i], q = line[i + 1], ex = q[0] - p[0], ey = q[1] - p[1], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-6) continue;
    const t = ((p[0] - s.a[0]) * ey - (p[1] - s.a[1]) * ex) / den, k = ((p[0] - s.a[0]) * dy - (p[1] - s.a[1]) * dx) / den;
    if (k >= -0.001 && k <= 1.001 && t > 0 && (best === null || t < best)) best = t;
  }
  return best;
}

export function standStations(): Station[] {
  const a = smooth(STAND_AXES.map(s => s[0]), 6), b = smooth(STAND_AXES.map(s => s[1]), 6);
  const wall = smooth(STREET_WALL, 6), n = a.length - 1;
  return a.map((p, i) => {
    const s: Station = { a: p, b: b[i], t: i / n }, end = i === 0 ? STREET_WALL[0] : i === n ? STREET_WALL[STREET_WALL.length - 1] : null;
    const D = end ? 0 : hitLine(s, wall), L = dist(p, b[i]) || 1;
    return end ? { ...s, b: end } : D ? { ...s, b: [p[0] + (b[i][0] - p[0]) / L * D, p[1] + (b[i][1] - p[1]) / L * D] } : s;
  });
}

/** A point on the street wall a fraction `t` of its length round from the left-field end, with the way out to the street. */
/** Its length in feet, from Waveland round to Sheffield. */
export function streetWallLength(): number { const w = standStations().map(s => s.b); let L = 0; for (let i = 1; i < w.length; i++) L += dist(w[i - 1], w[i]); return L; }
export function streetWallAt(t: number): { p: P2; n: P2 } {
  const w = standStations().map(s => s.b); let L = 0; for (let i = 1; i < w.length; i++) L += dist(w[i - 1], w[i]);
  let d = Math.max(0, Math.min(1, t)) * L, i = 1; while (i < w.length - 1 && d > dist(w[i - 1], w[i])) d -= dist(w[i - 1], w[i++]);
  const a = w[i - 1], b = w[i], l = dist(a, b) || 1, x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l;
  return { p: [a[0] + x * d, a[1] + y * d], n: [y, -x] };
}

/** Outfield wall, left-field pole to right-field pole. */
export function wallLine(): P2[] {
  const arc = smooth([[98, 337], [250, 302], [282, 284], [309, 259], [327, 228], [336, 192], [339, 96]], 5).slice(5, 26);
  return [[0, 355], [87, 346], [98, 337], ...arc, [339, 96], [352, 83], [353, 0]];
}

/** Property-line walls: Waveland is v = W0 - 0.084u, Sheffield is u = S0 + SK v (inside faces).
 *  Original line (1923), bleachers widened over the sidewalk (2006), rebuilt further out (2015). The 2015 lines are measured on the
 *  2022 aerial (public/photos/aerial-from-center-field-2022.jpg), its camera solved from the bases and the foul poles: the feet of the
 *  walls stand at grid n 389 and e 387, 25 ft outside the property lines of 1923, as much street as the city gave up to the
 *  rebuilding (NBC Chicago, 2013), and the curve of the bleacher gate (cornerRadius) then lies on the foot of the gate in the picture. */
export const streetLines = (year: number) => ({ W0: year >= 2015 ? 390.4 : year >= 2006 ? 374 : 366, S0: year >= 2015 ? 388.4 : year >= 2006 ? 371 : 363, SK: year >= 2015 ? 0.0845 : 0.07 });

/** Brick of the bleacher street walls by era (research/catalog/streetwalls.md): 0 to 2005, 1 for 2006-14, 2 from 2015. */
function bleacherBrick(wallEra: number): THREE.Material {
  return sharedMat('blBrick' + wallEra, () => mat({ map: brickBond('bl' + wallEra, wallEra === 2 ? { lo: '#a5705f', hi: '#bd8672', mortar: '#b5ada0', bond: 'running', dark: 0.1 } : wallEra === 1 ? { lo: '#8a4a3a', hi: '#a36552', mortar: '#b9b0a0', bond: 'running', dark: 0.05 } : { lo: '#643b30', hi: '#7c4b3c', mortar: '#6e6258', bond: 'common', dark: 0.14, grime: 0.6 }), normalMap: brickBondNormal(wallEra ? 'running' : 'common'), normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.93 }));
}

/** 2006-14: the deck edge is on the street line above, but the brick wall at the sidewalk stays about 1 ft outside the
 *  1923 line, 7 ft in from the deck edge, and the deck cantilevers over the sidewalk (2006 Waveland and 2007 Sheffield
 *  photographs, research/catalog/streetwalls.md 1b). */
export const wallSetback = (year: number) => (year >= 2006 && year < 2015 ? 7 : 0);

/** Radius of the rounded corner at Waveland and Sheffield (the bleacher gate): tight on the 1937 wall, a broad sweep since 2015
 *  (2022 drone photographs put the outermost point of the gate about 36 ft inside the corner of the two street lines). */
export const cornerRadius = (year: number) => (year >= 2015 ? 82 : year >= 2006 ? 55 : 28);
function bleacherOuter(year: number) {
  const { W0, S0, SK } = streetLines(year), R = cornerRadius(year);
  const cu = (S0 + SK * W0) / (1 + SK * 0.084), C: P2 = [cu, W0 - 0.084 * cu];
  const wl = Math.hypot(1, 0.084), sl = Math.hypot(SK, 1), w: P2 = [-1 / wl, 0.084 / wl], sv: P2 = [-SK / sl, -1 / sl]; // along each wall, away from the corner
  const half = Math.acos(w[0] * sv[0] + w[1] * sv[1]) / 2, L = R / Math.tan(half), bl = Math.hypot(w[0] + sv[0], w[1] + sv[1]);
  const O: P2 = [C[0] + (w[0] + sv[0]) / bl * R / Math.sin(half), C[1] + (w[1] + sv[1]) / bl * R / Math.sin(half)];
  return (p: P2, dir: P2): P2 => {
    const tW = dir[1] + 0.084 * dir[0] > 1e-3 ? (W0 - 0.084 * p[0] - p[1]) / (dir[1] + 0.084 * dir[0]) : Infinity;
    const tS = dir[0] - SK * dir[1] > 1e-3 ? (S0 + SK * p[1] - p[0]) / (dir[0] - SK * dir[1]) : Infinity;
    let t = Math.min(tW, tS);
    const q: P2 = [p[0] + dir[0] * t, p[1] + dir[1] * t], along = tW < tS ? w : sv;
    if ((q[0] - C[0]) * along[0] + (q[1] - C[1]) * along[1] < L) { // inside the rounded corner: leave through the arc instead
      const fx = p[0] - O[0], fy = p[1] - O[1], b = fx * dir[0] + fy * dir[1], c = fx * fx + fy * fy - R * R, disc = b * b - c;
      if (disc > 0) t = Math.min(t, -b + Math.sqrt(disc));
    }
    return [p[0] + dir[0] * t, p[1] + dir[1] * t];
  };
}

export function bleacherStations(year: number): Station[] {
  const wall = densify(wallLine(), 14), outer = bleacherOuter(year);
  const at = (p: P2): Station => {
    const ang = Math.atan2(p[1], p[0]);
    const k = THREE.MathUtils.smoothstep(ang, 0.62, 0.86); // 0 in right field, 1 in left
    const a = lerp(0.07, Math.PI / 2 + 0.084, k);
    const dir: P2 = [Math.cos(a), Math.sin(a)];
    return { a: p, b: outer(p, dir), t: 0 };
  };
  // the stations fan out round centre field: add more until the street side is drawn finely enough to follow the rounded corner
  let st = wall.map(at);
  for (let pass = 0; pass < 4; pass++) {
    const next: Station[] = [];
    for (let i = 0; i < st.length; i++) { next.push(st[i]); if (i < st.length - 1 && dist(st[i].b, st[i + 1].b) > 8 && dist(st[i].a, st[i + 1].a) > 0.8) next.push(at(lerp2(st[i].a, st[i + 1].a, 0.5))); }
    st = next;
  }
  return st.map((s, i) => ({ ...s, t: i / (st.length - 1) }));
}

// ---- 1923-1936: steel bleachers against the street walls, scoreboard at field level in the corner ----
const WAV = (u: number, inset = 0) => 364 - 0.084 * u - inset;      // inside face of the Waveland wall
const SHE = (v: number, inset = 0) => 361 + 0.07 * v - inset;       // inside face of the Sheffield wall
const BL_DEPTH = 45;                                                 // 36 ft stand plus the walk at its foot
/** Left-field bleacher: full length 1923 to August 1925, then only the "jury box" third nearest centre. */
export const lfBleacherRange = (year: number): [number, number] => (year <= 1925 ? [0, 235] : [157, 235]);
const RF_BLEACHER: [number, number] = [62, 297];
const OLD_BOARD: [P2, P2] = [[294, 328], [322, 300]];

/** Fence line of the 1923-36 field, left-field pole to right-field pole. */
export function fenceLine(year: number): P2[] {
  const [l0, l1] = lfBleacherRange(year);
  const lf: P2[] = l0 > 0 ? [[0, WAV(0)], [l0, WAV(l0)], [l0, WAV(l0, BL_DEPTH)]] : [[0, WAV(0, BL_DEPTH)]];
  return [...lf, [l1, WAV(l1, BL_DEPTH)], OLD_BOARD[0], OLD_BOARD[1], [SHE(RF_BLEACHER[1], BL_DEPTH), RF_BLEACHER[1]],
    [SHE(RF_BLEACHER[0], BL_DEPTH), RF_BLEACHER[0]], [SHE(RF_BLEACHER[0]), RF_BLEACHER[0]], [SHE(0), 0]];
}

/** The stations with their front points on that year's front wall (foul.ts). */
export const frontStations = (year: number): Station[] => standStations().map(s => moved(s, frontOffset(s, year)));
export function fieldOutline(year = 2025): P2[] {
  const fr = frontStations(year), st: P2[] = [];
  if (year >= 1978) st.push(...fr.map(s => s.a));
  else { // the old dugouts stand out from the wall: the grass steps round them
    const runs = ([0, 1] as const).map(side => dugoutRun(fr, side, dugoutSpan(year)));
    for (const s of fr) { const r = runs.find(q => s.t >= q[0].t - 1e-6 && s.t <= q[q.length - 1].t + 1e-6); if (!r) { st.push(s.a); continue; }
      if (r.length) { st.push(r[0].a, ...r.map(q => moved(q, -OLD_LIP).a), r[r.length - 1].a); r.length = 1; r[0] = { ...r[0], t: 2 }; } }
  }
  if (year < 1937) { const f = fenceLine(year); return [...st.filter(p => p[0] < SHE(0) - 1), ...f.slice().reverse()]; }
  return [...st, ...wallLine().slice().reverse()];
}

// ---------------------------------------------------------------------------------------------

export const mat = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, ...o });
/** The panelled back of a 2015 video board. */
export function rep(t: THREE.Texture, x: number, y: number) { const c = copyOf(t); c.repeat.set(x, y); return c; }

/** Materials shared by every year that is alive (up to five worlds at once). */
const shared = registerCache(new Map<string, THREE.Material>());
export function sharedMat<M extends THREE.Material>(key: string, make: () => M): M { let m = shared.get(key); if (!m) { m = make(); shared.set(key, m); } return m as M; }
/** Brick at true scale: use with ribbon uvScale [8, 8]. */
export const brickMat = (tone: 'wall' | 'red' | 'old' | 'new') => sharedMat('brick' + tone, () => mat({ map: T.brickDetail(tone), normalMap: T.brickNormal(), normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.93 }));
export const concreteMat = (base: string, rough = 0.95) => sharedMat('conc' + base + rough, () => mat({ map: T.concreteDetail(base), normalMap: T.grainNormal(), normalScale: new THREE.Vector2(0.35, 0.35), roughness: rough }));
/** A wall or floor swept as one skin has no back, and seen from behind it is not drawn: in 1952 the left-field brick vanished from
 *  the Waveland roofs and left the boards and posts on top of it hanging over the grass. So whatever such a skin is painted with is
 *  drawn from both sides. The shadows stay as they were. Not the lit boards, whose words would read backwards from behind.
 *  scripts/holes.mjs looks for skins that still vanish, in every year. */
export function twoFaced(geo: THREE.BufferGeometry, m: THREE.Material) {
  if (!geo.userData.sheet || m.side !== THREE.FrontSide || (m as THREE.MeshStandardMaterial).emissiveMap) return;
  m.shadowSide ??= THREE.BackSide; m.side = THREE.DoubleSide; m.needsUpdate = true;
}
export const plankMat = (base: string) => sharedMat('plank' + base, () => mat({ map: T.plankTexture(base), roughness: 0.9 }));
export const steelMat = (hex: number) => sharedMat('steel' + hex, () => mat({ color: hex, roughness: hex === STEEL16 ? 0.45 : 0.55, metalness: hex === STEEL16 ? 0 : 0.35, // the restoration's steel is painted, and pale in the sun (2018, 2024)
  normalMap: T.grainNormal(), normalScale: new THREE.Vector2(0.15, 0.15) }));
/** Steel of a Kit: the restoration's paint is smooth and is shaded by the way each side faces (exterior.ts); any other as steelMat. */
export const kitSteel = (hex: number) => hex === STEEL16 ? sharedMat('kitSteel', () => mat({ color: hex, roughness: 0.45, vertexColors: true })) : steelMat(hex);
export const alphaMat = (key: string, map: THREE.Texture, o: THREE.MeshStandardMaterialParameters = {}) => sharedMat('alpha' + key, () => new THREE.MeshStandardMaterial({ map, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide, roughness: 0.6, depthWrite: false, ...o }));
const sdir = (s: Station) => { const D = dist(s.a, s.b) || 1; return { D, dir: [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D] as P2 }; };

export function buildPark(year: number, o: ParkOpts): THREE.Group {
  if (year < 1923) return buildEarlyPark(year, o);
  const park = new THREE.Group(); park.name = 'park-' + year;
  const add = (feature: string, geo: THREE.BufferGeometry, material: THREE.Material, opts: { cast?: boolean; receive?: boolean } = {}) => {
    twoFaced(geo, material); const m = new THREE.Mesh(geo, material); m.userData.feature = feature;
    m.castShadow = opts.cast ?? true; m.receiveShadow = opts.receive ?? true; park.add(m); return m;
  };
  const box = (feature: string, w: number, h: number, d: number, at: THREE.Vector3, rotY: number, material: THREE.Material) => {
    const m = add(feature, new THREE.BoxGeometry(w, h, d), material); m.position.copy(at); m.rotation.y = rotY; return m;
  };

  const modern = year >= 1990, old = year < 1937;
  const steelHex = year >= 1960 ? 0x1f3a2c : 0x2c4a3a;
  const steel = steelMat(steelHex);
  const dark = sharedMat('dark', () => mat({ color: 0x15181a, roughness: 1 }));
  const chalk = sharedMat('white', () => mat({ color: 0xf4f2ea }));
  const crowd = new Crowd(year); crowd.avoid = viewSpots(year); if (o.crowd !== undefined) crowd.setShare(o.crowd);
  // Reserve clearance in the narrow passage and around the last row.
  const walkPts = walkFor(year).clear;
  crowd.avoid.push(...walkPts);
  /** Whether (x, z) is within r ft of the guided walk's line, so that nothing is stood in its way. */
  const nearWalk = (x: number, z: number, r: number) => walkPts.some((a, i) => { const b = walkPts[Math.min(i + 1, walkPts.length - 1)], dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1))); return (a.x + dx * t - x) ** 2 + (a.z + dz * t - z) ** 2 < r * r; });
  // seats: dark green wooden slats, then green plastic (upper deck 1968-72, lower boxes after); benches mustard-green from 1944.
  // From 2012 a grey-green: #3c5450 close to in 2012 (research/img/p2/interior/2012_seats_seats.jpg), #46555e in 2024
  // (research/img/measure/c33_stand_behind_plate_1280.jpg). When the colour changed before 2012 is unknown.
  const seatCol = year >= 2012 ? '#3f5652' : year >= 1990 ? '#235c40' : year >= 1970 ? '#2a5a40' : '#2f4f3a';
  const treadCol = modern ? '#9a978d' : '#8f8b7f';

  // ---- field ----------------------------------------------------------------------------------
  const outline = fieldOutline(year);
  add('field', flatPoly(outline, 0, T.FIELD_SPAN, [T.FIELD_MIN, T.FIELD_MIN]), T.withGroundDetail(mat({ map: T.fieldTexture(year, outline), roughness: 1 })), { cast: false });
  {
    const f = old ? fenceLine(year) : null;
    diamond(park, modern, { year, lf: f ? f[0][1] : 355, rf: f ? f[f.length - 1][0] : 353, pens: year >= 1937 && year < 2017 });
  }

  // ---- outfield --------------------------------------------------------------------------------
  if (old) oldOutfield(park, year, o, add, crowd);
  else {
    const bl = bleacherStations(year);
    const corner = (s: Station) => (s.a[1] > 340 && s.a[0] < 92) || (s.a[0] > 345 && s.a[1] < 90);
    const WALL = 11.5;
    // ivy was planted in September 1937 and took about two seasons to cover the brick (coverage by year is an estimate)
    const ivyCover = year <= 1937 ? 0.06 : year === 1938 ? 0.4 : year < 1941 ? 0.7 : 1;
    // 1937 wall: dull red-brown brick in running bond, a soldier course at the top under a dark green cap (2009 photographs with the vines bare)
    add('wall', ribbon(bl, () => [[0, 0], [0, WALL - 0.3], [1.2, WALL - 0.3]], [8, 8]), sharedMat('ofBrick', () => mat({ map: brickBond('of', { lo: '#63392f', hi: '#84503f', mortar: '#8a8078', bond: 'running', dark: 0.12, grime: 0.4 }), normalMap: brickBondNormal('running'), normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.93 })));
    add('wall', ribbon(bl, () => [[-0.08, WALL - 0.3], [-0.08, WALL], [1.28, WALL], [1.28, WALL - 0.3]], [8, 8]), sharedMat('ofCap', () => mat({ color: 0x1f312b, roughness: 0.7 })));
    add('wall', ribbon(bl, () => [[-0.15, WALL - 0.1], [-0.15, WALL + 0.25], [1.35, WALL + 0.25], [1.35, WALL - 0.1]], [10, 2]), concreteMat('#b9b2a2')); // coping
    // distance along the wall, for the doors and the distance markers
    const along: number[] = [0]; for (let i = 1; i < bl.length; i++) along.push(along[i - 1] + dist(bl[i - 1].a, bl[i].a));
    const nearest = (f: (s: Station) => number) => { let b = 0; for (let i = 1; i < bl.length; i++) if (f(bl[i]) < f(bl[b])) b = i; return b; };
    /** Places along the wall for `onWall`, as a station number with a fraction: the spot nearest a point, at an angle round from the
     *  right-field line (degrees), or at a distance along it. */
    const wallAt = (p: P2) => { let best = 0, e = 1e9; for (let i = 0; i < bl.length - 1; i++) { const a = bl[i].a, b = bl[i + 1].a, dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))), d = dist([a[0] + dx * t, a[1] + dy * t], p); if (d < e) { e = d; best = i + t; } } return best; };
    const degOf = (s: Station) => Math.atan2(s.a[1], s.a[0]) * 180 / Math.PI;
    const wallDeg = (g: number) => { for (let i = 0; i < bl.length - 1; i++) { const a = degOf(bl[i]), b = degOf(bl[i + 1]); if ((a - g) * (b - g) <= 0 && a !== b) return i + (a - g) / (a - b); } return 0; };
    const wallFt = (x: number) => { for (let i = 0; i < bl.length - 1; i++) if (along[i + 1] >= x) return i + (x - along[i]) / (along[i + 1] - along[i] || 1); return bl.length - 1; };
    const gaps: { at: number; w: number; h: number; lo?: number; off?: number }[] = [];
    const onWall = (i: number, w: number, h: number, y: number, m: THREE.Material, feature = 'wall', off = 0.1, gap?: { w: number; h: number; lo: number; off: number }) => {
      const k = Math.min(bl.length - 2, Math.floor(i)), f = i - k, s: Station = f > 1e-6 ? { a: lerp2(bl[k].a, bl[k + 1].a, f), b: lerp2(bl[k].b, bl[k + 1].b, f), t: 0 } : bl[k], { dir } = sdir(s);
      const tx = f > 1e-6 ? [bl[k + 1].a[0] - bl[k].a[0], bl[k + 1].a[1] - bl[k].a[1]] : k > 0 ? [bl[k + 1].a[0] - bl[k - 1].a[0], bl[k + 1].a[1] - bl[k - 1].a[1]] : [-dir[1], dir[0]], at = lerp(along[k], along[k + 1], f);
      const n: P2 = [-tx[1], tx[0]]; const nl = Math.hypot(n[0], n[1]) || 1; const nn: P2 = n[0] * -dir[0] + n[1] * -dir[1] > 0 ? [n[0] / nl, n[1] / nl] : [-n[0] / nl, -n[1] / nl];
      const q = add(feature, new THREE.PlaneGeometry(w, h), m, { cast: false }); q.position.copy(V(s.a[0] + nn[0] * off, s.a[1] + nn[1] * off, y)); q.rotation.y = Math.atan2(nn[0], -nn[1]);
      gaps.push(gap ? { at, ...gap } : year >= 1970 && year < 2015 ? { at, w: w + 0.5, h: y + h / 2 + 0.4 } /* the leaves close up to the doors: 1970, 1995, 2005 */ : { at, w: w + 2.5, h: y + h / 2 + 1.2 });
    };
    // Doors. From centre round to the right-field pole the photographs agree on the order: the 400, a narrow door, the 368, a wide
    // door, and the corner gate beside the pole; in left the 368, then a narrow door, then the 400 (public/photos/outfield-postcard-
    // 1954.jpg; cubs-reds-1970.jpg, camera fitted to the bases and the pole; outfield-from-home-1995.jpg; junipers-2005.jpg). Places:
    // narrow doors 51.2 and 27.5 degrees round from the right-field line, the wide one 94-106 ft up the line and about 12 x 8 ft (1954
    // and 1970 both). The two in deep left are held from the 1951 aerial (approximate); after 2005 all are held, an assumption.
    const doorM = sharedMat('door' + (year >= 1985), () => mat({ map: T.plankTexture(year >= 1985 ? '#22332b' : '#6b2c22', 'door'), roughness: 0.8 })); // red in 1954, 1970, 1978 and June 1981; green by 1988
    for (const i of [...(year >= 2024 ? [] : [wallAt([44, 350])]), wallAt([128, 331]), wallDeg(51.2), wallDeg(27.5)]) onWall(i, 4.3, 7.5, 3.75, doorM);
    // 2024 and 2025: the door nearest the left-field pole is a wide dark green one with the Toyota emblem over TOYOTA in white, 9 ft wide,
    // its middle 54.5 ft into fair ground (placed in grandstand-after-game-2025.jpg; read in 2024 too, research/catalog/interior.md 3).
    // The 4.3 ft door at 44 ft before that is held from the 1951 aerial
    if (year >= 2024) onWall(wallAt([54.5, 348]), 9, 7.8, 3.95, sharedMat('toyotaDoor', () => mat({ map: T.canvasTex('toyotaDoor', 360, 312, (c, w, h) => {
      c.fillStyle = '#17362a'; c.fillRect(0, 0, w, h); c.fillStyle = '#10291f'; c.fillRect(w / 2 - 2, 0, 4, h); c.strokeStyle = c.fillStyle = '#eef0ec'; c.lineWidth = 11; const x = w / 2, y = h * 0.36, E = (a: number, b: number, dy: number) => { c.beginPath(); c.ellipse(x, y + dy, a, b, 0, 0, 7); c.stroke(); };
      E(92, 60, 0); E(27, 58, 0); E(62, 22, -34); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 66px Arial, sans-serif'; c.fillText('TOYOTA', x, h * 0.79, w * 0.8); }, false), roughness: 0.7 })));
    onWall(wallAt([340, 100]), 12, 8, 4, doorM);
    // The right-field corner opening beside the pole is the widest: a solid door in the c.1954 postcard and in 1970; in 2012 a
    // chain-link double gate with green mesh screening, about 13.5 x 10.4 ft (research/img/1988-2025/
    // Wrigley_field_right_field_wall_and_ribbon_screen.jpg, scaled from the 11.33 ft wall). Solid leaves held to 2011, the gate
    // to 2014; from the 2015 rebuild a plain green panel (park25.md), an assumption for 2015-16. It begins about 8 ft from the pole:
    // 4.5 to 20.6 ft up the line in the c.1954 postcard, 7.7 to 23 in 1970 (fitted camera), so 14.5 ft wide to 2011.
    {
      const i = wallAt([353, 15]);
      if (year >= 2015) onWall(i, 13, 10.4, 5.2, sharedMat('rfGatePanel', () => mat({ color: 0x24503a, roughness: 0.7, metalness: 0.2 })));
      else if (year >= 2012) {
        onWall(i, 13, 10.4, 5.2, sharedMat('rfGateMesh', () => mat({ color: 0x2c5047, roughness: 0.9 })));
        onWall(i, 13, 10.4, 5.2, alphaMat('rfGateChain', T.canvasTex('rfGateChainTex', 256, 205, (c, w, h) => {
          c.clearRect(0, 0, w, h); c.strokeStyle = '#8a8f8b'; c.lineWidth = 1.2;
          for (let k = -20; k < 40; k++) { c.beginPath(); c.moveTo(k * 8, 0); c.lineTo(k * 8 + h, h); c.stroke(); c.beginPath(); c.moveTo(k * 8, 0); c.lineTo(k * 8 - h, h); c.stroke(); }
          c.fillStyle = '#9aa09c'; for (const x of [0, w / 2 - 3, w - 6]) c.fillRect(x, 0, 6, h); c.fillRect(0, 0, w, 6); c.fillRect(0, h - 6, w, 6); c.fillRect(0, h / 2 - 3, w, 5);
        }, false), { roughness: 0.5, metalness: 0.4 }), 'wall', 0.18);
      } else onWall(i, 14.5, 10.4, 5.2, sharedMat('rfGateLeaves' + (year >= 1985), () => mat({ map: T.plankTexture(year >= 1985 ? '#22332b' : '#6b2c22', 'gate'), roughness: 0.8 })));
    }
    // Distance markers (research/catalog/interior.md 1.3). To 1981 white: 368 and 400 on small dark boards in gaps in the ivy
    // (c.1954 postcard; 1970 and 11 June 1981 photographs of the 368), 355 and 353 stacked digit over digit on the brick beside
    // each pole (1970 photograph of the 353, 1978 of the 355). By 1995 yellow paint (#daab53, 2012) straight on the brick in the
    // same places (1995, 2005, 2009, 2012 photographs); the change between June 1981 and 1995 is placed at 1982 (text: "early
    // 1980s"). 368: digits about 1.3 ft high on a patch about 2.5 x 1.5 ft, centred 5 ft up (2009 photograph); the stacks have
    // digits about 1.8 ft high, centred about 7 ft up a few feet from the pole (scaled from the 1978 and 2012 photographs).
    // The board's size and the 1937-53 form are assumptions carried from c.1954.
    {
      const yellow = year >= 1982, col = yellow ? '#f0c65c' : '#f4f2ea', board = year >= 1970 ? null : '#2a302c';
      // the 400 stands about 40.5 degrees round and the right-field 368 about 23.4 (c.1954, 1970, 1995, 2005); the left one 15 ft
      // nearer centre than the point 368 ft from the plate (1995)
      const lc = wallFt(along[nearest(s => s.a[1] > s.a[0] * 1.6 && s.a[0] > 110 ? Math.abs(Math.hypot(s.a[0], s.a[1]) - 368) : 99)] + 15), rc = wallDeg(23.4), cf = wallDeg(40.5);
      const markM = (txt: string, stacked: boolean) => sharedMat('mark' + txt + col + stacked, () => new THREE.MeshStandardMaterial({ map: T.markerTexture(txt, col, stacked ? null : board, stacked), transparent: true, alphaTest: 0.3, roughness: 0.8 }));
      for (const [i, txt] of [[lc, '368'], [cf, '400'], [rc, '368']] as [number, string][]) onWall(i, 3.7, 1.9, year >= 2015 ? 3.6 : 2.4, markM(txt, false), 'wall', year >= 1970 ? 0.5 : 0.1,
        // the figures stand straight on the ivy, no brick round them: 1970 (cubs-reds-1970.jpg, white), 1995 (outfield-from-home-1995.jpg),
        // 2005 (junipers-2005.jpg) and 2024 (video-board-and-ivy-2024.jpg), yellow. Before 1970 a small patch of brick, an assumption
        // Size and height off the ground measured: figures about 3.5 by 1.9 ft, their middle 2.4 ft up in 1995, 2 ft in 1970 and 2005, 3.6 in 2024.
        year >= 2015 ? { w: 4, h: 4.7, lo: 2.5, off: 0.3 } : year >= 1970 ? { w: 4, h: 3.5, lo: 1.3, off: 0.3 } : { w: 4.4, h: 3.8, lo: 1, off: -0.25 });
      for (const [i, txt] of [[wallAt([4, 354.6]), '355'], [wallAt([353, 4.5]), '353']] as [number, string][]) onWall(i, 1.4, 5.6, 7, markM(txt, true));
    }
    // From 1970 a band of bare brick about 1-1.5 ft shows between the top of the ivy and the basket (1988, 1995 and April 2005
    // photographs; research/catalog/interior.md 1.1); c.1954 the ivy reaches the top and no brick shows. The trim is placed with
    // the basket in 1970; the 1955-69 state is an assumption.
    const turn = ivyTurning(o.date);
    if (ivyCover > 0.8) add('wall', ivyGeometry(bl, along, WALL, gaps, year >= 1970 ? 1.25 : 0), sharedMat(turn ? 'ivyTurn' : 'ivy', () => mat({ map: T.ivyLeafTexture(turn), normalMap: T.ivyNormal(), normalScale: new THREE.Vector2(1.3, 1.3), roughness: 0.82 })));
    else add('wall', ribbon(bl, () => [[-0.12, 0], [-0.12, WALL]], [16, WALL]), sharedMat('ivyY' + ivyCover + turn, () => new THREE.MeshStandardMaterial({ map: T.ivyYoungTexture(ivyCover, turn), transparent: true, alphaTest: 0.35, roughness: 0.9 })), { cast: false });
    // corners: a green board fence on top of the brick (15.9 ft in left, 15.5 in right; Green Cathedrals) until an LED ribbon in a
    // green surround took its place: in right field, on the 70 ft nearest the pole, by August 2012 (photograph: display about
    // 66 x 6.9 ft, surround about 70 ft, standing behind the basket), and over both corners on the rebuilt bleachers from 2015
    // (2023 and September 2025 photographs). The left-field fence is held to 2014. Above the brick elsewhere there is only the
    // basket, which reads from the stands as one thin line with its yellow rail.
    const ribbonHere = (s: Station) => year >= 2015 || (year >= 2012 && s.a[0] > 345 && s.a[1] < 72);
    const ribT = year >= 2012 ? T.wallRibbonTexture(year) : null;
    const ribMat = (t: THREE.Texture) => sharedMat('wallRibM' + t.uuid, () => nightGlow(mat({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.55, roughness: 0.4 }), 0.55, 1.1, 'emissiveIntensity', 'street'));
    const ribM = ribT && ribMat(ribT);
    // the left-field ribbon's sponsor panel in the two seasons a photograph reads it (wallRibbonTexture); plain otherwise
    const lfSponsor = year === 2016 ? 'State Farm' : year === 2024 ? 'Jim Beam' : '';
    if (year >= 2025) { // JIM BEAM in white arched letters on a green panel at the pole's end of the board (grandstand-after-game-2025.jpg)
      const e = bl.filter(s => s.a[0] < 40 && s.a[1] > 300), Y = (x: number) => { const k = e.findIndex((s, i) => i + 1 < e.length && (s.a[0] - x) * (e[i + 1].a[0] - x) <= 0); if (k < 0) return null; const a = e[k].a, b = e[k + 1].a; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0] || 1)); }, xa = Math.max(0.2, Math.min(...e.map(s => s.a[0])) + 0.02), ya = Y(xa), yb = Y(13);
      if (ya !== null && yb !== null) { const q = new QuadList(); q.quad([xa, 12.6, -(ya - 0.5)], [13, 12.6, -(yb - 0.5)], [13, 19.2, -(yb - 0.5)], [xa, 19.2, -(ya - 0.5)], 0, 1, 0, 1);
        add('wall', lettered(q.build()!), sharedMat('jimBeam25', () => mat({ map: T.canvasTex('jimBeam25b', 432, 256, (c, w, h) => { c.fillStyle = '#12382a'; c.fillRect(0, 0, w, h); c.fillStyle = '#eef0ea'; c.textAlign = 'center'; c.textBaseline = 'middle';
          const R = 330, cx = w * 0.58, cy = h * 0.46 + R, t = 'JIM BEAM'; c.font = '700 62px Georgia, "Times New Roman", serif'; const ws = [...t].map(k => c.measureText(k).width + 3), tw = ws.reduce((a, b) => a + b, 0); let x = -tw / 2;
          [...t].forEach((k, i) => { const m = (x + ws[i] / 2) / R; c.save(); c.translate(cx + Math.sin(m) * R, cy - Math.cos(m) * R); c.rotate(m); c.fillText(k, 0, 0); c.restore(); x += ws[i]; }); }, false), roughness: 0.6 })), { cast: false }); }
    }
    const ribML = ribT && lfSponsor ? ribMat(T.wallRibbonTexture(year, lfSponsor)) : ribM;
    const surroundM = sharedMat('ribSurround', () => mat({ color: 0x2b5a3e, roughness: 0.75, metalness: 0.15 }));
    for (const run of splitRuns(bl, corner)) {
      const left = run[0].a[0] < 200;
      // pieces of fence and of ribbon, sharing the station where one gives way to the other
      for (let st = 0, i = 1; i <= run.length; i++) {
        if (i < run.length && ribbonHere(run[i]) === ribbonHere(run[st])) continue;
        const piece = run.slice(st, Math.min(i + 1, run.length)), rib = ribbonHere(run[st]); st = i;
        if (piece.length < 2) continue;
        if (!rib || !ribM) {
          // Until the corner seats of 1985 the right-field corner has no board: a cream pipe rail on the wall top (c.1954 postcard;
          // research/img/p2/interior/1970_rf-bleachers-buildings_bolinger2.jpg). In left field in August 1978 the green board
          // carries a pale grey plank band about 4.4 ft and chain-link about 15 ft above it, screening the exit ramps
          // (research/img/p2/interior/1978_lf-corner-door-fence_780819b.jpg); held back to 1937 and on to 1984, an assumption.
          if (!left && year < 1985) { add('wall', ribbon(piece, () => [[0.3, WALL + 0.25], [0.3, WALL + 3.6]], [6, 3.35]), alphaMat('rail-c', T.railTexture('#f2efe4')), { cast: false }); continue; }
          const top = left ? 15.92 : 15.5; add('wall', ribbon(piece, () => [[0.1, WALL + 0.25], [0.1, top], [0.6, top], [0.6, WALL + 0.25]], [8, 8]), plankMat('#2d5a41'));
          if (left && year < 1985) {
            add('wall', ribbon(piece, () => [[0.5, top], [0.5, top + 4.4]], [8, 8]), plankMat('#a9aca3'));
            // in the photograph the wire can hardly be seen: thin posts about 11.5 ft apart with a rail along the top and another
            // a third of the way up (from the ivy's 11.5 ft: 10.4 px to the foot, posts 120 px apart, rails at 15 and 3.6 ft)
            add('wall', ribbon(piece, () => [[0.6, top + 4.4], [0.6, top + 19.4]], [11.5, 15]), alphaMat('cornerChain', T.canvasTex('cornerChainTex', 512, 512, (c, w, h) => {
              c.clearRect(0, 0, w, h); c.strokeStyle = 'rgba(125,130,126,0.17)'; c.lineWidth = 1.6; for (let k = -h; k < w + h; k += 9) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + h, h); c.moveTo(k, 0); c.lineTo(k - h, h); c.stroke(); }
              c.fillStyle = '#7f8a83'; c.fillRect(0, 0, 9, h); c.fillRect(0, 0, w, 7); c.fillRect(0, h * (1 - 3.6 / 15), w, 6);
            }), { roughness: 0.5, metalness: 0.4, alphaTest: 0 }), { cast: false });
          }
          continue;
        }
        let L = 0; for (let k = 1; k < piece.length; k++) L += dist(lerp2(piece[k - 1].a, piece[k - 1].b, 0.4), lerp2(piece[k].a, piece[k].b, 0.4)); // as ribbon() measures
        add('wall', ribbon(piece, () => [[0.2, WALL + 0.25], [0.2, 12.6]], [8, 8]), surroundM);
        add('wall', ribbon(piece, () => [[0.2, 12.6], [0.2, 19.2]], [L, 6.6]), (left ? ribML : ribM)!, { cast: false });
        add('wall', ribbon(piece, () => [[0.2, 19.2], [0.2, 19.9], [1.0, 19.9], [1.0, WALL + 0.25]], [8, 8]), surroundM);
      }
    }
    // pipe rail along the front of the bleachers
    add('bleachers', ribbon(bl, () => [[0.9, WALL + 0.25], [0.9, WALL + 2.9]], [6, 2.65]), alphaMat('rail-g', T.railTexture('#27503b')), { cast: false });
    // basket: in front of the seats from May 1970, round the corners from 1985
    if (year >= 1970) for (const run of splitRuns(bl, s => year >= 1985 || !corner(s))) {
      add('basket', ribbon(run, () => [[0, WALL - 2], [-3.5, WALL + 0.6]], [1.6, 1.6]), alphaMat('basket', T.chainLinkTexture('#2f5a45', 0.95), { roughness: 0.5, metalness: 0.4 }), { cast: false });
      add('basket', ribbon(run, () => [[-3.62, WALL + 0.5], [-3.62, WALL + 0.78], [-3.38, WALL + 0.78], [-3.38, WALL + 0.5]], [4, 4]), steelMat(year >= 2006 ? 0xdaab53 : 0x2a5440), { cast: false }); // yellow top rail in the 2008 and 2012 photographs
    }

    // bleachers: a main tier all round, a second tier climbing to the scoreboard in centre field, and (until 1985)
    // nothing but an exit ramp behind the wall in each corner
    const board: P2 = [362, 302];
    const apex = bl.reduce((a, b) => dist(b.a, board) < dist(a.a, board) ? b : a).a;
    // Section. 1937-2005: benches run back to a one-storey brick wall, the top rows oversailing it on steel. 2006: a rear walkway
    // at the level of the top row, over a taller wall moved out across the sidewalk. 2015: rebuilt further out with a broad
    // concourse deck behind the seats (2022 drone photographs: deck about 20 ft up, green rail, brick below).
    const deckW = year >= 2015 ? 14 : year >= 2006 ? 8 : 0;
    // 2015 on (2022 aerial, public/photos/aerial-from-center-field-2022.jpg; 2024 photograph across Sheffield, rooftop-view-sheffield-
    // 2024.jpg). Along Sheffield the rows stop level with an upper deck, which runs out over the lower one to within a few feet of its
    // edge; along Waveland the lower deck lies open behind the rows; round the gate it is some 36 ft deep, with the food stand on it.
    const gateB = bl.reduce((b, s) => (s.b[0] * 0.72 + s.b[1] * 0.69 > b.b[0] * 0.72 + b.b[1] * 0.69 ? s : b)).b;
    const lfK = (s: Station) => THREE.MathUtils.smoothstep(Math.atan2(s.a[1], s.a[0]), 0.62, 0.86), gateK = (s: Station) => (year >= 2015 ? 1 - THREE.MathUtils.smoothstep(dist(s.b, gateB), 60, 92) : 0);
    const deckAt = (s: Station) => (year >= 2015 ? lerp(lerp(4.5, 14.4, lfK(s)), 36, gateK(s)) : deckW), topAt = (s: Station) => (year >= 2015 ? lerp(31, mainTop, lfK(s)) : mainTop);
    // 2015: the back rows stand well above the concourse (about 36 ft against 20: a 2024 photograph from the third-base seats shows the
    // left-field rows reaching almost to the foot of the video board, whose lower edge is about 45 ft up)
    const rake = year >= 2015 ? 0.55 : year >= 2006 ? 0.46 : 0.42, h0 = WALL + 0.8, mainTop = year >= 2015 ? 36 : year >= 2006 ? 28 : 24, BRK = 12, DECK_H = 20;
    const seated = (s: Station) => year >= 1985 || !corner(s);
    // 1937-2005: the upper centre stand is a wedge, wide at the foot and as wide as the scoreboard at the top, raised about 6.5 ft over
    // the walk behind the main tier, with stepped parapets up both sides (outfield-postcard-1954.jpg, sandberg-at-bat-1988.jpg,
    // outfield-from-home-1995.jpg, scoreboard-2003.jpg, junipers-2005.jpg). Measured in the 1988 and 1995 photographs from a point under
    // the middle of the board, square to the line from the plate: 66 ft to the left and 72 to the right at the foot, 33 and 36 at the
    // top (+-5 ft). The outline of before 1954 is held from c.1954. The stair about 8 ft wide up its right edge is not modelled.
    const TH = Math.atan2(board[1], board[0]), LAT: P2 = [-Math.sin(TH), Math.cos(TH)], F0 = 30.5;
    const latAt = (s: Station, d: number) => { const { dir } = sdir(s); return (s.a[0] + dir[0] * d - board[0]) * LAT[0] + (s.a[1] + dir[1] * d - board[1]) * LAT[1]; };
    const upCache = new Map<Station, { uD: number; full: boolean }>();
    /** 1937-2005: how far back the raised rows run at a station, and whether they reach the street side there. */
    const upEdge = (s: Station) => { let r = upCache.get(s); if (r) return r;
      const cap = Math.min(dist(s.a, s.b) - 4.3, 82); let uD = 0; const inside = (d: number) => { const l = latAt(s, d), p = (d - 37) / 45; return l <= 66 - 33 * p && l >= -(72 - 36 * p); };
      for (let d = 37; d <= cap + 1e-6 && inside(d); d += 0.5) uD = d;
      r = { uD, full: uD >= cap - 0.5 }; upCache.set(s, r); return r; };
    // 2015-: the lower rows of centre field stop under a dark fascia at about 30.5 ft carrying the LED ribbon, and the upper section starts over it
    const RIB0 = 30.5, RIB1 = 37, dRib = 5 + (RIB0 - h0) / rake;
    const isCF = (s: Station) => { if (year < 2015) return false; const deg = Math.atan2(s.a[1], s.a[0]) * 180 / Math.PI; return deg > 33 && deg < 48.9; };
    /** 2015-: how much of the upper centre section's depth a station keeps. It is a narrow stand, about 130 ft wide at the ribbon and 85 ft
     *  under the scoreboard, closed in by stepped green parapets, with only two aisles about 48 ft apart (aerial-clark-addison-2022.jpg,
     *  center-field-scoreboard-2025.jpg). */
    const upT = (s: Station) => 1 - 0.85 * THREE.MathUtils.smoothstep(dist(s.a, apex), 34, 62);
    /** Since 2015 the last rows under the board are given over to people standing at a drink rail (center-field-scoreboard-2025.jpg). */
    const stand = (s: Station) => (isCF(s) && upT(s) > 0.97 ? 5.4 : 0);
    const upD = (D: number, s: Station) => { const { Ds, hB } = tiers(D, s), t = upT(s), top = Math.max(hB, RIB1 + 3); return { d: lerp(dRib + 2, Ds - 0.3, t), y: lerp(RIB1 - 0.6, top, t) }; };
    const tiers = (D: number, s: Station) => {
      const Ds = D - (deckAt(s) || 4); // back of the seating
      const dM = Math.min(Ds, 5 + (topAt(s) - h0) / rake), hM = h0 + Math.max(0, dM - 5) * rake;
      if (year < 2006) { const { uD, full } = upEdge(s), two = seated(s) && uD >= 38.5; return { Ds, dM, hM, hB: two ? F0 + (uD - 36.9) * 0.43 : hM, two, uD, full: two && full }; }
      // the 2006 and 2015 rebuilds sweep round
      const da = dist(s.a, apex), k = year >= 2015 ? 1 - THREE.MathUtils.smoothstep(da, 46, 72) /* 2015: narrow, see upT */ : 1 - THREE.MathUtils.smoothstep(da, 42, 100);
      const hB = Math.min(hM + (50 - hM) * k, hM + Math.max(0, Ds - 4 - dM) * 0.62), two = !(Ds - 4 - dM < 6 || hB - hM < 1.5) && (year < 2015 || isCF(s));
      return { Ds, dM, hM, hB, two, uD: Ds, full: two && (year < 2015 || upT(s) > 0.97) };
    };
    const prof = (D: number, s: Station, low = false, flat = false): P2[] => {
      // (every station of one era has the same number of points: the underside is swept over all of them together)
      if (!seated(s)) return [[1.2, 8.5], [1.3, 8.5], ...(year < 2006 ? [[1.4, 8.5], [1.5, 8.5], [1.6, 8.5]] as P2[] : []), [D - 1.1, 8.5], [D - 1, 8.5]];
      const { Ds, dM, hM, hB, two, uD, full } = tiers(D, s);
      if (year < 2006) {
        const q = Math.min(dM + 4, Ds), out = full ? hB : hM;
        return two ? [[1.2, h0], [dM, hM], [q, hM], [q, F0], [uD, hB], [uD + 0.1, out], [Ds, out]] : [[1.2, h0], [dM, hM], [q, hM], [q, hM], [q, hM], [q, hM], [Ds, hM]];
      }
      if (year >= 2015) { // the upper stand's floor ends at the parapet up each of its sides; behind that, only the level top of the main rows (2022 aerials, video-board-and-ivy-2024.jpg)
        if (!two || flat) return [[1.2, h0], [dM, hM], [dM + 0.1, hM], [dM + 0.2, hM], [Ds - 0.1, hM], [Ds, hM]];
        const u = upD(D, s), q = Math.min(dM + 4, Ds - 1, Math.max(dM + 0.1, u.d + 0.6)) /* never out past the side wall */, e = THREE.MathUtils.clamp(u.d + 0.8, q + 0.1, Ds - 0.2), out = full && !low ? hB : hM;
        return [[1.2, h0], [dM, hM], [q, hM], [e, full ? lerp(hM, hB, (e - q) / (Ds - q)) : u.d + 0.8 < q + 0.1 ? hM : Math.max(hM, u.y - 0.3)], [e + 0.1, out], [Ds, out]];
      }
      if (!two) return [[1.2, h0], [dM, hM], [dM + 0.1, hM], [Ds, hM]];
      return [[1.2, h0], [dM, hM], [dM + 4, hM], [Ds, hB]];
    };
    /** Level of the outer edge: the concourse deck where there is one, otherwise the top row. */
    const topH = (D: number, s: Station) => { if (!seated(s)) return 8.5; const t = tiers(D, s); return year >= 2015 ? Math.min(t.hM, DECK_H) : deckW ? t.hM : t.full ? t.hB : t.hM; };
    const lower = (p: P2[]): P2[] => p.map(q => [q[0], q[1] - 0.12]);
    /** 2006-14: the cantilevered walkway behind the top row, its fascia bottom about 16.5 ft over the sidewalk (2006, 2007
     *  photographs); it follows the top row down toward the ends, where it steps down in a stair. */
    const SET = wallSetback(year), WKs = (D: number, s: Station) => THREE.MathUtils.clamp(topH(D, s), 17.5, 20);
    const deckM = concreteMat(year >= 2015 ? '#c3cbd1' /* cool and pale in the June 2022 aerial and from across Sheffield, 2024 */ : '#a9a497');
    // Since 2015 the top of the main rows runs level behind the upper stand's side walls. Where the upper rows reach their full height the
    // floor is drawn as a run of its own: one slab from the low edge to the high one came through the wall as a pale wedge
    // (rooftop-view-sheffield-2024.jpg shows the wall whole).
    const tall = (s: Station) => tiers(sdir(s).D, s).full;
    /** The floor in stretches: level where there are no upper rows, then under them as they widen, then at full height. */
    const floors = (st: Station[]): [Station[], boolean, boolean][] => { const two = (s: Station) => tiers(sdir(s).D, s).two;
      return [...splitRuns(st, s => !two(s)).map(r => [r, false, true] as [Station[], boolean, boolean]), ...tallRuns(st, true).map(r => [r.filter(two), true, false] as [Station[], boolean, boolean]).filter(r => r[0].length > 1), ...tallRuns(st, false).map(r => [r, false, false] as [Station[], boolean, boolean])]; };
    /** The stretches at full height by themselves, or (low) all the rest, running on to where those begin. */
    const tallRuns = (st: Station[], low: boolean) => low ? splitRuns(st, s => !tall(s)) : splitRuns(st, tall).map(r => r.filter(tall)).filter(r => r.length > 1);
    if (year >= 2015) for (const part of splitRuns(bl, seated)) for (const [run, low, flat] of floors(part)) add('bleachers', ribbon(run, (D, s) => lower(prof(D, s, low, flat)), [10, 10]), deckM);
    else for (const run of splitRuns(bl, seated)) add('bleachers', ribbon(run, (D, s) => lower(prof(D, s)), [10, 10]), deckM);
    for (const run of splitRuns(bl, s => !seated(s))) add('bleachers', ribbon(run, (D, s) => prof(D, s), [10, 10]), concreteMat('#b8b3a7'));
    // Under the stands (seen when walking the old sidewalk line in a later year): the underside of the rake, a dark inner face
    // behind the street wall and a concrete floor over the grass, so the space under the seats reads as a closed concourse.
    {
      const underM = sharedMat('blUnder', () => new THREE.MeshStandardMaterial({ color: 0x5d5c57, map: T.concreteDetail('#d8d6cf', 'soffit'), roughness: 0.95 }));
      for (const [run, low, flat] of year >= 2015 ? floors(bl) : [[bl, false, false]] as [Station[], boolean, boolean][]) add('bleachers', ribbon(run, (D, s) => prof(D, s, low, flat).map(q => [q[0], q[1] - 0.9] as P2).reverse(), [10, 10]), underM, { cast: false });
      // (1937-2005 it stops at the wall top: above it the stand is open to the street, see the street-side wall below)
      // (from 2015 it stops under the floor of the terrace, which is open behind the seats: 2022 aerials)
      add('bleachers', ribbon(bl, (D, s) => { const t = Math.max(topH(D, s), prof(D, s).at(-1)![1]) - 0.5; return [[D - 1.3 - SET, 0], [D - 1.3 - SET, deckW ? (SET ? WKs(D, s) - 1.2 : year >= 2015 ? topH(D, s) - 1.2 : t) : Math.min(t, BRK)]]; }, [10, 10]), underM, { cast: false });
      // and the back of the outfield wall, so from inside the field is walled off rather than seen through a one-sided ribbon
      add('bleachers', ribbon(bl, (D, s) => [[1.2, prof(D, s)[0][1] - 0.9], [1.2, 0]], [10, 10]), underM, { cast: false });
      add('bleachers', ribbon(bl, D => [[1.2, 0.5], [D - 1.3 - SET, 0.5]], [10, 10]), concreteMat('#8f8b82', 0.95), { cast: false });
    }
    // centre-field background for the hitters: the lower centre sections, closed from the early 1950s.
    // Bare benches to 1966 and 1982-96, green artificial turf 1967-81, junipers 1997-2005, the lounge's dark glass since 2006.
    // 1952-2014 the closed sections straddle dead centre: in the 1995 photograph from behind the plate
    // (research/img/p2/interior/1995_outfield-from-home_19950904-05.jpg) the line plate-mound-second base meets the wall about
    // 30 ft left of the 400 numeral, and the closed benches run from about 39 ft left of that line to 33 ft right of it (scaled from
    // a 4.3 ft door, +-5 ft), so about 40.3 to 49 degrees round from the right-field line. The scoreboard stands right of centre
    // in that photograph as it does here. 2015-25: the batter's eye box and the ribbon, placed on public/photos/video-board-and-ivy-
    // 2024.jpg (camera fitted to first and second base, the board and the video board): the box about 40.5 to 49 degrees, LEFT of
    // the scoreboard, with rows of seats under the ribbon to its right, and the ribbon running on over them to about 33 degrees
    // (+-2 degrees). The 2022 aerials agree (public/photos/aerial-clark-addison-2022.jpg: hedge, box and two green ledges left of
    // the board, seats right of it). An earlier reading put the box under the board, taking the ribbon's second clock to stand on it.
    const isEye = (s: Station) => {
      if (year < 1952) return false;
      if (year >= 2015) { const deg = Math.atan2(s.a[1], s.a[0]) * 180 / Math.PI; return deg > 40.5 && deg < 48.9; }
      // 1982-2014: 40.3 to 49 degrees, between an aisle and the narrow door in outfield-from-home-1995.jpg and junipers-2005.jpg. To
      // 1981 the right edge is an aisle further round, about 37.4 degrees (outfield-postcard-1954.jpg); its left edge is held from 1995.
      const deg = degOf(s); return deg > (year >= 1982 ? 40.3 : 37.6) && deg < 49;
    };
    // 2015-: aisles about 48 ft apart in the main tier too (the same 2022 aerial: three or four to a side); before, every third station
    const wide = (() => { const on = new Set<number>(); let acc = 24; for (let i = 1; i < bl.length; i++) { acc += dist(bl[i - 1].a, bl[i].a); if (acc >= 48) { on.add(i); acc = 0; } } return on; })();
    const upper = (() => { const pick = (side: number) => { let b = -1, e = 1e9; bl.forEach((s, i) => { const x = Math.sign(Math.atan2(s.a[1], s.a[0]) - Math.atan2(apex[1], apex[0])) * dist(s.a, apex) * side; if (Math.abs(x - 22) < e) { e = Math.abs(x - 22); b = i; } }); return b; }; return new Set([pick(1), pick(-1)]); })();
    // To 2005 the main tier has aisles about 35 ft apart, one of them 16 ft left of the point nearest the scoreboard (+51, +16, -18 and
    // -54 ft along the wall in outfield-from-home-1995.jpg; the c.1954 postcard and the 1988 photograph agree), about 3 ft wide; the
    // upper stand has two, about 23 ft either side of the board's middle. 2006-14: the same spacing, an assumption.
    const near35 = (() => { const on = new Set<number>(), ap = along[bl.findIndex(s => s.a === apex)]; for (let k = -12; k <= 12; k++) { const x = ap - 16 - 35.3 * k; if (x < 8 || x > along[along.length - 1] - 8) continue; let b = 0; for (let i = 1; i < bl.length; i++) if (Math.abs(along[i] - x) < Math.abs(along[b] - x)) b = i; on.add(b); } return on; })();
    const upperOld = new Set((year >= 2006 ? [23, -23, 69, -69] : [23, -23]).map(x => { let b = -1, e = 6; bl.forEach((s, i) => { const d = Math.abs(latAt(s, 60) - x); if (d < e && dist(s.a, s.b) > 50) { e = d; b = i; } }); return b; }));
    const mainAisle = (i: number) => (year >= 2015 ? wide : near35).has(i), upAisle = (i: number) => (year >= 2015 ? upper : upperOld).has(i);
    const eyeCover = (year >= 1967 && year <= 1981) || year >= 1997;
    // bleacher benches #343f39 in 2016 (research/catalog/interior.md 4.1), placed with the 2015 rebuild (an assumption)
    const benchCol = year >= 2015 ? '#343f39' : year >= 1990 ? '#2f6a4c' : year >= 1944 ? '#4c6a3c' : '#6b3f30';
    const benchSpec = { kind: 'bench' as const, color: benchCol, tread: year >= 2015 ? '#8b897f' : year >= 1982 ? '#667063' : '#a9a497', aisleW: year >= 2015 ? 3.4 : year >= 1982 ? 2.6 : 3, year, seed: 3 }; // treads and aisles pale c.1954 and 1978, grey-green in 1988, 1995 and 2003; the change is placed at 1982, an assumption
    const mainSpan = (D: number, s: Station): Span | null => { if (!seated(s)) return null; const { dM, hM } = tiers(D, s); if (isCF(s) && dM > dRib) return { d0: 2, y0: h0 + 0.8 * rake, d1: dRib - 6, y1: RIB0 - 6 * rake }; /* the rows stop short of the ribbon, so the heads do not hide it (2024) */ return dM - 2 < 5 ? null : { d0: 2, y0: h0 + 0.8 * rake, d1: dM, y1: hM }; };
    buildSeating(add, { ...benchSpec, feature: 'bleachers', stations: bl, aisle: mainAisle, span: (D, s) => isEye(s) ? null : mainSpan(D, s), fill: 0.9 }, crowd);
    buildSeating(add, { ...benchSpec, feature: 'bleachers', stations: bl, aisle: upAisle, span: (D, s) => { if (!seated(s)) return null; const { dM, hM, hB, two, uD, Ds } = tiers(D, s); if (year < 2006) return two ? { d0: dM + 4.2, y0: F0, d1: uD, y1: hB } : null; if (isCF(s)) { const u = upD(D, s); return u.d - dRib < 8 ? null : { d0: dRib + 2, y0: RIB1 - 0.6, d1: u.d - stand(s), y1: lerp(RIB1 - 0.6, u.y, (u.d - stand(s) - dRib - 2) / (u.d - dRib - 2)) }; } return two && year < 2015 ? { d0: dM + 4, y0: hM, d1: Ds - 0.3, y1: hB } : null; }, fill: 0.86, seed: 5 }, crowd);
    crowd.flush(park, 'bleachers');
    if (year < 2006) {
      const two = (s: Station) => tiers(dist(s.a, s.b), s).two, frontM = sharedMat('upFront', () => mat({ color: 0x24372e, roughness: 0.85 }));
      // the front of the upper stand: a dark green edge over a dark gap at the back of the walk (c.1954, 1995)
      for (const run of splitRuns(bl, two)) {
        add('bleachers', ribbon(run, (D, s) => { const { dM, hM, two: on } = tiers(D, s); return [[dM + 3.6, on ? 29 : hM], [dM + 3.6, on ? F0 + 0.4 : hM], [dM + 4.3, on ? F0 + 0.4 : hM]]; }, [8, 8]), frontM);
        add('bleachers', ribbon(run, (D, s) => { const { dM, hM, two: on } = tiers(D, s); return [[dM + 3.9, hM - 0.1], [dM + 3.9, on ? 29 : hM], [dM + 3.6, on ? 29 : hM]]; }, [8, 8]), sharedMat('upGap', () => mat({ color: 0x171c1a, roughness: 1 })), { cast: false });
      }
      // the parapets, in three steps up each side, each about 15 ft long and level along its top (1995)
      const q = new QuadList(), CUT = [52, 67];
      for (let i = 0; i < bl.length - 1; i++) {
        if (!two(bl[i]) || !two(bl[i + 1])) continue;
        const e = [bl[i], bl[i + 1]].map(s => { const D = dist(s.a, s.b), t = tiers(D, s), { dir } = sdir(s); return { d: t.uD, y: t.full ? t.hB - 0.4 : t.hM - 0.4, at: (o: number): P2 => [s.a[0] + dir[0] * (t.uD + o), s.a[1] + dir[1] * (t.uD + o)] }; });
        if (Math.min(e[0].d, e[1].d) > 79.5) continue;
        const ts = [0, ...CUT.map(c => (c - e[0].d) / (e[1].d - e[0].d || 1e-6)).filter(t => t > 0 && t < 1).sort((a, b) => a - b), 1];
        for (let k = 0; k < ts.length - 1; k++) {
          const [t0, t1] = [ts[k], ts[k + 1]], d = lerp(e[0].d, e[1].d, (t0 + t1) / 2), top = d < CUT[0] ? 39.5 : d < CUT[1] ? 46 : 52.4;
          const P = (t: number, o: number, y?: number) => { const c = lerp2(e[0].at(o), e[1].at(o), t); return [c[0], y ?? lerp(e[0].y, e[1].y, t), -c[1]]; }, a = 0.1, b = 0.6, L = dist(e[0].at(0), e[1].at(0)) * (t1 - t0) / 8;
          for (const o of [a, b]) q.quad(P(t0, o), P(t1, o), P(t1, o, top), P(t0, o, top), 0, L, 0, 1);
          q.quad(P(t0, a, top), P(t1, a, top), P(t1, b, top), P(t0, b, top), 0, L, 0, 0.1);
          for (const t of [t0, t1]) q.quad(P(t, a), P(t, b), P(t, b, top), P(t, a, top), 0, 0.1, 0, 1);
        }
      }
      const g = q.build(); if (g) { g.userData.sheet = true; add('bleachers', g, sharedMat('upParapet', () => mat({ color: 0x58756a, map: T.concreteDetail('#e9efea', 'parapet'), roughness: 0.85 }))); }
    }
    if (year >= 1952) {
      const eye = splitRuns(bl, isEye), eyeAt = (i: number) => i >= 0 && i < bl.length && isEye(bl[i]);
      // Closed benches. In 1995 they are grey-green with greenish plank edges, and two narrow aisles of the same colour run up through them.
      // About 1954 they are olive with a dark gap under each plank, and the aisle between them is as pale as the others (outfield-postcard-1954.jpg).
      if (!eyeCover) buildSeating(add, { ...benchSpec, ...(year >= 1982 ? { color: '#87918a', tread: '#6d776d', aisleW: 2.4 } : { color: '#7d8a55' }), aisle: mainAisle, feature: 'battersEye', stations: bl, span: (D, s, i) => eyeAt(i) || eyeAt(i - 1) || eyeAt(i + 1) ? mainSpan(D, s) : null, fill: 0 });
      // 1982-96: a dark blue cloth hung across the back of the closed benches, from the edge of the upper stand down to the walk, and a
      // green mesh screen up each side with a pipe along its top (outfield-from-home-1995.jpg; the 30 Sept 1988 photograph shows
      // the cloth and screens too; the years between and either side are held, an assumption)
      if (!eyeCover && year >= 1982) {
        const cloth = sharedMat('eyeCloth', () => mat({ map: T.canvasTex('eyeClothTex3', 512, 128, (c, w, h) => { c.fillStyle = '#3c495f'; c.fillRect(0, 0, w, h);
          // slack cloth tied along its top: soft creases fan down from each tie, with a shallow sag between (the look of the 1995 photograph, not its creases)
          c.lineCap = 'round';
          for (let i = 0; i < 46; i++) { const tie = Math.floor(hash(i * 3.7) * 5) * w / 5 + 18, dx = (hash(i * 1.9) - 0.5) * 210, dy = h * (0.35 + hash(i * 7.3) * 0.75), light = hash(i * 5.3) > 0.5;
            for (const x0 of [tie - w, tie, tie + w]) for (const [lw, al] of [[13, 0.022], [8, 0.03], [3.5, 0.045]]) { c.strokeStyle = light ? `rgba(165,185,212,${al})` : `rgba(6,10,20,${al * 1.7})`; c.lineWidth = lw; c.beginPath(); c.moveTo(x0, 0); c.quadraticCurveTo(x0 + dx * 0.25, dy * 0.75, x0 + dx, dy); c.stroke(); } }
          c.fillStyle = 'rgba(10,16,24,0.35)'; c.fillRect(0, 0, w, 3); }), roughness: 0.95 }));
        const screenM = alphaMat('eyeScreen', T.meshTexture('eyeScreen', '#3f6552', 10, 6, 0.85)), pipes: THREE.BufferGeometry[] = [], qs = new QuadList();
        for (const run of eye) {
          add('battersEye', ribbon(run, (D, s) => { const { dM, hM } = tiers(D, s); return [[dM + 0.3, hM - 0.1], [dM + 0.3, F0 + 0.1]]; }, [16, 7]), cloth);
          for (const s of [run[0], run[run.length - 1]]) {
            const { D, dir } = sdir(s), { dM, hM } = tiers(D, s), P = (d: number, y: number) => V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y);
            const c = [P(1.6, h0), P(5, h0), P(dM + 0.3, hM), P(dM + 0.3, F0 + 0.1), P(5, h0 + 4.6), P(1.6, h0 + 3)].map(p => p.toArray());
            qs.quad(c[0], c[1], c[4], c[5], 0, 1.3, 0, 1.2); qs.quad(c[1], c[2], c[3], c[4], 1.3, 11, 0, 2);
            for (const [p, r] of [[P(1.6, h0), P(1.6, h0 + 3)], [P(1.6, h0 + 3), P(dM + 0.3, F0 + 0.1)], [P(dM + 0.3, hM), P(dM + 0.3, F0 + 1)]]) pipes.push(strutGeo(p, r, 0.1));
          }
        }
        const g = qs.build(); if (g) add('battersEye', g, screenM, { cast: false });
        if (pipes.length) add('battersEye', mergeGeometries(pipes)!, steelMat(0x8c9790), { cast: false });
      }
      else if (year <= 1981) for (const run of eye) add('battersEye', ribbon(run, (D, s) => prof(D, s).slice(0, 2).map(q => [q[0], q[1] + 0.3] as P2), [6, 6]), sharedMat('astro', () => mat({ color: 0x28703a /* known from text only (interior.md); the shade is an assumption */, map: T.concreteDetail('#e8f2e6', 'turf'), roughness: 1 })));
      else if (year >= 2015) {
        // 2015-25 (public/photos/aerial-clark-addison-2022.jpg and video-board-and-ivy-2024.jpg): a bright low hedge behind the wall,
        // then a two-level box about 80 ft wide: a dark window band, a sloped green canopy, a narrow upper window strip and a
        // green roof running back to the ribbon. The heights are scaled from the 11.5 ft wall in the 2024 photograph.
        const darkGlass = sharedMat('eyeGlass15', () => mat({ color: 0x15191b, roughness: 0.12, metalness: 0.5, map: T.glassPanelTexture() }));
        const canopyM = sharedMat('eyeCanopy', () => mat({ color: 0x2b4a3b, roughness: 0.6, metalness: 0.2, side: THREE.DoubleSide }));
        const parM = sharedMat('eyeSide', () => mat({ color: 0x1f3f2f, roughness: 0.75, side: THREE.DoubleSide }));
        // The ribbon: white names on dark green, the pitch clock in amber on black (from 2023, when the clock came in). 2023
        // (research/img/p2/interior/2023_outfield-sunset_53062284403.jpg) and 2024 (2024_field_mcw026.jpg): clock, tastytrade,
        // Advocate, clock, GRAINGER, Budweiser; 2025 (research/img/p2/scoreboard/2025_front_sharp.jpg): YETI, tastytrade,
        // clock, GRAINGER and a name cut off at "B", held as Budweiser from 2024. 2022: "Advocate" can be read on it,
        // right of the box (aerial-clark-addison-2022.jpg); the rest cannot, and is left dark. 2015-21: no photograph of what it
        // showed, so it is left dark. The places along it are measured in the 2024 photograph; those of 2025 in center-field-scoreboard-2025.jpg, against the 75 ft board above.
        const CLK = year === 2023 ? '0:12' : '0:15';
        const ribbonItems: [string, number][] = year >= 2025 ? [['YETI', 0.41], ['tastytrade', 0.545], ['0:14', 0.655], ['GRAINGER', 0.76], ['Budweiser', 0.9]]
          : year >= 2023 ? [[CLK, 0.078], ['tastytrade', 0.338], ['Advocate', 0.535], [CLK, 0.641], ['GRAINGER', 0.723], ['Budweiser', 0.918]] : year === 2022 ? [['Advocate', 0.535]] : [];
        const ledT = T.canvasTex('cfRibbon3' + ribbonItems.map(i => i[0]).join(), 2048, 96, (c, w, h) => {
          c.fillStyle = '#1b3328'; c.fillRect(0, 0, w, h); c.textBaseline = 'middle'; c.textAlign = 'center';
          for (const [t, x] of ribbonItems) {
            if (t.includes(':')) { c.fillStyle = '#08090a'; c.fillRect(w * x - 60, 18, 120, h - 36); c.fillStyle = '#ffb12e'; c.font = '700 60px "Courier New", monospace'; c.fillText(t, w * x, h / 2 + 3, 108); continue; }
            c.fillStyle = '#ffffff'; c.font = t === 'Budweiser' ? '700 58px Georgia, serif' : t === 'GRAINGER' ? 'italic 800 42px Arial, sans-serif' : '700 44px Arial, sans-serif';
            c.fillText(t, w * x, h / 2 + 2, w * (t === 'Budweiser' ? 0.13 : 0.095));
            if (t === 'GRAINGER') c.fillRect(w * x - 86, h * 0.76, 172, 4);
          }
        });
        const ledM = sharedMat('cfRibbonM' + ribbonItems.map(i => i[0]).join(), () => nightGlow(mat({ map: ledT, emissive: 0xffffff, emissiveMap: ledT, emissiveIntensity: 0.6, roughness: 0.4 }), 0.6, 1.2, 'emissiveIntensity', 'street'));
        for (const run of splitRuns(bl, isCF)) {
          let L = 0;
          for (let i = 1; i < run.length; i++) L += dist(lerp2(run[i - 1].a, run[i - 1].b, 0.4), lerp2(run[i].a, run[i].b, 0.4)); // as ribbon() measures
          add('battersEye', lettered(ribbon(run, () => [[dRib + 0.4, RIB0 - 0.6], [dRib + 0.4, RIB1]], [L, RIB1 - RIB0 + 0.6])), ledM, { cast: false });
          add('battersEye', ribbon(run, () => [[dRib + 0.4, RIB1], [dRib + 2.2, RIB1 - 0.5]], [8, 8]), canopyM, { cast: false });
          // the floor under and beside the upper rows is as dark a green as the parapets, not bare concrete (2024 photograph)
          add('battersEye', ribbon(run, (D, q) => prof(D, q).slice(2, 5).map(p => [p[0], p[1] + 0.05] as P2), [8, 8]), parM, { cast: false });
          // green parapets up both sides of the upper section, along the edge of the rows (2022 aerial, 2024)
          for (const low of [false, true]) for (const part of tallRuns(run, low)) add('battersEye', ribbon(part, (D, q) => { const u = upD(D, q), t = tiers(D, q), y1 = u.y + (upT(q) < 0.97 ? 2.8 : 0.2), y0 = t.full && !low ? y1 - 2.4 /* behind the board, a green band with the pale girder and the open deck below (2022 aerial, photograph from the gate) */ : Math.min(t.hM, RIB0) - 1; return [[u.d + 0.5, y0], [u.d + 0.5, y1], [u.d + 1.1, y1], [u.d + 1.1, y0]]; }, [8, 8]), sharedMat('eyeWall', () => mat({ color: 0x4c6b62 /* lighter than the box itself (rooftop-view-sheffield-2024.jpg) */, roughness: 0.75, side: THREE.DoubleSide })));
        }
        const hedge: number[] = [];
        // a clipped hedge in the tops of those side walls, in steps (2022 aerials, 2024 photograph across Sheffield)
        for (const run of splitRuns(bl, isCF)) { let acc = 0; for (let i = 0; i < run.length - 1; i++) { const s = run[i], s2 = run[i + 1], A = sdir(s), B = sdir(s2), a = upD(A.D, s), b = upD(B.D, s2); if (upT(s) >= 0.97 && upT(s2) >= 0.97) continue;
          const p = V(s.a[0] + A.dir[0] * (a.d + 0.8), s.a[1] + A.dir[1] * (a.d + 0.8), a.y), q = V(s2.a[0] + B.dir[0] * (b.d + 0.8), s2.a[1] + B.dir[1] * (b.d + 0.8), b.y), L = p.distanceTo(q);
          for (; acc < L; acc += 1.3) { const t = acc / L, k = hash(i * 3.7 + acc * 5.1), r = 1.15 + k * 0.3; hedge.push(r, 0, 0, 0, 0, 1.0 + k * 0.25, 0, 0, 0, 0, r, 0, lerp(p.x, q.x, t), Math.round(lerp(p.y, q.y, t) / 1.6) * 1.6 + 3.3, lerp(p.z, q.z, t), 1); } acc -= L; } }
        for (const run of eye) {
          // (over the sloping floor of the stand, which otherwise shows as a pale strip behind the hedge; dark there in the 2024 photograph)
          add('battersEye', ribbon(run, (D, s) => { const [a, b] = prof(D, s), y = a[1] + 0.1 + (b[1] - a[1]) * 7.8 / (b[0] - a[0]); return [[1.2, h0 - 0.4], [1.3, h0 + 0.1], [9, y], [9, Math.max(y, 14.4)]]; }, [8, 8]), parM, { cast: false });
          add('battersEye', ribbon(run, () => [[9, 14.4], [9, 21.4]], [9, 7]), darkGlass);
          add('battersEye', ribbon(run, () => [[16, 24.4], [7.4, 22.4], [7.4, 21.4], [9, 21.4]], [8, 8]), canopyM);
          add('battersEye', ribbon(run, () => [[16, 24.4], [16, 28.4]], [9, 4]), darkGlass);
          add('battersEye', ribbon(run, () => [[dRib + 0.6, RIB0], [14.6, 29.6], [14.6, 28.4], [16, 28.4]], [8, 8]), canopyM);
          // the box's own ends, following its profile
          for (const s of [run[0], run[run.length - 1]]) {
            const { dir } = sdir(s), P = (d: number, y: number) => V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y);
            const o = P(dRib + 0.4, h0 + 4), rim = [P(1.2, h0 - 0.5), P(1.2, h0 + 2.4), P(8, h0 + 3.4), P(8, 22.8), P(15.4, 24.8), P(15.4, 30), P(dRib + 0.4, RIB0 + 0.4)], pts: THREE.Vector3[] = [];
            for (let k = 0; k < rim.length - 1; k++) pts.push(o, rim[k], rim[k + 1]);
            const g = new THREE.BufferGeometry().setFromPoints(pts); g.computeVertexNormals(); add('battersEye', g, parM);
          }
          for (let i = 0; i < run.length - 1; i++) { const s = run[i], s2 = run[i + 1], { dir } = sdir(s), seg = dist(s.a, s2.a);
            for (let d = 2.6; d < 8.4; d += 2.4) for (let x = 0; x < seg; x += 2.8) { const q = hash(d * 7.1 + x * 3.3 + i * 11.9), t = x / seg, r = 1.7 + q * 0.4; hedge.push(r, 0, 0, 0, 0, 1.15 + q * 0.3, 0, 0, 0, 0, r, 0, lerp(s.a[0], s2.a[0], t) + dir[0] * d, h0 + 0.9, -(lerp(s.a[1], s2.a[1], t) + dir[1] * d), 1); } }
        }
        if (hedge.length) { const im = new THREE.InstancedMesh(shrubGeo(), sharedMat('cfHedge', () => mat({ color: new THREE.Color(1.7, 1.75, 0.9), map: T.shrubTexture(), roughness: 1 })), hedge.length / 16); im.instanceMatrix.array.set(hedge); im.userData.feature = 'battersEye'; im.castShadow = false; im.receiveShadow = true; park.add(im); }
        crowd.flush(park, 'bleachers');
      } else {
        const lounge = year >= 2006;
        for (const run of eye) {
          add('battersEye', ribbon(run, (D, s) => { const [a, b] = prof(D, s); return lounge ? [[a[0], a[1] + 0.2], [a[0] + 7, a[1] + 0.6], [a[0] + 7, a[1] + 3], [b[0], b[1] + 3], [b[0] + 0.4, b[1]]] : [[a[0], a[1] + 0.2], [b[0], b[1] + 0.2]]; }, [9, 5]),
            lounge ? sharedMat('eyeGlass', () => mat({ color: 0x1d4a38, roughness: 0.22, metalness: 0.45, map: T.glassPanelTexture() })) : sharedMat('eyeBed', () => mat({ color: 0x1f3a24, roughness: 1 })));
          // junipers: over the whole closed section 1997-2005, in the planter in front of the glass since
          const m4: number[] = [];
          for (let i = 0; i < run.length - 1; i++) {
            const s = run[i], s2 = run[i + 1], { D, dir } = sdir(s), [a, b] = prof(D, s), seg = dist(s.a, s2.a);
            const d1 = lounge ? a[0] + 6 : b[0] - 1;
            for (let d = a[0] + 1.5; d < d1; d += 3.3) for (let x = 0; x < seg; x += 3.4) {
              const hsh = hash(d * 7.1 + x * 3.3 + i * 11.9), t = x / seg, r = 1.9 + hsh * 0.9;
              const px = lerp(s.a[0], s2.a[0], t) + dir[0] * d, pv = lerp(s.a[1], s2.a[1], t) + dir[1] * d, py = a[1] + (d - a[0]) * (lounge ? 0.06 : (b[1] - a[1]) / (b[0] - a[0])) + 0.9;
              m4.push(r, 0, 0, 0, 0, r * (0.7 + hsh * 0.4), 0, 0, 0, 0, r, 0, px, py, -pv, 1);
            }
          }
          if (m4.length) { const im = new THREE.InstancedMesh(shrubGeo(), sharedMat('juniper', () => mat({ map: T.shrubTexture(), roughness: 1 })), m4.length / 16); im.instanceMatrix.array.set(m4); im.userData.feature = 'battersEye'; im.castShadow = false; im.receiveShadow = true; park.add(im); }
        }
      }
    }
    // 1982-2005: the television hut at the left foot of the upper stand, on a dark base, with a railed camera platform beside it. Seen in
    // 1988, 1995 (a cameraman on the platform), 2003 and 2005; placed and sized in the 1995 photograph: 7.9 ft wide, from 31 to 39.6 ft
    // over the field, about 66 ft left of the middle of the scoreboard. Its depth, 7 ft, and the years to either side are assumptions.
    if (year >= 1982 && year < 2006) {
      const u = 284.7, v = 323.5, yaw = Math.atan2(-u, v), byM = new Map<THREE.Material, THREE.BufferGeometry[]>();
      const put = (m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); g.rotateY(yaw); g.translate(u, 0, -v); byM.set(m, [...(byM.get(m) ?? []), g]); };
      const skin = year >= 2003 ? steelMat(0x2b4a3c) : steelMat(0x6e7a76), base = sharedMat('upFront', () => mat({ color: 0x24372e, roughness: 0.85 })), edge = year >= 2003 ? skin : steelMat(0xaab2ac), post = steelMat(0x59625c);
      put(base, 7.4, 7.2, 6.4, 0, 27.4, 0);
      put(skin, 7.9, 3.1, 7, 0, 32.55, 0);
      put(sharedMat('hutIn', () => mat({ color: 0x121615, roughness: 1 })), 7.2, 5.1, 6.3, 0, 36.6, 0);
      for (const x of [-3.75, 3.75]) for (const z of [-3.3, 3.3]) put(skin, 0.4, 5.1, 0.4, x, 36.6, z);
      put(edge, 9.4, 0.4, 8.6, 0, 39.4, 0.3);
      put(post, 8, 0.3, 5, -8.3, 29.5, 0);
      for (const x of [-12, -4.6]) for (const z of [-2.3, 2.3]) put(post, 0.25, 8.6, 0.25, x, 28.2, z);
      for (const y of [31, 32.5]) { for (const z of [-2.3, 2.3]) put(post, 7.6, 0.12, 0.12, -8.3, y, z); put(post, 0.12, 0.12, 4.6, -12, y, 0); }
      for (const [m, gs] of byM) add('bleachers', mergeGeometries(gs)!, m);
      const c = new THREE.Vector3(-8, 0, -0.4).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw); crowd.seat(u + c.x, 29.65 + 2.95, -v + c.z, yaw, 0.31, 1, true); crowd.flush(park, 'bleachers');
    }
    // 2006-14 beer sponsor's dressing on the rebuilt bleachers (research/catalog/interior.md, era D; the catalog's wording
    // "Bud Light Bleachers" is not borne out by the photographs, which read "Budweiser" where they can be read):
    if (year >= 2006 && year <= 2014) {
      const red = (k: string, draw?: (c: CanvasRenderingContext2D, w: number, h: number) => void) => sharedMat(k, () => mat({ map: T.canvasTex(k, 512, 64, (c, w, h) => { c.fillStyle = '#c3202d'; c.fillRect(0, 0, w, h); draw?.(c, w, h); }), roughness: 0.75, side: THREE.DoubleSide }));
      const script = (c: CanvasRenderingContext2D, t: string, x: number, y: number, px: number, maxW: number) => { c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `italic 700 ${px}px "Brush Script MT", "Segoe Script", cursive`; c.fillText(t, x, y, maxW); };
      // the front of the upper tier in left and centre: a red band, white "Budweiser" script alternating with a white panel
      // from the left-field end to about 10 degrees right of the scoreboard (2012 photograph,
      // research/img/p2/interior/2012_outfield-from-upper_7812031760.jpg; green and plain in the 2006
      // photograph 2006_batters-eye-lounge_169955527.jpg, so from 2012, held to the 2015 rebuild). The panel's wording is too
      // small to read and is left blank.
      if (year >= 2012) {
        const bandM = red('budBand', (c, w, h) => { script(c, 'Budweiser', w * 0.27, h * 0.52, h * 0.62, w * 0.4); c.fillStyle = '#f4f2ec'; c.fillRect(w * 0.58, h * 0.25, w * 0.3, h * 0.5); });
        for (const run of splitRuns(bl, s => seated(s) && tiers(dist(s.a, s.b), s).two && Math.atan2(s.a[1], s.a[0]) > 0.52)) {
          if (run.length < 2) continue;
          add('bleachers', ribbon(run, (D, s) => { const { dM, hM } = tiers(D, s); return [[dM + 3.9, hM - 0.1], [dM + 3.9, hM + 2.3]]; }, [-24, 2.4]), bandM, { cast: false });
        }
      }
      // right field: a red "Budweiser" sign on two posts over the back of the bleachers near the corner, people at tables under
      // it (2012 photograph; not there in the 2006 panorama 2006_pano-rf_169877822.jpg). The tables are not modelled.
      if (year >= 2012) {
        const s = bl.reduce((a, b) => Math.abs(Math.atan2(b.a[1], b.a[0]) - 0.3) < Math.abs(Math.atan2(a.a[1], a.a[0]) - 0.3) ? b : a);
        const { D, dir } = sdir(s), d = tiers(D, s).Ds - 3, y = topH(D, s) + 7, yaw = Math.atan2(-dir[0], dir[1]);
        const signM = sharedMat('budSign', () => mat({ map: T.canvasTex('budSign', 512, 128, (c, w, h) => { c.fillStyle = '#c3202d'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f4f2ec'; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16); script(c, 'Budweiser', w / 2, h * 0.54, h * 0.62, w * 0.86); }, false), roughness: 0.6 }));
        const g = new THREE.Group(); g.position.copy(V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y)); g.rotation.y = yaw;
        const face = new THREE.Mesh(new THREE.BoxGeometry(16, 4, 0.6), [steelMat(0xc3202d), steelMat(0xc3202d), steelMat(0xc3202d), steelMat(0xc3202d), signM, steelMat(0xc3202d)]); g.add(face);
        for (const x of [-6, 6]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 7, 6), steelMat(0x3a3d3b)); p.position.set(x, -5.5, -0.4); g.add(p); }
        g.traverse(o => { o.userData.feature = 'bleachers'; }); park.add(g);
      }
    }
    // street-side wall and back rail
    // Brick of the street wall, sampled from dated photographs (research/catalog/streetwalls.md): dull dark red common brick
    // to 2005, a brighter orange-red face brick in running bond 2006-14, a darker purple-red brick from 2015.
    const wallEra = year >= 2015 ? 2 : year >= 2006 ? 1 : 0;
    const outerMat = bleacherBrick(wallEra);
    const oldConcM = concreteMat('#a09c92', 0.95);
    const backSteel = sharedMat('blBack', () => new THREE.MeshStandardMaterial({ color: 0x2f4a3c, map: T.concreteDetail('#dfe6e0', 'sheet'), roughness: 0.8, metalness: 0.2, side: THREE.DoubleSide }));
    const greenRail = alphaMat('rail-g', T.railTexture('#27503b'));
    // The street line as a path: Waveland from the left-field corner, round the corner, down Sheffield to the right-field corner.
    const op = new Path(bl.map(s => s.b), [700, 700]), blIdx = new Map(bl.map((s, i) => [s, i] as [Station, number]));
    const sOf = (s: Station) => op.cum[blIdx.get(s)!];
    const iMid = bl.reduce((b, s, i) => s.b[0] * 0.72 + s.b[1] * 0.69 > bl[b].b[0] * 0.72 + bl[b].b[1] * 0.69 ? i : b, 0), sGate = op.cum[iMid];
    const gate = bleacherGateSpec(year);
    const isGate = (s: Station) => gate.half > 0 && Math.abs(sOf(s) - sGate) < gate.half;
    // 2015: the Left Field Gate on Waveland, a steel portal between two brick pavilions (2018 photographs)
    // Since 2015 the LEFT FIELD GATE is on Waveland west of the bleachers, under the end of the grandstand (2018
    // photographs, see bleacherStreet.ts); this is the street face of the wall line there, running west.
    const lf = year >= 2015 ? (() => { const { W0 } = streetLines(year), w = (u: number): P2 => [u + 0.1, W0 - 0.084 * u + 1.2]; return new Path([w(-2), w(-166)], [-80, 600]); })() : null;
    const walled = splitRuns(bl, s => !isGate(s)), gated = splitRuns(bl, isGate);
    // to 2005 the half of each wall nearer the grandstand was concrete, the half nearer the scoreboard brick (2003 photograph from the L)
    const isBrick = (s: Station) => wallEra > 0 || Math.abs(sOf(s) - sGate) < 175;
    const seatTop = (D: number, s: Station) => { const t = tiers(D, s); return !seated(s) ? 8.5 : t.full ? t.hB : t.hM; };
    const soffitM = sharedMat('blSoffit', () => new THREE.MeshStandardMaterial({ color: 0xcfc8b4, map: T.concreteDetail('#f1efe8', 'soffit'), roughness: 0.95, side: THREE.DoubleSide }));
    const girder15 = () => sharedMat('blGirder15', () => mat({ map: T.canvasTex('girder15', 256, 64, (c, w, h) => {
      c.fillStyle = '#8ca393'; /* a greyed green, paler than the seats (rooftop-view-sheffield-2024.jpg) */ c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.10)'; c.fillRect(0, 0, w, 6); c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(0, h - 7, w, 7); c.fillRect(0, 7, w, 3);
      for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(0,0,0,0.26)'; c.fillRect(i * 64 + 58, 0, 3, h); c.fillStyle = 'rgba(255,255,255,0.10)'; c.fillRect(i * 64 + 61, 0, 3, h); }
    }), roughness: 0.6, metalness: 0.25, side: THREE.DoubleSide }));
    /** Height of the rows (their top face) at a distance x from the outfield wall. */
    const rowsAt = (D: number, s: Station, x: number) => { const p = prof(D, s); for (let i = 1; i < p.length; i++) if (x <= p[i][0]) return lerp(p[i - 1][1], p[i][1], (x - p[i - 1][0]) / Math.max(1e-3, p[i][0] - p[i - 1][0])); return p[p.length - 1][1]; };
    /** 2015 on: how far in the lower deck runs, under the rows as far as a man can stand. */
    const innerAt = (D: number, s: Station) => { const d = tiers(D, s).Ds; const x = 5 + (DECK_H + 8.9 - h0) / rake; return Math.min(d, lerp(Math.max(D - 22, x), x, gateK(s))); }; // round the gate it runs right in, to a low curved wall far under the rows (2022 aerial)
    if (deckW) {
      if (SET) add('bleachers', ribbon(bl, (D, s) => [[D - deckAt(s) + 0.2, WKs(D, s) - 0.12], [D + 0.2, WKs(D, s) - 0.12]], [10, 10]), concreteMat('#b4b0a5'));
      else {
        add('bleachers', ribbon(bl, (D, s) => [[innerAt(D, s), topH(D, s) - 0.12], [D - 1, topH(D, s) - 0.12]], [10, 10]), concreteMat('#c3cbd1'));
        // its underside (its gray and depth an assumption): without it the deck cast no shade and vanished from below
        add('bleachers', ribbon(bl, (D, s) => [[D - 1, topH(D, s) - 1.1], [innerAt(D, s), topH(D, s) - 1.1]], [10, 10]), concreteMat('#8d9089'));
      }
      if (year >= 2015) {
        // brick to 13 ft under a clay-tile coping; above it the decks overhang behind green steel fascias (2016, 2018 photographs)
        const fb = (D: number, s: Station) => Math.max(14.2, topH(D, s) - 2.6);
        for (const run of walled) {
          add('bleachers', ribbon(run, D => [[D - 1.8, 13.2], [D - 0.5, 13.2], [D - 0.5, 0]], [8, 8]), outerMat);
          add('bleachers', ribbon(run, D => [[D - 1.9, 13.2], [D - 1.15, 13.8], [D - 0.3, 13.2], [D - 0.3, 12.9]], [3, 3]), sharedMat('blCoping', () => mat({ map: T.tileTexture('#6e4a40' /* dull brown from the roofs across Sheffield, 2024 */), roughness: 0.8 })));
          add('bleachers', ribbon(run, D => [[D - 0.5, 0], [D - 0.35, 0], [D - 0.35, 1.5], [D - 0.5, 1.5]], [8, 8], true), concreteMat('#c9c3b4'), { cast: false });
        }
        add('bleachers', ribbon(bl, (D, s) => [[D - 2.4, 13.2], [D - 2.4, fb(D, s)]], [10, 10]), sharedMat('blDarkIn', () => new THREE.MeshStandardMaterial({ color: 0x1a2020, roughness: 1, side: THREE.DoubleSide })), { cast: false });
        // the deck's floor runs out level to the girder's top edge, with no curb (rooftop-view-sheffield-2024.jpg)
        add('bleachers', ribbon(bl, (D, s) => [[D - 1, topH(D, s) - 0.12], [D, topH(D, s) - 0.12], [D, fb(D, s)], [D - 2.4, fb(D, s)]], [16, 4]), girder15());
        // The rail over the fascia is filled with a woven steel mesh between posts about 4-5 ft apart, and the overhang's
        // underside carries round downlights about every 20 ft (2016 Waveland photograph,
        // research/img/p2/streetwalls/2016_waveland_wall_lf_videoboard_IMG2281.jpg; 2018 Sheffield photograph,
        // 2018_sheffield_cantilever_rf_board_back.jpg)
        add('bleachers', ribbon(bl, (D, s) => [[D - 0.2, topH(D, s) - 0.1], [D - 0.2, topH(D, s) + 3.6]], [4.5, 3.7]), alphaMat('rail-gm', T.meshRailTexture('#4c6a60')), { cast: false });
        const dl: THREE.BufferGeometry[] = [];
        for (const run of walled) {
          let next = 8, acc = 0;
          for (let i = 0; i < run.length; i++) {
            if (i > 0) acc += dist(run[i - 1].b, run[i].b);
            if (acc < next) continue; next = acc + 20;
            const s = run[i], { D, dir } = sdir(s), d = D - 1.2, g = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 10);
            g.translate(s.a[0] + dir[0] * d, fb(D, s) - 0.15, -(s.a[1] + dir[1] * d)); dl.push(g);
          }
        }
        if (dl.length) add('bleachers', mergeGeometries(dl)!, sharedMat('blDownlight', () => nightGlow(mat({ color: 0xe9e6dc, roughness: 0.4, emissive: 0xfff2d8, emissiveIntensity: 0.1 }), 0.1, 2.2)), { cast: false });
      } else {
        // 2006-14 (2006 Waveland and 2007 Sheffield photographs; research/catalog/streetwalls.md 1b): orange-red brick about
        // 14 ft high on a pale base course about 1 ft high, its face about 1 ft outside the 1923 line; the walkway deck
        // cantilevers about 8 ft beyond it on tapered brackets (bleacherStreet.ts), under a pale soffit, behind a dark green
        // plate-girder fascia about 3.5 ft deep with stiffeners about every 4 ft, and a green pipe rail with mesh infill.
        const W = (D: number) => D - SET, WT = 14, fasciaM = sharedMat('blGirder', () => mat({ map: T.canvasTex('girderFascia', 64, 56, (c, w, h) => {
          c.fillStyle = '#1f3a34'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.07)'; c.fillRect(0, 0, w, 5); c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(0, h - 5, w, 5);
          c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(w - 5, 0, 5, h); c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(w - 9, 0, 4, h); }), roughness: 0.6, metalness: 0.3 }));
        for (const run of walled) {
          add('bleachers', ribbon(run, D => [[W(D) - 1.2, WT], [W(D), WT], [W(D), 1]], [8, 8]), outerMat);
          add('bleachers', ribbon(run, D => [[W(D) + 0.15, 1], [W(D) + 0.15, 0]], [8, 8]), concreteMat('#c9c3b4'), { cast: false });
        }
        add('bleachers', ribbon(bl, (D, s) => [[W(D) - 1.2, WT], [W(D) - 1.2, WKs(D, s) - 1]], [10, 10]), sharedMat('blDarkIn', () => new THREE.MeshStandardMaterial({ color: 0x1a2020, roughness: 1, side: THREE.DoubleSide })), { cast: false });
        add('bleachers', ribbon(bl, (D, s) => [[W(D) - 1.2, WKs(D, s) - 1], [D + 0.2, WKs(D, s) - 1]], [10, 10], true), soffitM, { cast: false });
        add('bleachers', ribbon(bl, (D, s) => [[D + 0.2, WKs(D, s)], [D + 0.5, WKs(D, s)], [D + 0.5, WKs(D, s) - 3.5], [D + 0.2, WKs(D, s) - 3.5]], [4, 3.5]), fasciaM);
        add('bleachers', ribbon(bl, (D, s) => [[D + 0.35, WKs(D, s)], [D + 0.35, WKs(D, s) + 3.5]], [8, 3.5]), greenRail, { cast: false });
        add('bleachers', ribbon(bl, (D, s) => [[D + 0.3, WKs(D, s)], [D + 0.3, WKs(D, s) + 3.3]], [1.5, 1.5]), alphaMat('blMesh', T.chainLinkTexture('#2a3d34', 0.85)), { cast: false });
        // the back of the top rows where they stand above the walkway (2007 photograph: open framing above the rail)
        add('bleachers', ribbon(bl, (D, s) => { const a = WKs(D, s), b = topH(D, s); return [[D - deckAt(s) + 0.1, Math.min(a, b)], [D - deckAt(s) + 0.1, Math.max(a, b) + 0.01]]; }, [12, 12]), backSteel);
      }
      // Behind the centre-field upper tier. 2015: stacked galleries hung off the back of the seats, each with a green fascia and rail
      // (2018 photograph of the gate). 2006-14: the raked underside of the tier, open to the street (2012 photograph).
      /** 2015 on, the street side above the lower deck: a green plate girder and a mesh rail at the edge of what stands over it, on posts,
       *  the space below open to a dark back wall; round the gate pale posts and a pale girder instead, under a taller screen (2022
       *  aerial; 2024 photograph across Sheffield; 2021 photograph of the gate at dusk). */
      const girderM = girder15();
      const backs2015 = (run: Station[]) => {
        const Ds = (D: number, s: Station) => tiers(D, s).Ds, pale = steelMat(0xc6c6bd), meshM = alphaMat('rail-gm', T.meshRailTexture('#4c6a60'));
        // chain-link on green posts round the top of the center stand, dense enough to read as a green veil from the air (2022 aerial; undated later photograph from the gate)
        const screenM = alphaMat('rail-screen', T.canvasTex('railScreen', 256, 340, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(30,70,52,0.34)'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(34,78,58,0.6)'; c.lineWidth = 1.5; for (let k = -h; k < w + h; k += 14) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + h, h); c.moveTo(k, h); c.lineTo(k + h, 0); c.stroke(); } c.fillStyle = '#2f5a45'; c.fillRect(0, 0, w, 9); c.fillRect(0, h - 8, w, 8); c.fillRect(0, 0, 10, h); }), { alphaTest: 0.02 });
        add('bleachers', ribbon(run, (D, s) => [[innerAt(D, s), rowsAt(D, s, innerAt(D, s)) - 0.2], [innerAt(D, s), topH(D, s) - 0.2]], [12, 12]), sharedMat('blVoid', () => new THREE.MeshStandardMaterial({ color: 0x8d9089, map: T.concreteDetail('#d8d6cf', 'soffit'), roughness: 0.95, side: THREE.DoubleSide })));
        for (const [sub, round] of [...splitRuns(run, s => gateK(s) < 0.2).map(r => [r, false] as const), ...splitRuns(run, s => gateK(s) >= 0.2).map(r => [r, true] as const)]) {
          const g0 = round ? 1.1 : 2.4, hF = round ? 6 : 3.6;
          add('bleachers', ribbon(sub, (D, s) => { const d = Ds(D, s), t = seatTop(D, s); return [[d - 0.6, t - 0.1], [d + 0.35, t - 0.1], [d + 0.35, t - g0], [d - 0.6, t - g0]]; }, [16, 4]), girderM);
          if (round) add('bleachers', ribbon(sub, (D, s) => { const d = Ds(D, s), t = seatTop(D, s); return [[d + 0.1, t - 1.1], [d + 0.1, t - 3.3], [d - 0.8, t - 3.3]]; }, [10, 10]), pale);
          add('bleachers', ribbon(sub, (D, s) => [[Ds(D, s) + 0.15, seatTop(D, s)], [Ds(D, s) + 0.15, seatTop(D, s) + hF]], [4.5, hF]), round ? screenM : meshM, { cast: false });
          const posts: THREE.BufferGeometry[] = [], gap = round ? 20 : 25; let acc = gap / 2;
          const beam = (a: THREE.Vector3, b: THREE.Vector3, w: number) => { const g = new THREE.BoxGeometry(w, a.distanceTo(b), w); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); posts.push(g); };
          for (let i = 1; i < sub.length; i++) {
            const s = sub[i], { D, dir } = sdir(s), t = seatTop(D, s), y0 = topH(D, s), y1 = round ? t - 3.2 : t + 3.7; acc += dist(sub[i - 1].b, s.b);
            if (acc < gap || y1 - y0 < 6 || (!round && t > 32.5)) continue; acc = 0; // (the green posts stop where the rim starts to climb)
            const d = Ds(D, s) - 0.35, w = round ? 1.2 : 1.7, p = new THREE.BoxGeometry(w, y1 - y0, w); p.rotateY(op.yaw(sOf(s))); p.translate(s.a[0] + dir[0] * d, (y0 + y1) / 2, -(s.a[1] + dir[1] * d)); posts.push(p);
            if (round) { // knee braces at the head, a second row 16 ft in and a beam between the two (2022 aerial)
              const at = (x: number, side: number, y: number) => new THREE.Vector3(s.a[0] + dir[0] * x - dir[1] * side, y, -(s.a[1] + dir[1] * x + dir[0] * side)), d2 = d - 16, y2 = rowsAt(D, s, d2) - 1.6;
              for (const k of [-1, 1]) { const e = sub[Math.min(sub.length - 1, Math.max(0, i + k))], dy = (seatTop(sdir(e).D, e) - t) / Math.max(1, dist(e.b, s.b)); beam(at(d, 0, y1 - 5), at(d, k * 4, y1 - 0.6 + Math.min(0, dy * 4)), 0.6); }
              beam(at(d, 0, y1 - 5.5), at(d - 5, 0, lerp(y1, y2, 5 / 16) - 0.6), 0.7); beam(at(d, 0, y1 - 0.5), at(d2, 0, y2 - 0.5), 1);
              if (y2 - y0 > 6) beam(at(d2, 0, y0), at(d2, 0, y2), 1.1);
            }
          }
          if (posts.length) add('bleachers', mergeGeometries(posts)!, round ? pale : steelMat(0x8ca393));
        }
      };
      for (const run of splitRuns(bl, s => seated(s) && seatTop(dist(s.a, s.b), s) > topH(dist(s.a, s.b), s) + 1)) {
        const back = (D: number, s: Station) => tiers(D, s).Ds;
        if (year < 2015) add('bleachers', ribbon(run, (D, s) => [[back(D, s), seatTop(D, s)], [back(D, s), seatTop(D, s) + 3.6]], [6, 3.6]), greenRail, { cast: false });
        if (year >= 2015) backs2015(run);
        else {
          // open steel under the raked rows (2012 photograph at Waveland and Sheffield): pale stringers and cross members, dark between
          const frameM = sharedMat('blUnderFrame', () => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8, metalness: 0.2, map: T.canvasTex('blUnderFrameTex', 256, 256, (c, w, h) => {
            c.fillStyle = '#2c302e'; c.fillRect(0, 0, w, h); c.fillStyle = '#4a4f4b'; for (let y = 0; y < h; y += h / 4) c.fillRect(0, y, w, h / 10);
            c.fillStyle = '#c9cbc4'; c.fillRect(w * 0.45, 0, w * 0.08, h); c.fillRect(0, 0, w, h * 0.04);
            c.strokeStyle = '#b9bbb4'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, h); c.lineTo(w * 0.45, h * 0.05); c.moveTo(w * 0.53, h * 0.05); c.lineTo(w, h); c.stroke();
          }) }));
          add('bleachers', ribbon(run, (D, s) => { const t = tiers(D, s); return [[t.dM + 4, t.hM - 1.4], [t.Ds, seatTop(D, s) - 1.4], [t.Ds, seatTop(D, s)]]; }, [10, 10], true), frameM);
        }
      }
    } else {
      // One-storey brick wall. Above it the stand is open to the street (1977 photograph on Waveland just west of the scoreboard,
      // research/img/p2/scoreboard/1977_end_sheffield_wall_winflag.jpg despite its name: the board's NATIONAL end is nearest and
      // the wall runs away toward it; 2003 photograph from the L, 2003_back_from_L_train_crop.jpg): the concrete rim of the top
      // row on pale steel posts and knee braces, the grey underside of the seating between them, and chain-link on posts along
      // the rim, about 8 ft in 1977 and about 6 ft c.2000 (research/img/p2/scoreboard/2000c_front_oblique_waveland_wall.jpg),
      // both on Waveland near the board: drawn 7 ft. Sheffield is not photographed from the street before 2006 and is assumed
      // to match. No street-level photograph before 1977: that state is held back to 1937 as an assumption.
      const tall = (s: Station) => topH(dist(s.a, s.b), s) > BRK + 1;
      const wallTop = (D: number, s: Station) => (tall(s) ? BRK : Math.max(topH(D, s) + 3.5, BRK));
      for (const run of walled) for (const [sub, m] of [...splitRuns(run, isBrick).map(r => [r, outerMat] as const), ...splitRuns(run, s => !isBrick(s)).map(r => [r, oldConcM] as const)]) add('bleachers', ribbon(sub, (D, s) => { const t = topH(D, s), bh = wallTop(D, s); return [[D - 1.2, Math.min(t, bh)], [D - 1.2, bh], [D, bh], [D, 0]]; }, [8, 8]), m);
      const rimH = (D: number, s: Station) => Math.max(BRK + 0.2, topH(D, s));
      const onWaveland = (s: Station) => sOf(s) < sGate;
      // the tall screen on the Waveland wall: a chain-link net about 20 ft above the wall top on steel posts with rails, seen in a
      // 1978 photograph of the left-field corner (public/photos/left-field-rooftops-1978.jpg) and about 2000, where it stands on the
      // brick half and ends some way short of the scoreboard, a 6 ft fence running on from it (2000c_front_oblique_waveland_wall.jpg,
      // right edge). Not in the 1951 aerial, so it went up between 1952 and 1978: it is drawn from 1978, the first photograph. It runs
      // from the left-field end; its east end, 150 ft short of the corner gate (25 ft onto the brick), is an assumption.
      const SCREEN_TO = 150, screen = (s: Station) => year >= 1978 && onWaveland(s) && sGate - sOf(s) > SCREEN_TO;
      const rimM = concreteMat('#a7a399', 0.95);
      const frameM = alphaMat('blBackFrame', T.canvasTex('blBackFrameTex', 256, 256, (c, w, h) => {
        // one bay (9 ft) by 8 ft, drawn upside down: the ribbon runs down from the rim, and v = 0 lands on the bottom row
        c.clearRect(0, 0, w, h); c.fillStyle = '#c4c6bf'; c.strokeStyle = '#c4c6bf';
        c.fillRect(w * 0.46, 0, w * 0.08, h); // post
        c.fillRect(0, h * 0.94, w, h * 0.06); // girt under the rim
        c.lineWidth = 9; c.beginPath(); c.moveTo(w * 0.5, h * 0.56); c.lineTo(w * 0.2, h * 0.95); c.moveTo(w * 0.5, h * 0.56); c.lineTo(w * 0.8, h * 0.95); c.stroke(); // knee braces
        c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(w * 0.52, 0, w * 0.02, h);
      }), { roughness: 0.7, metalness: 0.3, depthWrite: true });
      const fenceTex = (key: string, rails: number[]) => T.canvasTex(key, 160, 256, (c, w, h) => {
        // one 10 ft bay: galvanised mesh, a post at the left, rails (fractions of the height from the top)
        c.clearRect(0, 0, w, h); c.globalAlpha = 0.85; c.strokeStyle = '#9da19e'; c.lineWidth = 1.6;
        for (let i = -16; i < 26; i++) { c.beginPath(); c.moveTo(i * 10, 0); c.lineTo(i * 10 + h, h); c.stroke(); c.beginPath(); c.moveTo(i * 10, 0); c.lineTo(i * 10 - h, h); c.stroke(); }
        c.globalAlpha = 1; c.fillStyle = '#7e8380'; c.fillRect(0, 0, 7, h);
        for (const r of rails) c.fillRect(0, Math.min(h - 6, r * h), w, 6);
      });
      for (const run of splitRuns(bl, tall)) {
        // rim beam: the back edge of the top row, its face and underside
        add('bleachers', ribbon(run, (D, s) => { const t = rimH(D, s); return [[D - 4, t - 0.12], [D - 0.6, t - 0.12], [D - 0.6, t - 1.7], [D - 4, t - 1.7]]; }, [10, 10]), rimM);
        // posts and knee braces between the wall top and the rim, set back a little from the face of the wall
        add('bleachers', ribbon(run, (D, s) => [[D - 1.8, rimH(D, s) - 1.7], [D - 1.8, BRK]], [9, 8]), frameM, { cast: false });
      }
      // Inside the open frame of the centre-field corner, about level with the wall top: the curved cream outer wall of the
      // entrance ramps, about 10 ft high (2003 photograph from the L; research/catalog/scoreboard.md 4.1). The photograph shows it
      // across the corner gable, about 45 ft either side of the gate (scaled, +/- 10 ft); on Waveland west of the board the 1977
      // and c.2000 photographs show only a dark gap under the rim, so it stops there. Only where the underside of the rows clears it.
      const underAt = (D: number, s: Station, x: number) => { const p = prof(D, s); for (let i = 1; i < p.length; i++) if (x <= p[i][0]) return lerp(p[i - 1][1], p[i][1], (x - p[i - 1][0]) / Math.max(1e-3, p[i][0] - p[i - 1][0])) - 0.9; return p[p.length - 1][1] - 0.9; };
      for (const run of splitRuns(bl, s => { const D = dist(s.a, s.b); return tall(s) && Math.abs(sOf(s) - sGate) < 45 && underAt(D, s, D - 8) > BRK + 11; }))
        add('bleachers', ribbon(run, D => [[D - 8, BRK + 10], [D - 8, BRK]], [10, 10]), concreteMat('#aaa395', 0.95));
      // chain-link along the rim, except where the tall screen stands in front of it
      for (const run of splitRuns(bl, s => tall(s) && !screen(s)))
        add('bleachers', ribbon(run, (D, s) => [[D - 0.7, rimH(D, s)], [D - 0.7, rimH(D, s) + 7]], [10, 7]), alphaMat('blRimFence', fenceTex('blRimFenceTex', [0]), { roughness: 0.5, metalness: 0.4 }), { cast: false });
      for (const run of splitRuns(bl, screen))
        add('bleachers', ribbon(run, (D, s) => [[D - 0.5, wallTop(D, s)], [D - 0.5, wallTop(D, s) + 20]], [10, 20]), alphaMat('blScreen', fenceTex('blScreenTex', [0, 0.5, 0.97]), { roughness: 0.5, metalness: 0.4 }), { cast: false });
    }
    // what stands on the street line: the corner gate, wagon gates, piers, signs
    bleacherStreet(park, { year, op, sGate, gate, gated, lf, brickHalf: 175, lfBoardS: year >= 2015 ? op.nearest([150, 372]) : -1, topH: (s: Station) => topH(dist(s.a, s.b), s),
      set: SET, walk: (sd: number) => { const i = op.cum.findIndex(c => c >= sd), st0 = bl[i < 0 ? bl.length - 1 : i]; return WKs(dist(st0.a, st0.b), st0); },
      wallOut: (sd: number) => { const i = op.cum.findIndex(c => c >= sd), st0 = bl[i < 0 ? bl.length - 1 : i], { D, dir } = sdir(st0), p0 = op.pos(sd, 0, 0), p1 = op.pos(sd, 1, 0), d = D - SET;
        return (st0.a[0] + dir[0] * d - p0.x) * (p1.x - p0.x) + (-(st0.a[1] + dir[1] * d) - p0.z) * (p1.z - p0.z); },
      rim: (sd: number) => { const i = op.cum.findIndex(c => c >= sd), s = bl[i < 0 ? bl.length - 1 : i], D = dist(s.a, s.b); return { in: D - tiers(D, s).Ds, top: seatTop(D, s) }; }, brick: outerMat, soffit: soffitM, steel, add, ribbon });
    if (year >= 2015) { // the drink rail under the board, a grey beam at chest height on thin posts, and the people along it, two deep
      const at = (D: number, s: Station, back: number) => { const u = upD(D, s), d = u.d - back; return [d, lerp(RIB1 - 0.6, u.y, (d - dRib - 2) / (u.d - dRib - 2))] as P2; }, railM = steelMat(0x6f7774);
      for (const run of splitRuns(bl, s => stand(s) > 0)) {
        add('bleachers', ribbon(run, (D, s) => { const [d, y] = at(D, s, 4.6); return [[d, y + 3], [d, y + 3.6], [d + 1, y + 3.6], [d + 1, y + 3], [d, y + 3]]; }, [8, 8]), railM);
        let acc = 0;
        run.forEach((s, i) => { if (!i) return; const o = run[i - 1], L = dist(lerp2(o.a, o.b, 0.8), lerp2(s.a, s.b, 0.8)); acc += L;
          for (; acc >= 1.9; acc -= 1.9) { const k = Math.min(1, acc / L), p = { ...s, a: lerp2(s.a, o.a, k), b: lerp2(s.b, o.b, k) } as Station, { D, dir } = sdir(p), face = Math.atan2(-dir[0], dir[1]);
            for (const row of [0, 1]) { const h = hash(i * 3.3 + acc * 7.1 + row * 5.7), [d, y] = at(D, p, 2.7 - row * 1.9 + h * 0.5); if (h < (row ? 0.4 : 0.78)) crowd.seat(p.a[0] + dir[0] * d, y + 2.95, -(p.a[1] + dir[1] * d), face + (hash(h * 7.9) - 0.5) * 0.9, hash(h * 91.3 + i), 0.9, true); } } });
      }
      crowd.flush(park, 'bleachers');
    }
    // people on the decks since 2015: at the back of the rows watching the game, and about the lower deck (2024 photograph across
    // Sheffield; how many is scaled from it, about one every 5 ft of rail, for a full house)
    if (year >= 2015) {
      let acc = 0;
      bl.forEach((s, i) => { if (!i || !seated(s)) return; acc += dist(bl[i - 1].b, s.b);
        const { D, dir } = sdir(s), t = tiers(D, s), face = Math.atan2(-dir[0], dir[1]), put = (d: number, y: number, h: number, turn: number) => crowd.seat(s.a[0] + dir[0] * d, y + 2.95, -(s.a[1] + dir[1] * d), face + turn, h, 0.9, true);
        for (; acc >= 5; acc -= 5) { const h = hash(i * 3.71 + acc * 1.9 + year);
          if (gateK(s) < 0.1 && t.Ds - t.dM > 5 && h < 0.8) put(t.dM + 2 + hash(i * 5.3) * 2, t.hM, hash(i * 1.77 + acc), (hash(i * 7.9) - 0.5) * 0.7);
          const room = D - 2.5 - (Math.abs(sOf(s) - sGate) < 135 /* the food stand */ ? D - 18 : innerAt(D, s) + 1.5); if (hash(i * 2.3 + acc * 3.1) < 0.55 && room > 2) put(D - 2.5 - hash(i * 9.1 + acc) * room, topH(D, s), hash(i * 4.4 + acc * 0.7), hash(i * 6.1 + acc) * 6.28);
        } });
      crowd.flush(park, 'bleachers');
    }
    for (const s of [bl[0], bl[bl.length - 1]]) {
      const D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D], t = Math.max(topH(D, s), BRK - 3.5);
      const pts = ([[0, 0], [0, WALL], [D, t + 3.5], [D, 0]] as P2[]).map(p => V(s.a[0] + dir[0] * p[0], s.a[1] + dir[1] * p[0], p[1]));
      const g = new THREE.BufferGeometry().setFromPoints([pts[0], pts[1], pts[2], pts[0], pts[2], pts[3]]);
      g.computeVertexNormals(); add('bleachers', g, new THREE.MeshStandardMaterial({ color: 0x7a4a3a, side: THREE.DoubleSide, roughness: 1 }));
    }

    // 2016-25: big letters on dark green posts at the back of the walkway behind the left-field bleachers. Their place and height are
    // measured in the September 2025 photograph (public/photos/grandstand-after-game-2025.jpg: letters from 35 to 41.5 ft; the 2022
    // aerial puts them 4-7 ft further back). White lower-case serif "nuveen" on a tan frame in 2016 and 2017 (research/img/p2/park25/
    // ov_32795428898.jpg, ov_36070583260.jpg; research/catalog/park25.md 5.7), held to 2021; HORIZON in white capitals after a zigzag
    // mark in June 2022 (research/img/1988-2025/Wrigley_Field_in_line_with_home_plate.jpg), held for 2023; thin white "nUTRL" with an
    // umlaut, its n lower case, in September 2024 (research/img/measure/c27_3b_stand_lf_corner_3840.jpg) and 2025.
    if (year >= 2016) {
      const G = (e: number, n: number): P2 => [e * 0.9964 + n * 0.0842, -e * 0.0842 + n * 0.9964], N = 386, P = (e: number, y: number) => { const p = G(e, N); return [p[0], y, -p[1]]; };
      const word = year >= 2024 ? 'nutrl' : year >= 2022 ? 'horizon' : 'nuveen', [e0, e1, y0, y1] = word === 'nutrl' ? [-3, 24, 34.6, 42.6] : word === 'horizon' ? [-17, 32, 35, 41.5] : [-13, 29, 34, 42.5];
      const tex = T.canvasTex('lfLetters3' + word, 1024, Math.round(1024 * (y1 - y0) / (e1 - e0)), (g, w, h) => {
        g.clearRect(0, 0, w, h); g.fillStyle = g.strokeStyle = '#f6f4ee'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
        if (word === 'nuveen') { g.font = `700 ${h * 1.05}px Georgia, "Times New Roman", serif`; g.fillText(word, w / 2, h * 0.82, w - 40); g.fillStyle = '#b49a72'; g.fillRect(0, h * 0.86, w, h * 0.08); }
        else if (word === 'horizon') { g.lineWidth = h * 0.13; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(w * 0.02, h * 0.82); g.lineTo(w * 0.07, h * 0.24); g.lineTo(w * 0.105, h * 0.76); g.lineTo(w * 0.15, h * 0.2); g.stroke(); g.font = `800 ${h * 0.92}px Arial, Helvetica, sans-serif`; g.fillText('HORIZON', w * 0.59, h * 0.85, w * 0.79); }
        else { // drawn stroke by stroke: a tall round-topped n, U under its two dots, T, R and L, all one thin width
          const t = h * 0.1, b = h * 0.94, c = h * 0.27; g.lineWidth = t; g.lineCap = 'butt'; g.lineJoin = 'miter';
          const go = (f: () => void) => { g.beginPath(); f(); g.stroke(); }, X = (k: number) => k * w;
          go(() => { g.moveTo(X(0.03), b); g.lineTo(X(0.03), c); }); go(() => { g.moveTo(X(0.03), c + h * 0.26); g.bezierCurveTo(X(0.05), c - h * 0.06, X(0.17), c - h * 0.06, X(0.17), c + h * 0.26); g.lineTo(X(0.17), b); });
          go(() => { g.moveTo(X(0.25), c); g.lineTo(X(0.25), b - h * 0.24); g.bezierCurveTo(X(0.25), b + h * 0.03, X(0.40), b + h * 0.03, X(0.40), b - h * 0.24); g.lineTo(X(0.40), c); });
          for (const k of [0.295, 0.355]) { g.beginPath(); g.arc(X(k), h * 0.12, t * 0.6, 0, 7); g.fill(); }
          go(() => { g.moveTo(X(0.45), c + t / 2); g.lineTo(X(0.63), c + t / 2); }); go(() => { g.moveTo(X(0.54), c); g.lineTo(X(0.54), b); });
          go(() => { g.moveTo(X(0.68), b); g.lineTo(X(0.68), c + t / 2); g.lineTo(X(0.77), c + t / 2); g.bezierCurveTo(X(0.84), c + t / 2, X(0.84), h * 0.66, X(0.77), h * 0.66); g.lineTo(X(0.68), h * 0.66); }); go(() => { g.moveTo(X(0.765), h * 0.66); g.lineTo(X(0.825), b); });
          go(() => { g.moveTo(X(0.88), c); g.lineTo(X(0.88), b - t / 2); g.lineTo(X(0.985), b - t / 2); });
        }
      }, false);
      const q = new QuadList(); q.quad(P(e0, y0), P(e1, y0), P(e1, y1), P(e0, y1), 0, 1, 0, 1); const lg = q.build()!;
      add('bleachers', lg, sharedMat('lfLettersF' + word, () => new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.4, side: THREE.FrontSide, roughness: 0.7 })), { cast: false });
      add('bleachers', lg, sharedMat('lfLettersB' + word, () => new THREE.MeshStandardMaterial({ map: tex, color: 0x3a3c3a, alphaTest: 0.4, side: THREE.BackSide, roughness: 0.8 })), { cast: false });
      // the frame: three posts from the walkway's floor, a beam under the letters and one over them
      const parts: THREE.BufferGeometry[] = [], post = (e: number, n: number, y: number, w: number, h: number) => { const g = new THREE.BoxGeometry(w, h, 0.45), p = G(e, n); g.rotateY(-0.0843); g.translate(p[0], y, -p[1]); parts.push(g); };
      for (const e of [-18, 7.5, 33]) post(e, N + 0.5, (19.9 + y1 + 0.3) / 2, 0.6, y1 + 0.3 - 19.9); for (const y of [y0 - 0.1, y1 + 0.2]) post(7.5, N + 0.5, y, 51, 0.35);
      add('bleachers', mergeGeometries(parts)!, sharedMat('lfLetterFrame', () => mat({ color: 0x24402f, roughness: 0.6, metalness: 0.3 })));
    }
    // ---- scoreboard: 27 x 75 ft, on a steel frame behind the top row (bottom about 60 ft above the field: 59-61 by the
    // horizon method in photographs from the seats, higher still in the 2022 drone views) ----
    {
      const n: P2 = [-0.76, -0.65];
      const face = Math.atan2(n[0], -n[1]), sb = buildScoreboard(year, o, steel, chalk, face); sb.position.copy(V(board[0], board[1], 0)); sb.rotation.y = face;
      park.add(sb);
    }
  }

  // ---- video boards (2015) ----------------------------------------------------------------------
  if (year >= 2015) {
    const vb = (feat: string, a: P2, b: P2, h: number, y0: number, kind: 'lf' | 'rf') => {
      const c = lerp2(a, b, 0.5), w = dist(a, b);
      const g = new THREE.Group(); g.position.copy(V(c[0], c[1], 0));
      const dir = new THREE.Vector3(b[0] - a[0], 0, -(b[1] - a[1])).normalize();
      g.rotation.y = Math.atan2(-dir.z, dir.x);
      // The body: light grey panels in a dark steel grid, about 14 ft deep with the two rear corners cut off at 45 degrees, a flat
      // roof, and a near-black screened base down to the deck (2022 aerials Wrigley_Field_S.jpg and Wrigley_Field_in_line_with_
      // home_plate.jpg). In left its rear stands over the street wall, so the depth runs toward the field.
      const F = kind === 'lf' ? 6 : 0, zF = F + 2.4, zR = zF - 14.5, CH = 6, rowsN = 4;
      const plan: [number, number, number][] = [[w / 2, zF, 1], [w / 2, zR + CH, 1], [w / 2 - CH, zR, kind === 'lf' ? 3 : 5], [-w / 2 + CH, zR, 1], [-w / 2, zR + CH, 1], [-w / 2, zF, 0]]; // x, z, panels to the next corner
      const wrap = (y1: number, y2: number, inset: number, rows: number) => { const q = new QuadList(); for (let k = 0; k < 5; k++) { const [x0, z0, n] = plan[k], [x1, z1] = plan[k + 1], sx = 1 - 2 * inset / w; q.quad([x0 * sx, y1, z0], [x1 * sx, y1, z1], [x1 * sx, y2, z1], [x0 * sx, y2, z0], 0, n, 0, rows); } return q.build()!; };
      const lidS = new THREE.Shape(plan.map(([x, z]) => new THREE.Vector2(x, -z))), lid = new THREE.ShapeGeometry(lidS); lid.rotateX(-Math.PI / 2); lid.translate(0, y0 + h, 0);
      // on the left-field board the panels hang about 8 ft below the screen, four rows of them, three to the long side (2022 aerials)
      const yb0 = kind === 'lf' ? y0 - 8 : y0, back = new THREE.Mesh(wrap(yb0, y0 + h, 0, rowsN), sharedMat('vbPanel', () => mat({ side: THREE.DoubleSide, map: T.canvasTex('vbPanelTex', 128, 128, (c, w, h) => {
        c.fillStyle = '#8f9593'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.07)'; c.fillRect(8, 8, w / 2 - 8, h - 16); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(w / 2, 6, 2, h - 12);
        c.fillStyle = '#26332d'; c.fillRect(0, 0, 5, h); c.fillRect(w - 5, 0, 5, h); c.fillRect(0, 0, w, 7); c.fillRect(0, h - 7, w, 7); }), roughness: 0.6, metalness: 0.3 })));
      const base = new THREE.Mesh(wrap(18, yb0, 1.5, 1), sharedMat('vbBase2', () => mat({ side: THREE.DoubleSide, roughness: 0.6, map: T.canvasTex('vbBaseTex', 256, 128, (c, w, h) => {
        c.fillStyle = '#1c2624'; c.fillRect(0, 0, w, h); c.fillStyle = '#36453f'; for (let i = 0; i < 8; i++) c.fillRect(i * w / 8, 0, 4, h); for (const y of [0, 0.5, 0.78]) c.fillRect(0, y * h, w, 4); }) })));
      const lidM = new THREE.Mesh(lid, sharedMat('vbLid', () => mat({ color: 0x6d716f, roughness: 0.9 }))); g.add(base, lidM);
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, h + 0.6, 5), steelMat(0x1f4a36)); bezel.position.set(0, y0 + h / 2, F + 0.4);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(w - 3, h - 3), new THREE.MeshBasicMaterial({ color: BOARD_GAIN, map: T.videoBoardTexture(kind, year), toneMapped: false })); scr.position.set(0, y0 + h / 2, F + 3.05);
      scr.userData.win = winExtra(scr, () => { const m = new THREE.Mesh(scr.geometry, new THREE.MeshBasicMaterial({ color: BOARD_GAIN, map: winBoardTexture(), toneMapped: false })); m.position.z = 0.06; return m; });
      g.add(back, bezel, scr);
      { // the sponsor's name in channel letters standing on a steel frame on the top edge (2015, 2016, 2018, 2024 photographs):
        // left, WINTRUST in blue serif capitals with white returns, centred, about 48 ft wide; right, the red Budweiser script
        // across nearly the whole board (about 66 ft, capital B about 9.7 ft) with 1.5 ft clear under it
        const lf = kind === 'lf', CW = 1024, CH = lf ? 256 : 192, sw = lf ? 62 : w - 2, sh2 = sw * CH / CW, base = CH * 0.8;
        const draw = (c: CanvasRenderingContext2D, fill: string, stroke: string) => { c.clearRect(0, 0, CW, CH); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
          if (lf) { c.font = '700 196px Georgia, "Times New Roman", serif'; c.lineWidth = 10; c.strokeStyle = stroke; c.strokeText('WINTRUST', CW / 2, base, CW * 0.78); c.fillStyle = fill; c.fillText('WINTRUST', CW / 2, base, CW * 0.78); }
          else { c.font = 'italic 700 200px Georgia, "Times New Roman", serif'; if (stroke) { c.lineWidth = 6; c.strokeStyle = stroke; c.strokeText('Budweiser', CW / 2, base, CW * 0.9); } c.fillStyle = fill; c.fillText('Budweiser', CW / 2, base, CW * 0.9); } };
        const tex = T.canvasTex('vbTop2' + kind, CW, CH, c => draw(c, lf ? '#22408a' : '#c8102e', lf ? '#f2f2ee' : ''), false);
        const rTex = T.canvasTex('vbTop2r' + kind, CW, CH, c => draw(c, lf ? '#e6e8ea' : '#d2515f', lf ? '#e6e8ea' : ''), false);
        const face = sharedMat('vbTopF2' + kind, () => nightGlow(new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.08, alphaTest: 0.45, roughness: 0.45 }), 0.08, 1.3));
        const ret = sharedMat('vbTopR2' + kind, () => new THREE.MeshStandardMaterial({ map: rTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.55, metalness: 0.2 }));
        const backM = sharedMat('vbTopB2' + kind, () => new THREE.MeshStandardMaterial({ map: rTex, color: 0x3a3d40, alphaTest: 0.45, roughness: 0.7, metalness: 0.3 }));
        const top = y0 + h + 0.3, ft = sh2 / CH, yb = top + 1.6, zf = F + 1.2, pg = new THREE.PlaneGeometry(sw, sh2);
        const yP = yb + base * ft - sh2 / 2; // the plane's centre, so the baseline sits 1.6 ft over the board
        for (let k = 0; k <= 6; k++) { const m = new THREE.Mesh(pg, k === 0 ? face : k === 6 ? backM : ret); m.position.set(0, yP, zf - k * 0.17); if (k === 6) m.rotation.y = Math.PI; m.userData.noCast = k > 0 && k < 6; g.add(m); }
        // the frame behind the letters: two rails and posts down to the board
        const capH = (lf ? 196 : 200) * 0.7 * ft, fw = lf ? 50 : sw * 0.9;
        for (const yy of [yb + 0.4, yb + capH * 0.62]) { const bar = new THREE.Mesh(new THREE.BoxGeometry(fw, 0.5, 0.5), steelMat(0x2a2f2c)); bar.position.set(0, yy, zf - 1.5); g.add(bar); }
        const nP = lf ? 6 : 7; for (let q = 0; q < nP; q++) { const x = -fw / 2 + 1 + q * (fw - 2) / (nP - 1), ph = yb + capH * 0.62 - top + 0.3; const p = new THREE.Mesh(new THREE.BoxGeometry(0.45, ph, 0.45), steelMat(0x2a2f2c)); p.position.set(x, top + ph / 2, zf - 1.5); g.add(p); }
      }
      for (const x of [-w / 2 + 6, -w / 6, w / 6, w / 2 - 6]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(2, y0 - 16, 2), steel); leg.position.set(x, (y0 + 16) / 2, F - 1); g.add(leg); }
      for (const x of [-w / 3, 0, w / 3]) for (const sg of [-1, 1]) { const L = Math.hypot(w / 3 - 6, y0 - 22); const br = new THREE.Mesh(new THREE.BoxGeometry(L, 0.7, 0.7), steel); br.position.set(x, (y0 + 20) / 2, F - 1); br.rotation.z = sg * Math.atan2(y0 - 22, w / 3 - 6); g.add(br); }
      const toHome = V(0, 0).sub(g.position); if (toHome.dot(new THREE.Vector3(0, 0, 1).applyEuler(g.rotation)) < 0) g.rotation.y += Math.PI;
      if (kind === 'lf') { // a tall louvred speaker stack, four modules, at the centre-field end (2024 photograph)
        const xb = new THREE.Vector3(1, 0, 0).applyEuler(g.rotation).dot(V(b[0], b[1]).sub(g.position)) > 0 ? 1 : -1;
        const spM = sharedMat('speaker', () => mat({ map: T.canvasTex('louvre', 64, 128, (c, cw, ch) => { c.fillStyle = '#b9bcbc'; c.fillRect(0, 0, cw, ch); c.fillStyle = '#5d6264'; for (let y = 4; y < ch; y += 8) c.fillRect(3, y, cw - 6, 3); c.fillStyle = '#2b3033'; c.fillRect(0, 0, cw, 2); }), roughness: 0.6, metalness: 0.3 }));
        for (let k = 0; k < 4; k++) { const bxm = new THREE.Mesh(new THREE.BoxGeometry(5, h / 4 - 0.4, 6), spM); bxm.position.set(xb * (w / 2 + 2.8), y0 + h / 8 + k * h / 4, F + 0.5); g.add(bxm); }
      }
      g.traverse(m => { if ((m as THREE.Mesh).isMesh) { m.userData.feature = feat; m.castShadow = !m.userData.noCast; } });
      park.add(g);
    };
    vb('videoLF', [133, 373.5], [227, 365.5], 42, 44, 'lf'); // inside the Waveland wall, standing on the concourse
    vb('videoRF', [377, 79], [374, 3], 33, 30, 'rf'); // 76 x 33 ft, its south end in line with the pole from home (2015, 2018)
  }

  // ---- foul poles ------------------------------------------------------------------------------
  {
    const f = old ? fenceLine(year) : null;
    const poles: P2[] = f ? [[-0.5, f[0][1] + 0.5], [f[f.length - 1][0] + 0.5, -0.5]] : [[-0.5, 355.5], [353.5, -0.5]];
    // about 100 ft today by three photo methods; "ninety-foot" in the 1950s (Shea). In the July 1929 panorama
    // (research/img/p2/early/1929_kf-pano_crowd-july27_loc2007663541.jpg) each pole stands at the outfield end of the stand
    // and rises above the roof, about 1.2-1.3 times its height, with a flag at the top: drawn 100 ft from the 1927 rebuilding,
    // an assumption either side of 1929 (no photograph shows the poles 1923-28 or 1930-36). The flags are too small to read
    // and are drawn plain.
    const tallOld = old && year >= 1927, H = old && !tallOld ? 40 : 100;
    // cream until 1969 (c.1954 postcard), yellow from 1970 (1970 and 1978 photographs)
    const cream = year < 1970;
    const poleM = sharedMat('pole' + cream, () => mat({ color: cream ? 0xf2efe4 : 0xf2c230, roughness: 0.45, metalness: 0.2 }));
    for (const [u, v] of poles) {
      const pole = add('foulPoles', new THREE.CylinderGeometry(0.3, 0.55, H, 14), poleM); pole.position.copy(V(u, v, H / 2));
      if (year >= 2025) { const ft = add('foulPoles', new THREE.CylinderGeometry(0.535, 0.57, 12, 14), sharedMat('poleFoot25', () => mat({ color: 0xdcdcd4, roughness: 0.5 }))); ft.position.copy(V(u, v, 6)); } // painted white as high as the wall (2025; seen at the left-field pole)
      if (tallOld) {
        const fl = add('foulPoles', flagGeo(9, 5.5, u), sharedMat('endFlag29', () => clothMat({ color: 0x2a2f3a })), { cast: false });
        fl.position.copy(V(u, v, H - 3.5)); fl.rotation.y = WIND_YAW; fl.translateX(0.35);
      }
      if (!old) {
        // the screen: about 2.2 ft wide, from 21 to 58 ft, on the fair side of the pole and facing home, with "Hey Hey" and the
        // distance on it; above it the bare pole to a gold ball (2006, 2008, 2023, 2024 photographs; poleScreen.ts)
        // No screen shows in 1954, 1970 or 1978. It is first photographed in 2006; drawn from 1999, the season after Jack
        // Brickhouse died (6 August 1998), an assumption: no source found dates the lettering.
        const lf = u < 10, Y0 = 21, Y1 = 58;
        if (year >= 1999) {
          const s = poleScreen(lf ? '355' : '353', lf ? 1 : -1, Y0, Y1, 0.46), at = V(u, v, 0), ry = lf ? 0 : -Math.PI / 2;
          const parts: [THREE.BufferGeometry, THREE.Material][] = [[s.mesh, sharedMat('poleMesh', () => new THREE.MeshStandardMaterial({ map: T.poleMeshTexture(), transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.2 }))], [s.metal, poleM], [s.letters, sharedMat('poleLetters', () => mat({ color: 0xb01c2a, roughness: 0.5, side: THREE.DoubleSide }))]];
          for (const [g, m] of parts) { const o = add('foulPoles', g, m, { cast: g !== s.mesh }); o.position.copy(at); o.rotation.y = ry; }
        }
        const ball = add('foulPoles', new THREE.SphereGeometry(0.9, 14, 10), sharedMat('poleBall', () => mat({ color: 0xd4a537, metalness: 0.7, roughness: 0.3 }))); ball.position.copy(V(u, v, H + 0.7));
        // retired numbers, top down: left, Banks 14 (1982), Santo 10 (2003); right, Williams 26 (1987), Sandberg 23 (2005). Each flag
        // flies on a halyard just under the ball, blowing out toward centre. Photographs show two flags a pole: the right pole in
        // 2008 (the lower SANDBERG 23), both poles in 2018 (research/img/p2/park25/ov_42634015735.jpg), so the two 31 flags of
        // 2009 are not drawn on the poles. On 28 September 2024 the left pole flies none (research/img/measure/
        // c27_3b_stand_lf_corner_3840.jpg); that is held for 2025, an assumption.
        const nums = (lf ? (year >= 2024 ? [] : [[1982, '14', 'BANKS'], [2003, '10', 'SANTO']]) : [[1987, '26', 'WILLIAMS'], [2005, '23', 'SANDBERG']]).filter(([y0]) => year >= +y0);
        nums.forEach(([, num, name], k) => {
          const fl = add('foulPoles', flagGeo(7.5, 5, k + (lf ? 5 : 8), 0, 2), sharedMat('retiredF' + num + name, () => clothMat({ map: T.retiredFlagTexture(num as string, name as string) }, true)), { cast: false });
          fl.position.copy(V(u, v, H - 3.4 - k * 6.2)); fl.rotation.y = WIND_YAW; fl.translateX(0.35);
        });
      }
    }
  }

  // ---- grandstand ------------------------------------------------------------------------------
  // Plan from the mapped outline. Across the stand: lower seating, then the upper deck over its rear part (the mapped roof
  // starts about 44% of the way back and ends at about 78%), then the ramps and concourse out to the street wall.
  const st = standStations();
  // upper deck (1927 third-base side only, 1928 all round): where it stands, from the mapped roof outline
  const deckOf = new Map<Station, { f: number; b: number }>();
  if (year >= 1927) for (const s of st) {
    const f = hitLine(s, DECK_FRONT), b = hitLine(s, DECK_BACK); if (f === null || b === null || b - f < 30) continue;
    const { dir } = sdir(s); if (s.a[0] + dir[0] * f > DECK_END_U || (year === 1927 && s.t > 0.5)) continue;
    deckOf.set(s, { f, b: Math.min(b, dist(s.a, s.b) - 6) });
  }
  const hasDeck = (s: Station) => deckOf.has(s);
  const lowL = (D: number, s?: Station) => (s && !hasDeck(s) && year < 1928 ? D - 30 : Math.min(120, D * 0.68));
  const lowTop = (D: number, s: Station) => yLow(lowL(D, s), s);
  const upF = (D: number, s?: Station) => (s && deckOf.get(s)?.f) ?? D * 0.42, upB = (D: number, s?: Station) => (s && deckOf.get(s)?.b) ?? D * 0.78;
  // The deck's rake, 0.55: the floor at the middle columns (69.5 ft) and the last row's (about 82) through the camera fitted to
  // first-base-grandstand-2012.jpg; the left-field end in 2018 shows the same slope. Held for every year: the frame is of 1927-28.
  // Behind home the whole roof hangs 4-6 ft lower than at the ends (centre-field and north-east aerials of June 2022, and
  // 2007_clark_addison_overall_highsm64239.jpg), though the deck is as deep: the rake eases to 0.475 there. That figure follows from the heights
  // of the eaves and the ridge, it is not read off the rows; the deck's front edge may also be a foot or so lower at home than drawn.
  const nearHome = (s?: Station) => 1 - THREE.MathUtils.smoothstep(s ? Math.max(s.a[0], s.a[1]) : 999, 0, 130);
  const upRake = (s?: Station) => 0.55 - 0.075 * nearHome(s);
  // The front eave is 88-91 ft up along the sides and 84-85 at home, the ridge 95-97 and 91-92, the rear eave 86-89 and 81-84 (2007 and 2012
  // photographs and the two June 2022 aerials; research/realism/inside.md). Held for every year with the frame. The rear eave at home is read
  // as 79-81 ft in 2007 and 84-84.5 in 2022: one roof, two cameras, so it is drawn between them, near 82.7.
  const upY0 = 50, upTop = (D: number, s?: Station) => upY0 + (upB(D, s) - upF(D, s) - 2) * upRake(s), roofY = (D: number, s?: Station) => upTop(D, s) + 7.7, roofB = (D: number, s?: Station) => upTop(D, s) + 5.6 - 1.5 * nearHome(s);
  /** Top of the roof at a depth: up from the front eave to a ridge over the middle columns, then down to the street side. The left-field
   *  end in 2018 (2018_leftfield-gate-waveland_43344228102.jpg) shows the shape, the ridge 59% of the way back; the heights are those above. The
   *  roof ends peak in the 1951 aerial too, so it is held for all years. The rear edge runs OVER ft past the deck's line (June 2022 aerials). */
  const OVER = 4.5;
  const midCol = (D: number, s?: Station) => upF(D, s) + (upB(D, s) - upF(D, s)) * 0.59;
  const roofAt = (D: number, s: Station | undefined, d: number) => { const m = midCol(D, s), y = upTop(D, s) + 15, f = upF(D, s) - 2, b = upB(D, s) + OVER; return d < m ? y + (roofY(D, s) - y) * (m - d) / (m - f) : y + (roofB(D, s) + 1.2 - y) * (d - m) / (b - m); };
  // Top of the street wall: 48.1 ft (47.5-48.8) in the 2007 corner photograph, once its 8% squeeze is taken out by the round Cubs logo, and 48-48.8
  // in the June 2022 aerial (research/realism/inside.md). Held for every year with the frame.
  const CONC = 48.1;
  const [dg0, dg1] = dugoutSpan(year);
  // from 2010 a TV camera well opens at the home end of each dugout, one station (about 11-12 ft) long (2010, 2012 photographs)
  const WELL = year >= 2010 ? 12.5 : 0;
  // the front of that year: how far it stands from each station's mapped point, and the stations moved on to it
  const fO = new Map<Station, number>(), sf = st.map(s => { const f = frontOffset(s, year), m = moved(s, f); fO.set(s, f); fO.set(m, f); return m; });
  const onFront = new Map<Station, Station>(); st.forEach((s, i) => { onFront.set(s, sf[i]); onFront.set(sf[i], sf[i]); });
  const oldDug = year < 1978, oldRuns = ([0, 1] as const).map(side => dugoutRun(sf, side, [dg0, dg1]));
  const inDug = (s: Station) => (s.a[0] < 0 && s.a[1] >= dg0 - WELL && s.a[1] <= dg1) || (s.a[1] < 0 && s.a[0] >= dg0 - WELL && s.a[0] <= dg1);
  const inDugout = (s0: Station) => inDug(onFront.get(s0) ?? s0);
  const inWell = (s0: Station) => { const s = onFront.get(s0) ?? s0; return WELL > 0 && ((s.a[0] < 0 && s.a[1] >= dg0 - WELL && s.a[1] < dg0) || (s.a[1] < 0 && s.a[0] >= dg0 - WELL && s.a[0] < dg0)); };
  const WELL_D = 6; // the well's depth back from the front; the first row of seats stands right behind it
  const AISLE = 5;
  // Near each pole the side wall climbs: in 1970 the right-field one is about 11 ft of brick at the corner, falling to about 4 ft
  // (research/img/p2/interior/1970_rf-bleachers-buildings_bolinger2.jpg); in 2024 about 8-10 ft near the left-field pole, padded
  // (research/img/measure/c27_3b_stand_lf_corner_3840.jpg). Drawn 10 ft at the pole, down to 3.6 ft over the last 50 ft (the
  // length is scaled from those photographs, +-15 ft), from the 1937 rebuild. Pads on the raised part by April 1996
  // (research/img/1937-1987/1996-highsmith-loc-18121-ballgame.jpg); when they came between 1970 and 1996 is unknown.
  const sideH = new Map<Station, number>(); {
    const cum = [0]; for (let i = 1; i < st.length; i++) cum.push(cum[i - 1] + dist(st[i - 1].a, st[i].a));
    st.forEach((s, i) => { const e = Math.min(cum[i], cum[cum.length - 1] - cum[i]); // From 2018 the left-field one falls in a straight line from about 14 ft at the pole to the low wall 120 ft on (measured in
      // grandstand-after-game-2025.jpg, corrected for the foot of the wall); held back to the 2018 rebuild of the seats, an assumption
      const h = year >= 2018 && i < st.length / 2 ? 3.6 + 9 * Math.max(0, 1 - e / 120) + 1.7 * Math.max(0, 1 - e / 10) : year >= 1937 ? 3.6 + 6.4 * THREE.MathUtils.smoothstep(50 - e, 0, 50) : 3.6; sideH.set(s, h); sideH.set(sf[i], h); });
  }
  const wallH = (s: Station) => sideH.get(s) ?? 3.6;
  // The section of the seats (foul.ts bowl): the boxes from the front to the cross-aisle, the middle seats to a second aisle, the terrace.
  // The front row's floor lies below the top of the wall, about 1 ft up (2012) and about 3.4 ft from 2018 (2022 aerial); behind the
  // raised wall at the poles it is lifted to see over it, and over the old low dugouts it is their roof (both assumptions).
  const mapped = new Map<Station, Station>(); st.forEach((s, i) => mapped.set(sf[i], s));
  const bowls = new Map<Station, Bowl>(), front0 = new Map<Station, number>(); {
    const off = st.map(oldFront), W = 8;
    st.forEach((s, i) => { let a = 0, n = 0; for (let j = Math.max(0, i - W); j <= Math.min(st.length - 1, i + W); j++) { a += off[j]; n++; }
      const y0 = Math.max(year >= 2018 ? 3.35 : 1, wallH(s) - 2.6, oldDug && inDugout(s) ? 3.9 : 0); front0.set(s, y0);
      bowls.set(s, bowl(s, year, lowL(dist(s.a, s.b), s), a / n, y0 > 3.35 && !(oldDug && inDugout(s)) ? y0 : 0)); });
  }
  const bowlOf = (s: Station) => bowls.get(mapped.get(s) ?? s) ?? bowls.get(st.reduce((b, q) => (dist(q.a, s.a) < dist(b.a, s.a) ? q : b)))!;
  /** Height of the floor `d` ft back from a station's mapped point. */
  const yLow = (d: number, s0: Station): number => { const s = mapped.get(s0) ?? s0, b = bowlOf(s); if (d >= b.c0) return bowlY(b, d); const f = fO.get(s) ?? 0, y0 = front0.get(s) ?? 1; return y0 + (d - f) * (b.yA - y0) / (b.c0 - f); };
  const crossA = (_D: number, s: Station) => bowlOf(s).c0;
  /** The same, `d` ft back from that year's front. */
  const yBox = (d: number, s0: Station) => yLow(d + (fO.get(mapped.get(s0) ?? s0) ?? 0), s0);
  /** The floor between two depths with every break in it, `drop` ft down. */
  const lowLine = (s: Station, a: number, e: number, drop: number) => bowlLine(bowlOf(s), d => yLow(d, s), a, e, drop);
  // front wall: brick since the 1937 rebuild (green boards before, as in the 1930 photograph), with a pipe rail on top
  // (broken at the dugouts, which open onto the field)
  const wallRuns: Station[][] = []; { let cur: Station[] = [];
    if (oldDug) { // cut exactly at the ends of the dugouts
      const [l, r] = oldRuns, le = l[l.length - 1], re = r[r.length - 1];
      wallRuns.push([...sf.filter(s => s.t < l[0].t - 1e-4), l[0]], [le, ...sf.filter(s => s.t > le.t + 1e-4 && s.t < r[0].t - 1e-4), r[0]], [re, ...sf.filter(s => s.t > re.t + 1e-4)]);
    } else {
      sf.forEach((s, i) => { if (!inDugout(s)) { if (!cur.length && i > 0) cur.push(sf[i - 1]); cur.push(s); } else if (cur.length) { cur.push(s); wallRuns.push(cur); cur = []; } });
      if (cur.length) wallRuns.push(cur); } }
  for (const run of wallRuns) if (run.length > 1) {
    add('lowerDeck', ribbon(run, (_D, s) => [[0, 0], [0, wallH(s)], [0.7, wallH(s)], [0.7, Math.min(wallH(s), yBox(0.7, s)) - 0.3]], [8, 8]), year >= 1937 ? brickMat('red') : plankMat('#2f4a3a'));
    // its coping: pale grey in May 1970 (cubs-reds-1970.jpg), tan stone in 1997, 2012 and 2018 (grandstand-from-right-1997.jpg), a broad cream
    // one in the June 2022 aerial; the grey held back to the 1937 rebuild and the tan to 1990, assumptions
    if (year >= 1937) add('lowerDeck', ribbon(run, (_D, s) => { const h = wallH(s), w = year >= 2018 ? 1.15 : 0.85; return [[-0.12, h - 0.3], [-0.12, h + 0.06], [w, h + 0.06], [w, h - 0.1]]; }, [6, 6]), concreteMat(year >= 2018 ? '#d6cdb9' : year >= 1990 ? '#c6b494' : '#b9b7ae'));
    // the rail is white c.1954 (research/img/p2/interior/1954_outfield-colour-postcard_nby10175.jpg), held back to 1937; no white
    // rail shows in the 1970 photographs, so it is green from 1970 (the change year between is unknown)
    // (bare brick at the left-field end in September 2025, with YETI in white near the pole; padded there in 2024)
    if (year >= 1996) for (const pr of splitRuns(run, x => wallH(x) > 4 && !(year >= 2025 && x.a[0] < 0))) add('lowerDeck', ribbon(pr, (_D, s) => [[-0.3, 0.4], [-0.3, wallH(s) - 0.25]], [5, 5]), sharedMat('sidePad', () => mat({ map: T.plankTexture('#21463a', 'pad'), roughness: 0.65 })));
    add('lowerDeck', ribbon(run, (_D, s) => [[0.1, wallH(s)], [0.1, wallH(s) + 2.5]], [6, 2.5]), year < 1970 ? alphaMat('rail-w', T.railTexture('#ece8dc')) : alphaMat('rail-s' + steelHex, T.railTexture('#' + steelHex.toString(16).padStart(6, '0'))), { cast: false });
  }
  if (year >= 2025) { // YETI on the bare brick, 5 to 20 ft from the pole; the lettering beyond it is hidden by people in the photograph and left out
    const L = sf.filter(s => s.a[0] < 0 && s.a[1] > 200), p = (x: number): P2 => { let c = 0; for (let i = 1; i < L.length; i++) { const d = dist(L[i - 1].a, L[i].a); if (c + d >= x) return lerp2(L[i - 1].a, L[i].a, (x - c) / d); c += d; } return L[L.length - 1].a; };
    if (L.length > 1) { const near = L[0].a[1] > L[L.length - 1].a[1], a = near ? p(20) : p(0), b = near ? p(5.5) : p(0), k = 0.16, q = new QuadList(); if (near) { q.quad([a[0] + k, 2.2, -a[1]], [b[0] + k, 2.2, -b[1]], [b[0] + k, 7.4, -b[1]], [a[0] + k, 7.4, -a[1]], 0, 1, 0, 1);
      add('lowerDeck', lettered(q.build()!), sharedMat('yeti25', () => mat({ map: T.canvasTex('yeti25', 512, 184, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#e9e6de'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 190px "Arial Narrow", Impact, sans-serif'; c.fillText('YETI', w / 2, h * 0.54, w * 0.94); }, false), alphaTest: 0.4, roughness: 0.9 })), { cast: false }); } }
  }
  // Vomitories: every eighth bay of the stand a tunnel comes up from the concourse onto the cross-aisle, through a hole
  // in the grandstand seats ten feet deep with rails round it.
  const tunnels = new Set<number>(); if (year >= 1923) for (let i = 4; i < st.length - 5; i += 8) if (!inDugout(st[i]) && !inDugout(st[i + 1]) && lowL(dist(st[i].a, st[i].b), st[i]) > 70) tunnels.add(i);
  /** Runs of stations whose segments pass `keep` (segment i joins station i to i+1). */
  const runs = (keep: (i: number) => boolean): Station[][] => { const out: Station[][] = []; let cur: Station[] = [];
    for (let i = 0; i < st.length - 1; i++) { if (keep(i)) { if (!cur.length) cur.push(st[i]); cur.push(st[i + 1]); } else if (cur.length) { out.push(cur); cur = []; } }
    if (cur.length) out.push(cur); return out; };
  const HOLE = 10;
  // concrete deck under the rows, with the cross-aisle between the boxes and the grandstand seats
  // (over the dugouts it starts behind their roof, or behind the camera well: the men stand where it would run)
  const dug = (i: number) => inDugout(st[i]) && inDugout(st[i + 1]), well = (i: number) => dug(i) && (inWell(st[i]) || inWell(st[i + 1])), DUG_D = year >= 1978 ? 9.5 : 5;
  /** Feet from the front back to the rows behind the dugout: from 2018 the pit lies open between the rail and the roof's edge. */
  const dugD = (s: Station) => year >= 2018 ? roofBack(onFront.get(s) ?? s) + 9 : DUG_D;
  for (const [keep, d0] of [[(i: number) => oldDug || !dug(i), 0.7], [(i: number) => !oldDug && dug(i) && !well(i), DUG_D + 0.5], [well, WELL_D + 0.6]] as [(i: number) => boolean, number][])
    for (const run of runs(i => !tunnels.has(i) && keep(i))) add('lowerDeck', ribbon(run, (D, s) => { const L = lowL(D, s), f = fO.get(s) ?? 0, d1 = d0 < 1 ? d0 : keep === well ? d0 : dugD(s) + 0.5; return lowLine(s, d1 + f, L, 0.12); }, [10, 10]), concreteMat(treadCol));
  for (const i of tunnels) {
    const pair = [st[i], st[i + 1]];
    add('lowerDeck', ribbon(pair, (D, s) => { const c = crossA(D, s); return [[0.7 + (fO.get(s) ?? 0), yBox(0.7, s) - 0.12], [c, yLow(c, s) - 0.12], [c + AISLE, yLow(c, s) - 0.12]]; }, [10, 10]), concreteMat(treadCol));
    add('lowerDeck', ribbon(pair, (D, s) => { const c = crossA(D, s) + AISLE + HOLE, L = lowL(D, s); return lowLine(s, c, L, 0.12); }, [10, 10]), concreteMat(treadCol));
  }
  const chair = { kind: 'chair' as const, color: seatCol, tread: treadCol, year }, ROW = 2.45; // 14 rows between the aisles in 2012
  buildSeating(add, { ...chair, feature: 'lowerDeck', stations: st, span: (D, s) => { const c = crossA(D, s), f = fO.get(s) ?? 0, d0 = inWell(s) ? WELL_D + 0.5 : oldDug && inDugout(s) ? 1.7 : inDugout(s) ? dugD(s) + 0.5 : (year >= 1937 ? 1.2 : 0.8); return c - d0 - f < 4 ? null : { d0: d0 + f, y0: yBox(d0, s), d1: c, y1: yLow(c, s) }; }, pitch: ROW, fill: 0.86, seed: 11 }, crowd);
  buildSeating(add, { ...chair, feature: 'lowerDeck', stations: st, span: (D, s) => { const L = lowL(D, s) - 0.6, { m1 } = bowlOf(s); return L - m1 < 4 ? null : { d0: m1, y0: yLow(m1, s), d1: L, y1: yLow(L, s) }; }, fill: s => 0.76 - 0.12 * Math.abs(2 * s.t - 1), seed: 15 }, crowd);
  buildSeating(add, { ...chair, feature: 'lowerDeck', stations: st, pitch: ROW, span: (_D, s) => { const b = bowlOf(s); return { d0: b.c1, y0: b.yB, d1: b.m0, y1: b.yM }; }, fill: s => 0.82 - 0.12 * Math.abs(2 * s.t - 1), seed: 13,
    hole: i => tunnels.has(i) ? crossA(dist(st[i].a, st[i].b), st[i]) + AISLE + HOLE : -1 }, crowd);
  // since 2015 the rows run on past both ends of the stand, over the street gates (standEnds.ts)
  if (year >= 2015) {
    const { W0, S0, SK } = streetLines(year);
    for (const left of [true, false]) {
      const s = left ? st[0] : st[st.length - 1], D = dist(s.a, s.b), c = crossA(D, s), u = (d: number) => s.a[0] + (s.b[0] - s.a[0]) * d / D, v = (d: number) => s.a[1] + (s.b[1] - s.a[1]) * d / D;
      standEnd({ year, s, inner: left ? st[1] : st[st.length - 2], left, streetO: left ? d => W0 - 0.084 * u(d) - v(d) : d => S0 + SK * v(d) - u(d), L: lowL(D, s), yLow: d => yLow(d, s), line: (a, e, drop) => lowLine(s, a, e, drop), aisles: [[c, c + AISLE], [bowlOf(s).m0, bowlOf(s).m1]], chair, add, crowd });
    }
  }
  crowd.flush(park, 'lowerDeck');
  add('lowerDeck', ribbon(st, (D, s) => [[lowL(D, s), lowTop(D, s)], [lowL(D, s), lowTop(D, s) + 0.4], [D, lowTop(D, s) + 0.4]], [10, 10]), concreteMat('#9d988c'), { cast: false });
  /** Segments of the stand that open on a street gate (the facade's bays run along the back of the stand). */
  const gateSeg = (() => { const cum = [0]; for (let i = 1; i < st.length; i++) cum.push(cum[i - 1] + dist(st[i - 1].b, st[i].b)); const bw = cum[cum.length - 1] / BAYS;
    return (i: number) => { const k = Math.min(BAYS - 1, Math.floor((cum[i] + cum[i + 1]) / 2 / bw - bayLine(28) + 28)), g = bayOf(bayYear(year, k), k).ground; return year >= 1923 && (g === 'gate' || g === 'open' || k === walkBay(year)); }; })();
  // street wall
  // The stand ends a few feet short of both streets. The street walls run on from the foul poles to the back corners of
  // the stand, so the corners are sealed; since 2015 a low building with a roof deck fills each wedge.
  {
    // 2006-14 these walls stand on the bleacher wall line, about 1 ft outside the 1923 line, under the deck edge (wallSetback)
    const sb = old ? 0 : wallSetback(year) + (wallSetback(year) ? 1.2 : 0);
    const { W0, S0, SK } = old ? { W0: 364, S0: 361, SK: 0.07 } : (({ W0: a, S0: b, SK }) => ({ W0: a - sb, S0: b - sb, SK }))(streetLines(year)), hW = year >= 2015 ? 18 : year >= 2006 ? 14 : 12;
    const wallM = brickMat(year >= 2015 ? 'new' : 'old');
    const run = (pts: P2[], out: P2, h = hW, m: THREE.Material = wallM, uv: P2 = [8, 8]) => add('streetWall', ribbon(pts.map((a, i) => ({ a, b: [a[0] + out[0] * 1.2, a[1] + out[1] * 1.2] as P2, t: i / (pts.length - 1) })), () => [[0, 0], [0, h], [1.2, h], [1.2, 0]], uv), m);
    const e0 = st[0], e1 = st[st.length - 1], wv = (u: number) => W0 - 0.084 * u, su = (v: number) => S0 + SK * v;
    const k0 = old ? -6 : 1, wA: P2 = [k0, wv(k0)], wB: P2 = [e0.b[0] - 2, wv(e0.b[0] - 2)], sA: P2 = [su(k0), k0], sB: P2 = [su(e1.b[1] - 2), e1.b[1] - 2];
    // Since 2015 the Waveland brick stops at the LEFT FIELD GATE: east of it a picket fence and the open end of the stand
    // (bleacherStreet.ts); west of the gate it is open to the ramps, on green columns (2018 photograph and the 2022 aerial).
    const LF_T = 16, RF_T = 28, wA0 = wA;
    // 2006-14 the Waveland wall is grey precast in 4 ft panels, about 11 ft high (2009 photograph); its gates, the bleacher
    // entrances and stairs on both streets are in bleacherStreet.ts (streetEnds2006)
    const g06 = !old && wallSetback(year) > 0;
    if (g06) run([wA0, lerp2(wA0, wB, 0.5), wB], [0.084, 1], 11, sharedMat('endPanelsM', () => mat({ map: endPanelTex(), roughness: 0.9 })), [4, 11]);
    else if (year < 2015) run([wA0, lerp2(wA0, wB, 0.5), wB], [0.084, 1]);
    if (year < 2015) run([wB, lerp2(wB, e0.b, 0.5), e0.b], [-1, 0], g06 ? 11 : hW, g06 ? sharedMat('endPanelsM', () => mat({ map: endPanelTex(), roughness: 0.9 })) : wallM, g06 ? [4, 11] : [8, 8]);
    if (g06) {
      const o = (p: P2, d: P2): P2 => [p[0] + d[0] * 1.2, p[1] + d[1] * 1.2];
      streetEnds2006(park, { w: new Path([o(wB, [0.084, 1]), o(wA0, [0.084, 1])], [wB[0], wB[1] + 80]), sh: new Path([o(sB, [1, -0.07]), o(sA, [1, -0.07])], [sB[0] + 80, sB[1]]), brick: bleacherBrick(1), deckH: 17.5, add });
    }
    run([[sB[0], sB[1] - 1.2], lerp2(sA, sB, 0.5), sA], [1, -0.07]); run([e1.b, lerp2(sB, e1.b, 0.5), [sB[0] + 1.2, sB[1]]], [0, -1]); // meeting at the corner, with no slit between them
    // the wedge between the end of the stand and the street: paved, so no sidewalk or grass shows inside the park
    for (const poly of [[e0.a, wA, wB, e0.b], [e1.a, e1.b, sB, sA]] as P2[][]) add('streetWall', flatPoly(poly, 0.25, 10), concreteMat('#9d998f'));
    if (year >= 2015) {
      // Since 2015 each corner is built up (2016, 2017, 2022, 2024 photographs): next to the foul pole a dark green block with
      // a terrace on top at about the height of the bleachers (green rail, a bar), a GRAINGER panel facing the field over a
      // dark walkway; behind it the rows of the stand run on nearly to the street (standEnds.ts).
      const green = sharedMat('cornerGreen', () => mat({ color: 0x223f30, roughness: 0.7, metalness: 0.2, side: THREE.DoubleSide, map: T.concreteDetail('#e6ece8', 'sheetG') }));
      const railG = alphaMat('rail-g', T.railTexture('#27503b'));
      const quad = (p0: P2, p1: P2, a0: number, a1: number, b0: number, b1: number, m: THREE.Material, uv: P2 = [10, 10]) => {
        // a vertical quad from p0 to p1, bottom a0..a1, top b0..b1
        const L = dist(p0, p1), g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute([p0[0], a0, -p0[1], p1[0], a1, -p1[1], p1[0], b1, -p1[1], p0[0], b0, -p0[1]], 3));
        g.setAttribute('uv', new THREE.Float32BufferAttribute([0, a0 / uv[1], L / uv[0], a1 / uv[1], L / uv[0], b1 / uv[1], 0, b0 / uv[1]], 2));
        g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); return add('streetWall', g, m);
      };
      const TER = 20;
      // At the left-field corner the terrace is only about 16 ft wide; the stair up to it, the LEFT FIELD GATE and the open end of
      // the stand face Waveland (2018 photographs). In right field its width is taken from the mapped outline of the seats.
      for (const [s, fA2, bA2, rev, dT] of [[e0, wA, wB, false, LF_T], [e1, sA, sB, true, RF_T]] as [Station, P2, P2, boolean, number][]) {
        const D = dist(s.a, s.b), t1 = dT / D, out: P2 = [(fA2[0] - s.a[0]) / dist(fA2, s.a), (fA2[1] - s.a[1]) / dist(fA2, s.a)];
        const off = (p: P2, k = 0.3): P2 => [p[0] + out[0] * k, p[1] + out[1] * k];
        const A = off(s.a), Pt = off(lerp2(s.a, s.b, t1)), Qt = lerp2(fA2, bA2, t1);
        // the field face: dark walkway below, the GRAINGER panel, the terrace rail on top
        // The GRAINGER panel and the WRIGLEYROOFTOPS.COM fence are photographed at the left-field corner only; no photograph shows the
        // right-field corner's field face (the 2023 and 2018 photographs there look out from it), so its panels are left plain.
        const signs = !rev;
        const faceT = T.canvasTex('cornerFace' + signs, 256, 200, (c, w, h) => { c.fillStyle = '#223f30'; c.fillRect(0, 0, w, h); c.fillStyle = '#101513'; c.fillRect(0, h * 0.58, w, h * 0.42); c.fillStyle = '#1c2d24'; for (let x = 8; x < w; x += 34) c.fillRect(x, h * 0.58, 5, h * 0.42);
          c.fillStyle = '#1d4a35'; c.fillRect(w * 0.18, h * 0.2, w * 0.64, h * 0.25); c.strokeStyle = '#e8ece8'; c.lineWidth = 2; c.strokeRect(w * 0.18 + 3, h * 0.2 + 3, w * 0.64 - 6, h * 0.25 - 6); }, false);
        const faceM = sharedMat('cornerFaceM' + signs, () => mat({ map: faceT, roughness: 0.75, side: THREE.DoubleSide }));
        const fw = dist(A, fA2); if (rev) quad(fA2, A, 0, 0, TER, TER, faceM, [fw, TER]); else quad(A, fA2, 0, 0, TER, TER, faceM, [fw, TER]); // reads from the field
        if (rev) quad(A, fA2, TER, TER, TER + 3.5, TER + 3.5, railG, [6, 3.5]);
        else quad(A, fA2, TER, TER, TER + 3.5, TER + 3.5, railG, [6, 3.5]);
        if (!rev) { // over the end of the seats, facing the infield, a solid dark green screen from 21.9 to 27.7 ft with GRAINGER, underlined, toward the
          // pole, and people on a raised floor behind it (measured in grandstand-after-game-2025.jpg; the floor, 24.5 ft, is inferred from how
          // much of them shows). Held back to 2015, an assumption. w: feet west from the pole along the end of the stand, o: feet out from it
          const L0 = dist(s.a, s.b), W: P2 = [(s.b[0] - s.a[0]) / L0, (s.b[1] - s.a[1]) / L0], pt = (w: number, o: number): P2 => [s.a[0] + W[0] * w + out[0] * o, s.a[1] + W[1] * w + out[1] * o], O1 = Math.min(24, dist(fA2, s.a) - 0.5), w0 = 0.3, w1 = 27.5, F = 24.5;
          const scr = T.canvasTex('graingerScreen2', 1024, 220, (c, W, H) => { c.fillStyle = '#1b3a2c'; c.fillRect(0, 0, W, H); c.fillStyle = '#152f24'; for (let x = 0; x < W; x += 128) c.fillRect(x, 0, 4, H); c.fillStyle = '#e9ede9'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${H * 0.36}px Arial, sans-serif`; c.fillText('GRAINGER', W * 0.72, H * 0.4, W * 0.42); c.fillRect(W * 0.51, H * 0.64, W * 0.42, H * 0.08); }, false);
          const inM = sharedMat('cornerGreenIn', () => mat({ color: 0x223f30, roughness: 0.8, side: THREE.DoubleSide })), face = quad(pt(w1, 8.5), pt(w0, 8.5), 21.9, 21.9, 27.7, 27.7, sharedMat('graingerScreenM2', () => mat({ map: scr, roughness: 0.8 })));
          face.geometry.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); lettered(face.geometry);
          quad(pt(w1, 8.7), pt(w0, 8.7), 3.6, 3.6, 27.65, 27.65, inM); quad(pt(w1, 8.7), pt(w1, O1), F - 0.8, F - 0.8, F + 3.4, F + 3.4, inM); quad(pt(w0, O1), pt(w1, O1), F - 0.8, F - 0.8, F, F, inM); quad(pt(w0, O1), pt(w1, O1), F, F, F + 3.5, F + 3.5, railG, [6, 3.5]); quad(pt(w0, 8.7), pt(w0, O1), F - 0.8, F - 0.8, F, F, inM); quad(pt(w0, 8.7), pt(w0, O1), F, F, F + 3.5, F + 3.5, railG, [6, 3.5]);
          add('streetWall', flatPoly([pt(w0, 8.7), pt(w0, O1), pt(w1, O1), pt(w1, 8.7)], F, 10), concreteMat('#a9a497')); add('streetWall', flatPoly([pt(w0, 8.7), pt(w0, O1), pt(w1, O1), pt(w1, 8.7)], F - 0.75, 10), sharedMat('cornerSoffit', () => mat({ color: 0x9a9890, roughness: 0.9, side: THREE.DoubleSide })));
          for (const [w, o] of [[w1 - 0.6, O1 - 0.6], [w1 - 0.6, 9.4], [w0 + 0.8, O1 - 0.6]]) { const p = pt(w, o), g = new THREE.BoxGeometry(0.8, F, 0.8); g.translate(p[0], F / 2, -p[1]); add('streetWall', g, inM); }
          for (let i = 0; i < 16; i++) { const h = hash(i * 5.7 + year), p = pt(2 + i % 8 * 3.1 + h, i < 8 ? 10.4 + h : 14 + h * 7); if (h < 0.8) crowd.seat(p[0], F + 2.95, -p[1], Math.atan2(-out[0], out[1]) + (h - 0.4) * 1.4, hash(h * 77.1), 0.9, true); }
          if (year >= 2025) { // a blue umbrella over the far end (2025, the only year seen)
            const p = pt(21, 14.5), g = new THREE.ConeGeometry(5.2, 1.5, 8, 1, true), q = new THREE.CylinderGeometry(0.08, 0.08, 7.4, 6); g.translate(p[0], 31.3, -p[1]); q.translate(p[0], F + 3.7, -p[1]);
            add('streetWall', g, sharedMat('cornerUmbrella', () => mat({ color: 0x3d5a94, roughness: 0.85, side: THREE.DoubleSide }))); add('streetWall', q, inM); }
        }
        // the terrace: floor, a wall up from the seats along the end of the stand, rails, a bar counter
        add('streetWall', flatPoly([A, fA2, Qt, Pt], TER, 10), concreteMat('#a9a497'));
        quad(A, Pt, 3.6, Math.min(TER, yLow(dT, rev ? st[st.length - 1] : st[0])), TER, TER, green);
        if (rev) quad(A, Pt, TER, TER, TER + 3.5, TER + 3.5, railG, [6, 3.5]);
        { const m = lerp2(A, fA2, 0.5), n = lerp2(Pt, Qt, 0.5), bA = lerp2(m, n, 0.55), bB = lerp2(m, n, 0.85);
          const bar = quad(bA, bB, TER, TER, TER + 3.6, TER + 3.6, sharedMat('cornerBar', () => mat({ color: 0x3a2a20, roughness: 0.6, side: THREE.DoubleSide }))); void bar; }
        if (rev) {
          quad(fA2, Qt, hW, hW, TER, TER, green); quad(Pt, Qt, TER, TER, TER + 3.5, TER + 3.5, railG, [6, 3.5]); // the street side above the brick
        } else {
          // left field: the terrace (the deck over the end of the bleachers in the 2018 corner photograph) stands on posts,
          // railed on top except where the stair lands at its street corner
          // 2018 corner photograph from Waveland (research/img/p2/facade-new/2018_leftfield-corner-waveland_42488159445.jpg, the
          // same picture as p2/streetwalls/2018_sheffield_rf_gate_stair_3625630f.jpg, which is misnamed): under the green fascia
          // the street side is open above the picket fence - a lit soffit, a diagonal brace, the grandstand's ramps seen
          // through it - and dark only behind the fence. The posts and brace are placed by eye.
          const underM = sharedMat('cornerUnder', () => mat({ color: 0x18201c, roughness: 0.9, side: THREE.DoubleSide }));
          quad(Pt, Qt, 0, 0, 9, 9, underM); quad(fA2, Qt, TER - 3, TER - 3, TER + 0.2, TER + 0.2, green, [6, 3]);
          add('streetWall', flatPoly([A, fA2, Qt, Pt], TER - 3, 10), sharedMat('cornerSoffit', () => mat({ color: 0x9a9890, roughness: 0.9, side: THREE.DoubleSide })));
          { const steelG = sharedMat('cornerPost', () => mat({ color: 0x223f30, roughness: 0.6, metalness: 0.3 }));
            for (const p of [lerp2(fA2, Qt, 0.04), lerp2(fA2, Qt, 0.96)]) { const g = new THREE.BoxGeometry(1, TER - 3, 1); g.translate(p[0], (TER - 3) / 2, -p[1] + 1.5); add('streetWall', g, steelG); }
            const p0 = lerp2(fA2, Qt, 0.12), p1 = lerp2(fA2, Qt, 0.7), L = dist(p0, p1), g = new THREE.BoxGeometry(Math.hypot(L, TER - 12), 0.8, 0.8);
            g.rotateZ(-Math.atan2(TER - 12, L)); g.rotateY(Math.atan2(p1[1] - p0[1], p1[0] - p0[0])); g.translate((p0[0] + p1[0]) / 2, (TER - 3 + 9) / 2, -(p0[1] + p1[1]) / 2 + 1.5); add('streetWall', g, steelG); }
          quad(fA2, Qt, TER, TER, TER + 3.5, TER + 3.5, railG, [6, 3.5]); { const k = Math.max(0, 1 - 9 / dist(Pt, Qt)); quad(Pt, lerp2(Pt, Qt, k), TER, TER, TER + 3.5, TER + 3.5, railG, [6, 3.5]); }
        }
      }
    }
  }
  // street wall of the stand, bay by bay; then the clay-tile pent roof over the sidewalk and the cornice
  const fPath = buildFacade({ year, st, add });
  // Harry Caray's statue stood on the Addison sidewalk in front of Gate D, near Sheffield, from its dedication on April 12,
  // 1999 until it moved to the bleacher gate in 2010 (2005 photograph research/img/exterior/2005_harry_caray_statue.jpg,
  // ribbed precast panels of the right-field end behind it; research/exterior.md). Distance out from the wall: assumption.
  if (year >= 1999 && year < 2010) { const k = fPath.len * 54 / BAYS, c = carayStatue(); c.position.copy(fPath.pos(k, 10, 0)); c.rotation.y = fPath.yaw(k); park.add(c); }
  // Ernie Banks, 2008: on the Clark Street plaza north of the ticket windows, in front of the open ramps, on a black granite
  // plinth about 4.5 ft square lettered ERNIE BANKS / "MR. CUB" on its west face and "LETS PLAY TWO" (so spelt) on its south,
  // a low red-brick planter wall behind it (photograph research/img/p2/facade-old/2008_banks_statue_clark_2597917956.jpg, read
  // in research/catalog/facade-old.md); held to 2015. August 2016: on the west curve in front of the ticket windows on a black
  // plinth whose lettering is not read (research/catalog/facade-new.md, B16), held for 2017. From 2018 on the plaza (context.ts).
  if (year >= 2008 && year <= 2017) {
    const k = fPath.len * (year <= 2015 ? 20.5 : 22.5) / BAYS, b = year <= 2015 ? statue('banks', { lines: ['ERNIE BANKS', '\u201cMR. CUB\u201d'], side: ['\u201cLETS PLAY TWO\u201d'], blue: year >= 2012 }) : statue('banks');
    b.position.copy(fPath.pos(k, year <= 2015 ? 18 : 13, 0)); b.rotation.y = fPath.yaw(k); park.add(b);
    if (year <= 2015) { // the planter wall, about 2 ft high in running bond under a pale cap, some 6 ft behind
      const p = fPath.pos(k, 12, 0), wl = new THREE.Mesh(new THREE.BoxGeometry(18, 2, 1.3), sharedMat('banksWall', () => mat({ color: 0x7a3a2e, roughness: 0.85 })));
      wl.position.set(p.x, 1, p.z); wl.rotation.y = fPath.yaw(k); wl.userData.feature = 'statues'; wl.castShadow = true; park.add(wl);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(18.4, 0.25, 1.6), sharedMat('banksCap', () => mat({ color: 0xd6d0c2, roughness: 0.8 })));
      cap.position.set(p.x, 2.12, p.z); cap.rotation.y = fPath.yaw(k); cap.userData.feature = 'statues'; park.add(cap);
    }
  }
  // Billy Williams took the plaza in front of Gate D in 2010, on a black granite plinth about 4.5 ft square lettered
  // "SWEET SWINGING" / BILLY WILLIAMS, about 25 ft south-west of the Gate D opening, its face square to the street like the
  // gate's; Ron Santo joined in 2011, "RON SANTO", on the Sheffield side of the corner about 20 ft north of the Addison kerb,
  // a lamp post beside it (photographs research/img/p2/streetwalls/2010s_gate_d_billy_williams_221e86e0.jpg and
  // 2011_sheffield_addison_santo_statue_beeb5f12.jpg, read in research/catalog/streetwalls.md "2010-2014"). Their plinths are
  // still at the corner in September 2021, before the sportsbook took it (research/catalog/facade-new.md), so both are held at
  // the same spots to 2021: where they stood during the 2015-16 works is not photographed (an assumption).
  if (year >= 2010 && year <= 2021) {
    const k = fPath.len * 54.5 / BAYS, g = fPath.pos(k, 0, 0), w = statue('williams', { lines: ['\u201cSWEET SWINGING\u201d', 'BILLY WILLIAMS'] });
    w.position.set(g.x - 17.7, 0, g.z + 17.7); w.rotation.y = fPath.yaw(k); park.add(w);
    // grid (east 376, north -212) in field feet (context.ts: the Addison kerb about north -232, Sheffield's about east 384)
    if (year >= 2011) { const r = statue('santo', { lines: ['RON SANTO'] }); r.position.copy(V(356.8, -242.9, 0)); r.rotation.y = Math.atan2(-0.0842, 0.9964); park.add(r); }
  }
  {
    const fe = facadeEra(year);
    if (fe === 'r' && year < REAR_NEW) add('facade', ribbon(st, D => [[D - 0.2, CONC], [D - 0.2, CONC + 0.5], [D + 0.9, CONC + 0.5], [D + 0.9, CONC - 0.6], [D, CONC - 0.6]], [10, 2]), concreteMat('#d1d1d4')); // cornice
    // a plain backing a few feet inside, so nothing shows through the open levels
    // (open below the lintel at the gates, which lead into the concourse). It stops at the ramps' floor: over that the back of the stand is
    // open, and daylight shows behind the last rows from the field (1997, 2012 and 2025: grandstand-from-right-1997.jpg,
    // first-base-grandstand-2012.jpg, grandstand-after-game-2025.jpg); the facade has its own dark wall there, seen from the street only
    const backM = sharedMat('facadeBack', () => mat({ color: 0x141a19, roughness: 1 }));
    // 1923-26 the facade's own shaded back hangs at 9 ft from the floor beam up, bay by bay: this one stands clear behind its chords
    const bk = year >= 1923 && year < 1927 ? 10.6 : 9.2;
    for (const run of runs(i => !gateSeg(i))) add('facade', ribbon(run, D => [[D - bk, year >= 1923 ? 25 : CONC], [D - bk, 0]], [20, 20]), backM, { cast: false });
    for (const run of runs(gateSeg)) add('facade', ribbon(run, D => [[D - bk, year >= 1923 ? 25 : CONC], [D - bk, 9]], [20, 20]), backM, { cast: false });
    // the inside of the street wall's top beam, seen from the stand through the open back
    if (year >= 1923) add('facade', ribbon(st, D => [[D - 1.2, CONC - 0.1], [D - 1.2, year < 1927 ? 40.7 : 43.1]], [20, 20]), backM, { cast: false });
  }
  for (const s of [st[0], st[st.length - 1]]) {
    const D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
    const P = (d: number, y: number) => V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y);
    // since 2015 the rows run on past the ends, which are open below (standEnds.ts): only the low front of the stand is walled
    // before that the end is closed only as high as the ramps' floor: in 2012 the buildings across Sheffield show over the last row, right
    // through the end of the stand (public/photos/first-base-grandstand-2012.jpg). Held for 1923-2014 and for both ends, an assumption
    const L = lowL(D, s), F = year >= 2015 ? 24 : L, END_H = year >= 1923 ? 25 : CONC - 6;
    const g = new THREE.BufferGeometry().setFromPoints([...((q: P2[]) => q.slice(1).flatMap(([d, y], i) => [P(q[i][0], 0), P(q[i][0], q[i][1]), P(d, y), P(q[i][0], 0), P(d, y), P(d, 0)]))([[0, Math.max(3.6, yLow(0, s))], ...lowLine(s, 0.7, F, 0)]), ...(year >= 2015 ? [] : [P(L, 0), P(L, END_H), P(D, END_H), P(L, 0), P(D, END_H), P(D, 0)])]);
    g.computeVertexNormals(); add('lowerDeck', g, new THREE.MeshStandardMaterial({ color: 0xb5b0a3, side: THREE.DoubleSide, roughness: 1 }));
  }
  // ---- the concourse under the stand -------------------------------------------------------------
  // At street level under the grandstand seats. From the field side: the tunnels that climb to the cross-aisle, with the
  // concession stands and service rooms built in under the low end of the seats between them; then the walk itself, under the
  // sloped underside of the seats, 15.5 ft either side of its line of columns; then the wall on the street side, with the
  // ramps and back rooms behind it, where the street gates open through. Steel: a raker beam under the seats and
  // a column at every third bay, with a beam along the walk over the columns. The gates open into it from the street.
  if (year >= 1923) {
    const fA = (D: number, s: Station) => crossA(D, s) + AISLE, CEIL = 16, F = 0.22, BLK = 12;
    // The line of columns down the walk, the fronts of the stands on its field side and the wall on its street side. Measured on
    // 22 December 2026 from photographs of 2024-25, five solved together and three read roughly (research/catalog/concourse.md,
    // 1d): the stands 14 to 17 ft from the numbered columns, the street-side row of columns and wall 14 to 16 ft. The walk was
    // drawn 62 ft wide until then. One photograph of August 2009 gives about the same and those of 2016 look alike, so one width
    // serves every year; before 2006 that is an assumption. By Third Base Classics (IMG 4986) the walk is wider, and is not drawn so.
    // (Counted from 30% of the depth of the stand, where the cross-aisle was drawn when these were measured.)
    const f0 = (D: number, s: Station) => lowL(D, s) * 0.3 + AISLE + BLK, colD = (D: number, s: Station) => (f0(D, s) + lowL(D, s)) / 2, half = (D: number, s: Station) => Math.min(15.5, (lowL(D, s) - f0(D, s)) / 2);
    const fB = (D: number, s: Station) => colD(D, s) - half(D, s), wS = (D: number, s: Station) => colD(D, s) + half(D, s);
    const cEra = year >= 2024 ? 3 : year >= 2016 ? 2 : year >= 1988 ? 1 : 0;
    // 1990-2015, as photographed in 2006, 2008, August 2009 and 2010 (the list is in concourseOld.ts): a floor of dark brick
    // pavers laid herringbone, the block walls, the steel and the underside of the seats all painted white, blue awnings and
    // green trim at the stands. Held back to 1988 and on to 2015 as an assumption. A colour photograph of a programme stand
    // in the walk (research/img/concourse-old/v9.17.04.png, from "Wrigley Field's Amazing Vendors"; undated, put at about 1988
    // by the commemorative Wrigley Field programme on sale) has a column painted white; it shows no floor or walls clearly.
    // No dated photograph of the walk before 2006 or in 2011-15 has been found.
    const oldC = cEra === 1;
    // 2016-2023, as photographed on 10 August 2016 behind third base (research/img/p2/concourse/2016_main-concourse-crowd_IMG2353.jpg,
    // Wikimedia Commons, SecretName101) and again on 29 October 2016 (2016-10-29_concourse-crowd_IMG4496..4499, 4502): a plain
    // concrete floor, block walls painted a light warm grey, pale putty-coloured columns, the concrete overhead left bare,
    // and the Cubhouse stand of August 2009 still under its blue awning. Spread over the whole walk as an assumption: the
    // photographs show one stretch. Held to 2023 as an assumption too: no photograph of the walk between 29 October 2016
    // and 4 July 2024 has been found, and the rebuilding behind home plate in the winter of 2017-18 probably changed it sooner.
    // 2024-2025, as photographed on 4 July 2024, 28 September 2024 and 4 January 2025 (concourse2024.ts lists the
    // photographs): brick pavers, numbered columns, tiled stands on the field side with their names in lit letters, cream
    // brick and the Cubs Store on the street side.
    const newC = cEra === 2, nowC = cEra === 3, litC = cEra >= 2;
    const photoC = cEra === 1 || cEra === 2; // the stands are on the street side, as the photographs of 2009 and 2016 show them
    // 2024-25: which bays the stands fill on the field side, and where the Cubs Store's upper windows run on the street side
    const stand24 = (i: number) => nowC && STANDS24.some(q => i >= q.k0 && i < q.k1), club24 = (i: number) => nowC && (i === 32 || i === 33);
    const glazed = (i: number) => nowC && i >= 42 && i <= 57, shop24 = (i: number) => nowC && i >= 53 && i <= 56;
    const lobby = (i: number) => nowC && i >= 42 && i <= 52, way = (i: number) => gateSeg(i) || lobby(i); // where the street side is open: at the gates, and all along under the shop's windows (4 July 2024, IMG 8627)
    const floorM = nowC ? sharedMat('concPavers24', () => mat({ map: paverTexture24(), roughness: 0.8, emissive: 0x1d1a18 }))
      : oldC ? sharedMat('concPavers', () => mat({ map: paverTexture(), roughness: 0.78, emissive: 0x1b1a19 }))
      : sharedMat('concFloor', () => mat({ map: T.concreteDetail('#aaa69c', 'concF'), roughness: 0.92, emissive: 0x2a2824 }));
    // the underside of the concrete seating, painted: plain, so the steel under it reads; in 1990-2015 its steps and ribs show
    // (2006_concourse-banners-b, August 2009)
    // 2024-25: bare concrete over the stands (IMG 5002, 8630) and dark over the walk, where pipes and conduit hang below it (IMG 8627, IMG020)
    const soffStandM = sharedMat('concSoff24a', () => mat({ map: T.concreteDetail('#9a988f', 'concS24'), roughness: 0.95, emissive: 0x24231f, side: THREE.DoubleSide }));
    const soffM = nowC ? sharedMat('concSoff24', () => mat({ map: T.concreteDetail('#5f5d57', 'concS24d'), roughness: 0.95, emissive: 0x12110f, side: THREE.DoubleSide }))
      : oldC ? sharedMat('concSoffW', () => mat({ map: whiteSoffitTexture(), color: 0xe6e4da, roughness: 0.95, emissive: 0x2b2a27, side: THREE.DoubleSide }))
      : newC ? sharedMat('concSoff16', () => mat({ map: T.concreteDetail('#96948c', 'concS'), roughness: 0.95, emissive: 0x24231f, side: THREE.DoubleSide }))
      : sharedMat('concSoff2', () => mat({ color: 0x8c8a83, roughness: 0.95, emissive: 0x24231f, side: THREE.DoubleSide }));
    const wallC = nowC ? sharedMat('concWall24', () => mat({ map: T.concreteDetail('#b9b7a8', 'concW24'), roughness: 0.85, emissive: 0x23221f, side: THREE.DoubleSide }))
      : oldC ? sharedMat('concWhiteBlock', () => mat({ map: whiteBlockTexture(), roughness: 0.82, emissive: 0x2a2926, side: THREE.DoubleSide }))
      : newC ? sharedMat('concGreyBlock', () => mat({ map: whiteBlockTexture(), color: 0xc6c4ba, roughness: 0.85, emissive: 0x242320, side: THREE.DoubleSide }))
      : sharedMat('concWallfalse', () => mat({ color: 0x5e7163, map: T.concreteDetail('#e8e6df', 'fs'), roughness: 0.85, emissive: 0x141a16, side: THREE.DoubleSide }));
    const cSteel = oldC ? steelMat(0xd6d3c8) : newC ? steelMat(0xc2beaf) : nowC ? steelMat(0xb9b8a6) : steel; // the columns and beams of the walk
    // the stairs up to the seats stay concrete where the walk is paved (2006_tunnel-to-seats-bw)
    const stepM = oldC || nowC ? sharedMat('concFloor', () => mat({ map: T.concreteDetail('#aaa69c', 'concF'), roughness: 0.92, emissive: 0x2a2824 })) : floorM;
    // the faces of the stands and rooms along the walk, and the back wall: painted block, white in 1990-2015, light grey from 2016
    const blockM = cEra >= 1 ? wallC : sharedMat('concBlock', () => mat({ color: 0xc6bfae, map: T.concreteDetail('#e8e6df', 'fs'), roughness: 0.9, emissive: 0x23211c, side: THREE.DoubleSide }));
    const glowM = sharedMat('concLight', () => mat({ color: 0xffffff, emissive: 0xfff6e6, emissiveIntensity: 1.6, side: THREE.DoubleSide }));
    // the street-side wall in 2024-25: cream common brick (28 September 2024 IMG020, IMG025; 4 January 2025 IMG 5001)
    const brickM = sharedMat('concBrick24', () => mat({ map: commonBrickTexture(), roughness: 0.9, emissive: 0x23201b, side: THREE.DoubleSide }));
    const streetM = nowC ? brickM : blockM;
    const doorM = sharedMat('concDoor' + cEra, () => mat({ color: cEra === 0 ? 0x5a6a5c : oldC ? 0xb4b7b2 : 0x9a9c97, roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide }));
    add('concourse', ribbon(st, (D, s) => [[fA(D, s) - 0.5, F], [D - 9.2, F]], nowC ? [8, 8] : [12, 12]), floorM, { cast: false });
    // the underside of the seats from `from` ft out to the back wall; in 2024-25 in two parts, pale to 6 ft short of the columns
    const soffit = (run: Station[], from: (D: number, s: Station) => number) => {
      if (!nowC) { add('concourse', ribbon(run, (D, s) => { const a = from(D, s), L = wS(D, s); return lowLine(s, a, L, 0.5); }, [10, 10], true), soffM, { cast: false }); return; }
      add('concourse', ribbon(run, (D, s) => { const a = from(D, s), m = colD(D, s) - 6; return lowLine(s, a, m, 0.5); }, [10, 10], true), soffStandM, { cast: false });
      add('concourse', ribbon(run, (D, s) => { const m = colD(D, s) - 6, L = wS(D, s); return lowLine(s, m, L, 0.5); }, [10, 10], true), soffM, { cast: false });
    };
    for (const run of runs(i => !tunnels.has(i))) {
      soffit(run, fA);
      add('concourse', ribbon(run, (D, s) => { const a = fA(D, s); return [[a, F], [a, yLow(a, s) - 0.5]]; }, [10, 10]), wallC, { cast: false });
      // the fronts of the stands and rooms, floor to the seats above
      if (!nowC) add('concourse', ribbon(run, (D, s) => { const b = fB(D, s); return [[b, F], [b, yLow(b, s) - 0.5]]; }, [8, 8], true), blockM, { cast: false });
    }
    if (nowC) { // 2024-25: the wall is open where a stand is, and brick round the 1914 Club's door (4 January 2025, IMG 4993)
      for (const run of runs(i => !tunnels.has(i) && !stand24(i) && !club24(i))) add('concourse', ribbon(run, (D, s) => { const b = fB(D, s); return [[b, F], [b, yLow(b, s) - 0.5]]; }, [8, 8], true), blockM, { cast: false });
      for (const run of runs(club24)) add('concourse', ribbon(run, (D, s) => { const b = fB(D, s); return [[b, F], [b, yLow(b, s) - 0.5]]; }, [8, 8], true), brickM, { cast: false });
      for (const run of runs(stand24)) add('concourse', ribbon(run, (D, s) => { const b = fB(D, s); return [[b, 8], [b, yLow(b, s) - 0.5]]; }, [8, 8], true), blockM, { cast: false });
    }
    add('concourse', ribbon(st, (D, s) => [[wS(D, s), CEIL], [D - 9.2, CEIL]], [12, 12], true), soffM, { cast: false });
    // above the painted block the back wall is bare concrete in 1990-2015, with a dark green band along the top of the paint
    // (August 2009: white block below a green band, grey concrete and steel above)
    add('concourse', ribbon(st, (D, s) => [[wS(D, s), CEIL], [wS(D, s), yLow(wS(D, s), s) - 0.5]], [10, 10]), nowC ? soffM : oldC ? sharedMat('concUpper', () => mat({ map: T.concreteDetail('#a9a69c', 'concU'), roughness: 0.95, emissive: 0x201f1d, side: THREE.DoubleSide })) : wallC, { cast: false });
    if (oldC) add('concourse', ribbon(st, (D, s) => [[wS(D, s) - 0.06, CEIL - 1.3], [wS(D, s) - 0.06, CEIL]], [10, 10]), sharedMat('concBand', () => mat({ color: 0x1f3a2c, roughness: 0.7, emissive: 0x0a120e, side: THREE.DoubleSide })), { cast: false });
    // the back wall, open where a street gate leads in
    // (these cast shadows: the facade's openings let the low sun in as far as this wall, and it showed on the floor beyond it)
    for (const run of runs(i => !way(i))) add('concourse', ribbon(run, (D, s) => [[wS(D, s), F], [wS(D, s), CEIL]], [8, 8]), streetM);
    for (const run of runs(way)) add('concourse', ribbon(run, (D, s) => [[wS(D, s), 10], [wS(D, s), CEIL]], [8, 8]), blockM);
    // the walls at the sides of each way out to the gates
    st.forEach((s, i) => {
      if (i > 0 && i < st.length - 1 && way(i) === way(i - 1)) return; if (i === 0 && !way(0)) return; if (i === st.length - 1 && !way(i - 1)) return;
      const { D, dir } = sdir(s), a = wS(D, s), b = D - 9.2, top = CEIL, Q = (d: number, y: number) => V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y);
      const g = new THREE.BufferGeometry().setFromPoints([Q(a, F), Q(b, F), Q(b, top), Q(a, F), Q(b, top), Q(a, top)]), u = (b - a) / 8, v = (top - F) / 8;
      g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2)); g.computeVertexNormals(); add('concourse', g, streetM);
    });
    // the bays between the marquee gates, closed with the brick of the rest of the street side (which bays are closed is the facade's; the brick here is assumed)
    for (const run of runs(i => lobby(i) && !gateSeg(i))) add('concourse', ribbon(run, D => [[D - 9.5, F], [D - 9.5, 10.4]], [8, 8]), streetM);
    // the low ceiling between the walk and the marquee gates, under the shop (IMG 8627)
    for (const run of runs(lobby)) add('concourse', ribbon(run, (D, s) => [[wS(D, s), 10.4], [D - 9.2, 10.4]], [10, 10], true), soffStandM); // casts a shadow: nothing above it here keeps the sun off the floor
    if (nowC) {
      // The Cubs Store's upper floor, glazed, over the marquee gates and on over the shop's own front beside them: a dark
      // band lettered with what it sells, and the windows above (4 July 2024 IMG 8627; 4 January 2025 IMG 4995, 5314, 5319)
      const glassM = sharedMat('concShopGlass', () => { const t = shopGlassTexture(); return mat({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.5, roughness: 0.25, metalness: 0.2, side: THREE.DoubleSide }); });
      for (const run of runs(glazed)) {
        add('concourse', ribbon(run, (D, s) => [[wS(D, s) - 0.1, 12.5], [wS(D, s) - 0.1, 21]], [8, 8]), glassM, { cast: false });
        add('concourse', ribbon(run, (D, s) => [[wS(D, s) - 0.14, 11.55], [wS(D, s) - 0.14, 12.5]], [8, 8]), sharedMat('concShopBand', () => mat({ color: 0x1b2b26, roughness: 0.6, emissive: 0x0b1210, side: THREE.DoubleSide })), { cast: false });
        add('concourse', ribbon(run, (D, s) => [[wS(D, s), 8.9], [wS(D, s) - 0.45, 8.9], [wS(D, s) - 0.45, 11.4], [wS(D, s), 11.4]], [8, 8]), cSteel, { cast: false }); // the beam over the gates
      }
    }
    const fixtures: THREE.Vector3[] = [], walls: THREE.Vector3[] = [];
    // Inferred finishes of one stair, 2016-2025 (no photograph). Keep these details in material batches so each
    // stair nosing and light cage does not become a separate draw call.
    const trim: THREE.BufferGeometry[] = [], lamps: THREE.BufferGeometry[] = [];
    const brass: THREE.BufferGeometry[] = [], rubber: THREE.BufferGeometry[] = [];
    // the tunnels: stairs up to the aisle between side walls, rails round the hole in the seats, a light overhead
    const stairN = (i: number) => Math.ceil((yLow(fA(dist(st[i].a, st[i].b), st[i]) - AISLE, st[i]) - 0.12 - F) / 0.6);
    const stairEnd = (i: number, k: number) => fA(dist(st[k].a, st[k].b), st[k]) + stairN(i) * 1.35; // how far out the foot of stair i comes, at station k
    const railM = alphaMat('rail-s' + steelHex, T.railTexture('#' + steelHex.toString(16).padStart(6, '0')));
    for (const i of tunnels) {
      const pair = [st[i], st[i + 1]];
      const n = Math.ceil((yLow(fA(dist(st[i].a, st[i].b), st[i]) - AISLE, st[i]) - 0.12 - F) / 0.6); // the same number of steps at both sides
      const geo = (D: number, s: Station) => { const a = fA(D, s), ya = yLow(a - AISLE, s) - 0.12; return { a, ya, n, rise: (ya - F) / n, run: 1.35, end: a + n * 1.35 }; };
      add('concourse', ribbon(pair, (D, s) => { const { a, ya } = geo(D, s); return [[a, F], [a, ya]]; }, [10, 10]), wallC, { cast: false });
      add('concourse', ribbon(pair, (D, s) => { const { a, ya, n, rise, run } = geo(D, s), p: P2[] = [[a, ya]]; for (let k = 0; k < n; k++) { const y = ya - k * rise, d = a + (k + 1) * run; p.push([d, y], [d, y - rise]); } return p; }, [4, 4]), stepM, { cast: false });
      soffit(pair, (D, s) => fA(D, s) + HOLE);
      if (litC && i === 44) {
        for (let k=1;k<=n;k++) {
          rubber.push(ribbon(pair,(D,s) => {
            const {a,ya,rise,run} = geo(D,s), d = a+k*run, y = ya-(k-1)*rise;
            return [[d-.16,y+.012],[d+.015,y+.012],[d+.015,y-.047]];
          },[4,4],true));
        }
      }
      for (const s of pair) { // side walls, from the floor and the stairs up to the seats
        const D = dist(s.a, s.b), { dir } = sdir(s), P = (d: number, y: number) => V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y), { a, ya, end } = geo(D, s), h = a + HOLE, out = Math.max(end, fB(D, s)); // `out`: the mouth of the stair, at the fronts of the stands
        if (litC && i === 44) {
          // Inferred steel handrails, following the pitch of the stair from the walk.
          const inset = V(-dir[1], dir[0], 0).multiplyScalar(s === pair[0] ? 0.4 : -0.4);
          // Return the wall around the stair opening instead of leaving
          // a zero-thickness cut edge at the foot of the stair.
          const yaw = Math.atan2(-dir[0],dir[1]), top = yLow(out, s)-.5;
          const piece = (batch:THREE.BufferGeometry[], w:number,height:number,depth:number,y:number,z:number) => {
            const p = P(out+z,y).addScaledVector(inset,-.6);
            batch.push(new THREE.BoxGeometry(w,height,depth).rotateY(yaw).translate(p.x,p.y,p.z));
          };
          piece(trim,.62,top-F,.7,(F+top)/2,-.27);
          piece(trim,.84,1.2,.92,F+.6,-.24);
          piece(trim,.94,.2,1.02,top-.17,-.24);
          for (const y of [F+1.22,top-.43]) piece(brass,.87,.07,.96,y,-.24);
          // Flush lanterns on both jambs, with guards over warm glass.
          piece(trim,.58,2.36,.23,7.35,.16);
          piece(lamps,.46,1.94,.22,7.35,.33);
          for (const y of [6.39,6.86,7.35,7.84,8.31]) piece(trim,.56,.06,.31,y,.31);
          fixtures.push(P(out+.42,7.35));
          walls.push(P(out,F));
          const rail = (p: THREE.Vector3, q: THREE.Vector3) => {
            const v = q.clone().sub(p);
            const tube = new THREE.CylinderGeometry(0.078, 0.078, v.length(), 10);
            tube.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), v.normalize()));
            const mid = p.lerp(q,0.5).add(inset);
            tube.translate(mid.x, mid.y, mid.z);
            trim.push(tube);
          };
          rail(P(a,ya+3), P(end,F+3));
          rail(P(a,ya+1.42), P(end,F+1.42));
          for (let j=0; j<=4; j++) {
            const d=lerp(a,end,j/4), y=lerp(ya,F,j/4);
            rail(P(d,y), P(d,y+3));
          }
        }
        const A = P(a, ya), pts = [P(a, F), P(out, F), P(out, yLow(out, s) - 0.5), ...lowLine(s, h, out, 0.5).slice(1, -1).reverse().map(q => P(...q)), P(h, yLow(h, s) - 0.12), P(a, yLow(a, s) - 0.12)], tri: THREE.Vector3[] = [];
        for (let k = 0; k < pts.length - 1; k++) tri.push(A, pts[k], pts[k + 1]);
        const g = new THREE.BufferGeometry().setFromPoints(tri);
        // Use the same eight-foot courses on the tunnel returns as on the concourse.
        g.setAttribute('uv', new THREE.Float32BufferAttribute(tri.flatMap(v => [(v.x*dir[0]-v.z*dir[1])/8,v.y/8]), 2));
        g.computeVertexNormals(); add('concourse', g, blockM, { cast: false });
        const rg = new THREE.BufferGeometry().setFromPoints([P(a, yLow(a, s) - 0.12), P(h, yLow(h, s) - 0.12), P(h, yLow(h, s) + 3), P(a, yLow(a, s) - 0.12), P(h, yLow(h, s) + 3), P(a, yLow(a, s) + 3)]);
        rg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, HOLE / 3, 0, HOLE / 3, 1, 0, 0, HOLE / 3, 1, 0, 1], 2)); rg.computeVertexNormals(); add('lowerDeck', rg, railM, { cast: false });
      }
      add('lowerDeck', ribbon(pair, (D, s) => { const h = fA(D, s) + HOLE; return [[h, yLow(h, s) - 0.12], [h, yLow(h, s) + 3]]; }, [3, 3]), railM, { cast: false });
      add('concourse', ribbon(pair, (D, s) => { const d = fA(D, s) + HOLE + 6; return [[d - 1, yLow(d - 1, s) - 0.6], [d + 1, yLow(d + 1, s) - 0.6]]; }, [2, 2], true), glowM, { cast: false });
    }
    if (trim.length) add('concourse',mergeGeometries(trim)!,steel,{cast:false});
    if (lamps.length) add('concourse',mergeGeometries(lamps)!,glowM,{cast:false});
    if (brass.length) add('concourse',mergeGeometries(brass)!,steelMat(0xb1915b),{cast:false});
    if (rubber.length) add('concourse',mergeGeometries(rubber)!,mat({color:0x565754,side:THREE.DoubleSide}),{cast:false});
    // steel: a column down the middle of the walk at every third bay, a raker beam under the seats over it, a beam along the
    // walk on the column heads; strip lights between
    const stick = (s: Station, d0: number, y0: number, d1: number, y1: number, w: number, h: number) => {
      const { dir } = sdir(s), A = V(s.a[0] + dir[0] * d0, s.a[1] + dir[1] * d0, y0), B = V(s.a[0] + dir[0] * d1, s.a[1] + dir[1] * d1, y1);
      const g = new THREE.BoxGeometry(w, h, A.distanceTo(B)), m = new THREE.Matrix4().lookAt(A, B, new THREE.Vector3(0, 1, 0)); m.setPosition(A.clone().add(B).multiplyScalar(0.5)); g.applyMatrix4(m); return g;
    };
    const cols2: THREE.BufferGeometry[] = [], lights: THREE.BufferGeometry[] = [], shades: THREE.BufferGeometry[] = [], colAt: number[] = [];

    if (litC) {
      // Sample the base of walls at one-foot intervals for contact shading.
      for (const run of runs(i => !tunnels.has(i))) {
        let prev: THREE.Vector3 | undefined;
        for (const s of run) {
          const d = fB(dist(s.a,s.b),s), {dir} = sdir(s);
          const end = V(s.a[0]+d*dir[0],s.a[1]+d*dir[1],F);
          if (prev) {
            const count = Math.ceil(prev.distanceTo(end));
            for (let k=0;k<count;k++) walls.push(prev.clone().lerp(end,k/count));
          }
          prev = end;
        }
      }
    }
    // Soft pools under the strip lights and contact shadows beneath the columns
    // and visitors. Two batches keep this inexpensive on a phone.
    const pools: THREE.BufferGeometry[] = [], contacts: THREE.BufferGeometry[] = [];
    const spot = (x:number, z:number, size:number, lit=false) => {
      const patch = new THREE.PlaneGeometry(size, size * (lit ? 1 : .72));
      patch.rotateX(-Math.PI/2).translate(x,F + (lit ? .012 : .018),z);
      (lit ? pools : contacts).push(patch);
    };
    st.forEach((s, i) => {
      const D = dist(s.a, s.b), { dir } = sdir(s), L = wS(D, s), b = fB(D, s), c = colD(D, s), at = (d: number) => [s.a[0] + dir[0] * d, s.a[1] + dir[1] * d];
      // 2024-25: a column at every other station, about 19 ft apart, as the numbered columns stand (4 January 2025, IMG 5002:
      // 45, 46, 47 and 48 in a row); drawn with the other fittings below. One is left out where the 2025 walk crosses.
      if (nowC ? i % 2 === 0 && !nearWalk(at(c)[0], -at(c)[1], 5) : i % 3 === 0 && !tunnels.has(i) && !tunnels.has(i - 1)) {
        const top = yLow(c, s) - 0.5 - 1.3, q = at(c);
        const piece = (w:number,h:number,d:number,x:number,y:number,z:number) => {
          const g = new THREE.BoxGeometry(w,h,d).translate(x,y,z);
          g.rotateY(Math.atan2(-dir[0],dir[1])).translate(q[0],0,-q[1]);
          cols2.push(g);
        };
        if (nowC) { /* drawn by the 2024 kit, turned to the walk */ }
        else if (newC) {
          // Rolled steel profile with bolted foot and bearing plate (the profile is inferred; 10 August 2016 shows a plain pale face).
          piece(.18,top-F,1.13,0,(top+F)/2,0);
          for (const side of [-1,1]) {
            piece(1.3,top-F,.14,0,(top+F)/2,side*.58);
            for (const x of [-.52,.52]) piece(.16,.13,.16,x,F+.42,side*.77);
          }
          piece(1.72,.2,1.66,0,top-.1,0);
          piece(1.65,.12,1.54,0,F+.42,0);
        } else if (oldC) { piece(.95,top-F,.95,0,(top+F)/2,0); piece(1.5,1.15,1.5,0,F+.57,0); } // a slender built-up column on a concrete plinth (August 2009)
        else piece(1.3,top-F,1.3,0,(top+F)/2,0);
        spot(q[0],-q[1],7);
        if (!nowC) cols2.push(new THREE.BoxGeometry(1.85,.36,1.85).translate(q[0], F+.18, -q[1]));
        const beam = (drop:number,w:number,h:number) =>
          { const b1 = Math.max(b, bowlOf(s).m1); cols2.push(stick(s,b1,yLow(b1, s)-drop,L,yLow(L, s)-drop,w,h)); }
        if (litC) {
          beam(1.15,.16,1.18);
          beam(.58,1.05,.14);
          beam(1.72,1.05,.14);
        } else beam(1.15,.8,1.3);
        colAt.push(i);
      }
      // strip lights under the seats; from 2016 the lights are the photographed ones, hung with the other fittings below
      if (!litC && i % 2 === 1) for (const d of [b + 7, L - 7]) {
        const q = at(d), y = yLow(d, s) - .62;
        const angle = Math.atan2(-dir[0], dir[1]) + Math.PI / 2;
        // Which lamps hung here is not known before 2006. Fluorescent tubes were first sold in 1938, so to 1945 the lamps are
        // bulbs in enamelled shades, the common sort for such a place, and tubes after that: both assumptions.
        if (year < 1946) {
          const shade = new THREE.CylinderGeometry(.16,.8,.55,16,1,true).translate(q[0],y-1.1,-q[1]), rod = new THREE.CylinderGeometry(.05,.05,1.5,6).translate(q[0],y-.1,-q[1]);
          shades.push(shade, rod); lights.push(new THREE.SphereGeometry(.24,10,8).translate(q[0],y-1.2,-q[1]));
        } else lights.push(new THREE.BoxGeometry(5,.2,.7).rotateY(angle).translate(q[0],y,-q[1]));
        spot(q[0], -q[1], 19, true);
      }
    });
    if (shades.length) add('concourse', mergeGeometries(shades)!, sharedMat('concShade', () => mat({ color: 0x2c4a3a, roughness: 0.45, emissive: 0x2a2a20, side: THREE.DoubleSide })), { cast: false });
    if (cols2.length) add('concourse', mergeGeometries(cols2)!, cSteel, { cast: false });
    add('concourse', ribbon(st, (D, s) => { const c = colD(D, s), y = yLow(c, s) - 0.5; return [[c - 0.55, y - 1.3], [c - 0.55, y], [c + 0.55, y], [c + 0.55, y - 1.3], [c - 0.55, y - 1.3]]; }, [10, 10]), cSteel, { cast: false });
    // Where the stands are. From 1988 they are in the rooms on the street side of the walk, as in August 2009 (Flickr
    // 3783360329: shutters under blue awnings on the street side; 3784151016: a stand and doors on the street side, stairs up
    // to the seats and a shelf on a block wall on the field side; 3784169482: doors in the street-side wall) and on 10 August
    // 2016, when the Cubhouse stand of 2009 is still there under its awning, across the walk from a block wall with the
    // restrooms. Before 1988 they are under the low end of the seats, an older guess with no photograph behind it.
    const standSkip = (i: number) => photoC ? gateSeg(i) || gateSeg(i - 1) || gateSeg(i + 1) : tunnels.has(i) || tunnels.has(i - 1) || tunnels.has(i + 1);
    const sd = (D: number, s: Station, off: number) => photoC ? wS(D, s) - off : fB(D, s) + off; // `off` ft out from the stands' wall
    // places along the walk for what hangs in it: `d` ft out from station k's inner end, `y` up
    const M = st.map(s => { const { D, dir } = sdir(s); return { s, dir, b: fB(D, s), c: colD(D, s), L: wS(D, s) }; });
    const P = (k: number, d: number, y: number) => V(M[k].s.a[0] + M[k].dir[0] * d, M[k].s.a[1] + M[k].dir[1] * d, y);
    const along = (k: number, d: number) => P(Math.min(k + 1, M.length - 1), d, 0).sub(P(Math.max(k - 1, 0), d, 0)).normalize();
    const nearest = (u: number, v: number) => M.reduce((best, m, k) => { const q = P(k, m.c, 0), e = (q.x - u) ** 2 + (-q.z - v) ** 2; return e < best[1] ? [k, e] as [number, number] : best; }, [0, Infinity] as [number, number])[0];
    const ceil = (d: number, k: number) => yLow(d, st[k]) - 0.5; // the underside of the seats
    const standAt: [number, number][] = []; // the bays with a stand, for the queues
    const mirrorU = (g: THREE.BufferGeometry) => { const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, 1 - uv.getX(k)); return g; }; // lettering read from the other side of the walk
    if (oldC) {
      // What hung in the walk and stood on its floor in 2006-2010 (concourseOld.ts lists the photographs): the cable tray along
      // the columns, drum lights, the banners of former players (2006-2009 photographs; shown 2005-2015, the years outside
      // those photographed an assumption), the aisle boards, television sets (flat ones, so from 2005 like the banners), plaques on the columns, drinks carts.
      const kit = new OldConcourse(year <= 2007);
      let prev: THREE.Vector3 | undefined, nb = 0, ntv = 0;
      // the aisle boards: the third-base set where the walk runs behind third base, the first-base set behind first
      const boardA = nearest(-95, 60), boardB = nearest(60, -95);
      M.forEach((m, k) => {
        const al = along(k, m.c), dT = m.c + 2.6, t = P(k, dT, Math.min(ceil(dT, k) - 1.7, 12.6));
        if (prev) kit.tray(prev, t); prev = t;
        if (colAt.includes(k)) { // carried off the column on a bracket; a plaque on the column's two faces along the walk
          kit.tray(P(k, m.c, t.y - 0.25), P(k, dT + 0.75, t.y - 0.25));
          for (const sg of [-1, 1]) kit.plaque(P(k, m.c, 6.9).addScaledVector(al, sg * 0.5), al.clone().multiplyScalar(sg));
          if (year >= 2005 && ntv++ % 2 === 0) kit.tv(P(k, dT, t.y - 1.5).addScaledVector(al, ntv % 4 === 1 ? 0.9 : -0.9), al.clone().multiplyScalar(ntv % 4 === 1 ? 1 : -1), t.y);
        } else kit.hanger(t.clone().setY(t.y + 0.17), ceil(dT, k));
        if (k % 2 === 0) for (const d of [m.c - 7.5, m.c + 8]) {
          if (tunnels.has(k) && d < m.b + 12) continue;
          const q = P(k, d, Math.min(ceil(d, k) - 2, 13.5)); kit.pendant(q, ceil(d, k)); spot(q.x, q.z, 15, true);
        }
        if (year >= 2005 && k % 3 === 1 && k > 2 && k < M.length - 3) { const d = m.c + 9, top = Math.min(ceil(d, k) - 0.7, 18.5); kit.banner(P(k, d, top), al, Math.min(8, top - 10), nb++, ceil(d, k)); }
        if (k === boardA) kit.boards(P(k, m.c - 7, 12.6), al.clone().negate(), 'A', ceil(m.c - 7, k));
        if (k === boardB) kit.boards(P(k, m.c - 7, 12.6), al, 'B', ceil(m.c - 7, k), true);
        if (k % 12 === 4 && !tunnels.has(k) && !tunnels.has(k - 1)) kit.cart(P(k, m.b + 3, F), V(m.dir[0], m.dir[1], 0));
      });
      // the programme stand of about 1988, kept to the years its prices fit (1988-90, an assumption); where it stood is not known
      if (year <= 1990) { const k = nearest(-118, 52), al = along(k, M[k].c), q = P(k, M[k].c + 5.5, F).addScaledVector(al, 5); kit.programs(q, al.clone().negate()); crowd.avoid.push(q); }
      // "First Aid" over the first pair of doors in the street-side wall (the sign from 13 July 2008; which door it marked is not known)
      // and two gooseneck lamps over each stand, above its awning (the stands are found as the loop below finds them)
      let fd = -1; for (let i = 2, n2 = 0; i < st.length - 3; i += 3) {
        if (standSkip(i)) continue;
        if (n2++ % 4 === 3) { if (fd < 0) fd = i; continue; }
        for (const f of [0.25, 0.75]) { const q = P(i, M[i].L - 0.1, 13.5).lerp(P(i + 1, M[i + 1].L - 0.1, 13.5), f), n = V(-M[i].dir[0], -M[i].dir[1], 0); kit.gooseneck(q, n); spot(q.x + n.x * 4.2, q.z + n.z * 4.2, 9, true); }
      }
      if (fd >= 0) kit.firstAid(P(fd, M[fd].L - 0.16, 8.7).lerp(P(fd + 1, M[fd + 1].L - 0.16, 8.7), 0.5), V(-M[fd].dir[0], -M[fd].dir[1], 0));
      kit.flush((g, m) => add('concourse', g, m, { cast: false }));
    }
    if (newC) {
      // What the photograph of 10 August 2016 shows hanging in the walk and standing on its floor (concourse2016.ts lists
      // it). Held to 2025, an assumption. The aisle boards and the round sign in that photograph are too blurred to read
      // and are left out; the banners, plaques and carts of 2006-2010 are not in it and are not drawn.
      const kit = new Concourse2016();
      let prevT: THREE.Vector3 | undefined, prevP: THREE.Vector3 | undefined, ncol = 0;
      M.forEach((m, k) => {
        const al = along(k, m.c), across = V(m.dir[0], m.dir[1], 0);
        // the cable tray, beside the columns on the side away from the stands
        const dT = m.c - 3.4, t = P(k, dT, Math.min(ceil(dT, k) - 2.3, 13.6));
        if (prevT) kit.wideTray(prevT, t); prevT = t; kit.trapeze(t, across, ceil(dT, k));
        // the white pipe, high along the wall across from the stands
        const dP = m.b + 2.3, pp = P(k, dP, ceil(dP, k) - 1.45);
        if (prevP) kit.pipe(prevP, pp); prevP = pp; if (k % 2 === 0) kit.strap(pp.clone().setY(pp.y + 0.5), ceil(dP, k));
        // box lights in the rows by the walls, drum lights down the middle
        if (k % 2 === 1) [m.b + 5, m.c + 3.5, m.L - 5].forEach((d, j) => {
          if (j === 0 && (tunnels.has(k) || tunnels.has(k - 1))) return; // not over the head of a stair
          const q = P(k, d, Math.min(ceil(d, k) - 2.4, 13.8));
          if (j === 1) kit.pendant(q, ceil(d, k)); else kit.boxLight(q, ceil(d, k));
          fixtures.push(q);
        });
        if (colAt.includes(k)) { // a television set by every other column, a bin at the foot of the others
          const sg = ncol % 4 < 2 ? 1 : -1;
          if (ncol++ % 2 === 0) kit.tvOnColumn(P(k, m.c + 2.6, 9.9).addScaledVector(al, sg * 0.3), al.clone().multiplyScalar(sg), P(k, m.c, 9.9));
          else { const q = P(k, m.c, F).addScaledVector(al, sg * 2.2); if (!crowd.avoid.some(a => (a.x - q.x) ** 2 + (a.z - q.z) ** 2 < 36)) kit.bin(q); } // not in the way of the 2025 walk
        }
      });
      // two gooseneck lamps over each stand, above its awning (one lit over the Cubhouse sign on 10 August 2016)
      for (let i = 2, n2 = 0; i < st.length - 3; i += 3) {
        if (standSkip(i) || n2++ % 4 === 3) continue;
        for (const f of [0.25, 0.75]) { const q = P(i, M[i].L - 0.1, 13.5).lerp(P(i + 1, M[i + 1].L - 0.1, 13.5), f), n = V(-M[i].dir[0], -M[i].dir[1], 0); kit.gooseneck(q, n); fixtures.push(q.clone().addScaledVector(n, 4.2).setY(12.9)); }
      }
      // The restroom wall, across the walk from the stands: the "Women's Restroom" board standing out over the door, the
      // WOMEN plate beside it, grey doors set back in the block, and above the block green-framed mesh with plant behind.
      // The photograph is taken by the aisle boards for the 110s and 210s, so behind third base; which bay is an assumption.
      const free = (k: number) => k > 1 && k < M.length - 2 && !tunnels.has(k) && !tunnels.has(k - 1);
      let rb = nearest(-95, 60); while (!free(rb) && rb < M.length - 3) rb++;
      const wallN = (k: number) => V(M[k].dir[0], M[k].dir[1], 0), mid = (k: number, y: number, f = 0.5) => P(k, M[k].b, y).lerp(P(k + 1, M[k + 1].b, y), f);
      kit.door(mid(rb, F), wallN(rb), 5.4, 8.2); kit.restroomSign(P(rb, M[rb].b, 10.5), wallN(rb)); kit.womenPlate(mid(rb, 7.7, 0.1).addScaledVector(wallN(rb), 0.06), wallN(rb));
      for (const k of [rb - 2, rb + 2]) if (free(k) && free(k + 1)) kit.door(mid(k, F), wallN(k), 6.4, 9);
      const meshM = alphaMat('concMesh16', T.chainLinkTexture('#2f6a4c', 0.9), { roughness: 0.6 }), roomM = sharedMat('concPlant16', () => mat({ color: 0xa3a49c, roughness: 0.9, emissive: 0x4a4a44, side: THREE.DoubleSide })); // the room behind is lit
      for (let k = rb - 3; k <= rb + 3; k++) {
        if (!free(k) || tunnels.has(k + 1)) continue;
        const pair = [st[k], st[k + 1]], y0 = 11.4;
        add('concourse', ribbon(pair, (D, s) => { const d = fB(D, s) + 0.05; return [[d, y0], [d, yLow(d, s) - 0.62]]; }, [8, 8], true), roomM, { cast: false });
        add('concourse', ribbon(pair, (D, s) => { const d = fB(D, s) + 0.16; return [[d, y0], [d, yLow(d, s) - 0.62]]; }, [1.5, 1.5], true), meshM, { cast: false });
        const a0 = P(k, M[k].b + 0.2, y0), a1 = P(k + 1, M[k + 1].b + 0.2, y0), top = ceil(M[k].b, k) - 0.2;
        kit.frame(a0, a1); kit.frame(a0.clone().setY(top), a1.clone().setY(top)); kit.frame(a0, a0.clone().setY(top)); kit.frame(a1, a1.clone().setY(top));
        kit.frame(a0.clone().lerp(a1, 0.5), a0.clone().lerp(a1, 0.5).setY(top));
      }
      kit.flush((g, m) => add('concourse', g, m, { cast: false }));
    }
    if (nowC) {
      // 2024-2025: what the photographs of 4 July 2024, 28 September 2024 and 4 January 2025 show (concourse2024.ts lists
      // them and what each thing is taken from). The real columns stand about as far apart as every other station here, so
      // the photographed numbers fall close to their places: 31 opposite the marquee gates, 7 at the left-field end, 55 at
      // the right-field end. What stands between the photographed stretches is plain wall, an assumption.
      const kit = new Concourse2024(), PUTTY = 0xb9b8a6;
      const acrossAt = (k: number) => V(M[k].dir[0], M[k].dir[1], 0), clear = (q: THREE.Vector3, r = 6) => !nearWalk(q.x, q.z, r);
      // the way a wall's face looks between stations k and k + 1: the street-side wall's toward the field, the field-side wall's toward the street
      const faceOf = (k: number, street: boolean) => { const d = (kk: number) => street ? M[kk].L : M[kk].b, t = P(k + 1, d(k + 1), 0).sub(P(k, d(k), 0)).normalize(), n = new THREE.Vector3(-t.z, 0, t.x); return n.dot(acrossAt(k)) > 0 === street ? n.negate() : n; };
      // a line along the walk, d(k) ft out, from station k0 to k1: points on it by distance along it, with the way it runs
      // (al, toward the higher stations) and the level direction square to that (n, toward the street)
      const line = (k0: number, k1: number, d: (k: number) => number, y: number) => {
        const pts: THREE.Vector3[] = []; for (let k = k0; k <= k1; k++) pts.push(P(k, d(k), y));
        const cum = [0]; for (let j = 1; j < pts.length; j++) cum.push(cum[j - 1] + pts[j].distanceTo(pts[j - 1]));
        return { len: cum[cum.length - 1], at: (s: number) => { let j = 1; while (j < cum.length - 1 && cum[j] < s) j++;
          const al = pts[j].clone().sub(pts[j - 1]).normalize(), ac = acrossAt(Math.min(k1, k0 + j - 1));
          return { p: pts[j - 1].clone().lerp(pts[j], (s - cum[j - 1]) / (cum[j] - cum[j - 1] || 1)), al, n: ac.addScaledVector(al, -ac.dot(al)).normalize() }; } };
      };
      // the floor: a strip of grey pavers between buff courses along the columns and across the walk at each of them, and one buff course by each wall (IMG 5002, IMG021, IMG025)
      const bandM = sharedMat('concBand24', () => mat({ map: paverBandTexture(), roughness: 0.8, emissive: 0x1d1a18, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
      add('concourse', ribbon(st, (_D, _s, i) => { const d = M[i].c; return [[d - 1.667, F + 0.018], [d + 1.667, F + 0.018]]; }, [1.333, 3.333]), bandM, { cast: false });
      const buffM = sharedMat('concBuff24', () => mat({ color: 0xb08c64, roughness: 0.8, emissive: 0x1d1a18, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
      for (const f of [(m: typeof M[0]) => m.b + 2.4, (m: typeof M[0]) => m.L - 2.2])
        add('concourse', ribbon(st, (_D, _s, i) => { const d = f(M[i]); return [[d - 0.167, F + 0.012], [d + 0.167, F + 0.012]]; }, [1, 1]), buffM, { cast: false });
      const cross: THREE.BufferGeometry[] = [];
      // overhead: banks of conduit either side of the columns, a red conduit, three cream pipes, the conduits the lights hang from (IMG 8627, IMG020, IMG 4994)
      let prevW: THREE.Vector3 | undefined, prevA: THREE.Vector3 | undefined, prevB: THREE.Vector3 | undefined, prevR: THREE.Vector3 | undefined; const prevP: (THREE.Vector3 | undefined)[] = [], prevF: (THREE.Vector3 | undefined)[] = [];
      M.forEach((m, k) => {
        const al = along(k, m.c), across = acrossAt(k), isCol = colAt.includes(k);
        if (isCol) {
          kit.column(P(k, m.c, F), al, ceil(m.c, k) - 1.3, columnNumber(k));
          const d0 = tunnels.has(k) || tunnels.has(k - 1) ? stairEnd(tunnels.has(k) ? k : k - 1, k) + 0.6 : m.b + 2.4, a = P(k, d0, F + 0.012), b = P(k, m.L - 2.2, F + 0.012), h = al.clone().multiplyScalar(1.667), len = a.distanceTo(b);
          const g = new THREE.BufferGeometry().setFromPoints([a.clone().sub(h), b.clone().sub(h), b.clone().add(h), a.clone().sub(h), b.clone().add(h), a.clone().add(h)]);
          g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, len / 1.333, 0, len / 1.333, 1, 0, 0, len / 1.333, 1, 0, 1], 2)); g.computeVertexNormals();
          if (g.attributes.normal.getY(0) < 0) { const q = g.attributes.position.array as Float32Array, u = g.attributes.uv.array as Float32Array; for (let t = 0; t < 2; t++) { for (let c3 = 0; c3 < 3; c3++) { const x = q[t * 9 + 3 + c3]; q[t * 9 + 3 + c3] = q[t * 9 + 6 + c3]; q[t * 9 + 6 + c3] = x; } for (let c2 = 0; c2 < 2; c2++) { const x = u[t * 6 + 2 + c2]; u[t * 6 + 2 + c2] = u[t * 6 + 4 + c2]; u[t * 6 + 4 + c2] = x; } } g.computeVertexNormals(); }
          cross.push(g);
        }
        // It hangs about 14 ft up behind third base (IMG020) and lower toward the right-field end, where riveted girders cross
        // from the columns to the street wall 10.4 ft up and a bank of conduit runs along the top of the brick (IMG025).
        const lo = THREE.MathUtils.smoothstep(k, 80, 86), yA = lerp(13.9, 10.9, lo), yL = lerp(12.6, 11.2, lo);
        const a = P(k, m.c + 2.6, yA); if (prevA) kit.conduits(prevA, a, 9); prevA = a;
        const b2 = P(k, m.c - 4.4, yA + 0.5); if (prevB) kit.conduits(prevB, b2, 5); prevB = b2;
        const r = P(k, m.c + 1.05, yA - 0.4); if (prevR) kit.slab(prevR, r, 0.09, 0.09, 0xa9281f); prevR = r;
        for (let j = 0; j < 3; j++) { const q = P(k, m.c + 7.4 + j * 1.35, yA + 1.1); if (prevP[j]) kit.pipe(prevP[j]!, q, 0.5); prevP[j] = q; }
        if (k >= 86) { const q = P(k, m.L - 1.15, 10.3); if (prevW) kit.conduits(prevW, q, 7); prevW = q; if (k % 2 === 0) { kit.rack(q, across, 0.95, 11.5); if (isCol) { const g0 = P(k, m.c + 0.4, 11.35), g1 = P(k, m.L, 11.35); kit.slab(g0, g1, 0.12, 1.7, 0xa39f8c); kit.slab(g0.clone().setY(10.45), g1.clone().setY(10.45), 0.8, 0.12, 0xa39f8c); kit.slab(g0.clone().setY(12.25), g1.clone().setY(12.25), 0.8, 0.12, 0xa39f8c); } } }
        // dome lights, 19 in across: a row over the queues on its own stems (IMG 5002), two over the walk on conduits of their own (IMG025, IMG 8627)
        const rows = [m.c - 7, m.c + 5.2, m.c + 11.9];
        rows.forEach((d, j) => { if (j === 0) return; const q = P(k, d, yL); if (prevF[j]) kit.slab(prevF[j]!, q, 0.12, 0.12, 0xa5a8a4); prevF[j] = q; if (k % 4 === 0) kit.slab(q, q.clone().setY(ceil(d, k)), 0.045, 0.045, 0x9fa29e); });
        if (k % 2 === 0) {
          kit.rack(a, across, 1.3, ceil(m.c + 2.6, k)); kit.rack(b2, across, 0.8, ceil(m.c - 4.4, k)); kit.rack(P(k, m.c + 8.75, yA + 0.6), across, 2.2, ceil(m.c + 8.75, k));
          rows.forEach((d, j) => {
            if (j === 0 && (tunnels.has(k) || tunnels.has(k - 1))) return; // not over the head of a stair
            const q = P(k, d, j === 0 ? lerp(11.2, 10.2, lo) : lerp(10.4, 9.9, lo)); kit.dome(q, j === 0 ? ceil(d, k) : yL); fixtures.push(q);
          });
          // the row of columns along the street side, plain: standing free under the shop's windows, else let into the brick (IMG 8627, IMG025)
          if (k !== 92) { const q = P(k, m.L + (glazed(k) || glazed(k - 1) ? 0.3 : 0.05), F); if (clear(q, 5)) kit.column(q, al, ceil(m.L, k) - 0.4); }
          if (lobby(k)) for (const off of [9, 21]) { const q = P(k, m.L + off, 9.1); kit.dome(q, 10.4); fixtures.push(q); }
        }
        if (isCol) {
          if (k % 12 === 6) { const sg = k % 24 === 6 ? 1 : -1; kit.tv(P(k, m.c - 2.4, 10.8).addScaledVector(al, sg * 1.2), al.clone().multiplyScalar(sg), yA + 0.4); }
          if (k % 8 === 4) { const q = P(k, m.c, F).addScaledVector(al, 2.4); if (clear(q)) kit.bin(q); }
          if (k % 8 === 0) kit.antenna(P(k, m.c, lerp(11.5, 9.9, lo)), al);
        }
      });
      if (cross.length) add('concourse', mergeGeometries(cross)!, bandM, { cast: false });
      // the stands on the field side: tiled, open over a counter into a lit room, the band over the opening and the name on it
      // where a flat panel `w` ft wide goes on a front that bends: square to its chord, clear of the front all along
      const flat = (l: ReturnType<typeof line>, s: number, w: number) => {
        const a = l.at(Math.max(0, s - w / 2)), b = l.at(Math.min(l.len, s + w / 2)), al = b.p.clone().sub(a.p).normalize(), m = l.at(s), n = m.n.clone().addScaledVector(al, -m.n.dot(al)).normalize(), p = a.p.clone().lerp(b.p, 0.5);
        let out = 0; for (let f = 0.1; f < 1; f += 0.1) out = Math.max(out, l.at(Math.max(0, s - w / 2) + f * w).p.sub(p).dot(n)); return { p: p.addScaledVector(n, out), n };
      };
      const green = STANDS24.find(q => q.band === 'G' && !q.name)!, condiments = STANDS24.filter(q => q === green || q.name === 'chicagoDogs');
      STANDS24.forEach(q => {
        const front = line(q.k0, q.k1, k => M[k].b + 0.7, 0), sw = A24[('sw' + q.band) as 'swG' | 'swR' | 'swN' | 'swC' | 'swB'];
        const tile = !q.black; // the counter's face: white tile (4 January 2025, IMG 5318), or black at Chicago Dogs (28 September 2024, IMG021), whose white ornament is left off
        const pt = (k: number, off: number, y: number) => P(k, M[k].b + off, y);
        for (let k = q.k0; k <= q.k1; k++) { // the posts between the bays, and the walls at the two ends
          const n = acrossAt(k); kit.block(pt(k, 0.35, (F + 7.7) / 2), n, 0.5, 7.7 - F, 0.7, PUTTY);
          if (k === q.k0 || k === q.k1) kit.slab(pt(k, -9, 3.9), pt(k, 0, 3.9), 0.36, 7.6, 0xe3e1d9);
        }
        for (let k = q.k0; k < q.k1; k++) {
          const n = acrossAt(k), mid = (off: number, y: number, f = 0.5) => pt(k, off, y).lerp(pt(k + 1, off, y), f);
          kit.quad(pt(k, 0.7, 8), pt(k + 1, 0.7, 8), pt(k + 1, 0.7, 9.2), pt(k, 0.7, 9.2), sw, n);                  // the band, 8.0 to 9.2 ft up (measured: IMG 5319, 4986, IMG021)
          kit.slab(pt(k, 0.35, 9.23), pt(k + 1, 0.35, 9.23), 0.8, 0.06, 0x1a1f1c); kit.slab(pt(k, 0.35, 7.84), pt(k + 1, 0.35, 7.84), 0.8, 0.3, PUTTY);
          kit.slab(pt(k, -0.6, F + 1.6), pt(k + 1, -0.6, F + 1.6), 1.9, 3.2, tile ? 0xdedcd4 : 0x17191a);              // the counter
          kit.quad(pt(k, 0.36, F), pt(k + 1, 0.36, F), pt(k + 1, 0.36, 3.42), pt(k, 0.36, 3.42), tile ? A24.counter : A24.swBlack, n);
          kit.slab(pt(k, -0.55, 3.46), pt(k + 1, -0.55, 3.46), 2.15, 0.08, 0xb9bcbd);
          kit.quad(pt(k, -9, F), pt(k + 1, -9, F), pt(k + 1, -9, 7.7), pt(k, -9, 7.7), q.brick ? A24.interiorBrick : A24.interior, n, true); // the room behind
          kit.slab(pt(k, -4.5, 7.8), pt(k + 1, -4.5, 7.8), 9.2, 0.2, 0xeceae2);
          for (const off of [-2.8, -6.4]) kit.tubeLight(mid(off, 7.66, 0.22), mid(off, 7.66, 0.78));
          kit.duct(pt(k, 4, 13.2), pt(k + 1, 4, 13.2)); kit.rack(pt(k, 4, 12.7), acrossAt(k), 1.3, ceil(M[k].b + 4, k)); // sheet-metal duct over the queue (IMG 5002, 5319); its hangers are ours
          fixtures.push(mid(-4, 7.6)); standAt.push([k, 0]);
          if (hash(k * 3.7 + year) > 0.3) { // someone serving
            const t = 0.25 + 0.5 * hash(k * 5.1), p2 = lerp2(st[k].a, st[k + 1].a, t), d = M[k].b - 3.4;
            crowd.seat(p2[0] + M[k].dir[0] * d, F + 2.95, -(p2[1] + M[k].dir[1] * d), Math.atan2(-M[k].dir[0], M[k].dir[1]) + Math.PI, hash(k * 1.9 + year), 0.9, true);
          }
        }
        if (q.k1 > q.k0 + 1) kit.sign(pt(q.k0 + 1, 0.72, 5.6), acrossAt(q.k0 + 1), 0.44, 0.6, A24.cashless);
        const slots = q.words.length, room = front.len / slots - 0.4;
        q.words.forEach((t, j) => { if (!t) return; const w = Concourse2024.wordWidth(1.04, q.band, t), k = Math.min(1, room / w), { p, n } = flat(front, front.len * (j + 0.5) / slots, w * k); kit.word(p.setY(8.6).addScaledVector(n, 0.03), n, 1.04 * k, q.band, t); });
        if (q.name) { const { p, n } = flat(front, front.len / 2, Concourse2024.letteringWidth(q.nameH, q.name)); kit.lettering(p.setY(9.2 + q.nameH * 0.44).addScaledVector(n, 0.12), n, q.nameH, q.name); }
        // the queue: posts and belts in a line, two ribbed screens
        const rope = line(q.k0, q.k1, k => M[k].b + 10, F), posts: THREE.Vector3[] = []; for (let s = 2.5; s < rope.len - 2; s += 6.5) posts.push(rope.at(s).p);
        posts.forEach((p, j) => { if (!clear(p, 5)) return; kit.post(p); if (j > 0 && j % 4 !== 0 && clear(posts[j - 1], 5)) kit.belt(posts[j - 1], p); });
        for (const f of [0.3, 0.7]) { const a = line(q.k0, q.k1, k => M[k].b + 3.6, F), b = line(q.k0, q.k1, k => M[k].b + 8.6, F), pa = a.at(a.len * f).p, pb = b.at(b.len * f).p; if (clear(pa, 5) && clear(pb, 5)) kit.screen(pa, pb); }
        if (q === green) { // 4 January 2025 (IMG 5002): "GRAB & GO" under this stand's band, "EXIT" on the first post of its queue
          const g = front.at(front.len * 0.42); kit.sign(g.p.setY(7.5).addScaledVector(g.n, 0.05), g.n, 2.0, 0.6, A24.grabGo);
          if (posts.length && clear(posts[0], 5)) { const e = rope.at(2.5); kit.block(posts[0].clone().setY(F + 3.9), e.n, 1.16, 1.58, 0.08, 0x152a1f); kit.sign(posts[0].clone().setY(F + 3.9).addScaledVector(e.n, 0.05), e.n, 1.1, 1.5, A24.exit); }
        }
        // A condiment station past the end of the stand, standing across the queues' side of the walk from the columns toward
        // the stands (IMG021, IMG 5002: about 9 ft long, its near end 1 ft off the line of columns).
        if (condiments.includes(q)) { const kc = q.k1 + 1, p = P(kc, M[kc].c - 5.9, F); if (clear(p, 8)) kit.kiosk(p, acrossAt(kc)); }
      });
      // the 1914 Club's door in its brick, on the field side past the third-base Chicago Dogs (4 January 2025, IMG 4993)
      { const k = 32, n = faceOf(k, false), at = (y: number, off: number) => P(k, M[k].b + off, y).lerp(P(k + 1, M[k + 1].b + off, y), 0.5);
        kit.block(at(F + 4.3, 0.08), n, 7.4, 8.6, 0.12, 0x101211); kit.sign(at(F + 4.3, 0.16), n, 7.0, 8.4, A24.clubDoor);
        kit.block(at(9.75, 0.22), n, 8.8, 1.5, 0.44, 0xcfc6ad); kit.sign(at(9.75, 0.46), n, 6.6, 1.32, A24.club); }
      // lit EXIT boxes where two photographs show them: by column 19, read walking toward home plate with its arrow to the
      // left (28 September 2024, IMG020), and before the 1914 Club's door, read from the walk with its arrow to the left (4 January 2025, IMG 4991)
      { const k = 24, d = M[k].c - 5; kit.exitBox(P(k, d, 10.3).addScaledVector(along(k, d), -3), along(k, d).negate(), true, ceil(d, k)); }
      { const k = 32, d = M[k].b + 6; kit.exitBox(P(k, d, 10.2).lerp(P(k + 1, M[k + 1].b + 6, 10.2), 0.5), faceOf(k, false), true, ceil(d, k)); }
      // the aisles over two of the stairs to the seats, where the model's stairs fall close to the photographed ones:
      // 110-112 / 210-212 by column 16 (IMG 4986) and 123-125 / 223-225 by column 45 (IMG 5002)
      for (const [i, reg] of [[20, A24.portal110], [76, A24.portal123]] as const) if (tunnels.has(i)) kit.portal(P(i, Math.max(stairEnd(i, i), M[i].b) + 0.2, 9.1), P(i + 1, Math.max(stairEnd(i, i + 1), M[i + 1].b) + 0.2, 9.1), acrossAt(i), reg);
      // the street side. Over the marquee gates: the words along the band under the shop's upper windows, in the order the
      // photographs give them, and CUBS STORE across the glass
      { const gl = line(42, 58, k => M[k].L - 0.2, 12.02); let j = 0; for (let s = gl.len - 6; s > 4; s -= 11.5) { const { p, n } = gl.at(s); kit.glassWord(p, n.negate(), 0.62, j++); }
        const big = line(44, 53, k => M[k].L - 0.32, 16.6), hW = 3.8, w1 = Concourse2024.letteringWidth(hW, 'cubsGlass'), w2 = Concourse2024.letteringWidth(hW, 'storeGlass'), c0 = big.len / 2;
        const a = big.at(c0 + (w2 + 1.5) / 2), b = big.at(c0 - (w1 + 1.5) / 2); kit.lettering(a.p, a.n.negate(), hW, 'cubsGlass'); kit.lettering(b.p, b.n.negate(), hW, 'storeGlass'); }
      // the shop's own front beside the gates: lit windows under green panels lettered CUBS STORE, and the doors under
      // the name in blue neon (4 January 2025, IMG 5314, 5319)
      for (let k = 53; k <= 56; k++) {
        const n = faceOf(k, true), pt = (kk: number, y: number, off = 0.12) => P(kk, M[kk].L - off, y), mid = (y: number, off = 0.12) => pt(k, y, off).lerp(pt(k + 1, y, off), 0.5);
        kit.quad(pt(k, F + 0.5), pt(k + 1, F + 0.5), pt(k + 1, 8.3), pt(k, 8.3), k === 55 ? A24.shopDoor : A24.shop, n, true);
        kit.slab(pt(k, F + 0.25, 0.2), pt(k + 1, F + 0.25, 0.2), 0.4, 0.5, PUTTY); kit.slab(pt(k, 8.85, 0.2), pt(k + 1, 8.85, 0.2), 0.4, 1.1, 0x1c4631);
        if (k !== 55) kit.sign(mid(8.85, 0.42), n, 4.6, 1.1, A24.storeHead);
        fixtures.push(mid(8.4, 3));
        if (k === 55) { kit.slab(pt(k, 10.1, 0.8), pt(k + 1, 10.1, 0.8), 1.6, 0.3, 0xd8d2bf); kit.lettering(mid(10.95, 0.75), n, 1.3, 'cubsStore'); }
      }
      // the Cubs Store by columns 53 and 54: its doors in a pale surround in the brick, the name in blue neon over them, and
      // the lift's bronze doors beside it (28 September 2024, IMG025). The club's roundel beside the door is left off.
      { const k = 92, n = faceOf(k, true), pt = (kk: number, y: number, off = 0.12) => P(kk, M[kk].L - off, y), mid = (kk: number, y: number, off = 0.12) => pt(kk, y, off).lerp(pt(kk + 1, y, off), 0.5);
        kit.quad(pt(k, F + 0.1), pt(k + 1, F + 0.1), pt(k + 1, 8.2), pt(k, 8.2), A24.shopDoor, n, true); kit.slab(pt(k, 9.6, 0.2), pt(k + 1, 9.6, 0.2), 0.4, 2.8, 0xcfcab4); fixtures.push(mid(k, 8.4, 3));
        for (const kk of [k, k + 1]) kit.block(pt(kk, (F + 11) / 2, 0.25), acrossAt(kk), 0.7, 11 - F, 0.5, 0xcfcab4);
        kit.lettering(mid(k, 8.95, 0.46), n, 0.95, 'cubsStore');
        kit.plainDoor(mid(90, F, 0.04), faceOf(90, true), 4.2, 7.6, 0x7b6244, 0x9a8a6a); }
      // two more on the street side, past the Cubs Store by columns 34 and 35: Cubs Authentics, its name in blue over a lit
      // front, and the first-aid room (4 January 2025, IMG 5319)
      { const k = 57, n = faceOf(k, true), pt = (kk: number, y: number, off = 0.12) => P(kk, M[kk].L - off, y), mid = (y: number, off = 0.12) => pt(k, y, off).lerp(pt(k + 1, y, off), 0.5);
        kit.quad(pt(k, F + 0.5), pt(k + 1, F + 0.5), pt(k + 1, 7.4), pt(k, 7.4), A24.shop, n, true); kit.slab(pt(k, F + 0.25, 0.2), pt(k + 1, F + 0.25, 0.2), 0.4, 0.5, PUTTY); kit.lettering(mid(8.25, 0.24), n, 0.95, 'cubsAuthentics'); fixtures.push(mid(8.4, 3)); }
      { const k = 60, n = faceOf(k, true), at = (y: number, off = 0.04) => P(k, M[k].L - off, y).lerp(P(k + 1, M[k + 1].L - off, y), 0.5); kit.plainDoor(at(F), n, 3.6, 7.2, 0xb4b3a3); kit.sign(at(8.6, 0.09), n, 2.3, 1.49, A24.firstAid); }
      // restroom plates on the brick: the figure of a woman near columns 22 and 51 (IMG020, IMG025), of a man near column 38 (IMG 5001)
      for (const [k, reg] of [[30, A24.women], [88, A24.women], [62, A24.men]] as const) kit.sign(P(k, M[k].L - 0.07, 8.6).lerp(P(k + 1, M[k + 1].L - 0.07, 8.6), 0.5), faceOf(k, true), 1.25, 1.25, reg);
      // the green boards giving the aisles. Each is read from the side its photograph was taken from; its back is plain.
      { const k = 15, d = M[k].c; kit.board(P(k, d, 14), acrossAt(k), 15.6, 4.1, A24.signA, ceil(d, k)); }                           // between columns 14 and 15, facing the street (IMG 4986)
      { const k = 87, d = M[k].c + 7.7; kit.board(P(k, d, 10), along(k, d), 10, 2, A24.signB, 11); }                              // past column 52, read walking toward home plate (IMG025)
      { const k = 26, d = M[k].c - 2.4; kit.board(P(k, d, 12.3), along(k, d).negate(), 1.5, 3.6, A24.blade, 14.3); }               // by column 20, read walking toward home plate (IMG020)
      { const k = 51, d = M[k].L - 5.5; kit.board(P(k, d, 10.3), along(k, d).negate(), 3.4, 1.56, A24.signSmall, 12.6); }              // by the Cubs Store, read walking away from home plate (IMG 5319)
      kit.flush((g, m) => add('concourse', g, m, { cast: false }));
    }
    if (lights.length) add('concourse', mergeGeometries(lights)!, glowM, { cast: false });
    // concession stands in the fronts: a lit menu board over a steel counter, the name on a sign above
    // From 1990: only names a photograph shows - CHICAGO DOGS (2006), THIRST QUENCHING DRINKS (13 July 2008), THE CUBHOUSE
    // (August 2009; its red lettering is there again on 10 August 2016), GIFT SHOP (2010, inside Gate F). Which stand stood
    // where is not known, and the four names are held from 2016 to 2025 as an assumption: work on the park went on
    // after 2016 and no photograph of the stands after that date is on disk. The names before 1990 are older guesses
    // with no photograph behind them.
    const names = year < 1950 ? ['REFRESHMENTS', 'HOT DOGS', 'SCORE CARDS', 'BEER', 'PEANUTS', 'SOFT DRINKS'] : year < 1990 ? ['HOT DOGS', 'BEER', 'SOUVENIRS', 'REFRESHMENTS', 'PEANUTS', 'FROSTY MALT']
      : ['CHICAGO DOGS', 'THIRST QUENCHING DRINKS', 'THE CUBHOUSE', 'GIFT SHOP'];
    const awnM = sharedMat('concAwning', () => mat({ color: 0x2452b4, roughness: 0.5, metalness: 0.3, emissive: 0x070e20, side: THREE.DoubleSide }));
    const backT = sharedMat('concBackM', () => mat({ map: T.concessionBackTexture(), emissive: 0xffffff, emissiveMap: T.concessionBackTexture(), emissiveIntensity: 0.35, roughness: 0.8 }));
    const counterM = sharedMat('concCounter' + modern, () => mat({ color: modern ? 0x8a8f8a : 0x6b5a45, roughness: 0.5, metalness: modern ? 0.4 : 0 }));
    let n = 0;
    const shelfM = sharedMat('concShelf', () => mat({ color: 0x1c1d1e, roughness: 0.5, metalness: 0.3, side: THREE.DoubleSide }));
    for (let i = 2; i < st.length - 3 && !nowC; i += 3) {
      const pair = [st[i], st[i + 1]], len = dist(lerp2(pair[0].a, pair[0].b, 0.4), lerp2(pair[1].a, pair[1].b, 0.4));
      // 1990-2015, field side: a dark shelf on the block wall at every other of these bays (August 2009, Flickr 3784151016, 3783360329)
      if (oldC && i % 2 === 0 && !tunnels.has(i) && !tunnels.has(i - 1) && !tunnels.has(i + 1)) add('concourse', ribbon(pair, (D, s) => { const b = fB(D, s); return [[b + 1.5, 3.22], [b + 1.5, 3.42], [b, 3.42]]; }, [len, 4], true), shelfM, { cast: false });
      if (standSkip(i)) continue;
      if (n % 4 === 3) { // every fourth opening a pair of doors to the rooms behind
        add('concourse', ribbon(pair, (D, s) => { const b = sd(D, s, 0.06); return [[b, F], [b, 7.2]]; }, [len, 7.2], !photoC), doorM, { cast: false }); n++; continue;
      }
      const name = names[n++ % names.length]; standAt.push([i, len]);
      const signM = sharedMat('concSign' + name + (year < 1950), () => { const t = T.concessionSignTexture(name, year < 1950); return mat({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.55, roughness: 0.7 }); });
      const back = ribbon(pair, (D, s) => { const b = sd(D, s, 0.06); return [[b, 3.4], [b, 7.4]]; }, [len, 4], !photoC);
      add('concourse', photoC ? mirrorU(back) : back, backT, { cast: false });
      add('concourse', ribbon(pair, (D, s) => [[sd(D, s, 2.6), F], [sd(D, s, 2.6), 3.5], [sd(D, s, 0), 3.5]], [len, 4], !photoC), counterM);
      // a blue metal awning over the stand (13 July 2008, August 2009, 10 August 2016)
      if (photoC) add('concourse', ribbon(pair, (D, s) => [[sd(D, s, 0.1), 13.1], [sd(D, s, 3.1), 10.9], [sd(D, s, 3.1), 10.3]], [len, 3.6], true), awnM, { cast: false }); // sloped, with a fascia along its front edge
      const sign = lettered(ribbon(pair, (D, s) => { const b = sd(D, s, 0.08); return [[b, 8], [b, 10.4]]; }, [len, 2.4], !photoC));
      add('concourse', photoC ? mirrorU(sign) : sign, signM, { cast: false });
    }
    const side = photoC ? -1 : 1; // people walk on the side of the columns away from the stands: toward the street, or in 1990-2023 toward the field
    // people: a queue at each stand, others walking or standing about, more of them in the busier modern park; fewer on a thin day
    const busy = year >= 1984 ? 2.6 : year >= 1946 ? 1.8 : 1.3;
    for (const [i] of standAt) {
      const s = st[i], s2 = st[i + 1], D = dist(s.a, s.b), { dir } = sdir(s), face = Math.atan2(-dir[0], dir[1]);
      for (let k = 0; k < 3; k++) {
        if (hash(i * 7.3 + k + year) > 0.8) continue;
        const t = 0.3 + 0.4 * hash(i * 3.1 + k * 1.7), d = sd(D, s, 3.4 + k * 2.1), p = lerp2(s.a, s2.a, t), q: P2 = [p[0] + dir[0] * d, p[1] + dir[1] * d];
        if (crowd.seat(q[0], F + 2.95, -q[1], face + (photoC ? Math.PI : 0) + (hash(i + k * 9.1) - 0.5) * 0.6, hash(i * 1.37 + k * 3.3 + year), 0.9, true)) spot(q[0],-q[1],3.8);
      }
    }
    st.forEach((s, i) => {
      if (i >= st.length - 1 || tunnels.has(i)) return;
      const s2 = st[i + 1], D = dist(s.a, s.b), { dir } = sdir(s), b = fB(D, s) + 5, L = wS(D, s) - 2;
      const m = Math.floor(busy + hash(i * 5.7 + year));
      for (let k = 0; k < m; k++) {
        const t = hash(i * 2.3 + k * 4.1), d = b + (L - b) * hash(i * 9.7 + k * 1.3 + 0.5), p = lerp2(s.a, s2.a, t), q: P2 = [p[0] + dir[0] * d, p[1] + dir[1] * d];
        const off = (d - colD(D, s)) * side; if (off > 1.2 && off < 13) continue; // the two lines people walk along are left clear
        if (crowd.seat(q[0], F + 2.95, -q[1], hash(i * 3.9 + k) * Math.PI * 2, hash(i * 0.71 + k * 5.9 + year * 0.1), 0.9, true)) spot(q[0],-q[1],3.8);
      }
    });
    const spotMat = (lit: boolean) => sharedMat('floorSpot'+lit, () => {
      const map = T.canvasTex('concFalloff',64,64,c => {
        const g=c.createRadialGradient(32,32,0,32,32,32);
        g.addColorStop(0,'white'); g.addColorStop(.4,'rgba(255,255,255,.55)'); g.addColorStop(1,'rgba(255,255,255,0)');
        c.fillStyle=g; c.fillRect(0,0,64,64);
      }, false);
      return new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,
        color:lit ? 0xffe3b9 : 0x080909, opacity:lit ? .16 : .65, toneMapped:false});
    });
    for (const batch of [pools,contacts]) {
      if (!batch.length) continue;
      const lit = batch === pools;
      const material = spotMat(lit);
      const patch=add('concourse',mergeGeometries(batch)!,material,{cast:false,receive:false});
      patch.renderOrder=lit ? 1 : 2;
      patch.raycast=()=>{};
    }
    crowd.flush(park, 'concourse');
    // People on the move along the walk, on the open side of the columns, keeping to the right; more of them in the busier modern
    // park and on a fuller day. 13 July 2008 shows the walk packed before a game (research/img/p2/park25/ov_35628160613.jpg);
    // the numbers here are far short of that and are an assumption for every year.
    {
      const path = st.map(s => { const { D, dir } = sdir(s), c = colD(D, s); return { p: V(s.a[0] + dir[0] * c, s.a[1] + dir[1] * c, 0), across: V(dir[0], dir[1], 0) }; });
      const m = path.length >> 1, right = path[m + 1].p.clone().sub(path[m].p).normalize().cross(new THREE.Vector3(0, 1, 0)), sg = right.dot(path[m].across) > 0 ? 1 : -1;
      // two lines side by side, those with the wall on their right keeping to it; nearer the columns in 1990-2023, clear of the stairs and carts
      const inner: [number, number] = side > 0 ? [2, 6.6] : [-5.2, -1.8], outer: [number, number] = side > 0 ? [7.4, 12.4] : [-9.4, -6];
      const lanes: [[number, number], [number, number]] = sg * side > 0 ? [outer, inner] : [inner, outer];
      const sw = strollers(year, Math.round((year >= 1984 ? 150 : year >= 1946 ? 90 : 56) * (0.3 + 0.7 * (o.crowd ?? 0.7))), path, lanes, F, 'concourse', spotMat(false), (wS(dist(st[m].a, st[m].b), st[m]) - fB(dist(st[m].a, st[m].b), st[m])) / 2 - 3);
      park.add(sw.group); park.userData.stroll = sw;
    }
    if (litC) lightConcourse(park, fixtures, walls, nowC);
  }

  const sheet = (hex: string) => sharedMat('roof' + hex, () => new THREE.MeshStandardMaterial({ map: T.roofDetail(hex), normalMap: T.grainNormal(), normalScale: new THREE.Vector2(0.3, 0.3), roughness: 0.85, side: THREE.DoubleSide })), roofMat = sheet(modern ? '#4a4d4b' : year >= 1938 && year < 1960 ? '#2e312e' /* near-black in 1951 and 1958: 55 against 225 for the wall and 110 for the grass */ : '#3d403c');
  // the stand's columns: dark in 1929, pale grey in 1970 and in every colour photograph since (cubs-reds-1970.jpg, 1997, 2012, 2025);
  // the change is not photographed, so the dark is held to 1969
  const colM = year >= 1970 ? steelMat(0xc3c6bf) : steel;
  const cols: THREE.BufferGeometry[] = [], truss = new QuadList();
  const post = (s: Station, d: number, y0: number, y1: number, r = 0.45) => {
    const D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
    const c = new THREE.BoxGeometry(r * 1.7, y1 - y0, r * 1.7); c.rotateY(Math.atan2(-dir[0], dir[1])); c.translate(s.a[0] + dir[0] * d, (y0 + y1) / 2, -(s.a[1] + dir[1] * d)); cols.push(c);
  };
  /** An open truss in the plane of a station, between two points of the section, `depth` ft deep below the top chord. */
  const trussAt = (s: Station, d0: number, y0: number, d1: number, y1: number, depth: number) => {
    const { dir } = sdir(s), P = (d: number, y: number) => [s.a[0] + dir[0] * d, y, -(s.a[1] + dir[1] * d)];
    truss.quad(P(d0, y0 - depth), P(d1, y1 - depth), P(d1, y1), P(d0, y0), 0, Math.max(1, Math.round(Math.hypot(d1 - d0, y1 - y0) / (depth * 1.6))), 0, 1);
  };

  // single-deck roof of 1923: 90 ft trusses, posts 64 ft in front of the rear columns (kept on the first-base side through 1927)
  for (const run of splitRuns(st, s => !hasDeck(s) && year < 1928)) {
    const rY = (D: number, s: Station) => lowTop(D, s) + 17;
    add('roof', ribbon(run, (D, s) => [[lowL(D, s) - 90, rY(D, s) + 3], [lowL(D, s) - 90, rY(D, s) + 5], [lowL(D, s) + 2, rY(D, s) + 1], [lowL(D, s) + 2, rY(D, s)], [lowL(D, s) - 90, rY(D, s) + 3]], [28, 40]), roofMat);
    for (let i = 1; i < run.length - 1; i += 3) {
      const s = run[i], D = dist(s.a, s.b); post(s, lowL(D, s) - 64, yLow(lowL(D, s) - 64, s), rY(D, s) + 2.5); post(s, lowL(D, s), lowTop(D, s), rY(D, s) + 0.5);
      trussAt(s, lowL(D, s) - 89, rY(D, s) + 3, lowL(D, s) + 1, rY(D, s), 6);
    }
  }

  const up = st.filter(hasDeck);
  if (up.length > 2) {
    // The deck front is a shallow beam, about 3 ft, with an open pipe rail over it. Pale in 1929 (cubs-park-crowd-panorama-1929.jpg),
    // 1970 (cubs-reds-1970.jpg) and 1997 (grandstand-from-right-1997.jpg); green in 2012 (first-base-grandstand-2012.jpg). The year of
    // the change is not photographed: placed at 2012.
    const fasciaM = sharedMat('fascia' + modern, () => mat({ color: modern ? 0x1f3a2c : 0x3a5a48, roughness: 0.6, metalness: 0.25, normalMap: T.grainNormal(), normalScale: new THREE.Vector2(0.2, 0.2) }));
    const edgeC = year >= 2012 ? 0x45644f : 0xaeb3a9, edgeM = sharedMat('deckEdge' + edgeC, () => mat({ color: edgeC, roughness: 0.65, metalness: 0.2, normalMap: T.grainNormal(), normalScale: new THREE.Vector2(0.2, 0.2) }));
    add('upperDeck', ribbon(up, (D, s) => [[upF(D, s) - 1.5, upY0 - 2.6], [upF(D, s) - 1.5, upY0 + 0.4], [upF(D, s), upY0 + 0.4], [upF(D, s), upY0 - 0.2]], [20, 3]), edgeM);
    // An LED ribbon along the fascia. First seen in August 2012; none in the 1997 or 2005 photographs, so the start year between
    // is unknown and placed at 2012. 2012 content as read in research/img/p2/interior/2012_lf-fascia-ribbon_ribbon2012.jpg
    // (valspar paint, UNITED, the at-bat line, freecreditscore.com) and 2012_1b-grandstand_7812063764.jpg (StubHub, FINAL
    // SCORE, Liberty Mutual, Auto. Home. Life.); held to 2014. From 2015 the 2021 and 2024 photographs ("Welcome to WRIGLEY
    // FIELD", the homestand, nuveen).
    if (year >= 2012) {
      const rt = year < 2015 ? T.canvasTex('udRibbon12', 2048, 48, (c, w, h) => {
        c.fillStyle = '#0d151c'; c.fillRect(0, 0, w, h); c.textBaseline = 'middle'; let x = 0;
        const panel = (t: string, bg: string, fg: string, font: string, pad = 34) => { c.font = font; const tw = c.measureText(t).width + pad * 2; c.fillStyle = bg; c.fillRect(x + 2, 3, tw - 4, h - 6); c.fillStyle = fg; c.fillText(t, x + pad, h / 2 + 1); x += tw; };
        const sans = '700 26px Arial, sans-serif';
        panel('valspar paint', '#c41f33', '#ffffff', '600 28px Arial, sans-serif', 60); panel('UNITED', '#2d6db5', '#ffffff', '700 24px Arial, sans-serif');
        panel('AT BAT 53   AVG .200   BALL 1   STRIKE 2   OUT 2   INN 4', '#0d151c', '#ffffff', sans); panel('UNITED', '#2d6db5', '#ffffff', '700 24px Arial, sans-serif');
        panel('freecreditscore.com', '#3b3346', '#ffffff', '600 26px Arial, sans-serif', 40); panel('StubHub', '#1d5fb0', '#ffffff', sans); panel('FINAL SCORE', '#0d151c', '#ffffff', sans);
        panel('Liberty Mutual', '#1b2a52', '#f5c400', sans); panel('Auto. Home. Life.', '#2a4f9c', '#ffffff', sans, 40);
      }) : T.canvasTex('udRibbon', 2048, 48, (c, w, h) => { c.fillStyle = '#123425'; c.fillRect(0, 0, w, h); c.textBaseline = 'middle'; c.fillStyle = '#ffffff';
        const items = ['Welcome to WRIGLEY FIELD', 'WELCOME TO WRIGLEY FIELD', 'HOMESTAND  ·  SERIES 1', 'Welcome to WRIGLEY FIELD', 'nuveen']; let x = 40;
        for (const t of items) { c.font = t.startsWith('Welcome') ? 'italic 700 28px Georgia, serif' : '700 26px Arial, sans-serif'; c.fillText(t, x, h / 2 + 1); x += c.measureText(t).width + 120; } });
      const rm = sharedMat('udRibbonM' + (year < 2015), () => nightGlow(mat({ map: rt, emissive: 0xffffff, emissiveMap: rt, emissiveIntensity: 0.45, roughness: 0.5 }), 0.45, 1.1, 'emissiveIntensity', 'street'));
      // only over the outer end of each side, clear of the suites (2012 and 2025: first-base-grandstand-2012.jpg, grandstand-after-game-2025.jpg)
      for (const run of splitRuns(up, s => s.t < 0.15 || (year >= 2015 && s.t > 0.85))) add('upperDeck', ribbon(run, (D, s) => [[upF(D, s) - 1.62, upY0 - 2.7], [upF(D, s) - 1.62, upY0 + 0.3]], [-260, 3]), rm, { cast: false });
    }
    // The right-field end in 2012, as first-base-grandstand-2012.jpg shows it from the pole toward home: a white StubHub board, a black
    // strip with the final score between roundels, a blue Liberty Mutual board, 130 ft in all and 4 ft high, over the deck's front rim
    // (measured with the fitted camera). The score's second line is only partly lit in the photograph and is left out. Held to 2014.
    if (year >= 2012 && year < 2015) {
      const fp = (s: Station): P2 => { const { D, dir } = sdir(s), d = upF(D, s); return [s.a[0] + dir[0] * d, s.a[1] + dir[1] * d]; }, rev = up.filter(s => s.t > 0.7).reverse(), cum = [0];
      for (let i = 1; i < rev.length; i++) cum.push(cum[i - 1] + dist(fp(rev[i - 1]), fp(rev[i])));
      const cut = (x: number): Station => { let i = 1; while (i < rev.length - 1 && cum[i] < x) i++; const p = rev[i - 1], q = rev[i], k = (x - cum[i - 1]) / (cum[i] - cum[i - 1]), F = deckOf.get(p)!, G = deckOf.get(q)!, ns: Station = { a: lerp2(p.a, q.a, k), b: lerp2(p.b, q.b, k), t: lerp(p.t, q.t, k) }; deckOf.set(ns, { f: lerp(F.f, G.f, k), b: lerp(F.b, G.b, k) }); return ns; };
      const X0 = 6.7, LEN = 130, run = [cut(X0), ...rev.filter((_, i) => cum[i] > X0 + 0.5 && cum[i] < X0 + LEN - 0.5), cut(X0 + LEN)].reverse(), rt = T.rightDeckSigns12();
      const board = ribbon(run, (D, s) => [[upF(D, s) - 1.75, upY0 - 2], [upF(D, s) - 1.75, upY0 + 2]], [1, 4]), bu = board.attributes.uv; let far = 0;
      for (let i = 0; i < bu.count; i++) far = Math.max(far, bu.getX(i)); for (let i = 0; i < bu.count; i++) bu.setX(i, 1 - bu.getX(i) / far); // reads from the pole toward home
      add('upperDeck', lettered(board), sharedMat('udRight12', () => nightGlow(mat({ map: rt, emissive: 0xffffff, emissiveMap: rt, emissiveIntensity: 0.3, roughness: 0.5 }), 0.3, 1.1, 'emissiveIntensity', 'street')), { cast: false });
      add('upperDeck', ribbon(run, (D, s) => [[upF(D, s) - 1.6, upY0 + 2], [upF(D, s) - 1.6, upY0 - 2]], [10, 10]), dark, { cast: false });
    }
    add('upperDeck', ribbon(up, (D, s) => [[upF(D, s) - 1.2, upY0 + 0.4], [upF(D, s) - 1.2, upY0 + 3.3]], [6, 2.9]), alphaMat('rail-e' + edgeC, T.railTexture('#' + edgeC.toString(16).padStart(6, '0'))), { cast: false });
    // the cross aisle is halfway up (2012 and 2018 photographs), just in front of the middle columns
    const upMid = (D: number, s?: Station) => upF(D, s) + (upB(D, s) - upF(D, s)) * 0.49, yUp = (D: number, s: Station | undefined, d: number) => upY0 + (d - upF(D, s)) * upRake(s);
    add('upperDeck', ribbon(up, (D, s) => { const m = upMid(D, s); return [[upF(D, s), upY0 - 0.12], [m, yUp(D, s, m) - 0.12], [m + 4, yUp(D, s, m) - 0.12], [m + 4, yUp(D, s, m + 4) - 0.12], [upB(D, s), upTop(D, s) - 0.12]]; }, [10, 10]), concreteMat(treadCol));
    const upSeat = { ...chair, color: year >= 2012 ? seatCol : year >= 1968 ? (modern ? '#235c40' : '#2a5a40') : '#2f4f3a', feature: 'upperDeck', stations: up, pitch: 2.7 };
    const upFill = (s: Station) => 0.74 - 0.3 * Math.pow(Math.abs(2 * s.t - 1), 2);
    buildSeating(add, { ...upSeat, span: (D, s) => { const m = upMid(D, s), d0 = upF(D, s) + 0.6; return { d0, y0: yUp(D, s, d0), d1: m, y1: yUp(D, s, m) }; }, fill: upFill, seed: 17 }, crowd);
    buildSeating(add, { ...upSeat, span: (D, s) => { const m = upMid(D, s) + 4, d1 = upB(D, s) - 1.4; return { d0: m, y0: yUp(D, s, m), d1, y1: yUp(D, s, d1) }; }, fill: s => upFill(s) - 0.1, seed: 19 }, crowd);
    crowd.flush(park, 'upperDeck');
    add('upperDeck', ribbon(up, (D, s) => { const f = upF(D, s), b = upB(D, s), k = (upTop(D, s) - 1 - upY0) / (b - f + 1.5); return [[f - 1.5, upY0 - 2.6], [f + 9, upY0 - 6 + 10.5 * k], [b, upTop(D, s) - 7]]; }, [20, 20], true), dark, { cast: false });
    // rear wall of the upper deck, by period: upperRear.ts
    const rear = { year, up, path: fPath, upB, roofB, CONC, roofMat, add, fixUV: fixFacadeUV };
    if (year >= 2016) rearWall(rear);
    else if (year < 1988) { rearOpenArches(rear); if (year >= 1938) roofPoles(rear); }
    else rearGlazed(rear);
    // Behind the last row: from the 1988 works the strip under the eave is open mesh with the sky in it (2012, 2018 and 2022 photographs);
    // closed behind the glass over the corner. Open before 1988 too (1939 snapshot from Clark Street; held for 1927-87, an assumption).
    for (const [run, high] of [[up, false], ...splitRuns(up, s => !stripOpen(year, s.t)).map(r => [r, true])] as [Station[], boolean][]) add('upperDeck', ribbon(run, (D, s) => [[upB(D, s) - 0.6, upTop(D, s) - 1], [upB(D, s) - 0.6, high ? roofB(D, s) + 1.2 : upTop(D, s) + 0.1]], [20, 20]), sharedMat('deckRear', () => mat({ color: 0x3a4a44, roughness: 1 })));
    const rf = (D: number, s?: Station) => upF(D, s) - 2;
    // In the June 2022 aerial (public/photos/aerial-clark-addison-2022.jpg) the roof over the club and a little to each side is a newer, near-black
    // sheet, the rest a browner one: the seams are 0.410 and 0.583 of the way round (Wrigley_Field_NE.jpg, same day). Held from 2019, when the club was built, an assumption
    const newer = (s: Station) => year >= REAR_NEW && s.t > 0.4 && s.t < 0.588, brownRoof = year >= REAR_NEW ? sheet('#5a554e') : roofMat;
    const parts: [Station[], THREE.Material][] = year >= REAR_NEW ? [...splitRuns(up, s => !newer(s)).map((r): [Station[], THREE.Material] => [r, brownRoof]), ...splitRuns(up, newer).map((r): [Station[], THREE.Material] => [r, sheet('#40413f')])] : [[up, roofMat]];
    for (const [run, m] of parts) add('roof', ribbon(run, (D, s) => [[rf(D, s), roofY(D, s) - 1.6], [rf(D, s), roofY(D, s)], [midCol(D, s), roofAt(D, s, midCol(D, s))], [upB(D, s) + OVER, roofB(D, s) + 1.2], [upB(D, s) + OVER, roofB(D, s)], [midCol(D, s), roofAt(D, s, midCol(D, s)) - 1.4], [rf(D, s), roofY(D, s) - 1.6]], [28, 40]), m);
    add('roof', ribbon(up, (D, s) => [[rf(D, s) - 0.15, roofY(D, s) - 1.75], [rf(D, s) - 0.15, roofY(D, s) + 0.2]], [20, 2]), fasciaM, { cast: false });
    // Behind the deck a pitched roof covers the ramps until 2018; from 2019 the terraces and the Catalina Club (upperRear.ts).
    // No photograph of 2016-18 shows the roof itself: the west side has no terrace in 2018, so the roof is held (an assumption).
    // The plain elevator tower near the left-field end is there in 2018 (2018_west-from-plaza-lawn_43344192702.jpg).
    // 1988-2015, over the corner, the roof behind the deck is a flat terrace (2007 photograph research/img/p2/facade-old/
    // 2007_upperdeck_rearwall_terrace_highsm64239.jpg; research/catalog/facade-old.md 7.7): along the street edge a white steel
    // railing about 5.5 ft high, square balusters under a 2 ft frieze of X-in-square panels; a white flagpole about 10 ft
    // high at every column; a dark green boarded shed against the wall. The railing is there in 2005 and in October
    // 2016 (Wrigley_Field_at_dusk, Commons), so it is held to the 2018-19 terraces. Its first year (1988) is an assumption.
    const cornerTer = (s: Station) => year >= 1988 && year < REAR_NEW && s.t > 0.4 && s.t < 0.58;
    for (const run of splitRuns(up, s => year < REAR_NEW && !cornerTer(s))) add('roof', ribbon(run, (D, s) => [[upB(D, s), CONC + 9], [D + 1.5, CONC + 0.5], [D + 1.5, CONC - 0.5]], [28, 40]), roofMat);
    if (year >= REAR_NEW) buildUpperRear(rear);
    if (year === 2018) teamFlags(rear);
    if (year >= 2018) elevator(rear, 'lf');
    angledPoles(year, fPath, add);
    if (year >= 1988 && year < REAR_NEW) {
      for (const run of splitRuns(up, cornerTer)) {
        add('roof', ribbon(run, (D, s) => [[upB(D, s), CONC + 0.55], [D - 0.2, CONC + 0.55]], [10, 10]), concreteMat('#bdb9b0'));
        add('upperDeck', ribbon(run, (D, s) => [[upB(D, s) + 0.05, CONC + 0.55], [upB(D, s) + 0.05, CONC + 4.1]], [10, 10]), sharedMat('terWall' + T.archWallKey(year), () => mat({ color: new THREE.Color(T.archWallKey(year)), roughness: 0.95 })));
      }
      const bw = fPath.len / BAYS, rail = alphaMat('terRail', T.canvasTex('terRail', 128, 144, (c, w, h) => {
        c.fillStyle = '#eeeeea'; c.strokeStyle = '#eeeeea'; c.lineWidth = 3;
        c.fillRect(0, 0, w, 5); c.fillRect(0, 36, w, 4); c.fillRect(0, h - 6, w, 6);
        for (let x = 0; x < w; x += 32) { c.strokeRect(x + 1.5, 5, 29, 31); c.beginPath(); c.moveTo(x + 2, 6); c.lineTo(x + 30, 35); c.moveTo(x + 30, 6); c.lineTo(x + 2, 35); c.stroke(); }
        for (let x = 6; x < w; x += 16) c.fillRect(x, 40, 3, h - 46);
      }), { roughness: 0.6, metalness: 0.3, depthWrite: true, transparent: false, alphaTest: 0.5 });
      const pole = sharedMat('terPole', () => mat({ color: 0xf2f2ee, roughness: 0.5, metalness: 0.3 }));
      for (let k = 22; k <= 34; k++) {
        const g = new THREE.PlaneGeometry(bw, 5.5), uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * bw / 6);
        const sm = (k + 0.5) * bw, p = fPath.pos(sm, -0.4, CONC + 0.55 + 2.75); g.rotateY(fPath.yaw(sm)); g.translate(p.x, p.y, p.z); add('facade', g, rail, { cast: false });
        const fp = new THREE.CylinderGeometry(0.1, 0.13, 10, 6), q = fPath.pos(bayLine(k) * bw, -0.4, CONC + 0.55 + 5); fp.translate(q.x, q.y, q.z); add('facade', fp, pole);
      }
      // the shed, about 12 ft long, 8 high and 6 deep, against the wall north of the marquee (2007 photograph, by the
      // fitted camera; there in 2005 and October 2016)
      const sh = up.reduce((a, b2) => Math.abs(b2.t - 0.46) < Math.abs(a.t - 0.46) ? b2 : a), { D, dir } = sdir(sh), d = upB(D, sh) + 3.2;
      const shed = new THREE.BoxGeometry(12, 8, 6); shed.rotateY(Math.atan2(dir[0], -dir[1])); shed.translate(sh.a[0] + dir[0] * d, CONC + 0.55 + 4, -(sh.a[1] + dir[1] * d));
      add('roof', shed, sharedMat('terShed', () => mat({ map: T.canvasTex('terShed', 64, 64, (c, w, h) => { c.fillStyle = '#2e4a39'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,0.25)'; for (let x = 0; x < w; x += 6) c.fillRect(x, 0, 1, h); }), roughness: 0.85 })));
    }
    {
      // Dormers over the ramp heads. The 1951 aerial (research/img/p2/facade-old/1951_aerial_grandstand_grogan.jpg) shows
      // eight: four along the west side, one just east of the marquee and three along Addison, the last near the right-field
      // end (the catalog counted seven). The 17 June 2022 aerial (Wrigley_Field_NE.jpg) shows eight in the same order, so
      // their places are measured there and held for every year from 1927 (an assumption between the photos).
      // From 2019 a grey barrel roof runs back into a lower pitched one, with a small window in each side (2019 corner,
      // 2022 aerial, 2024 west side photographs).
      // Each is a stucco box about 20 ft wide: plain walls to a short shoulder about 10.7 ft up, then a low arch to about 14 ft,
      // all under a heavy green moulding (2007_addison_chainlink_fascia_dormer_highsm64239.jpg, the 2018 west side, 2024
      // 2024_west-elevation-tickets-grilles_8506.jpg). The opening is a segmental arch about 16 ft wide: open in 1951,
      // chain-link with pipe rails in 2007. The side walls sweep down to the deck's wall in a curve in 2018 (west side).
      const fronts: THREE.BufferGeometry[] = [], roofs: THREE.BufferGeometry[] = [], barrels: THREE.BufferGeometry[] = [], copes: THREE.BufferGeometry[] = [];
      const V2 = (x: number, y: number) => new THREE.Vector2(x, y);
      const top = [V2(10.4, 10.3), V2(8.9, 10.7)]; for (let q = 0; q <= 14; q++) { const x = 8.9 - q * 17.8 / 14; top.push(V2(x, 10.7 + 3.4 * (1 - (x / 8.9) ** 2))); } top.push(V2(-10.4, 10.3)); top.splice(2, 1);
      const sh = new THREE.Shape(); sh.moveTo(-10, 0); sh.lineTo(10, 0); for (const p of top) sh.lineTo(Math.max(-10, Math.min(10, p.x)), p.y); sh.lineTo(-10, 0);
      /** a strip following the parapet line, from z0 to z1, lifted by dy */
      const strip = (z0: number, z1: number, dy: number, out: number) => {
        const pos: number[] = [], idx: number[] = [];
        top.forEach((p, i) => { const n = i < top.length - 1 ? top[i + 1].clone().sub(p) : p.clone().sub(top[i - 1]), q = V2(-n.y, n.x).normalize().multiplyScalar(out); pos.push(p.x + q.x, p.y + dy + q.y, z0, p.x + q.x, p.y + dy + q.y, z1); if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); } });
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
      };
      const panes: THREE.BufferGeometry[] = [];
      for (const [i, t] of DORMERS.entries()) {
        if (t < up[0].t || t > up[up.length - 1].t) continue;
        // (the first and last keep the older form in the 2022 aerial: curved side walls and no pitched roof behind)
        const s = sectionAt(up, upB, t), { D, dir, ub } = s, NEW = year >= REAR_NEW && i > 0 && i < DORMERS.length - 1, d0 = ub + 6, len = NEW ? 15 : 3, back = D - d0 + 7, rot = Math.atan2(dir[0], -dir[1]);
        const place = (g: THREE.BufferGeometry) => { g.rotateY(rot); g.translate(s.a[0] + dir[0] * (D + 1), CONC + 0.4, -(s.a[1] + dir[1] * (D + 1))); return g; };
        const g = new THREE.ExtrudeGeometry(sh, { depth: len, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -len);
        const pos = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute, nor = g.attributes.normal as THREE.BufferAttribute;
        for (let i = 0; i < uv.count; i++) if (Math.abs(nor.getZ(i)) > 0.9) uv.setXY(i, (pos.getX(i) + 10) / 20, pos.getY(i) / 16); else uv.setXY(i, 0.1, 0.97); // sides: plain wall, above the arch
        fronts.push(place(g));
        (NEW ? barrels : roofs).push(place(strip(0.3, -len, 0.12, 0)));                                  // tar roof over the box
        // the moulding along the front: a deep face with a thin lip over it
        { const face = new THREE.Shape(); top.forEach((p, i) => i ? face.lineTo(p.x, p.y + 0.35) : face.moveTo(p.x, p.y + 0.35)); for (const p of [...top].reverse()) face.lineTo(p.x, p.y - 0.75); const f = new THREE.ExtrudeGeometry(face, { depth: 0.6, bevelEnabled: false }); f.translate(0, 0, 0.02); copes.push(place(f)); }
        (year < 1960 ? roofs : copes).push(year < 1960 ? place(strip(0.6, -0.9, 0.36, 0)) : place(strip(1.1, -0.9, 0.36, 0).toNonIndexed()));
        if (!NEW) {
          // side walls back to the deck's wall, a tar roof between them and a green coping along each: level in 1951 and
          // 1958 (aerials), sweeping down in 2018; the change is put at the 1988 roof works, an assumption
          const n = 10, hz = (q: number) => 10.4 - (year < 1988 ? 0 : 5.4) * Math.sin(Math.PI / 2 * q / n) ** 1.3, zq = (q: number) => -len - (back - len) * q / n, side = new THREE.Shape(); side.moveTo(len, 0);
          for (let q = 0; q <= n; q++) side.lineTo(-zq(q), hz(q)); side.lineTo(-zq(n), 0);
          for (const x of [-10, 9.4]) { const w = new THREE.ExtrudeGeometry(side, { depth: 0.6, bevelEnabled: false }); w.rotateY(Math.PI / 2); w.translate(x, 0, 0); const wu = w.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < wu.count; i++) wu.setXY(i, 0.1, 0.97); fronts.push(place(w)); }
          const grid = (x0: number, x1: number, dy: number, arch: boolean) => { const g = new THREE.PlaneGeometry(1, 1, 8, n), a = g.attributes.position as THREE.BufferAttribute; for (let r = 0, i = 0; r <= n; r++) for (let k = 0; k <= 8; k++, i++) { const u = k / 8; a.setXYZ(i, x0 + (x1 - x0) * u, hz(r) + dy + (arch ? 3.4 * (1 - (2 * u - 1) ** 2) * (1 - r / n) : 0), zq(r)); } g.computeVertexNormals(); return place(g); };
          roofs.push(grid(-9.6, 9.6, -0.1, true)); for (const x of [-10.5, 9.1]) { const g = grid(x, x + 1.4, 0.3, false); if (year < 1960) roofs.push(g); else copes.push(g.toNonIndexed()); } // the tar rolls over the side walls in 1939 and 1951
        }
        if (NEW) {
          // A low-pitched roof climbs from the back of the barrel to about 66 ft at the deck's wall, about 14 ft wide there, over plain walls with a
          // dark doorway to the terrace beside the wall (2022 aerial, measured on two dormers of the Addison side and seen on two of the west)
          const L = D + 1 - ub - len, z0 = -len + 0.5, z1 = -len - L, w0 = 9.6, w1 = 7, e0 = 10.4, e1 = 18.9, r0 = 13.6, r1 = 20.4;
          const solid = (q: number[]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Array.from({ length: q.length / 3 }, () => [0.1, 0.97]).flat(), 2)); g.computeVertexNormals(); return g; };
          for (const x of [-1, 1]) {
            const a = [x * w0, 0, z0], b = [x * w1, 0, z1], c = [x * w1, e1, z1], d = [x * w0, e0, z0]; fronts.push(place(solid(x > 0 ? [a, b, c, a, c, d].flat() : [b, a, d, b, d, c].flat())));
            const g = new THREE.BoxGeometry(0.3, 7.4, 4.4); g.rotateY(x * Math.atan2(w0 - w1, z0 - z1)); g.translate(x * (w1 + 0.42), 10.2 + 3.7, z1 + 3.6); panes.push(place(g));
          }
          const v = 0.7, r = solid([-w0 - v, e0 - 0.1, z0, -w1 - v, e1 - 0.1, z1, 0, r0, z0, 0, r1, z1, w0 + v, e0 - 0.1, z0, w1 + v, e1 - 0.1, z1]); r.setIndex([0, 2, 1, 1, 2, 3, 2, 4, 3, 3, 4, 5]); r.computeVertexNormals(); roofs.push(place(r));
          for (const x of [-10, 10]) { const w = new THREE.BoxGeometry(0.3, 4.6, 4); w.translate(x, 7.6, -7); panes.push(place(w)); }
        }
      }
      if (fronts.length) {
        // chain-link by 2007; open in 1951 (the change year is not known; placed with the 1959-60 recladding). Grey pipe rails
        // across the opening in 2007, green from the rebuild (August 2016 photograph)
        const wire = year >= 1960, rail = year >= REAR_NEW ? '#2f3b35' /* hardly seen in the dark arch from the air, June 2022 */ : year >= 2016 ? GREEN16 : '#9c9f9a', trim = year >= 2016 ? GREEN16 : year >= 1960 ? '#1f3a2c' : '#dedbd1'; // white surrounds in the 1939 snapshot and the 1951 and 1958 aerials; green by 2007, the change put with the recladding
        add('roof', mergeGeometries(fronts)!, sharedMat('dormer4' + T.archWallKey(year) + wire + rail, () => mat({ map: T.dormerTexture(T.archWallKey(year), trim, wire, rail, year >= REAR_NEW ? '#c8c5b8' : undefined), roughness: 0.9 })));
        if (barrels.length) add('roof', mergeGeometries(barrels)!, sharedMat('dormerBarrel', () => mat({ color: 0x666763, roughness: 0.95, side: THREE.DoubleSide }))); // darker than the long roof behind it (June 2022 aerial)
        add('roof', mergeGeometries(roofs)!, sharedMat('dormerRoof3' + (year >= REAR_NEW), () => mat({ color: year >= REAR_NEW ? 0x6b6c67 : 0x2c2c2a, roughness: 0.95, side: THREE.DoubleSide })));
        if (panes.length) add('roof', mergeGeometries(panes)!, sharedMat('dormerPane', () => mat({ color: 0x18211f, roughness: 0.3, metalness: 0.2 })), { cast: false });
        add('roof', mergeGeometries(copes)!, sharedMat('dormerCope' + trim, () => mat({ color: trim, roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide })));
      }
    }
    // Columns: one row, 59% of the way back, carries the lower stand, the deck and the ridge of the roof, about 38.4 ft apart, with an extra one
    // 18.6 ft from the right-field end; a second row stands under the rear edge; none at the deck's front. Places from the 2012 photograph and the
    // June 2022 aerials, which agree to a foot or two; held for every year with the frame. The two end columns belong to deckEnd.
    {
      const run = up.map(s => { const { D, dir } = sdir(s), d = midCol(D, s); return [s.a[0] + dir[0] * d, s.a[1] + dir[1] * d] as P2; }), cum = [0];
      for (let i = 1; i < run.length; i++) cum.push(cum[i - 1] + dist(run[i - 1], run[i]));
      const L = cum[cum.length - 1], rest = L - (year >= 1928 ? 18.6 : 0), n = Math.round(rest / 38.4) * 2;
      /** the section of the stand at a distance along the row, with its deck */
      const secAt = (x: number): Station => {
        let i = 1; while (i < cum.length - 1 && cum[i] < x) i++;
        const p = up[i - 1], q = up[i], k = (x - cum[i - 1]) / (cum[i] - cum[i - 1]), P = deckOf.get(p)!, Q = deckOf.get(q)!;
        const ns: Station = { ...p, a: lerp2(p.a, q.a, k), b: lerp2(p.b, q.b, k), t: lerp(p.t, q.t, k) };
        deckOf.set(ns, { f: lerp(P.f, Q.f, k), b: lerp(P.b, Q.b, k) }); return ns;
      };
      const at = (s: Station, d: number, y: number) => { const { dir } = sdir(s); return [s.a[0] + dir[0] * d, y, -(s.a[1] + dir[1] * d)]; };
      let last = up[0];
      for (let i = 1; i <= n; i++) {
        const s = i === n && year < 1928 ? up[up.length - 1] : secAt(rest * i / n), D = dist(s.a, s.b), m = midCol(D, s), f = upF(D, s), b = upB(D, s), top = roofAt(D, s, m) - 1.4, y = (d: number) => upY0 + (d - f) * upRake(s) - 1.6;
        // the girder along the row under the ridge
        { const m0 = midCol(dist(last.a, last.b), last), t0 = roofAt(dist(last.a, last.b), last, m0) - 1.4; truss.quad(at(last, m0, t0 - 5), at(s, m, top - 5), at(s, m, top), at(last, m0, t0), 0, 3, 0, 1); }
        last = s; if (i === n && year < 1928) break;
        if (i % 2 === 0) post(s, m, yLow(m, s) - 0.5, top + 0.2, 0.5);
        post(s, b - 0.9, CONC - 4, roofB(D, s), 0.35);
        trussAt(s, rf(D, s) + 1, roofY(D, s) - 1.5, m, top, 4.5); trussAt(s, m, top, b, roofAt(D, s, b) - 1.3, 4.5);
        // raker truss under the deck: a level bottom chord out to the front, as in the end frame (deckEnds.ts)
        truss.quad(at(s, f + 7, upY0 - 3.6), at(s, m, upY0 - 3.6), at(s, m, y(m)), at(s, f + 7, y(f + 7)), 0, 4, 0, 1);
        trussAt(s, m, y(m) - 5, b - 1, upTop(D, s) - 7.2, 3.6);
      }
    }
    // flags along the front edge of the roof (1929 panorama, 1951 aerial, and today): triangular pennants until the lights;
    // since then small rectangular flags on white poles about 30 ft apart (1997), carrying the pennant and championship
    // years since 2016 (2024 photographs: "1908" light blue, "1910" red with white figures, "1918" white with blue)
    {
      const poles: THREE.BufferGeometry[] = [], pal = [0x1d3f8f, 0xc62a2f, 0xf2efe4, 0xe3b93a, 0x1c2a4a, 0xb3162c, 0x2f6a4c, 0xf2efe4], cloths = new Map<string, THREE.BufferGeometry[]>();
      const rect = year >= 1988, step = rect ? 3 : 5;
      const years = ['1876', '1880', '1881', '1882', '1885', '1886', '1906', '1907', '1908', '1910', '1918', '1929', '1932', '1935', '1938', '1945', '1984', '1989', '2003', '2007', '2008', '2015', '2016', '2017', '2020'].filter(y => +y < year);
      let n = 0;
      for (let i = 3; i < up.length - 2; i += step) {
        const s = up[i], { D, dir } = sdir(s), d = rf(D, s) + 1.2, y = roofY(D, s), x = s.a[0] + dir[0] * d, v = s.a[1] + dir[1] * d;
        // in the 2022 aerials they are small and hang limp, about 3 by 2 ft on poles about 9 ft: that size from 2015
        // 2012: blue pennants that taper, about 4.5 ft long on 8 ft poles against the lamp posts (first-base-grandstand-2012.jpg); held to 2014
        const sm = year >= 2015, tp = year >= 2012 && !sm, ph = tp ? 8 : sm ? 9 : rect ? 12 : 11, c = new THREE.CylinderGeometry(sm ? 0.06 : 0.1, sm ? 0.09 : 0.14, ph, 5); c.translate(x, y + ph / 2, -v); poles.push(c);
        const key = !rect ? 'p' + i % pal.length : year >= 2016 ? years[n % years.length] : year >= 2012 ? '3' : ['0', '3', '1', '0', '0', '2'][n % 6]; n++; // 1997: red, navy, white, dark red, red, green; 2012: blue
        const fg = tp ? flagGeo(4.5, 2, i, 1, 0.85) : sm ? flagGeo(3.4, 2.3, i, 0, 0.6) : rect ? flagGeo(5, 3.5, i, 0, 0.75) : flagGeo(5.2, 2.4, i, 1); fg.translate(0.12, 0, 0); fg.rotateY(WIND_YAW); fg.translate(x, y + ph - (sm || tp ? 1.3 : rect ? 2 : 1.4), -v); const l = cloths.get(key); if (l) l.push(fg); else cloths.set(key, [fg]);
      }
      if (poles.length) add('roof', mergeGeometries(poles)!, chalk, { cast: false });
      for (const [key, l] of cloths) add('roof', mergeGeometries(l)!, sharedMat('roofFlag' + key, () => key[0] === 'p' ? clothMat({ color: pal[+key.slice(1)] }) : clothMat({ map: T.roofFlagTexture(key) }, true)), { cast: false });
      // Small plant on the roof: vents, curbs and a few pale units (2022 aerials; from the 2015 works, an assumption). Generic:
      // their number and kind follow the photograph, not each one's place.
      if (year >= REAR_NEW) {
        // Read off the 17 June 2022 aerial (public/photos/aerial-clark-addison-2022.jpg), each where its sight line meets the roof, good to about 5 ft:
        // over the club a pale hatch, five ventilators and a stub, and a cable on short posts along the eave; on the browner roof only thin rusty stubs,
        // whose places are generic. Carried back to 2019 and on to 2025 by assumption.
        const on = (q: P2) => { let best = up[0], bd = 1e9, d = 0; for (const s of up) { const { dir } = sdir(s), x = q[0] - s.a[0], y = q[1] - s.a[1], off = Math.abs(x * dir[1] - y * dir[0]); if (off < bd && x * dir[0] + y * dir[1] > 0) { bd = off; best = s; d = x * dir[0] + y * dir[1]; } } const { D, dir } = sdir(best); return { y: roofAt(D, best, d), yaw: Math.atan2(-dir[0], dir[1]) }; };
        const palePlant: THREE.BufferGeometry[] = [], greyPlant: THREE.BufferGeometry[] = [], rust: THREE.BufferGeometry[] = [];
        const set = (l: THREE.BufferGeometry[], g: THREE.BufferGeometry, q: P2, h: number) => { const o = on(q); g.rotateY(o.yaw); g.translate(q[0], o.y + h / 2 - 0.15, -q[1]); l.push(g); };
        const can = (r: number, h: number, r1 = r) => new THREE.CylinderGeometry(r1, r, h, 12);
        set(palePlant, new THREE.BoxGeometry(10, 2.2, 4), [-165, -73], 2.2);
        set(palePlant, can(0.9, 4.4), [-143, -97], 4.4); set(greyPlant, can(0.8, 2.6, 1.3), [-136, -110], 2.6); set(greyPlant, can(0.7, 1.8), [-130, -118], 1.8); set(palePlant, can(0.35, 2.4), [-129, -122], 2.4);
        set(greyPlant, can(0.5, 1.8), [-111, -129], 1.8); { const o = on([-111, -129]), g = can(1.4, 0.7, 0.9); g.translate(-111, o.y + 1.9, 129); greyPlant.push(g); } set(palePlant, can(0.4, 3), [-95, -143], 3);
        const eave: P2[] = [[-178, -60], [-158, -104], [-125, -134], [-86, -156]], tops: THREE.Vector3[] = [];
        for (const q of eave) { set(palePlant, can(0.14, 3), q, 3); tops.push(new THREE.Vector3(q[0], on(q).y + 2.7, -q[1])); }
        for (let i = 0; i < 3; i++) greyPlant.push(strutGeo(tops[i], tops[i + 1], 0.05).toNonIndexed());
        for (let i = 3; i < up.length - 3; i += 4) { const s = up[i]; if (newer(s)) continue; const { D, dir } = sdir(s), d = lerp(rf(D, s), upB(D, s), 0.25 + 0.5 * hash(i * 5.3)), h = 1.2 + hash(i * 3.7); set(rust, can(0.16, h), [s.a[0] + dir[0] * d, s.a[1] + dir[1] * d], h); }
        const flat = (l: THREE.BufferGeometry[]) => mergeGeometries(l.map(g => g.index ? g.toNonIndexed() : g))!;
        add('roof', flat(palePlant), steelMat(0xb4b2a9)); add('roof', flat(greyPlant), steelMat(0x85888a)); if (rust.length) add('roof', flat(rust), steelMat(0x6e4a38));
      } else if (year >= 2015) {
        const dk: THREE.BufferGeometry[] = [], lt: THREE.BufferGeometry[] = [];
        for (let i = 2; i < up.length - 2; i++) { const s = up[i], { D, dir } = sdir(s), f = 0.18 + 0.6 * hash(i * 5.3), d = lerp(rf(D, s), upB(D, s), f), y = roofAt(D, s, d) /* the roof bends at the middle columns: they stand on it, not on the line from edge to edge */, k = hash(i * 9.1), yaw = Math.atan2(-dir[0], dir[1]);
          const b = k > 0.9 ? new THREE.BoxGeometry(5, 2.8, 3.6) : k > 0.5 ? new THREE.BoxGeometry(2.4, 1.6, 2.4) : new THREE.CylinderGeometry(0.5, 0.5, 2.2, 8); if (!b.index) continue;
          b.rotateY(yaw); b.translate(s.a[0] + dir[0] * d, y + (k > 0.9 ? 1.3 : 0.7), -(s.a[1] + dir[1] * d)); (k > 0.7 ? lt : dk).push(b); }
        if (dk.length) add('roof', mergeGeometries(dk)!, steelMat(0x55595a)); if (lt.length) add('roof', mergeGeometries(lt)!, steelMat(0x9b9f9d));
      }
      // a light grey guardrail along the front edge of the roof: in the 1997 and 2024 photographs (research/catalog/park25.md
      // 3.5); taken back to the light banks of 1988, which put men on the roof (an assumption: no photograph 1988-96)
      // Over the club there is none in June 2022, only a paler strip along the edge; held 2019-22, and the rail everywhere again from 2023, an assumption
      const railed = year >= REAR_NEW && year <= 2022 ? splitRuns(up, s => !newer(s)) : [up];
      if (year >= REAR_NEW) for (const run of splitRuns(up, newer)) add('roof', ribbon(run, (D, s) => [[rf(D, s) + 0.2, roofY(D, s) + 0.08], [rf(D, s) + 3.2, roofAt(D, s, rf(D, s) + 3.2) + 0.08]], [20, 20]), sharedMat('roofEdge22', () => mat({ color: 0x77777a, roughness: 0.95, side: THREE.DoubleSide })), { cast: false });
      if (year >= 1988) for (const run of railed) add('roof', ribbon(run, (D, s) => [[rf(D, s) + 0.6, roofY(D, s)], [rf(D, s) + 0.6, roofY(D, s) + 3.5]], [6, 3.5]), alphaMat('rail-light', T.railTexture('#d3d6d2')), { cast: false }); // guardrail
    }
    // Under the roof (2021 and 2024 photographs: research/img/p2/interior/2021_fascia-nuveen_51331256578.jpg,
    // research/img/measure/c36_3b_stand_side_1280.jpg, c27_3b_stand_lf_corner_3840.jpg): pale speaker boxes hung from the dark
    // soffit about every 30 ft a few feet behind the edge, from 2021 (first seen; earlier years not photographed from below).
    // 2024: a camera dome under the left-field tip of the roof, and a white "Chicago CUBS" banner hung under the third-base roof
    // (its two small figures are left out).
    if (up.length && year >= 2021) {
      const soffit = (D: number, s: Station, d: number) => { return roofAt(D, s, d) - 1.6; };
      const parts: THREE.BufferGeometry[] = []; let acc = 15;
      for (let i = 1; i < up.length; i++) {
        acc += dist(up[i - 1].a, up[i].a); if (acc < 30) continue; acc = 0;
        const s = up[i], { D, dir } = sdir(s), d = rf(D, s) + 5, y = soffit(D, s, d);
        const g = new THREE.BoxGeometry(1.5, 2.1, 1.3); g.rotateX(-0.35); g.rotateY(Math.atan2(dir[0], -dir[1])); g.translate(s.a[0] + dir[0] * d, y - 1.5, -(s.a[1] + dir[1] * d)); parts.push(g);
        const h = new THREE.BoxGeometry(0.15, 0.6, 0.15); h.translate(s.a[0] + dir[0] * d, y - 0.3, -(s.a[1] + dir[1] * d)); parts.push(h);
      }
      if (parts.length) add('roof', mergeGeometries(parts)!, sharedMat('soffitSpk', () => mat({ color: 0xc9cbc6, roughness: 0.7 })), { cast: false });
      if (year >= 2024) {
        { const s = up[0], { D, dir } = sdir(s), d = rf(D, s) + 1.5, y = soffit(D, s, d);
          const dome = add('roof', new THREE.SphereGeometry(0.7, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), sharedMat('camDome', () => mat({ color: 0x2a2c2f, roughness: 0.2, metalness: 0.5 })), { cast: false });
          dome.position.copy(V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y - 0.9));
          const arm = add('roof', new THREE.CylinderGeometry(0.12, 0.12, 0.9, 6), sharedMat('soffitSpk', () => mat({ color: 0xc9cbc6, roughness: 0.7 })), { cast: false }); arm.position.copy(V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y - 0.45)); }
        { const s = up.reduce((a, b) => Math.abs(b.t - 0.36) < Math.abs(a.t - 0.36) ? b : a), { D, dir } = sdir(s), d = rf(D, s) + 9, y = soffit(D, s, d);
          const tex = T.canvasTex('chicagoCubsBanner', 256, 96, (c, w, h) => { c.fillStyle = '#f4f3ee'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b9b7b0'; c.lineWidth = 3; c.strokeRect(2, 2, w - 4, h - 4);
            c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1d3f8f'; c.font = 'italic 600 22px Georgia, serif'; c.fillText('Chicago', w / 2, h * 0.32); c.fillStyle = '#c8202e'; c.font = '800 34px Georgia, serif'; c.fillText('CUBS', w / 2, h * 0.66); }, false);
          const b = add('roof', new THREE.PlaneGeometry(10, 3.8), sharedMat('cubsBanner', () => mat({ map: tex, roughness: 0.8, side: THREE.DoubleSide })), { cast: false });
          b.position.copy(V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y - 2.6)); b.rotation.y = Math.atan2(-dir[0], dir[1]); }
      }
    }
    for (const s of [up[0], up[up.length - 1]]) { // the open end frames (deckEnds.ts)
      const D = dist(s.a, s.b), f = upF(D, s);
      deckEnd({ a: s.a, b: s.b, f, m: midCol(D, s), r: upB(D, s), street: D, rake: d => upY0 + (d - f) * upRake(s), roof: d => roofAt(D, s, d), y0: upY0, conc: CONC }, colM, add);
    }
    // press box: hung under the upper-deck front until 1989, at the top of the deck since
    const behind = st.filter(s => s.t >= 0.44 && s.t <= 0.56);
    const glass = sharedMat('suiteglass', () => { const t = T.suiteGlassTexture(); return nightGlow(mat({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.25, roughness: 0.15, metalness: 0.3 }), 0.25, 1.1, 'emissiveIntensity', 'street'); });
    if (year >= 1989) {
      add('pressBox', ribbon(behind, (D, s) => [[upB(D, s) - 18, upTop(D, s) - 4], [upB(D, s) - 18, roofB(D, s) + 1], [upB(D, s), roofB(D, s) - 1]], [8, 10]), glass);
      // The mezzanine: a row of open boxes set back under the deck, a thin rim in front of three rows of chairs, a pale wall behind.
      // Heights and depths measured in first-base-grandstand-2012.jpg (research/realism/inside.md, "Mezzanine"): rim 38.7 to 41.1 ft up
      // and about 9 ft behind the deck's front, wall about 27 ft behind it, windows from 46.4 to 49 ft; the boxes stop two bays short of
      // the right-field end, and the other side in grandstand-from-right-1997.jpg is alike. Three states: the 1997 photograph (pale grey
      // rim, dark doorways in the wall), held from 1989 to 2011; 2012 (green rim, three small windows between piers), held to 2024;
      // grandstand-after-game-2025.jpg (dark rim, one wide pane to a bay). The years between the photographs are assumptions.
      const suites = st.filter(s => s.t >= 0.12 && s.t <= 0.88), look = year >= 2025 ? 25 : year >= 2012 ? 12 : 97;
      const RIM = 9, WALL = 27, SO = 38.7, RT = 41.1, FL = 39.6, FB = 41.4, HI = 50.6, LIP = 49.7;
      const wallM = sharedMat('mezzWall' + look, () => mat({ map: T.mezzWallTexture(look), roughness: 0.8 }));
      add('suites', ribbon(suites, (D, s) => { const f = upF(D, s); return [[f + WALL, SO], [f + RIM, SO]]; }, [10, 10]), sharedMat('suiteSoffit', () => mat({ color: 0x3b4240, roughness: 0.9 })));
      add('suites', ribbon(suites, (D, s) => { const f = upF(D, s) + RIM; return [[f, SO], [f, RT], [f + 0.5, RT], [f + 0.5, FL]]; }, [10, 10]), sharedMat('mezzRim' + look, () => mat({ color: look === 97 ? 0xa4aab0 : look === 12 ? 0x55755f : 0x24392f, roughness: 0.7 })));
      add('suites', ribbon(suites, (D, s) => { const f = upF(D, s); return [[f + RIM + 0.5, FL], [f + 18.6, FB], [f + WALL, FB]]; }, [10, 10]), concreteMat(treadCol));
      add('suites', ribbon(suites, (D, s) => { const f = upF(D, s) + WALL; return [[f, FB], [f, HI]]; }, [look === 25 ? 12.8 : look === 12 ? 9.6 : 19.2, HI - FB]), wallM);
      add('suites', ribbon(suites, (D, s) => { const f = upF(D, s); return [[f + WALL, HI], [f + RIM, LIP]]; }, [10, 10]), dark, { cast: false });
      buildSeating(add, { ...chair, color: year >= 2012 ? seatCol : '#235c40', feature: 'suites', stations: suites, pitch: 2.75, span: (D, s) => { const f = upF(D, s); return { d0: f + RIM + 0.9, y0: FL + 0.1, d1: f + 18.4, y1: FB + 0.05 }; }, fill: 0.6, seed: 23 }, crowd);
      if (year >= 2012 && year < 2015) { // a sign on the rim, about 14.7 by 1.6 ft, near u 168 on the first-base side (first-base-grandstand-2012.jpg); held to 2014
        const i = suites.findIndex((s, j) => { const { D, dir } = sdir(s), u = s.a[0] + dir[0] * (upF(D, s) + RIM); return s.t > 0.6 && u >= 168 && j > 0; });
        if (i > 0) {
          const pt = (s: Station): P2 => { const { D, dir } = sdir(s), d = upF(D, s) + RIM - 0.12; return [s.a[0] + dir[0] * d, s.a[1] + dir[1] * d]; }, p = pt(suites[i - 1]), q = pt(suites[i]), k = (168 - p[0]) / (q[0] - p[0]), L = dist(p, q);
          const g = new THREE.PlaneGeometry(14.7, 1.6); g.rotateY(Math.atan2(-(q[1] - p[1]) / L, (q[0] - p[0]) / L) * -1 + Math.PI); g.translate(168, (SO + RT) / 2, -lerp(p[1], q[1], k));
          add('suites', g, sharedMat('mezzSign12', () => mat({ map: T.mezzSign12(), roughness: 0.6 })), { cast: false });
        }
      }
      for (const s of [suites[0], suites[suites.length - 1]]) { // the end walls
        const { D, dir } = sdir(s), f = upF(D, s), q = (d: number, y: number) => V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y).toArray();
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...q(f + RIM, SO), ...q(f + WALL, SO), ...q(f + WALL, HI), ...q(f + RIM, SO), ...q(f + WALL, HI), ...q(f + RIM, LIP)], 3));
        g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(12).fill(0), 2)); g.computeVertexNormals();
        add('suites', g, sharedMat('mezzEnd' + look, () => mat({ color: look === 25 ? 0x4a4a42 : 0xb9b5a6, roughness: 0.9, side: THREE.DoubleSide })));
      }
      // The foot of the press box is a white parapet carrying the broadcasters' banners (1997, 2011 and 2016 photographs:
      // research/img/p2/interior/1997_upper-pressbox_19970905-09.jpg, 2011_pressbox_20110807-11.jpg, 2016_grandstand_img2419.jpg).
      // 1989-96 no photograph: plain. 1997 state held to 2010, 2011 to 2014; 2015-16 the Comcast banner (seen 2016) and a plain
      // panel where WGN Radio's was (the radio rights moved after 2014; no photograph); from 2017 plain panels (no photograph).
      {
        let L = 0; for (let i = 1; i < behind.length; i++) L += dist(lerp2(behind[i - 1].a, behind[i - 1].b, 0.4), lerp2(behind[i].a, behind[i].b, 0.4));
        const state = year >= 2017 ? 'plain' : year >= 2015 ? 'csn15' : year >= 2011 ? 'csn11' : year >= 1997 ? 'wgn97' : 'none';
        // (it stands clear above the heads in the last rows, as in the photographs: from the top of the rake to about 3.4 ft over it)
        add('pressBox', lettered(ribbon(behind, (D, s) => [[upB(D, s) - 18.2, upTop(D, s) - 4.2], [upB(D, s) - 18.2, upTop(D, s) + 3.4]], [-L, 7.6])), sharedMat('pressFront' + state, () => mat({ map: T.pressFrontTexture(state, L), roughness: 0.8 })), { cast: false });
        add('pressBox', ribbon(behind, (D, s) => [[upB(D, s) - 18.2, upTop(D, s) + 3.4], [upB(D, s) - 17.6, upTop(D, s) + 3.4]], [10, 10]), concreteMat('#d8d5cb'), { cast: false });
      }
      // From 2011 small scoreboards hang under the suites for the back rows of the lower deck, which the upper deck cuts off from
      // the big board (2011 photograph, research/img/p2/interior/2011_aux-scoreboard_20110807-08.jpg: one hung below the walkway,
      // facing up the stand, about 6.5 x 3.5 ft against the fans). How many there are and where is not photographed: four are
      // placed, two each side of home (an assumption), and the 2011 state is held to 2025 (an assumption).
      if (year >= 2011) {
        const auxT = T.auxScoreTexture(), faceM = sharedMat('auxScore' + auxT.uuid, () => nightGlow(mat({ map: auxT, emissiveMap: auxT, emissive: 0xffffff, emissiveIntensity: 0.35, roughness: 0.5 }), 0.35, 0.8, 'emissiveIntensity', 'street'));
        const boxM = sharedMat('auxBox', () => mat({ color: 0x1a1b1c, roughness: 0.6, metalness: 0.3 }));
        for (const t of [0.24, 0.4, 0.6, 0.76]) {
          const s = st.reduce((a, b) => Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a);
          if (!hasDeck(s)) continue;
          const { D, dir } = sdir(s), d = upF(D, s) + 10.6, y = SO - 2.4, yaw = Math.atan2(dir[0], -dir[1]);
          const g = new THREE.Group(); g.position.copy(V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y)); g.rotation.y = yaw; // the face (+z) looks up the stand
          const box = new THREE.Mesh(new THREE.BoxGeometry(6.5, 3.5, 0.8), boxM); g.add(box);
          const face = new THREE.Mesh(new THREE.PlaneGeometry(6.3, 3.3), faceM); face.position.z = 0.41; g.add(face);
          for (const x of [-2.6, 2.6]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 5), boxM); r.position.set(x, 2.15, 0); g.add(r); }
          g.traverse(o => { o.userData.feature = 'suites'; }); park.add(g);
        }
      }
    } else if (year >= 1928) {
      add('pressBox', ribbon(behind, (D, s) => [[upF(D, s) + 6, upY0 - 14], [upF(D, s) - 4, upY0 - 14], [upF(D, s) - 4, upY0 - 6], [upF(D, s) + 2.5, upY0 - 6], [upF(D, s) + 2.5, upY0 - 2]], [8, 7]), sharedMat('pressOld', () => mat({ color: 0x33483d, roughness: 0.8 })));
      add('pressBox', ribbon(behind, (D, s) => [[upF(D, s) - 4.05, upY0 - 11.5], [upF(D, s) - 4.05, upY0 - 7.5]], [6, 4]), sharedMat('pressWin', () => mat({ map: T.glassTexture(), roughness: 0.25, metalness: 0.4 })), { cast: false });
    }
    // lights (1988): six banks standing on the roof (lightTowers.ts)
    if (year >= 1988) {
      buildLightTowers(park, year, up, midCol, upB, (s, d) => roofAt(dist(s.a, s.b), s, d));
      // Lamps under the upper deck and under the roof, lighting the seats below them: rows of small bright points along both
      // in night-from-rooftop-2004.jpg. About every 25 ft, a few feet in from each front edge. That they came with the 1988
      // lights is an assumption; 2004 is the photograph.
      const soffit: THREE.Vector3[] = [];
      up.forEach((s, i) => {
        if (i % 2) return; const D = dist(s.a, s.b), { dir } = sdir(s);
        const at = (d: number, y: number) => V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y);
        const d1 = upF(D, s) + 8, y1 = upY0 - 6 + (d1 - upF(D, s) + 1.5) * (upTop(D, s) - 7 - upY0 + 6) / (upB(D, s) - upF(D, s) + 1.5);
        const d2 = rf(D, s) + 10, y2 = roofAt(D, s, d2) - 1.6;
        soffit.push(at(d1, y1 - 0.6), at(d2, y2 - 0.6));
      });
      const soffM = sharedMat('soffitGlow', () => nightGlow(new THREE.PointsMaterial({ map: glowTexture(), color: 0xfff1da, size: 3.2, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }), 0, 1, 'opacity', 'flood'));
      const sp = new THREE.Points(new THREE.BufferGeometry().setFromPoints(soffit), soffM); sp.raycast = () => {}; sp.renderOrder = 5; sp.userData.feature = 'lights'; park.add(sp);
    }
  }
  if (cols.length) add('roof', mergeGeometries(cols)!, colM);
  { const tg = truss.build(); if (tg) add('roof', tg, alphaMat('truss' + steelHex, T.trussTexture('#' + steelHex.toString(16).padStart(6, '0')), { depthWrite: true, transparent: false, alphaTest: 0.5 }), { cast: false }); }

  // ---- backstop: a tall screen behind the plate (netting to the dugout ends since 2018) ----
  {
    // From 1988 a vertical curtain whose top hangs from a sagging cable at about 40-45 ft, guyed back to the upper deck and
    // the roof (2006, 2016, 2017 photographs); since 2018 knotless netting from the wall to about 36 ft that runs to the
    // outfield end of each dugout. The mesh hardly shows: the cables carry it. Before 1988, a wire screen on poles whose top
    // ran back to the front of the upper deck. Both are drawn faint, so the game can be watched through them from the seats
    // behind the plate (a choice for viewing, not a finding: photographs show the old wire screen as a dark veil). The poles
    // and cables are drawn as they stood.
    const old = year < 1988, thin = year >= 2018, behind = st.filter(s => s.t >= 0.43 && s.t <= 0.57);
    const net = alphaMat('net' + (old ? 'o' : 'n'), T.meshTexture('net' + old, old ? '#5c6a60' : '#6b6f6b', 8, 1.1, old ? 0.16 : 0.1), { roughness: 0.8 });
    const deck = up.length > 2 && hasDeck(behind[0]);
    const posts = [0.43, 0.4767, 0.5233, 0.57], H = thin ? 36 : 43;
    const topAt = (at: number) => { if (thin) return H; const t = Math.min(0.57, Math.max(0.43, at)); // the end guys' stations lie just past the end posts
      const k = Math.min(posts.length - 2, Math.max(0, posts.findIndex((p, q) => q < posts.length - 1 && t <= posts[q + 1]))), f = (t - posts[k]) / (posts[k + 1] - posts[k]); return H - 4.5 * (1 - (2 * f - 1) ** 2); };
    const run = thin ? st.filter(s => (s.t >= 0.43 && s.t <= 0.57) || (s.t < 0.43 && s.a[1] <= dg1 + 4) || (s.t > 0.57 && s.a[0] <= dg1 + 4)) : behind, nO = (s: Station) => (fO.get(s) ?? 0) - 0.4; // on that year's wall
    if (old) add('lowerDeck', ribbon(behind, (D, s) => deck ? [[nO(s), 3.6], [nO(s), 30], [upF(D, s) - 1.6, upY0 - 6]] : [[nO(s), 3.6], [nO(s), 34], [nO(s) + 0.1, 34]], [2, 2]), net, { cast: false });
    else add('lowerDeck', ribbon(run, (_D, s) => [[nO(s), 3.6], [nO(s), topAt(s.t)]], [2, 2]), net, { cast: false });
    if (old || year < 2000) { const pg: THREE.BufferGeometry[] = []; for (let i = 0; i < behind.length; i += 3) { const s = behind[i], { dir } = sdir(s), h = old ? (deck ? 27 : 31) : H - 3.6; const c = new THREE.CylinderGeometry(0.22, 0.28, h, 6); c.translate(s.a[0] + dir[0] * (nO(s) - 0.1), 3.6 + h / 2, -(s.a[1] + dir[1] * (nO(s) - 0.1))); pg.push(c); } add('lowerDeck', mergeGeometries(pg)!, steel); }
    if (!old) { // the top cable, and guys from it back to the front of the upper deck and the roof
      const pts: number[] = [], P = (s: Station, d: number, y: number) => { const { dir } = sdir(s); pts.push(s.a[0] + dir[0] * d, y, -(s.a[1] + dir[1] * d)); };
      for (let k = 0; k < run.length - 1; k++) { P(run[k], nO(run[k]), topAt(run[k].t)); P(run[k + 1], nO(run[k + 1]), topAt(run[k + 1].t)); }
      const guyT = thin ? [0.3, 0.37, 0.43, 0.5, 0.57, 0.63, 0.7] : posts;
      for (const t of guyT) {
        const s = st.reduce((a, b) => Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a), D = dist(s.a, s.b); if (!hasDeck(s)) continue;
        P(s, nO(s), topAt(s.t)); P(s, upF(D, s) - 1, upY0 - 2);
        P(s, nO(s), topAt(s.t)); P(s, upF(D, s) - 1, roofY(D, s) - 1);
        if (!thin) { P(s, nO(s), 3.6); P(s, nO(s), topAt(s.t)); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      const lm = sharedMat('cable', () => new THREE.LineBasicMaterial({ color: 0x1c1d1c, transparent: true, opacity: 0.21, depthWrite: false }));
      const ls = new THREE.LineSegments(g, lm); ls.raycast = () => {}; ls.userData.feature = 'lowerDeck'; park.add(ls);
    }
  }

  // ---- dugouts: enlarged in 1978, moved about 28 ft down the lines in 2018 ------------------------
  // A dark opening the length of the dugout under a roof that runs back into the first rows; inside, the back wall, the
  // bench and a rail at the top step; steps at each end. The roof top carries the lettering of its era.
  {
    // the roof's front edge: a plain slab edge, light grey before 1978, dark to the mid-1990s, a white fascia from 1996 (photographs
    // of 1970, 1981, 1996, 2008-14; no padding on the roof edge in any of them)
    const edgeM = sharedMat('dugEdge' + (year >= 1996 ? 'w' : year >= 1978 ? 'c' : 'd'), () => mat({ color: year >= 1996 ? 0xe6e5df : year >= 1978 ? 0x2c3f33 : 0x8e908b, roughness: 0.7 }));
    const pit = sharedMat('dugPit', () => mat({ color: 0x15191a, roughness: 1, side: THREE.DoubleSide }));
    // Heights: floor 2.2 ft under the field, the step behind the lip at 1.3 ft under it, the roof's underside 5.2 ft over the
    // field at its front edge, so a player standing on the step has his head under the roof, and the open front is about
    // five feet tall from the lip to the roof edge, as in the photographs of players leaning on the rail. The roof top runs
    // back nearly level to the first row of seats.
    // To 1977 the roof is flush with the wall and only just above it, its pale edge about 4 ft over the grass with the first row right
    // behind, and nothing stands across the opening but a low lip some feet out on the grass; the roof is only a strip about 1.5 ft deep
    // (cubs-reds-1970.jpg, camera fitted to the bases and the pole). From 2018 the rail stands 5 to 10 ft in front of the roof, with the
    // steps of the pit open to the sky between them (aerial of 17 June 2022).
    const low = oldDug, openPit = year >= 2018, FL = low ? 3 : 2.2, STEP = 1.3, U0 = low ? 3.9 : 5.2, U1 = low ? 3.3 : 5.6, X = low ? -OLD_LIP : 0, frontAt = (s: Station) => low ? -1 : openPit ? roofBack(s) : -1.6, deepAt = (s: Station) => dugD(s), backAt = (s: Station) => low ? 0.5 : dugD(s) + 0.5, R0 = low ? 4.4 : 5.8, LIP = low ? 0.3 : 0.9;
    const yBack = (s: Station) => low ? R0 : Math.max(R0 + 0.2, yBox(backAt(s), s) + 0.2);
    const spots: number[][] = [], quadPts = (P: (d: number, y: number) => THREE.Vector3, d0: number, d1: number, top: number) => [P(d0, -FL), P(d0, top), P(d1, top), P(d0, -FL), P(d1, top), P(d1, -FL)];
    for (const side of [0, 1]) {
      const run = low ? oldRuns[side] : sf.filter(s => side === 0 ? (s.a[0] < 0 && s.a[1] >= dg0 && s.a[1] <= dg1) : (s.a[1] < 0 && s.a[0] >= dg0 && s.a[0] <= dg1));
      if (run.length < 2) continue;
      let L = 0; for (let i = 1; i < run.length; i++) L += dist(lerp2(run[i - 1].a, run[i - 1].b, 0.4), lerp2(run[i].a, run[i].b, 0.4));
      const mid = run[run.length >> 1], depth = Math.hypot(backAt(mid) - frontAt(mid), yBack(mid) - R0);
      const topTex = T.dugoutRoofTexture(year, side, L / depth, side === 0), topM = sharedMat('dugTop' + topTex.uuid, () => mat({ map: topTex, roughness: 0.95 }));
      add('dugouts', ribbon(run, (_D, s) => [[frontAt(s), R0], [backAt(s), yBack(s)]], [-L, depth]), topM);           // roof top
      if (!low) add('dugouts', ribbon(run, (_D, s) => [[backAt(s), yBack(s)], [backAt(s), Math.min(yBack(s), yBox(backAt(s), s)) - 0.3]], [6, 6]), edgeM, { cast: false }); // its back, down to the first row's floor
      // its front edge. 2008-17 a deep white fascia, about 1.5 ft (2014 photograph), the Cubs' with red State Farm marks to 2014
      // (2008, 2012); 2015-17 held plain. Seated players' heads are below it, standing ones at it (2014).
      if (year >= 2008 && year < 2018) add('dugouts', ribbon(run, (_D, s) => [[frontAt(s), R0 - 1.5], [frontAt(s), R0]], [-12, 1.5]),
        side === 0 && year <= 2014 ? sharedMat('dugFascia', () => mat({ map: T.dugoutFasciaTexture(), roughness: 0.7 })) : edgeM);
      else add('dugouts', ribbon(run, (_D, s) => [[frontAt(s), U0], [frontAt(s), R0]], [6, 1]), edgeM);
      add('dugouts', ribbon(run, (_D, s) => low ? [[frontAt(s), U0], [0.5, U0], [0.5, U1], [deepAt(s), U1]] : [[frontAt(s), U0], [deepAt(s), U1]], [10, 10], true), pit, { cast: false });              // underside
      // the floor about 2 ft below the field, with a step behind the front lip where the players lean on the rail
      add('dugouts', ribbon(run, (_D, s) => [[X + 0.6, LIP], [X + 0.6, -STEP], [X + 2.4, -STEP], [X + 2.4, -FL], [deepAt(s), -FL], [deepAt(s), U1]], [10, 10], true), pit, { cast: false }); // floor and back wall
      add('dugouts', ribbon(run, (_D, s) => { const B = deepAt(s); return [[B - 2.2, 0.05 - FL], [B - 2.2, 1.55 - FL], [B - 0.6, 1.55 - FL], [B - 0.6, 2.9 - FL]]; }, [8, 8]), plankMat(modern ? '#24432f' : '#3a4a3a'), { cast: false }); // bench
      add('dugouts', ribbon(run, () => [[X + 0.2, 0], [X + 0.2, LIP], [X + 0.6, LIP], [X + 0.6, 0]], [8, 8]), edgeM, { cast: false });    // the top step's lip
      // the front: a green pipe rail on the lip (1996 photograph), chain-link under it 1981-2017 (1981, 1996, 2008-14), dark
      // netting under the rail from 2018 (2024); a padded green top rail from 2008, lettered "State Farm" on the Cubs' side to 2014
      // (2008, 2010, 2012, 2014, 2021, 2024 photographs; the visitors' pad is plain in 2010)
      const fr = WELL ? [...sf.filter(s => inWell(s) && (side === 0) === (s.a[0] < 0)), ...run].sort((x, y) => x.t - y.t) : run;
      if (!low) add('dugouts', ribbon(fr, () => [[0.35, 0.9], [0.35, 3.3]], [6, 2.4]), alphaMat('rail-dug', T.railTexture('#47683a')), { cast: false });
      if (year >= 1981) add('dugouts', ribbon(fr, () => [[0.42, 0.9], [0.42, 3.2]], [1.6, 1.6]), year >= 2018 ? alphaMat('dugNet', T.meshTexture('dugNet', '#1d2420', 10, 3, 0.85)) : alphaMat('dugChain', T.chainLinkTexture('#6c766f', 0.9), { roughness: 0.5, metalness: 0.4 }), { cast: false });
      if (year >= 2008) {
        const padC = year >= 2018 ? '#26503b' : '#2f6b50';
        add('dugouts', lettered(ribbon(fr, () => [[0.05, 3.1], [0.05, 3.75]], [-10, 0.65])), sharedMat('dugPad' + padC + side + (year <= 2014), () => mat({ map: T.dugoutPadTexture(padC, side === 0 && year <= 2014), roughness: 0.8 })), { cast: false });
        add('dugouts', ribbon(fr, () => [[0.05, 3.75], [0.75, 3.75], [0.75, 3.1]], [10, 1]), sharedMat('dugPadPlain' + padC, () => mat({ color: padC, roughness: 0.8 })), { cast: false });
      }
      // the post at the home end: a thin yellow one in 1997 (grandstand-from-right-1997.jpg), a green box about 2.6 ft wide in 2012
      // (first-base-grandstand-2012.jpg); each held to the next state, the other dugout alike (assumptions)
      if (year >= 1997 && year < 2018) {
        const e = side === 0 ? run[run.length - 1] : run[0], { dir } = sdir(e), w = year < 2012 ? 0.8 : 2.6, g = new THREE.BoxGeometry(w, 5.4, 0.6);
        g.rotateY(Math.atan2(dir[0], -dir[1])); g.translate(e.a[0] + dir[0] * 0.1, 2.7, -(e.a[1] + dir[1] * 0.1));
        add('dugouts', g, sharedMat('dugPost' + (year < 2012), () => mat({ color: year < 2012 ? 0xd8a92c : 0x5f8354, roughness: 0.7 })));
      }
      if (WELL) { // the camera well: sunk like the dugout floor, open above, a brick end wall with a stone cap on the home side
        const w0 = side === 0 ? fr[fr.length - 1] : fr[0], w1 = side === 0 ? fr[fr.length - 2] : fr[1], wl = side === 0 ? [w1, w0] : [w0, w1], yWell = (s: Station) => yBox(WELL_D + 0.5, s);
        add('dugouts', ribbon(wl, (_D, s) => [[0.6, 0.9], [0.6, -STEP], [2.4, -STEP], [2.4, -FL], [WELL_D, -FL], [WELL_D, yWell(s)], [WELL_D + 0.6, yWell(s)]], [10, 10], true), sharedMat('wellPit', () => mat({ color: 0x4a4d4a, roughness: 1, side: THREE.DoubleSide })), { cast: false });
        add('dugouts', ribbon(wl, () => [[0.2, 0], [0.2, 0.9], [0.6, 0.9], [0.6, 0]], [8, 8]), edgeM, { cast: false });
        const { dir } = sdir(w0), P = (d: number, y: number) => V(w0.a[0] + dir[0] * d, w0.a[1] + dir[1] * d, y);
        const g = new THREE.BufferGeometry().setFromPoints([P(0.2, -FL), P(0.2, 3.4), P(WELL_D + 0.6, 3.4), P(0.2, -FL), P(WELL_D + 0.6, 3.4), P(WELL_D + 0.6, -FL)]); g.computeVertexNormals();
        add('dugouts', g, sharedMat('wellBrick', () => new THREE.MeshStandardMaterial({ color: 0x7a3f30, side: THREE.DoubleSide, roughness: 0.9 })));
        const cap = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, WELL_D + 0.4), sharedMat('wellCap', () => mat({ color: 0xc9c2b2, roughness: 0.8 })));
        cap.position.copy(P((WELL_D + 0.8) / 2, 3.55)); cap.rotation.y = Math.atan2(dir[0], -dir[1]); park.add(cap);
        // a broadcast camera on its pedestal, looking at the field (every game-day photograph of the well shows one)
        const m = lerp2(w0.a, w1.a, 0.5), c0 = V(m[0] + dir[0] * 3.4, m[1] + dir[1] * 3.4, 0), cam = new THREE.Group();
        const grey = sharedMat('tvCam', () => mat({ color: 0x55595c, roughness: 0.6, metalness: 0.3 }));
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, 5.3, 8), grey); ped.position.y = -FL + 2.65; cam.add(ped);
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.0, 2.0), grey); body.position.set(0, 3.55, 0); cam.add(body);
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 1.4, 10), sharedMat('tvLens', () => mat({ color: 0x1c1e20, roughness: 0.4 }))); lens.rotation.x = Math.PI / 2; lens.position.set(0, 3.55, -1.6); cam.add(lens);
        cam.position.copy(c0); cam.rotation.y = Math.atan2(dir[0], -dir[1]); // local +z into the stand, so the lens (-z) faces the field
        cam.traverse(o => { o.userData.feature = 'dugouts'; }); park.add(cam);
      }
      for (const s of [run[0], run[run.length - 1]]) { // end walls with the steps down
        const { dir } = sdir(s), P = (d: number, y: number) => V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y);
        const g = new THREE.BufferGeometry().setFromPoints(low || openPit ? [...quadPts(P, X + 0.2, frontAt(s), openPit ? 3.4 : LIP), ...quadPts(P, frontAt(s), openPit ? backAt(s) : DUG_D, openPit ? R0 : U1), ...(low ? quadPts(P, frontAt(s), 0.5, R0) : [])] : [P(frontAt(s), -FL), P(frontAt(s), R0), P(backAt(s), yBack(s)), P(frontAt(s), -FL), P(backAt(s), yBack(s)), P(backAt(s), -FL)]); g.computeVertexNormals();
        add('dugouts', g, sharedMat('dugEnd', () => new THREE.MeshStandardMaterial({ color: 0x2a3a30, side: THREE.DoubleSide, roughness: 0.9 })));
      }
      // where the players stand along the rail (players.ts puts them there)
      // (clear of the end walls, which stand at the first and last sections; the short dugout before 1978 is used nearly to its ends)
      for (let k = 0; k < 7; k++) { const n = run.length - 1, end = Math.min(low ? 0.28 : 1, n / 2), x = end + (n - 2 * end) * k / 6, i = Math.min(n - 1, Math.floor(x)), s = run[i], { dir } = sdir(s), at = lerp2(s.a, run[i + 1].a, x - i), d = low ? X + 2.7 + (k % 3) * 0.9 + hash(k + side * 9) * 0.5 : 1.6 + (k % 3) * 1.3 + hash(k + side * 9) * 0.8;
        spots.push([at[0] + dir[0] * d, at[1] + dir[1] * d, 1 - side, k, d < X + 2.4 ? -STEP : -FL]); }
    }
    park.userData.bench = spots;
  }

  // ---- marquee (1934) ----------------------------------------------------------------------------
  if (year >= 1934) {
    const g = marquee(year, steel); g.position.copy(V(-162, -162, 0)); g.rotation.y = -Math.PI / 4; g.translateX(-7.9); g.translateZ(3); // on the chord of the corner, clear of the column behind its middle, which runs down behind it in the 2019 photograph; over bays 27 and 28, which it covers exactly in the 2007, 2019 and November 2025 photographs (placed on the 2022 aerial)
    park.add(g);
  } else {
    // Before the marquee: an open-letter sign on the roof at the corner. The January 1923 photograph
    // (research/img/p2/facade-old/1923_relocation_clark_addison_popmech.jpg; research/catalog/facade-old.md section 3) shows
    // pale letters about 3 ft high standing on the street edge of the roof, between two small gabled dormers about 70 ft
    // apart (scaled from the column bays). Only "NATIONAL LEAGUE" is legible there; the words either side (a caption gives
    // "...BASEBALL CLUB") are not drawn. Centred on the corner chord, an assumption. Held to the 1934 marquee, an assumption.
    // The upper deck replaced the 1923 roof at the corner in 1928: from then the letters are held standing on the ramp
    // roof at the foot of the deck's rear wall and the dormers, which belonged to the old roof, are gone (no photograph
    // 1928-33).
    const isCorner = (s: Station) => s.a[0] < 0 && s.a[1] < 0;
    const ci = st.reduce((bi, s, i) => (isCorner(s) && Math.abs(s.a[0] - s.a[1]) < Math.abs(st[bi].a[0] - st[bi].a[1]) ? i : bi), st.findIndex(isCorner));
    const deck = hasDeck(st[ci]);
    // the line the letters stand on, and the roof height there, at each station
    const edge = (s: Station) => {
      const { D, dir } = sdir(s);
      if (deck) { const b = upB(D, s), d = b + 3; return { p: [s.a[0] + dir[0] * d, s.a[1] + dir[1] * d] as P2, y: CONC + 9 - (d - b) * 8.5 / (D + 1.5 - b), dir }; }
      const d = lowL(D, s) + 1; return { p: [s.a[0] + dir[0] * d, s.a[1] + dir[1] * d] as P2, y: lowTop(D, s) + 17 + 1 + 1 * 4 / 92, dir };
    };
    const pts = st.slice(Math.max(0, ci - 14), ci + 15).map(edge);
    const k0 = ci - Math.max(0, ci - 14), cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + dist(pts[i - 1].p, pts[i].p));
    // arc length measured from the corner, positive to the right of someone in the street facing the stand
    const out = pts[k0].dir, right: P2 = [-out[1], out[0]];
    const sgn = Math.sign((pts[k0 + 1].p[0] - pts[k0].p[0]) * right[0] + (pts[k0 + 1].p[1] - pts[k0].p[1]) * right[1]) || 1;
    const at = (x: number) => {
      const c = cum[k0] + sgn * x; let i = 0; while (i < cum.length - 2 && cum[i + 1] < c) i++;
      const f = Math.min(1, Math.max(0, (c - cum[i]) / ((cum[i + 1] - cum[i]) || 1)));
      return { p: lerp2(pts[i].p, pts[i + 1].p, f), y: lerp(pts[i].y, pts[i + 1].y, f), t: [(pts[i + 1].p[0] - pts[i].p[0]) * sgn, (pts[i + 1].p[1] - pts[i].p[1]) * sgn] as P2 };
    };
    // letters: 46 ft long, 4.4 ft frame, front toward the street; their backs are bare dark metal from the field side
    const HALF = 23, q = new QuadList(), N = 12;
    for (let i = 0; i < N; i++) {
      const x0 = -HALF + (2 * HALF * i) / N, x1 = -HALF + (2 * HALF * (i + 1)) / N, A = at(x0), B = at(x1);
      const P = (e: { p: P2; y: number }, h: number) => [e.p[0], e.y + h, -e.p[1]];
      q.quad(P(A, 0.6), P(B, 0.6), P(B, 5), P(A, 5), i / N, (i + 1) / N, 0, 1);
    }
    const lg = q.build()!, tex = T.openSignTexture('NATIONAL LEAGUE');
    add('facade', lg, sharedMat('openSignF', () => new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.4, side: THREE.FrontSide, roughness: 0.7 })), { cast: false });
    add('facade', lg, sharedMat('openSignB', () => new THREE.MeshStandardMaterial({ map: tex, color: 0x4a4a46, alphaTest: 0.4, side: THREE.BackSide, roughness: 0.8 })), { cast: false });
    if (!deck) {
      // the dormers: about 10 ft wide and 9 ft deep, a gable to the street; a dark window in the gable wall
      const walls: THREE.BufferGeometry[] = [], roofs: THREE.BufferGeometry[] = [], wins: THREE.BufferGeometry[] = [];
      const hB = 4.6, rise = 2.6, W = 5;
      const house = new THREE.Shape([new THREE.Vector2(-W, -0.6), new THREE.Vector2(W, -0.6), new THREE.Vector2(W, hB), new THREE.Vector2(0, hB + rise), new THREE.Vector2(-W, hB)]);
      const sl = rise / W, yA = hB + rise + 0.3, xL = W + 0.6, yL = yA - xL * sl;
      const chev = new THREE.Shape([new THREE.Vector2(-xL, yL), new THREE.Vector2(0, yA), new THREE.Vector2(xL, yL), new THREE.Vector2(xL, yL - 0.4), new THREE.Vector2(0, yA - 0.4), new THREE.Vector2(-xL, yL - 0.4)]);
      for (const x of [-36, 36]) {
        const e = at(x), tl = Math.hypot(e.t[0], e.t[1]) || 1;
        // outward normal: the tangent turned toward the street
        let n: P2 = [e.t[1] / tl, -e.t[0] / tl]; if (n[0] * out[0] + n[1] * out[1] < 0) n = [-n[0], -n[1]];
        const m = new THREE.Matrix4().makeRotationY(Math.atan2(n[0], -n[1])).setPosition(e.p[0], e.y, -e.p[1]);
        walls.push(new THREE.ExtrudeGeometry(house, { depth: 9, bevelEnabled: false }).translate(0, 0, -9).applyMatrix4(m));
        roofs.push(new THREE.ExtrudeGeometry(chev, { depth: 10, bevelEnabled: false }).translate(0, 0, -9.6).applyMatrix4(m));
        wins.push(new THREE.PlaneGeometry(2.6, 2.4).translate(0, 2.6, 0.06).applyMatrix4(m));
      }
      add('facade', mergeGeometries(walls)!, sharedMat('dormer23', () => mat({ color: 0xbdb8aa, roughness: 0.9 })));
      add('facade', mergeGeometries(roofs)!, sharedMat('dormer23r', () => mat({ color: 0x3d403c, roughness: 0.95 })));
      add('facade', mergeGeometries(wins)!, dark, { cast: false });
    }
  }
  staff(park, year, crowd, o.crowd);
  return park;
}

/** Unshared quads with explicit UVs (for alpha-cut trusses and the like). */
/** A round bar from p to q. */
function strutGeo(p: THREE.Vector3, q: THREE.Vector3, r: number) {
  const d = q.clone().sub(p), L = d.length(), g = new THREE.CylinderGeometry(r, r, L, 6);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.divideScalar(L || 1))); g.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); return g;
}

export class QuadList {
  pos: number[] = []; uv: number[] = []; idx: number[] = [];
  quad(a: number[], b: number[], c: number[], d: number[], u0: number, u1: number, v0: number, v1: number) {
    const n = this.pos.length / 3; this.pos.push(...a, ...b, ...c, ...d); this.uv.push(u0, v0, u1, v0, u1, v1, u0, v1); this.idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  build(): THREE.BufferGeometry | null {
    if (!this.idx.length) return null;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setIndex(this.idx); g.computeVertexNormals(); return g;
  }
}

let shrub: THREE.BufferGeometry | null = null;
function shrubGeo() { if (!shrub) { shrub = new THREE.IcosahedronGeometry(1, 0); } return shrub; }

/** Smooth 2-D value noise in 0..1. */
function vnoise(x: number, y: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const h = (a: number, b: number) => hash(a * 12.9898 + b * 78.233);
  return lerp(lerp(h(xi, yi), h(xi + 1, yi), sx), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), sx), sy);
}

/** Ivy as a lumpy skin standing off the brick: thickest at mid-height, ragged along the top, cut back round doors and markers. */
function ivyGeometry(bl: Station[], along: number[], H: number, gaps: { at: number; w: number; h: number; lo?: number; off?: number }[], trim = 0): THREE.BufferGeometry {
  // trim: feet of bare brick left between the ivy and the wall top; 0 lets the ivy run over the cap
  const SUB = 4, rows = [0.2, 1.4, 2.8, 3.95, 4.2, 5.8, 6.05, 7.6, 9.2, 0, 0].map(y => y / (H - trim)); // rows at 4 and 6 ft: the markers' edges
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const dirs = bl.map(s => sdir(s).dir);
  let cols = 0;
  for (let i = 0; i < bl.length - 1; i++) {
    const seg = along[i + 1] - along[i], ts = Array.from({ length: SUB }, (_, k) => k / SUB);
    // columns either side of each marker's edge, so its patch is no larger than it should be
    for (const g of gaps) if (g.lo !== undefined) for (const e of [-g.w / 2 - 0.3, -g.w / 2 + 0.05, g.w / 2 - 0.05, g.w / 2 + 0.3]) { const t = (g.at + e - along[i]) / seg; if (t > 0 && t < 1) ts.push(t); }
    if (i === bl.length - 2) ts.push(1);
    for (const t of ts.sort((p, q) => p - q)) {
    const a = lerp2(bl[i].a, bl[i + 1].a, t), d = lerp2(dirs[i], dirs[i + 1], t), s = lerp(along[i], along[i + 1], t);
    for (let j = 0; j < rows.length; j++) {
      const last = j === rows.length - 1;
      const Hv = H - trim;
      let y = rows[j] * Hv, off = (0.3 + 1.0 * vnoise(s / 3.1, y / 2.3) * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, rows[j])))) + 0.25 * vnoise(s / 0.9, y / 0.8);
      if (j === rows.length - 2) { y = trim ? Hv - 0.1 + 0.35 * vnoise(s / 1.7, 3.3) : H + 0.15 + 0.75 * vnoise(s / 1.7, 3.3); off = trim ? 0.2 : 0.15; }
      if (last) { y = trim ? Hv : H + 0.3; off = trim ? -0.25 : -0.7; }
      if (j === 0) off = 0.45;
      for (const g of gaps) if (Math.abs(s - g.at) < g.w / 2 && y < g.h && y > (g.lo ?? -1)) off = g.off ?? -0.25;
      pos.push(a[0] - d[0] * off, y, -(a[1] - d[1] * off)); uv.push(s / 16, y / 12);
    }
    cols++;
  } }
  // the sweep runs left field to right field with the field on its right, the same as the wall ribbon
  const n = rows.length;
  for (let c = 0; c < cols - 1; c++) for (let j = 0; j < n - 1; j++) { const a = c * n + j, b = a + n, e = a + 1, f = b + 1; idx.push(a, e, b, b, e, f); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  // make sure it faces the field: test one normal against the direction to the plate
  const nA = g.attributes.normal as THREE.BufferAttribute, mid = Math.floor(cols / 2) * n + 3;
  if (nA.getX(mid) * -pos[mid * 3] + nA.getZ(mid) * -pos[mid * 3 + 2] < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } g.setIndex(idx); g.computeVertexNormals(); }
  return g;
}

/** Infield furniture shared by every era: mound, rubber, bases, plate, and the chalk (foul lines to the poles, boxes). */
export function diamond(g: THREE.Group, modern: boolean, opts: { year?: number; lf?: number; rf?: number; pens?: boolean } = {}) {
  const year = opts.year ?? (modern ? 2000 : 1930);
  const chalk = sharedMat('chalk', () => mat({ color: 0xf6f4ec, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  const dirt = sharedMat('dirt' + T.fieldColors(year).dirt, () => mat({ color: new THREE.Color(T.fieldColors(year).dirt), roughness: 1, map: T.dirtDetail() }));
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, cast = false) => { const x = new THREE.Mesh(geo, m); x.userData.feature = 'field'; x.receiveShadow = true; x.castShadow = cast; g.add(x); return x; };
  /** A cap of dirt, its texture laid flat from above: a sphere's own mapping pinches it into a star at the top. */
  const cap = (r: number, a: number, arc: number) => { const s = new THREE.SphereGeometry(r, a, 8, 0, Math.PI * 2, 0, arc), p = s.attributes.position, uv = s.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 9 + 0.5, p.getZ(i) / 9 + 0.5); return s; };
  // before 1923 the pitcher stands on turf (federal-league-park-panorama-1914.jpg)
  const mound = add(cap(18, 32, 0.5), year < 1923 ? sharedMat('mound14', () => mat({ color: new THREE.Color(T.fieldColors(year).grass), roughness: 1 })) : dirt);
  mound.scale.set(1, 0.42, 1); mound.position.copy(V(41.7, 41.7, -6.7));
  // the rubber, 24 by 6 in, its long side across the line to the plate and its front edge 60 ft 6 in from the plate's point (the rules)
  const rubber = add(new THREE.BoxGeometry(2, 0.15, 0.5), chalk); rubber.position.copy(V(42.96, 42.96, 0.9)); rubber.rotation.y = -Math.PI / 4;
  // the bags, 15 in square, 18 in from 2023 (the rules), first and third inside the lines
  const bag = year >= 2023 ? 1.5 : 1.25, bi = 90 - bag / 2;
  for (const [u, v] of [[bi, bag / 2], [90, 90], [bag / 2, bi]] as P2[]) { const b = add(new THREE.BoxGeometry(bag, 0.25, bag), chalk, true); b.position.copy(V(u, v, 0.12)); }
  // on-deck circles: a mat with the Cubs roundel from 2004 (research/img/p2/interior/2004_on-deck-logo_celebrate.jpg; seen to 2024,
  // held for 2025), reading upright for the centre-field camera. In 1988 it is there already, about 8 ft across, a white and blue ringed
  // roundel (sandberg-at-bat-1988.jpg); not seen before, so none is drawn
  if (year >= 1988) {
    const odT = T.canvasTex('onDeck', 256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); T.cubsRoundel(c, w / 2, h / 2, w / 2 - 3); }, false);
    const odM = new THREE.MeshStandardMaterial({ map: odT, transparent: true, alphaTest: 0.3, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -2 });
    for (const [u, v] of [onDeck(year, 0), onDeck(year, 1)]) { const m = add(new THREE.CircleGeometry(year < 2004 ? 4 : 2.7, 40), odM); m.rotation.set(-Math.PI / 2, 0, Math.PI * 0.75); m.position.copy(V(u, v, 0.05)); }
  }
  // home plate (the rules): 17 in across, the 12 in sides on the foul lines meeting in the point at the origin, then 8½ in straight
  const plateGeo = () => { const c = 0.7083 * Math.SQRT1_2, s = new THREE.Shape([[0, 0], [1, 0], [1 + c, c], [c, 1 + c], [0, 1]].map(([x, y]) => new THREE.Vector2(x, y))), e = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false }); return e.rotateX(-Math.PI / 2); };
  add(plateGeo(), chalk).position.set(0, 0.01, 0);
  // chalk: thin strips just above the turf
  const q = new QuadList(), Y = 0.045;
  const line = (a: P2, b: P2, w = 0.33) => { const L = dist(a, b) || 1, n: P2 = [-(b[1] - a[1]) / L * w / 2, (b[0] - a[0]) / L * w / 2]; q.quad([a[0] - n[0], Y, -(a[1] - n[1])], [b[0] - n[0], Y, -(b[1] - n[1])], [b[0] + n[0], Y, -(b[1] + n[1])], [a[0] + n[0], Y, -(a[1] + n[1])], 0, 1, 0, 1); };
  const rect = (pts: P2[], w = 0.25) => pts.forEach((p, i) => line(p, pts[(i + 1) % pts.length], w));
  line([5.3, 0], [opts.rf ?? 353, 0]); line([0, 5.3], [0, opts.lf ?? 355]); // from the front of the batter's boxes (the rules' plan)
  const k = Math.SQRT1_2, R = (x: number, y: number): P2 => [(x - y) * k + 0.5, (x + y) * k + 0.5]; // x toward the mound, y across
  for (const sgn of [-1, 1]) rect([R(-3, sgn * 1.2), R(3, sgn * 1.2), R(3, sgn * 5.2), R(-3, sgn * 5.2)]); // batter's boxes, 4 x 6 ft
  rect([R(-3, -2.2), R(-8.5, -2.2), R(-8.5, 2.2), R(-3, 2.2)]);                                           // catcher's box
  // coaches' boxes: one long chalk line on the side of the diamond with a short leg at each end, open toward the stands (1970, 1997, 2012
  // and 2018 photographs, two of them with fitted cameras: foul.ts); held for every year
  if (year >= 1923) for (const lf of [false, true]) { const Q = (d: number, o: number): P2 => lf ? [-o, d] : [d, -o], { d0, d1, o, leg } = COACH; line(Q(d0, o + leg), Q(d0, o), 0.25); line(Q(d0, o), Q(d1, o), 0.25); line(Q(d1, o), Q(d1, o + leg), 0.25); }
  if (year < 1923) {
    // 1914: no coaches' boxes to be seen; the foul lines run on past the plate to the players' lines, 75 ft long, and the runner's lane is closed at both ends (federal-league-park-panorama-1914.jpg). The rules put
    // those lines 50 ft out; the panoramas give 36 to 41, and at 50 they would run into the stand (earlyPlan.ts)
    line([-1.5, 0], [-38, 0]); line([0, -1.5], [0, -38]); line([-38, 0], [-38, 75]); line([0, -38], [75, -38]);
    line([45, -3], [90, -3], 0.25); line([45, -3], [45, 0], 0.25); line([90, -3], [90, 0], 0.25);
  }
  if (year >= 1950) line([45, -2.5], [90, -2.5], 0.25);                                                       // running lane
  const cg = q.build(); if (cg) add(cg, chalk);
  // bullpens in foul ground along the lines (1937-2016): Cubs in left, visitors in right. Each is one broad mound with two rubbers
  // side by side across the strip, the pitchers throwing toward home at two plates 60.5 ft nearer the plate (visitors' pen, June 2010,
  // research/img/p2/interior/2010_visitors-bullpen_jun10b.jpg; Cubs' pen, Aug 2003). The mound stands where the foul ground is about
  // 16 ft wide, clear of the stand wall. Earlier layouts were not found in photographs; this one is held back to 1937 as an assumption.
  if (opts.pens) {
    const pens: { u: number; v: number; home: boolean; fu: number; fv: number; pose: string }[] = [];
    for (const lf of [true, false]) {
      const P = (d: number, o: number): P2 => lf ? [-o, d] : [d, -o]; // along the line, out from it
      const [mu, mv] = P(PEN.d, PEN.o);
      const m = add(cap(12, 24, 0.72), dirt);
      m.scale.set(lf ? 0.9 : 1, 0.3, lf ? 1 : 0.9); m.position.copy(V(mu, mv, -2.65));   // about 7 ft across the strip, 8 along it, 10 in high
      for (const o of PEN.lanes) {
        const [ru, rv] = P(PEN.d, o), r = add(new THREE.BoxGeometry(2, 0.12, 0.5), chalk); r.position.copy(V(ru, rv, 0.8)); r.rotation.y = lf ? 0 : Math.PI / 2;
        const [pu, pv] = P(PEN.d - 60.5, o), pl = add(plateGeo(), chalk); pl.position.copy(V(pu, pv, 0.01)); pl.rotation.y = lf ? Math.PI / 4 : -Math.PI / 4;
      }
      // a reliever throwing from the lane nearer the line, his catcher, and the next man waiting by the wall
      const [a, b] = PEN.lanes, at = (d: number, o: number) => P(d, o), plate = at(PEN.d - 60.5, a);
      pens.push({ u: at(PEN.d + 0.6, a)[0], v: at(PEN.d + 0.6, a)[1], home: lf, fu: plate[0], fv: plate[1], pose: 'pitcher' });
      pens.push({ u: at(PEN.d - 63, a)[0], v: at(PEN.d - 63, a)[1], home: lf, fu: at(PEN.d, a)[0], fv: at(PEN.d, a)[1], pose: 'catcher' });
      pens.push({ u: at(PEN.d + 9, b + 1)[0], v: at(PEN.d + 9, b + 1)[1], home: lf, fu: plate[0], fv: plate[1], pose: 'hands' });
      const along = alongWall(lf, year);
      // a bench at the foot of the wall beside the mound, past the rolled tarp (1970, 1978, 2003, 2010 photographs; held back to 1937)
      { const b0 = along(173, 186, 1.4, 0.85), bench = add(new THREE.BoxGeometry(0.4, 0.12, 1), sharedMat('penBench', () => mat({ color: 0x3a4a3a, roughness: 0.9 })), true);
        bench.scale.set(3.2, 1, b0.len * 0.8); bench.position.copy(b0.mid); bench.rotation.y = b0.rot;
        const back = add(new THREE.BoxGeometry(0.15, 1.4, 1), sharedMat('penBench', () => mat({ color: 0x3a4a3a, roughness: 0.9 })), true);
        back.scale.set(1, 1, b0.len * 0.8); const bb = along(173, 186, 0.45, 1.5); back.position.copy(bb.mid); back.rotation.y = bb.rot;
        for (const k of [-0.35, 0.35]) { const lg = add(new THREE.BoxGeometry(1.2, 0.85, 0.15), sharedMat('penLeg', () => mat({ color: 0x2b302d, roughness: 0.7, metalness: 0.4 }))); lg.position.copy(b0.mid).add(new THREE.Vector3(Math.sin(b0.rot) * k * b0.len * 0.8, -0.42, Math.cos(b0.rot) * k * b0.len * 0.8)); lg.rotation.y = b0.rot; }
      }
      // a pipe-frame screen about 8 ft high on the line side of the near plate, 2010-16 (2010 photograph; not seen earlier)
      if (year >= 2010) {
        const pipe = sharedMat('penPipe', () => mat({ color: 0xb8bcb8, roughness: 0.5, metalness: 0.6 })), pd = PEN.d - 60.5;
        const corners = [P(pd - 7, 0.8), P(pd - 7, 4), P(pd, 4), P(pd, 0.8)];
        for (const c of corners) { const post = add(new THREE.CylinderGeometry(0.09, 0.09, 8, 6), pipe, true); post.position.copy(V(c[0], c[1], 4)); }
        for (let i = 0; i < 4; i++) { const p0 = corners[i], p1 = corners[(i + 1) % 4], L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
          const bar = add(new THREE.CylinderGeometry(0.08, 0.08, L, 6), pipe, true); bar.position.copy(V((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, 8));
          bar.lookAt(V(p1[0], p1[1], 8)); bar.rotateX(Math.PI / 2); }
        const net = new THREE.Mesh(new THREE.PlaneGeometry(7, 7.6), alphaMat('penNet', T.meshTexture('penNet', '#2a2e2b', 12, 2, 0.7), { side: THREE.DoubleSide }));
        const nc = P(pd - 3.5, 0.8); net.position.copy(V(nc[0], nc[1], 4.1)); net.rotation.y = lf ? Math.PI / 2 : 0; net.userData.feature = 'field'; g.add(net);
      }
    }
    g.userData.pens = pens;
  }
  // the infield tarp, rolled, about 3 ft across, at the foot of the wall past the dugout: on the third-base side 1997-2009 (1997,
  // 2003, 2005 photographs), by the visitors' pen in right 2010-16 (2010, 2015), and still along the right-field side wall in
  // 2024 (research/img/p2/interior/2024_field_mcw026.jpg), held from 2017. Blue under a clear cover. Before 1997 not seen.
  // In 2012 it lies from about 119 to 171 ft out, under a blue cover with four white wordmarks (first-base-grandstand-2012.jpg, fitted
  // camera): held for 2010-16, the wordmarks for 2012 only. In 1997 it looks about half as long and begins further from the dugout, about
  // 145 ft (grandstand-from-right-1997.jpg, scaled from the dugout, a rough reading): held to 2009; the 2005 one (2005_tarp-roll_tarp05.jpg)
  // shows over 25 ft of it running out of frame past the third-base umpire.
  if (year >= 1997) for (const lf of [true, false]) {
    if (lf !== year < 2010) continue;
    const e = dugoutSpan(year)[1], tr = year < 2010 ? alongWall(lf, year)(145, 172, 1.7, 1.5) : year < 2017 ? alongWall(lf, year)(119, 171, 1.7, 1.5) : alongWall(lf, year)(e + 2, e + 52, 1.7, 1.5);
    const roll = add(new THREE.CylinderGeometry(1.5, 1.5, tr.len, 16), sharedMat('tarpRoll', () => mat({ color: 0x3f6fae, roughness: 0.45 })), true);
    roll.position.copy(tr.mid); roll.rotation.set(Math.PI / 2, 0, 0); roll.rotation.order = 'YXZ'; roll.rotation.y = tr.rot; roll.userData.feature = 'field';
    if (year === 2012) { const cv = add(new THREE.PlaneGeometry(tr.len, 2.7), sharedMat('tarpCover12', () => mat({ map: T.tarpCover12(), roughness: 0.6 }))), r = tr.rot - Math.PI / 2, y = Math.cos(r) < 0 ? r : r + Math.PI;
      cv.position.copy(tr.mid).add(new THREE.Vector3(Math.sin(y) * 1.52, -0.1, Math.cos(y) * 1.52)); cv.rotation.y = y; }
  }
}
/** A strip at the foot of the grandstand's front wall down one foul line, from d0 to d1 ft from the plate, `off` ft out from the
 *  wall toward the line, at height y: its middle, length and the yaw that lays a mesh's z axis along it. */
function alongWall(lf: boolean, year: number) {
  const P = (d: number, o: number): P2 => lf ? [-o, d] : [d, -o]; // along the line, out from it
  // the stand wall's distance from the line, d ft from the plate (the front of the grandstand stations)
  const ws = frontStations(year).map(s => s.a).filter(q => lf ? q[0] < 0 && q[1] > 60 : q[1] < 0 && q[0] > 60).map(q => lf ? [q[1], -q[0]] : [q[0], -q[1]]).sort((x, y) => x[0] - y[0]);
  const wallO = (d: number) => { for (let i = 1; i < ws.length; i++) if (ws[i][0] >= d) return lerp(ws[i - 1][1], ws[i][1], (d - ws[i - 1][0]) / (ws[i][0] - ws[i - 1][0])); return ws[ws.length - 1][1]; };
  return (d0: number, d1: number, off: number, y: number) => { const a0 = P(d0, wallO(d0) - off), a1 = P(d1, wallO(d1) - off);
    return { mid: V((a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2, y), len: Math.hypot(a1[0] - a0[0], a1[1] - a0[1]), rot: Math.atan2(a1[0] - a0[0], -(a1[1] - a0[1])) }; };
}
/** Bullpen layout, in feet along the foul line from the plate and out from the line toward the stands. */
export const PEN = { d: 190, o: 8.3, lanes: [4.8, 11.8] as [number, number] };

export type Adder = (feature: string, geo: THREE.BufferGeometry, material: THREE.Material, opts?: { cast?: boolean; receive?: boolean }) => THREE.Mesh;
/** A simple bank of bench seats between a front line and a back line. With `seat` it gets real rows and a crowd. */
export function bank(add: Adder, feature: string, front: P2[], back: P2[], y0: number, y1: number, bench: THREE.Material, wallM: THREE.Material, wallTop = 0,
  seat?: { year: number; crowd?: Crowd; color: string; fill?: number; seed?: number }) {
  const stn: Station[] = front.map((a, i) => ({ a, b: back[i], t: i / (front.length - 1) }));
  const drop = seat ? 0.12 : 0;
  add(feature, ribbon(stn, D => [[0, 0], [0, y0 + 3.5], [0.4, y0 + 3.5], [0.4, y0 - drop], [5, y0 - drop], [D - 1, y1 - drop]], [10, 2.2]), seat ? concreteMat('#9b968a') : bench);
  add(feature, ribbon(stn, D => [[D - 1, y1], [D - 1, Math.max(y1 + 1, wallTop)], [D, Math.max(y1 + 1, wallTop)], [D, 0]], [8, 8]), wallM);
  if (seat) buildSeating(add, { feature, stations: stn, kind: 'bench', color: seat.color, tread: '#9b968a', year: seat.year, span: D => ({ d0: 5, y0, d1: D - 1.2, y1 }), fill: seat.fill ?? 0.88, seed: seat.seed ?? 23, aisle: i => i % 4 === 2 }, seat.crowd);
  for (const s of [stn[0], stn[stn.length - 1]]) {
    const D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
    const P = (d: number, y: number) => V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y);
    const g = new THREE.BufferGeometry().setFromPoints([P(0, 0), P(5, y0), P(D, y1), P(0, 0), P(D, y1), P(D, 0)]);
    g.computeVertexNormals(); add(feature, g, sharedMat('bankEnd', () => new THREE.MeshStandardMaterial({ color: 0x6b655c, side: THREE.DoubleSide, roughness: 1 })));
  }
}

/** 1923-1936: brick street walls, two steel bleachers, and the scoreboard at field level in the centre-field corner. */
function oldOutfield(park: THREE.Group, year: number, o: ParkOpts, add: Adder, crowd: Crowd) {
  const brick = brickMat('old');
  const bench = mat({ map: T.benchTexture('#8a7a62', '#9b968a') });
  const WALLH = 11.5;
  const line = (f: (t: number) => P2, a: number, b: number, n = 12): P2[] => Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * i / n));
  const wallAlong = (pts: P2[], out: P2) => add('streetWall', ribbon(pts.map((a, i) => ({ a, b: [a[0] + out[0] * 1.4, a[1] + out[1] * 1.4] as P2, t: i / (pts.length - 1) })), () => [[0, 0], [0, WALLH], [1.4, WALLH], [1.4, 0]], [8, 8]), brick);
  const corner: P2 = [SHE(336), 336]; // where the two street walls meet
  wallAlong(line(u => [u, WAV(u)], -6, corner[0]), [0.084, 1]);
  wallAlong(line(v => [SHE(v), v], -6, WAV(corner[0])), [1, -0.07]);
  if (year >= 1929) {
    // By July 1929 the Sheffield wall carries a ridged tile coping, and in front of it, between the grandstand and the right-field
    // bleacher, a line of posts about 8 ft high at about 8 ft centres, 2-3 ft out from the brick, strung with wire
    // (research/img/p2/early/1929_kf-pano_crop-rf-corner-sheffield-wall.jpg). The coping reads lighter than the brick in the
    // photograph; its colour is an estimate. 1923-28 has no photograph of the wall top and is drawn without it.
    const sh = line(v => [SHE(v), v], -6, WAV(corner[0]));
    add('streetWall', ribbon(sh.map((a, i) => ({ a, b: [a[0] + 1.4, a[1] - 0.098] as P2, t: i / (sh.length - 1) })), () => [[-0.25, WALLH - 0.2], [-0.25, WALLH], [0.7, WALLH + 0.55], [1.65, WALLH], [1.65, WALLH - 0.2]], [3, 3]),
      sharedMat('copingEarly', () => mat({ map: T.tileTexture('#b08a6e'), roughness: 0.85 })));
    const posts: THREE.BufferGeometry[] = [], P = (v: number, h: number) => V(SHE(v, 2.5), v, h);
    for (let v = -2; v <= RF_BLEACHER[0] - 4; v += 8) { const g = new THREE.BoxGeometry(0.35, 8, 0.35), p = P(v, 4); g.translate(p.x, p.y, p.z); posts.push(g); }
    for (const h of [7.8, 4.2]) { const a = P(-2, h), b = P(RF_BLEACHER[0] - 4, h), g = new THREE.CylinderGeometry(0.04, 0.04, a.distanceTo(b), 4); g.rotateX(Math.PI / 2); g.lookAt(new THREE.Vector3().subVectors(b, a)); g.translate((a.x + b.x) / 2, h, (a.z + b.z) / 2); posts.push(g); }
    add('streetWall', mergeGeometries(posts)!, sharedMat('postsEarly', () => mat({ color: 0x3a3833, roughness: 0.8 })));
  }
  const [l0, l1] = lfBleacherRange(year);
  // bare wood planks on concrete (Engineering News-Record, 1923)
  const seat = { year, crowd, color: '#9a8566' };
  bank(add, 'oldBleachers', line(u => [u, WAV(u, BL_DEPTH)], l0, l1, 20), line(u => [u, WAV(u, 1)], l0, l1, 20), 3.5, 17, bench, brick, WALLH, { ...seat, seed: 29 });
  bank(add, 'oldBleachers', line(v => [SHE(v, BL_DEPTH), v], RF_BLEACHER[1], RF_BLEACHER[0], 20), line(v => [SHE(v, 1), v], RF_BLEACHER[1], RF_BLEACHER[0], 20), 3.5, 17, bench, brick, WALLH, { ...seat, seed: 31 });
  crowd.flush(park, 'oldBleachers');
  // low fences closing the field between the stands and the board
  const fence = plankMat('#2d4a3a');
  const seg = (a: P2, b: P2, h: number) => { const L = dist(a, b), g = new THREE.BoxGeometry(L, h, 0.5); const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * L / 8); const m = add('streetWall', g, fence); m.position.copy(V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, h / 2)); m.rotation.y = Math.atan2(b[1] - a[1], b[0] - a[0]); };
  seg([l1, WAV(l1, BL_DEPTH)], OLD_BOARD[0], 8); seg(OLD_BOARD[1], [SHE(RF_BLEACHER[1], BL_DEPTH), RF_BLEACHER[1]], 8);
  seg([SHE(RF_BLEACHER[0], BL_DEPTH), RF_BLEACHER[0]], [SHE(RF_BLEACHER[0]), RF_BLEACHER[0]], 8);
  if (l0 > 0) seg([l0, WAV(l0)], [l0, WAV(l0, BL_DEPTH)], 8);
  // scoreboard: green, at field level, facing the plate (size not documented)
  const c = lerp2(OLD_BOARD[0], OLD_BOARD[1], 0.5), w = dist(OLD_BOARD[0], OLD_BOARD[1]);
  const g = new THREE.Group(); g.position.copy(V(c[0] + 2, c[1] + 2, 0)); g.rotation.y = Math.atan2(-c[0], c[1]) + Math.PI;
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, 30, 4), mat({ color: 0x1f4a36, map: T.plankTexture('#e9ece8', 'board') })); body.position.set(0, 15, -2.1);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, 30), mat({ map: T.oldBoardTexture(o.home, o.vis) })); face.position.set(0, 15, 0);
  g.add(body, face);
  if (year >= 1934) { const cl = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 1, 32), mat({ color: 0xf2efe4 })); cl.rotation.x = Math.PI / 2; cl.position.set(0, 35, -2); g.add(cl); }
  g.traverse(m => { if ((m as THREE.Mesh).isMesh) { m.userData.feature = 'oldScoreboard'; m.castShadow = true; } });
  park.add(g);
  const pole = add('oldScoreboard', new THREE.CylinderGeometry(0.4, 0.6, 80, 8), mat({ color: 0xf2efe4 })); pole.position.copy(V(c[0] + 14, c[1] + 14, 40));
  const flag = add('oldScoreboard', flagGeo(12, 7, 2), sharedMat('usflagCloth48', () => clothMat({ map: T.usFlagTexture(48) })), { cast: false }); flag.position.copy(V(c[0] + 14, c[1] + 14, 75)); flag.rotation.y = WIND_YAW; flag.translateX(0.45);
}

/** The Clark and Addison sign: a flat single-faced board with an arched head and stepped sides, about 36 ft wide.
 *  Size from a 2007 Library of Congress photograph (about ±8%); outline from the straightened 2025 and 1939 ones (textures.ts, marqueeOutline). */
function marquee(year: number, steel: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const y0 = year >= 1982 ? 0 : 4.1; // the advertising panel at the bottom dates from 1982 (1939 photograph: the face ends just under its second line)
  const half: P2[] = T.marqueeOutline(year, y0);
  const sh = new THREE.Shape(); sh.moveTo(-18, y0);
  half.forEach(p => sh.lineTo(p[0], p[1])); half.slice(0, -1).reverse().forEach(p => sh.lineTo(-p[0], p[1])); sh.closePath();
  const body = new THREE.ExtrudeGeometry(sh, { depth: 1.6, bevelEnabled: false });
  const back = year >= 2016 ? 0x285e3f : year >= 1960 ? 0x7a1820 : year >= 1938 ? 0x2b3a55 : 0x8fb79a; // 1934-37 light green (Pathy; estimate)
  const b = new THREE.Mesh(body, mat({ color: back, roughness: 0.6 })); b.position.set(0, 19 - (year >= 1982 ? 0 : 0), -1.6);
  const fg = new THREE.ShapeGeometry(sh); const uv = fg.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + 18) / 36, uv.getY(i) / 22.9);
  // After dark only its neon and the board are lit (marqueeTexture's night map), from 1982. It was "not originally lighted" (Pathy,
  // research/exterior.md) and the year the neon came is not known, so it is held dark until the first years seen lit: an assumption.
  const tex = T.marqueeTexture(year), glowT = year >= 1982 ? T.marqueeTexture(year, true) : null;
  const face = sharedMat('marqueeFace' + tex.uuid, () => glowT ? nightGlow(mat({ map: tex, emissiveMap: glowT, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.5 }), 0, 1.4) : mat({ map: tex, roughness: 0.5 }));
  const f = new THREE.Mesh(fg, face); f.position.set(0, 19, 0.03);
  g.add(b, f);
  if (year >= WIN.words) f.userData.win = winExtra(f, () => { const t = T.marqueeTexture(year, false, true), n = T.marqueeTexture(year, true, true); const m = new THREE.Mesh(fg, nightGlow(mat({ map: t, emissiveMap: n, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.5 }), 0, 1.4)); m.position.z = 0.04; return m; });
  // what the lit sign throws on the wall, the canopy and the walk: red-orange from the neon (2010 night photograph,
  // research/img/p2/facade-old/2010_marquee_night_neon_4784636571.jpg; held after 2015, an assumption)
  if (year >= 1982) g.userData.signLight = { at: [-11, 0, 11].map(x => [x, 27, 5]), color: new THREE.Color(0.5, 0.16, 0.07), reach: 62 };
  // the steel it hangs on: rails standing out past both ends of the sign on uprights, tied back to the building columns. Pale in the 2005-08
  // photographs, green in 2019 and November 2025 (repainted with the wall in 2016). Held pale before 2005: an assumption.
  const frame = year >= 2016 ? steel : sharedMat('mqFrame', () => mat({ color: 0xd8d4c6, roughness: 0.8 })), bars: THREE.BufferGeometry[] = [];
  const bar = (w: number, h: number, d: number, x: number, y: number, z: number) => bars.push(new THREE.BoxGeometry(w, h, d).translate(x, y, z));
  for (const y of [y0 + 1.2, 6.6, 10.8, 13.2, 16, 19.4]) for (const k of [-1, 1]) bar(5.2, 0.4, 0.4, k * 17, 19 + y, -2.1);
  for (const x of [-18.4, 18.4]) bar(0.45, 20 - y0, 0.5, x, 19 + (20 + y0) / 2, -2.4);
  for (const x of [-18.4, -10, 10, 18.4]) for (const y of [y0 + 1.2, 10.8, 19.2]) bar(0.4, 0.4, 5.2, x, 19 + y, -4.4);
  g.add(new THREE.Mesh(mergeGeometries(bars)!, frame));
  g.traverse(m => { if ((m as THREE.Mesh).isMesh) { m.userData.feature = 'marquee'; m.castShadow = true; } });
  return g;
}

/** Facade texture is one bay wide and exactly one wall tall. */
export function fixFacadeUV(m: THREE.Mesh) {
  const uv = m.geometry.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setY(i, i % 2 === 0 ? 1 : 0);
  uv.needsUpdate = true;
}

export function splitRuns(st: Station[], keep: (s: Station) => boolean): Station[][] {
  const runs: Station[][] = []; let cur: Station[] = [];
  for (let i = 0; i < st.length; i++) {
    if (keep(st[i])) cur.push(st[i]);
    else { if (cur.length) { cur.push(st[i]); runs.push(cur); } cur = []; if (i + 1 < st.length && keep(st[i + 1])) cur.push(st[i]); }
  }
  if (cur.length > 1) runs.push(cur);
  return runs.filter(r => r.length > 1);
}

type V3 = [number, number, number];
/** A camera station, in field coordinates [u, v, height]. Field views before 1923 are given in the early park's own frame
 *  (old plate at the origin) and moved by EARLY_FRAME in engine.setView; street views are always in today's frame.
 *  `from`/`to` bound the years the view exists. `eras` override the station: the first entry whose `to` is at least the year wins. */
export interface ViewDef { label: string; pos: V3; look: V3; tall?: V3; orbit?: boolean; street?: boolean; from?: number; to?: number; eras?: { to: number; pos?: V3; look?: V3 }[] }
/** A visitor's eyes on the top row of the stand at 1032 W Waveland from 2010, taken from the stand itself: when the stand was measured
 *  again and drawn 3.6 ft higher, a station written out by hand was left underneath it. Grid to field as in context.ts, fromGrid. */
const roofTop = (): V3 => {
  const s = W3_STAND, i = s.rows - 1, e = (s.e0 + s.e1) / 2, n = s.n0 + i * s.tread + 1;
  return [0.9964 * e + 0.0842 * n, 0.9964 * n - 0.0842 * e, s.y0 + i * s.rise + 5.4];
};
/** Named viewpoints. All but the overview are places to stand: the camera stays put and looks around. `tall` is the place for
 *  a screen higher than it is wide. */
export const VIEWS: Record<string, ViewDef> = {
  aerial: { label: 'Overview', pos: [-470, -470, 560], look: [120, 120, 0], orbit: true },
  // a step to the first-base side: straight behind the plate the umpire's back hid the batter, the catcher and the pitcher
  plate: { label: 'Home plate', pos: [-9, -22, 5.8], look: [150, 232, 20] /* the batter, the pitcher and the whole scoreboard, even on a telephone */ },
  // just in front of the shortstop's spot (players.ts SPOTS[6]), looking in at the plate over the pitcher's shoulder
  infield: { label: 'Infield', pos: [62, 110, 5.6], look: [0, 0, 3.5] },
  // the upper deck was built over the third-base side in 1927 and carried round to first in 1928 (deckOf, above)
  // standing in the front row at the rail, where upper-deck-panorama-2018.jpg was taken (floor 53.1 ft): from six rows back the
  // heads in front, near black against the sunlit field as that photograph has them too, hid home plate
  upper: { label: 'Upper deck', pos: [-102, -92, 58.5], look: [115, 115, -6], from: 1927, eras: [
    // 1927: the deck ends behind the plate, so stand a little way along it on the third-base side, again in the front row (floor 52.9 ft)
    { to: 1927, pos: [-123.5, -45.6, 58.4], look: [110, 190, 0] },
  ] },
  // in the concourse under the third-base stand (1923 on), halfway between the stands at the front and the street wall,
  // looking along it toward home plate (the line stays inside the concourse all the way: see standStations)
  // 2025: behind home plate, along the walk toward first past the food stands (it faced a bare wall before)
  concourse: { label: 'Concourse', pos: [-120,-91,5.8], look: [-70,-125,6.2], from: 1923, eras: [
    // 1923-26: the seats run further back, so the walk lies nearer the street wall
    { to: 1926, pos: [-147, 86.8, 5.8], look: [-126, -79, 6.5] },
    { to: 2024, pos: [-139, 86.8, 5.8], look: [-125, -79, 6.5] /* a step toward the food stands: on the line of the columns one stood in the middle of the picture */ },
  ] },
  // the top row of whichever outfield stand stood that year, eyes about 4 ft over the bench
  bleachers: { label: 'Bleachers', pos: [150, 352, 30], look: [40, 30, 0], eras: [
    // 1914: the right-field "jury box" against the Sheffield wall, removed before 1915 (early.md 1.5; KWF panorama, April 1914;
    // parkEarly.ts, benches 3 to 15 ft from x 286 to 321)
    { to: 1914, pos: [319.5, 182, 19], look: [30, 40, 0] },
    // 1915-22: the wooden left-field bleachers on the seminary site (early.md, "spring 1915"; parkEarly.ts, benches 3 to 17 ft, y 327 to 363)
    { to: 1922, pos: [120, 361.5, 21], look: [40, 30, 0] },
    // 1923-36: the steel left-field bleacher, at a spot inside the 500-seat "jury box" that was all that remained after August 1925
    // (early.md; lfBleacherRange, u 157 to 235; benches 3.5 to 17 ft)
    { to: 1936, pos: [196, 345, 21], look: [40, 30, 0] },
    // standing on the walk behind the top bench (floor 19.6 ft to 2005, 22.7 ft from the 2006 rebuilding to 2014): one station for all
    // the years after 1936 left the eyes up to 10 ft over the older rows
    { to: 2005, pos: [150, 348.8, 25.1] },
    { to: 2014, pos: [150, 352, 28.2] },
  ] },
  // on the park's own corner, inside the traffic signals and lamp posts that crossed the sign from the far side of Clark, and with
  // no car lane between the visitor and the sign in any year. (Telephones had a place of their own 30 ft further back, in the
  // middle of Clark, where a car filled the foot of the picture and in some years drove through the visitor.)
  marquee: { label: 'Marquee (Clark & Addison)', pos: [-206, -206, 5.8], look: [-167.3, -157.3, 22] /* the middle of the sign, so that a telephone's narrow picture holds all of it */, street: true, eras: [
    // before 1923 the corner gate stood further east, with the old diamond
    { to: 1922, pos: [-200, -230, 6], look: [-80, -120, 20] },
  ] },
  wavelandSt: { label: 'Waveland Ave', pos: [40, 406, 6], look: [330, 392, 16], street: true },
  sheffieldSt: { label: 'Sheffield Ave', pos: [406, 40, 6], look: [392, 330, 16], street: true },
  // on 1032 W Waveland, the roof with the WRIGLEYROOFTOPS.COM stand (W3, context.ts), standing at the back of its top row:
  // clear of the left-field video board and the Kenmore turret, both of which blocked the old station at u 150
  waveland: { label: 'Rooftop', pos: roofTop(), look: [110, 120, 0], street: true, eras: [
    // 1914: Eliza Hall stands between Waveland's roofs and the field until March 1915, so on a Sheffield roof
    { to: 1914, pos: [470, 111, 43.2], look: [90, 70, 0] },
    // before its stand (1996, STAND_FROM, an assumed year): on the bare flat roof near the front, as the roof-front crowds stand
    { to: 1995, pos: [58, 448.7, W3_ROOF + 5.4] },
    // standing on the top of its five rows of aluminium to 2009 (June 2006 photographs; ROWS in context.ts), whose boards are 51.9 ft up
    { to: 2009, pos: [50, 470.2, 57.3] },
  ] },
  seat: { label: 'Behind home plate', pos: seat, look: gaze, eras: [{ to: 1922, pos: seatEarly }, { to: 2017, pos: seatOf(2017) }] },
  // on Clark by the park, a little north of Addison, looking south-east: the park on the left, the street running on to the right.
  // Turned toward the park 29 Dec 2026: looking straight down Clark, a phone's narrow picture had almost none of it
  wrigleyville: { label: 'Wrigleyville', pos: [-326, 22, 6.2], look: [-190, -150, 17], street: true },
};
/** A view as it stands in a year, or null when it has no station that year. `key` changes when the station does
 *  (another era entry, or the early frame), so a caller can tell when a year change must move the camera. */
export function viewAt(id: string, year: number): (ViewDef & { early: boolean; key: string }) | null {
  const v = VIEWS[id]; if (!v || (v.from && year < v.from) || (v.to && year > v.to)) return null;
  const i = v.eras ? v.eras.findIndex(e => year <= e.to) : -1, e = i >= 0 ? v.eras![i] : undefined;
  const early = year < 1923 && !v.street && !v.orbit;
  return { ...v, pos: e?.pos ?? v.pos, look: e?.look ?? v.look, tall: e?.pos ? undefined : v.tall, early, key: i + (early ? 'e' : '') };
}
/** Where the cameras stand in a year, so no fan is seated in one. `early` picks the field views in the early park's frame. */
export const viewSpots = (year: number, early = false) => Object.keys(VIEWS).map(id => viewAt(id, year)).filter(v => v && !v.orbit && v.early === early).flatMap(v => [v!.pos, ...(v!.tall ? [v!.tall] : [])]).map(p => V(...p));
export { dist, lerp };
