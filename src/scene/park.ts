import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { P2, Station, V, densify, dist, flatPoly, hash, lerp, lerp2, ribbon, smooth } from './geom';
import * as T from './textures';
import { glowTexture, nightGlow } from './daylight';
import { buildEarlyPark } from './parkEarly';
import { Crowd, Span, buildSeating } from './seating';
import { buildScoreboard } from './scoreboard';
import { Path } from './exterior';
import { buildFacade, facadeEra } from './facade';
import { bleacherGateSpec, bleacherStreet } from './bleacherStreet';
import { brickBond, brickBondNormal } from './texturesExt';

export interface ParkOpts { home: string; vis: string }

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
  return a.map((p, i) => ({ a: p, b: b[i], t: i / (a.length - 1) }));
}

/** Outfield wall, left-field pole to right-field pole. */
export function wallLine(): P2[] {
  const arc = smooth([[98, 337], [250, 302], [282, 284], [309, 259], [327, 228], [336, 192], [339, 96]], 5).slice(5, 26);
  return [[0, 355], [87, 346], [98, 337], ...arc, [339, 96], [352, 83], [353, 0]];
}

/** Property-line walls: Waveland is v = W0 - 0.084u, Sheffield is u = S0 + 0.07v (inside faces).
 *  Original line (1923), bleachers widened over the sidewalk (2006), rebuilt further out (2015). */
export const streetLines = (year: number) => ({ W0: year >= 2015 ? 382 : year >= 2006 ? 374 : 366, S0: year >= 2015 ? 378 : year >= 2006 ? 371 : 363 });

/** Radius of the rounded corner at Waveland and Sheffield (the bleacher gate): tight on the 1937 wall, a broad sweep since 2015
 *  (2022 drone photographs put the outermost point of the gate about 36 ft inside the corner of the two street lines). */
export const cornerRadius = (year: number) => (year >= 2015 ? 82 : year >= 2006 ? 55 : 28);
function bleacherOuter(year: number) {
  const { W0, S0 } = streetLines(year), R = cornerRadius(year);
  const cu = (S0 + 0.07 * W0) / (1 + 0.07 * 0.084), C: P2 = [cu, W0 - 0.084 * cu];
  const wl = Math.hypot(1, 0.084), sl = Math.hypot(0.07, 1), w: P2 = [-1 / wl, 0.084 / wl], sv: P2 = [-0.07 / sl, -1 / sl]; // along each wall, away from the corner
  const half = Math.acos(w[0] * sv[0] + w[1] * sv[1]) / 2, L = R / Math.tan(half), bl = Math.hypot(w[0] + sv[0], w[1] + sv[1]);
  const O: P2 = [C[0] + (w[0] + sv[0]) / bl * R / Math.sin(half), C[1] + (w[1] + sv[1]) / bl * R / Math.sin(half)];
  return (p: P2, dir: P2): P2 => {
    const tW = dir[1] + 0.084 * dir[0] > 1e-3 ? (W0 - 0.084 * p[0] - p[1]) / (dir[1] + 0.084 * dir[0]) : Infinity;
    const tS = dir[0] - 0.07 * dir[1] > 1e-3 ? (S0 + 0.07 * p[1] - p[0]) / (dir[0] - 0.07 * dir[1]) : Infinity;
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

export function fieldOutline(year = 2025): P2[] {
  const st = standStations().map(s => s.a);
  if (year < 1937) { const f = fenceLine(year); return [...st.filter(p => p[0] < SHE(0) - 1), ...f.slice().reverse()]; }
  return [...st, ...wallLine().slice().reverse()];
}

// ---------------------------------------------------------------------------------------------

export const mat = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, ...o });
export function rep(t: THREE.Texture, x: number, y: number) { const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c; }

/** Materials shared by every year that is alive (up to five worlds at once). */
const shared = new Map<string, THREE.Material>();
export function sharedMat<M extends THREE.Material>(key: string, make: () => M): M { let m = shared.get(key); if (!m) { m = make(); shared.set(key, m); } return m as M; }
/** Brick at true scale: use with ribbon uvScale [8, 8]. */
export const brickMat = (tone: 'wall' | 'red' | 'old' | 'new') => sharedMat('brick' + tone, () => mat({ map: T.brickDetail(tone), normalMap: T.brickNormal(), normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.93 }));
export const concreteMat = (base: string, rough = 0.95) => sharedMat('conc' + base + rough, () => mat({ map: T.concreteDetail(base), normalMap: T.grainNormal(), normalScale: new THREE.Vector2(0.35, 0.35), roughness: rough }));
export const plankMat = (base: string) => sharedMat('plank' + base, () => mat({ map: T.plankTexture(base), roughness: 0.9 }));
export const steelMat = (hex: number) => sharedMat('steel' + hex, () => mat({ color: hex, roughness: 0.55, metalness: 0.35, normalMap: T.grainNormal(), normalScale: new THREE.Vector2(0.15, 0.15) }));
export const alphaMat = (key: string, map: THREE.Texture, o: THREE.MeshStandardMaterialParameters = {}) => sharedMat('alpha' + key, () => new THREE.MeshStandardMaterial({ map, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide, roughness: 0.6, depthWrite: false, ...o }));
const sdir = (s: Station) => { const D = dist(s.a, s.b) || 1; return { D, dir: [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D] as P2 }; };

export function buildPark(year: number, o: ParkOpts): THREE.Group {
  if (year < 1923) return buildEarlyPark(year, o);
  const park = new THREE.Group(); park.name = 'park-' + year;
  const add = (feature: string, geo: THREE.BufferGeometry, material: THREE.Material, opts: { cast?: boolean; receive?: boolean } = {}) => {
    const m = new THREE.Mesh(geo, material); m.userData.feature = feature;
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
  const crowd = new Crowd(year); crowd.avoid = Object.values(VIEWS).map(v => V(...v.pos));
  // seats: dark green wooden slats, then green plastic (upper deck 1968-72, lower boxes after); benches mustard-green from 1944
  const seatCol = year >= 1990 ? '#235c40' : year >= 1970 ? '#2a5a40' : '#2f4f3a';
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
    const gaps: { at: number; w: number; h: number }[] = [];
    const onWall = (i: number, w: number, h: number, y: number, m: THREE.Material, feature = 'wall', off = 0.1) => {
      const s = bl[i], { dir } = sdir(s), tx = i > 0 && i < bl.length - 1 ? [bl[i + 1].a[0] - bl[i - 1].a[0], bl[i + 1].a[1] - bl[i - 1].a[1]] : [-dir[1], dir[0]];
      const n: P2 = [-tx[1], tx[0]]; const nl = Math.hypot(n[0], n[1]) || 1; const nn: P2 = n[0] * -dir[0] + n[1] * -dir[1] > 0 ? [n[0] / nl, n[1] / nl] : [-n[0] / nl, -n[1] / nl];
      const q = add(feature, new THREE.PlaneGeometry(w, h), m, { cast: false }); q.position.copy(V(s.a[0] + nn[0] * off, s.a[1] + nn[1] * off, y)); q.rotation.y = Math.atan2(nn[0], -nn[1]);
      gaps.push({ at: along[i], w: w + 2.5, h: y + h / 2 + 1.2 });
    };
    // six wagon gates (positions approximate: four can be found in the 1951 aerial); red-brown until the 1980s, then green
    const doorM = sharedMat('door' + (year >= 1985), () => mat({ map: T.plankTexture(year >= 1985 ? '#22332b' : '#6b2c22', 'door'), roughness: 0.8 })); // red in 1954, 1970, 1978 and June 1981; green by 1988
    for (const p of [[44, 350], [128, 331], [214, 311], [313, 252], [338, 150], [352, 46]] as P2[]) onWall(nearest(s => dist(s.a, p)), 4.3, 7.5, 3.75, doorM);
    // distance markers: white plywood numerals from 1937, yellow paint on the brick from the early 1980s
    {
      const col = year >= 1982 ? '#daab53' : '#f4f2ea', yN = year >= 1946 && year < 1982 ? 3.6 : 4.6; // white boards still in June 1981, yellow paint by 1995
      const lc = nearest(s => s.a[1] > s.a[0] * 1.6 && s.a[0] > 110 ? Math.abs(Math.hypot(s.a[0], s.a[1]) - 368) : 99), rc = nearest(s => s.a[0] > s.a[1] * 1.6 && s.a[1] > 110 ? Math.abs(Math.hypot(s.a[0], s.a[1]) - 368) : 99);
      const cf = nearest(s => Math.abs(Math.atan2(s.a[1], s.a[0]) - Math.PI / 4));
      for (const [i, txt] of [[nearest(s => dist(s.a, [14, 354])), '355'], [lc, '368'], [cf, '400'], [rc, '368'], [nearest(s => dist(s.a, [353, 14])), '353']] as [number, string][])
        onWall(i, 5.6, 2.6, yN, sharedMat('num' + txt + col, () => new THREE.MeshStandardMaterial({ map: T.numeralTexture(txt, col), transparent: true, alphaTest: 0.3, roughness: 0.8 })));
    }
    if (ivyCover > 0.8) add('wall', ivyGeometry(bl, along, WALL, gaps), sharedMat('ivy', () => mat({ map: T.ivyLeafTexture(), normalMap: T.ivyNormal(), normalScale: new THREE.Vector2(1.3, 1.3), roughness: 0.82 })));
    else add('wall', ribbon(bl, () => [[-0.12, 0], [-0.12, WALL]], [16, WALL]), sharedMat('ivyY' + ivyCover, () => new THREE.MeshStandardMaterial({ map: T.ivyYoungTexture(ivyCover), transparent: true, alphaTest: 0.35, roughness: 0.9 })), { cast: false });
    // corners: green board fence on top of the brick to 2014 (15.9 ft in left, 15.5 in right), a sign band since
    for (const run of splitRuns(bl, corner)) {
      const left = run[0].a[0] < 200, top = year >= 2015 ? 18 : left ? 15.92 : 15.5;
      add('wall', ribbon(run, () => [[0.1, WALL + 0.25], [0.1, top], [0.6, top], [0.6, WALL + 0.25]], [8, 8]), year >= 2015 ? sharedMat('signband', () => mat({ color: 0x1c2a24, roughness: 0.7, metalness: 0.2 })) : plankMat('#2d5a41'));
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
    /** The 2015 concourse is narrower along Waveland than along Sheffield. */
    const deckAt = (s: Station) => (year >= 2015 ? lerp(10, 6, THREE.MathUtils.smoothstep(Math.atan2(s.a[1], s.a[0]), 0.62, 0.86)) : deckW);
    // 2015: the back rows stand well above the concourse (about 36 ft against 20: a 2024 photograph from the third-base seats shows the
    // left-field rows reaching almost to the foot of the video board, whose lower edge is about 45 ft up)
    const rake = year >= 2015 ? 0.55 : year >= 2006 ? 0.46 : 0.42, h0 = WALL + 0.8, mainTop = year >= 2015 ? 36 : year >= 2006 ? 28 : 24, BRK = 12, DECK_H = 20;
    const seated = (s: Station) => year >= 1985 || !corner(s);
    const tiers = (D: number, s: Station) => {
      const Ds = D - (deckAt(s) || 4); // back of the seating
      const dM = Math.min(Ds, 5 + (mainTop - h0) / rake), hM = h0 + Math.max(0, dM - 5) * rake;
      // 1937 design (1951 aerial): the upper centre tier climbs in two steps, the top one no wider than the scoreboard; the 2006 and 2015 rebuilds sweep round
      const da = dist(s.a, apex), k = year >= 2006 ? 1 - THREE.MathUtils.smoothstep(da, 42, 100) : da < 46 ? 1 : da < 84 ? 0.5 : 0;
      const hB = Math.min(hM + (50 - hM) * k, hM + Math.max(0, Ds - 4 - dM) * 0.62);
      return { Ds, dM, hM, hB, two: !(Ds - 4 - dM < 6 || hB - hM < 1.5) };
    };
    const prof = (D: number, s: Station): P2[] => {
      if (!seated(s)) return [[1.2, 8.5], [1.3, 8.5], [D - 1.1, 8.5], [D - 1, 8.5]];
      const { Ds, dM, hM, hB, two } = tiers(D, s);
      if (!two) return [[1.2, h0], [dM, hM], [dM + 0.1, hM], [Ds, hM]];
      return [[1.2, h0], [dM, hM], [dM + 4, hM], [Ds, hB]];
    };
    /** Level of the outer edge: the concourse deck where there is one, otherwise the top row. */
    const topH = (D: number, s: Station) => { if (!seated(s)) return 8.5; const t = tiers(D, s); return year >= 2015 ? Math.min(t.hM, DECK_H) : deckW ? t.hM : t.two ? t.hB : t.hM; };
    const lower = (p: P2[]): P2[] => p.map(q => [q[0], q[1] - 0.12]);
    const deckM = concreteMat('#a9a497');
    for (const run of splitRuns(bl, seated)) add('bleachers', ribbon(run, (D, s) => lower(prof(D, s)), [10, 10]), deckM);
    for (const run of splitRuns(bl, s => !seated(s))) add('bleachers', ribbon(run, prof, [10, 10]), concreteMat('#b8b3a7'));
    // Under the stands (seen when walking the old sidewalk line in a later year): the underside of the rake, a dark inner face
    // behind the street wall and a concrete floor over the grass, so the space under the seats reads as a closed concourse.
    {
      const underM = sharedMat('blUnder', () => new THREE.MeshStandardMaterial({ color: 0x5d5c57, map: T.concreteDetail('#d8d6cf', 'soffit'), roughness: 0.95 }));
      add('bleachers', ribbon(bl, (D, s) => prof(D, s).map(q => [q[0], q[1] - 0.9] as P2).reverse(), [10, 10]), underM, { cast: false });
      add('bleachers', ribbon(bl, (D, s) => [[D - 1.3, 0], [D - 1.3, Math.max(topH(D, s), prof(D, s).at(-1)![1]) - 0.5]], [10, 10]), underM, { cast: false });
      add('bleachers', ribbon(bl, D => [[1.2, 0.5], [D - 1.3, 0.5]], [10, 10]), concreteMat('#8f8b82', 0.95), { cast: false });
    }
    // centre-field background for the hitters: the lower centre sections, closed from the early 1950s.
    // Bare benches to 1966 and 1982-96, green artificial turf 1967-81, junipers 1997-2005, the lounge's dark glass since 2006.
    const isEye = (s: Station) => year >= 1952 && s.a[0] > 262 && s.a[0] < 322 && s.a[1] > 240;
    const eyeCover = (year >= 1967 && year <= 1981) || year >= 1997;
    const benchCol = year >= 1990 ? '#2f6a4c' : year >= 1944 ? '#4c6a3c' : '#6b3f30';
    const benchSpec = { kind: 'bench' as const, color: benchCol, tread: '#a9a497', year, seed: 3 };
    const mainSpan = (D: number, s: Station): Span | null => { if (!seated(s)) return null; const { dM, hM } = tiers(D, s); return dM - 2 < 5 ? null : { d0: 2, y0: h0 + 0.8 * rake, d1: dM, y1: hM }; };
    buildSeating(add, { ...benchSpec, feature: 'bleachers', stations: bl, span: (D, s) => isEye(s) ? null : mainSpan(D, s), fill: 0.9 }, crowd);
    buildSeating(add, { ...benchSpec, feature: 'bleachers', stations: bl, span: (D, s) => { if (!seated(s)) return null; const { dM, hM, hB, two } = tiers(D, s); return two ? { d0: dM + 4, y0: hM, d1: tiers(D, s).Ds - 0.3, y1: hB } : null; }, fill: 0.86, seed: 5 }, crowd);
    crowd.flush(park, 'bleachers');
    if (year >= 1952) {
      const eye = splitRuns(bl, isEye);
      if (!eyeCover) buildSeating(add, { ...benchSpec, feature: 'battersEye', stations: bl, span: (D, s) => isEye(s) ? mainSpan(D, s) : null, fill: 0 });
      else if (year <= 1981) for (const run of eye) add('battersEye', ribbon(run, (D, s) => prof(D, s).slice(0, 2).map(q => [q[0], q[1] + 0.3] as P2), [6, 6]), sharedMat('astro', () => mat({ color: 0x2f8a45, map: T.concreteDetail('#e8f2e6', 'turf'), roughness: 1 })));
      else {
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
    // street-side wall and back rail
    // Brick of the street wall, sampled from dated photographs (research/catalog/streetwalls.md): dull dark red common brick
    // to 2005, a brighter orange-red face brick in running bond 2006-14, a darker purple-red brick from 2015.
    const wallEra = year >= 2015 ? 2 : year >= 2006 ? 1 : 0;
    const outerMat = sharedMat('blBrick' + wallEra, () => mat({ map: brickBond('bl' + wallEra, wallEra === 2 ? { lo: '#6a332c', hi: '#8a4a3c', mortar: '#8c867c', bond: 'running', dark: 0.1 } : wallEra === 1 ? { lo: '#8a4a3a', hi: '#a36552', mortar: '#b9b0a0', bond: 'running', dark: 0.05 } : { lo: '#643b30', hi: '#7c4b3c', mortar: '#6e6258', bond: 'common', dark: 0.14, grime: 0.6 }), normalMap: brickBondNormal(wallEra ? 'running' : 'common'), normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.93 }));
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
    const lfGate: [number, number] | null = year >= 2015 ? [18, 88] : null, isLF = (s: Station) => !!lfGate && sOf(s) > lfGate[0] && sOf(s) < lfGate[1];
    const walled = splitRuns(bl, s => !isGate(s) && !isLF(s)), gated = splitRuns(bl, isGate);
    // to 2005 the half of each wall nearer the grandstand was concrete, the half nearer the scoreboard brick (2003 photograph from the L)
    const isBrick = (s: Station) => wallEra > 0 || Math.abs(sOf(s) - sGate) < 175;
    const seatTop = (D: number, s: Station) => { const t = tiers(D, s); return !seated(s) ? 8.5 : t.two ? t.hB : t.hM; };
    const soffitM = sharedMat('blSoffit', () => new THREE.MeshStandardMaterial({ color: 0xcfc8b4, map: T.concreteDetail('#f1efe8', 'soffit'), roughness: 0.95, side: THREE.DoubleSide }));
    if (deckW) {
      add('bleachers', ribbon(bl, (D, s) => [[D - deckAt(s) + 0.2, topH(D, s) - 0.12], [D - 1, topH(D, s) - 0.12]], [10, 10]), concreteMat('#b4b0a5'));
      if (year >= 2015) {
        // brick to 13 ft under a clay-tile coping; above it the decks overhang behind green steel fascias (2016, 2018 photographs)
        const fb = (D: number, s: Station) => Math.max(14.2, topH(D, s) - 2.6);
        for (const run of walled) {
          add('bleachers', ribbon(run, D => [[D - 1.8, 13.2], [D - 0.5, 13.2], [D - 0.5, 0]], [8, 8]), outerMat);
          add('bleachers', ribbon(run, D => [[D - 1.9, 13.2], [D - 1.15, 13.8], [D - 0.3, 13.2], [D - 0.3, 12.9]], [3, 3]), sharedMat('blCoping', () => mat({ map: T.tileTexture('#a8492f'), roughness: 0.8 })));
          add('bleachers', ribbon(run, D => [[D - 0.5, 0], [D - 0.35, 0], [D - 0.35, 1.5], [D - 0.5, 1.5]], [8, 8], true), concreteMat('#c9c3b4'), { cast: false });
        }
        add('bleachers', ribbon(bl, (D, s) => [[D - 2.4, 13.2], [D - 2.4, fb(D, s)]], [10, 10]), sharedMat('blDarkIn', () => new THREE.MeshStandardMaterial({ color: 0x1a2020, roughness: 1, side: THREE.DoubleSide })), { cast: false });
        add('bleachers', ribbon(bl, (D, s) => [[D - 1.2, topH(D, s) - 0.12], [D - 1.2, topH(D, s) + 1], [D, topH(D, s) + 1], [D, fb(D, s)], [D - 2.4, fb(D, s)]], [8, 8]), steelMat(0x1f3a34));
        add('bleachers', ribbon(bl, (D, s) => [[D - 0.6, topH(D, s) + 1], [D - 0.6, topH(D, s) + 4.2]], [6, 3.2]), greenRail, { cast: false });
      } else { // 2006-14 (2007 Sheffield photograph): brick to 12.5 ft; above it, set back in shadow, the walkway carried out
        // 5 ft over the sidewalk at 16.5 ft on diagonal steel brackets, with a green fascia and a rail; the back of the upper rows behind
        const WK = 16.5, fasciaM = steelMat(0x2f5a45);
        for (const run of walled) add('bleachers', ribbon(run, D => [[D - 1.2, 12.5], [D, 12.5], [D, 0]], [8, 8]), outerMat);
        add('bleachers', ribbon(bl, D => [[D - 1.2, 12.5], [D - 1.2, WK]], [10, 10]), sharedMat('blDarkIn', () => new THREE.MeshStandardMaterial({ color: 0x1a2020, roughness: 1, side: THREE.DoubleSide })), { cast: false });
        add('bleachers', ribbon(bl, D => [[D - 1.2, WK - 0.5], [D + 5, WK - 0.5]], [10, 10], true), soffitM, { cast: false });
        add('bleachers', ribbon(bl, D => [[D - 1.2, WK], [D + 5, WK], [D + 5, WK - 1.7], [D + 4.8, WK - 1.7]], [8, 8]), fasciaM);
        add('bleachers', ribbon(bl, D => [[D + 4.85, WK], [D + 4.85, WK + 3.6]], [6, 3.6]), greenRail, { cast: false });
        add('bleachers', ribbon(bl, (D, s) => { const t = Math.max(WK + 0.5, topH(D, s)); return [[D - 1.2, WK], [D - 1.2, t], [D - 2.5, t]]; }, [12, 12]), backSteel);
      }
      // Behind the centre-field upper tier. 2015: stacked galleries hung off the back of the seats, each with a green fascia and rail
      // (2018 photograph of the gate). 2006-14: the raked underside of the tier, open to the street (2012 photograph).
      for (const run of splitRuns(bl, s => seated(s) && seatTop(dist(s.a, s.b), s) > topH(dist(s.a, s.b), s) + 1)) {
        const back = (D: number, s: Station) => tiers(D, s).Ds;
        add('bleachers', ribbon(run, (D, s) => [[back(D, s), seatTop(D, s)], [back(D, s), seatTop(D, s) + 3.6]], [6, 3.6]), greenRail, { cast: false });
        if (year >= 2015) {
          const fasciaM = steelMat(0x1f4a36);
          add('bleachers', ribbon(run, (D, s) => [[back(D, s), seatTop(D, s) - 0.12], [back(D, s) + 0.3, seatTop(D, s) - 0.12], [back(D, s) + 0.3, topH(D, s)]], [12, 12]), sharedMat('blGlass', () => new THREE.MeshStandardMaterial({ color: 0x1a2622, roughness: 0.35, metalness: 0.4, side: THREE.DoubleSide })));
          for (const [k, lvl] of [10.5, 21].entries()) {
            const has = (s: Station) => seatTop(dist(s.a, s.b), s) > topH(dist(s.a, s.b), s) + lvl + 2.5;
            for (const sub of splitRuns(run, has)) {
              const y = (D: number, s: Station) => topH(D, s) + lvl, out = (D: number, s: Station) => D - 1.5 - k * 3.5 - Math.max(0, 6 - (seatTop(D, s) - y(D, s))) * 0.6;
              add('bleachers', ribbon(sub, (D, s) => [[back(D, s), y(D, s)], [out(D, s), y(D, s)], [out(D, s), y(D, s) - 1.6], [out(D, s) - 0.3, y(D, s) - 1.6]], [10, 10]), fasciaM);
              add('bleachers', ribbon(sub, (D, s) => [[back(D, s), y(D, s) - 0.5], [out(D, s) - 0.3, y(D, s) - 0.5]], [10, 10], true), soffitM, { cast: false });
              add('bleachers', ribbon(sub, (D, s) => [[out(D, s) - 0.15, y(D, s)], [out(D, s) - 0.15, y(D, s) + 3.6]], [6, 3.6]), greenRail, { cast: false });
            }
          }
        } else {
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
      // one-storey brick wall; above it the steel carrying the top rows, and a chain-link fence along the back
      const tall = (s: Station) => topH(dist(s.a, s.b), s) > BRK + 1;
      for (const run of walled) for (const [sub, m] of [...splitRuns(run, isBrick).map(r => [r, outerMat] as const), ...splitRuns(run, s => !isBrick(s)).map(r => [r, oldConcM] as const)]) add('bleachers', ribbon(sub, (D, s) => { const t = topH(D, s), bh = tall(s) ? BRK : Math.max(t + 3.5, BRK); return [[D - 1.2, Math.min(t, bh)], [D - 1.2, bh], [D, bh], [D, 0]]; }, [8, 8]), m);
      for (const run of splitRuns(bl, tall)) {
        add('bleachers', ribbon(run, (D, s) => { const t = Math.max(BRK + 0.2, topH(D, s)); return [[D - 4, t - 0.12], [D - 0.6, t - 0.12], [D - 0.6, BRK]]; }, [12, 12]), backSteel);
        add('bleachers', ribbon(run, (D, s) => { const t = Math.max(BRK + 0.2, topH(D, s)); return [[D - 0.7, t], [D - 0.7, t + 6]]; }, [1.6, 1.6]), alphaMat('basket', T.chainLinkTexture('#2f5a45', 0.95), { roughness: 0.5, metalness: 0.4 }), { cast: false });
      }
    }
    // what stands on the street line: the corner gate, wagon gates, piers, signs
    bleacherStreet(park, { year, op, sGate, gate, gated, lfGate, brickHalf: 175, lfBoardS: year >= 2015 ? op.nearest([150, 372]) : -1, topH: (s: Station) => topH(dist(s.a, s.b), s), brick: outerMat, soffit: soffitM, steel, add, ribbon });
    for (const s of [bl[0], bl[bl.length - 1]]) {
      const D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D], t = Math.max(topH(D, s), BRK - 3.5);
      const pts = ([[0, 0], [0, WALL], [D, t + 3.5], [D, 0]] as P2[]).map(p => V(s.a[0] + dir[0] * p[0], s.a[1] + dir[1] * p[0], p[1]));
      const g = new THREE.BufferGeometry().setFromPoints([pts[0], pts[1], pts[2], pts[0], pts[2], pts[3]]);
      g.computeVertexNormals(); add('bleachers', g, new THREE.MeshStandardMaterial({ color: 0x7a4a3a, side: THREE.DoubleSide, roughness: 1 }));
    }

    // ---- scoreboard: 27 x 75 ft, on a steel frame behind the top row (bottom about 60 ft above the field: 59-61 by the
    // horizon method in photographs from the seats, higher still in the 2022 drone views) ----
    {
      const n: P2 = [-0.76, -0.65];
      const sb = buildScoreboard(year, o, steel, chalk); sb.position.copy(V(board[0], board[1], 0)); sb.rotation.y = Math.atan2(n[0], -n[1]);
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
      const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, 6), sharedMat('vbBack', () => mat({ map: T.canvasTex('vbBackTex', 512, 256, (c, cw, ch) => { c.fillStyle = '#3c454e'; c.fillRect(0, 0, cw, ch); c.strokeStyle = '#1f3a34'; c.lineWidth = 6; for (let i = 0; i <= 2; i++) { c.beginPath(); c.moveTo(i * cw / 2, 0); c.lineTo(i * cw / 2, ch); c.stroke(); } for (let j = 0; j <= 5; j++) { c.beginPath(); c.moveTo(0, j * ch / 5); c.lineTo(cw, j * ch / 5); c.stroke(); } c.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 2; i++) for (let j = 0; j < 5; j++) for (let k = 0; k < 5; k++) c.fillRect(i * cw / 2 + cw * 0.17, j * ch / 5 + 12 + k * 6, cw * 0.16, 2); }, false), roughness: 0.6, metalness: 0.3 }))); back.position.set(0, y0 + h / 2, 0);
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, h + 0.6, 5), steelMat(0x1f4a36)); bezel.position.set(0, y0 + h / 2, 0.4);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(w - 3, h - 3), new THREE.MeshBasicMaterial({ map: T.videoBoardTexture(kind, o.home, o.vis), toneMapped: false })); scr.position.set(0, y0 + h / 2, 3.05);
      g.add(back, bezel, scr);
      { // the sponsor's name in separate letters standing on the top edge (2024 photograph from the third-base seats)
        const lf = kind === 'lf', sw = lf ? 40 : 30, sh2 = lf ? 6.5 : 7.5;
        const tex = T.canvasTex('vbTop' + kind, 1024, 192, (c, cw, ch) => { c.clearRect(0, 0, cw, ch); c.textAlign = 'center'; c.textBaseline = 'middle';
          if (lf) { c.fillStyle = '#1f4e9c'; c.font = '700 150px Georgia, "Times New Roman", serif'; c.fillText('WINTRUST', cw / 2, ch / 2 + 8, cw * 0.98); }
          else { c.fillStyle = '#c3202a'; c.font = 'italic 700 170px Georgia, "Times New Roman", serif'; c.fillText('Budweiser', cw / 2, ch / 2 + 6, cw * 0.96); } }, false);
        // Channel letters about a foot deep (a stack of cut-outs: the lit face, then darker returns) on a steel raceway that
        // stands on posts from the board's top edge.
        const face = sharedMat('vbTopF' + kind, () => nightGlow(new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.1, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.45 }), 0.1, 1.3));
        const ret = sharedMat('vbTopR' + kind, () => new THREE.MeshStandardMaterial({ map: tex, color: 0x8a8a8a, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.6 }));
        const x0 = lf ? -w / 2 + sw / 2 + 4 : 0, top = y0 + h + 0.3, lift = 1.6, yc = top + lift + sh2 / 2, zf = 1.2, pg = new THREE.PlaneGeometry(sw, sh2);
        for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(pg, k === 0 ? face : ret); m.position.set(x0, yc, zf - k * 0.2); m.userData.noCast = true; g.add(m); }
        for (const yy of [yc - sh2 * 0.28, yc + sh2 * 0.12]) { const bar = new THREE.Mesh(new THREE.BoxGeometry(sw * 0.94, 0.5, 0.6), steelMat(0x2a2f2c)); bar.position.set(x0, yy, zf - 1.6); g.add(bar); }
        for (let x = -sw / 2 + 2; x <= sw / 2 - 2 + 1e-6; x += (sw - 4) / Math.round((sw - 4) / 6)) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.45, lift + sh2 * 0.62, 0.45), steelMat(0x2a2f2c)); p.position.set(x0 + x, top + (lift + sh2 * 0.62) / 2, zf - 1.6); g.add(p); }
      }
      for (const x of [-w / 2 + 6, -w / 6, w / 6, w / 2 - 6]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(2, y0 - 16, 2), steel); leg.position.set(x, (y0 + 16) / 2, -1); g.add(leg); }
      for (const x of [-w / 3, 0, w / 3]) for (const sg of [-1, 1]) { const L = Math.hypot(w / 3 - 6, y0 - 22); const br = new THREE.Mesh(new THREE.BoxGeometry(L, 0.7, 0.7), steel); br.position.set(x, (y0 + 20) / 2, -1); br.rotation.z = sg * Math.atan2(y0 - 22, w / 3 - 6); g.add(br); }
      const toHome = V(0, 0).sub(g.position); if (toHome.dot(new THREE.Vector3(0, 0, 1).applyEuler(g.rotation)) < 0) g.rotation.y += Math.PI;
      g.traverse(m => { if ((m as THREE.Mesh).isMesh) { m.userData.feature = feat; m.castShadow = !m.userData.noCast; } });
      park.add(g);
    };
    vb('videoLF', [133, 373.5], [227, 365.5], 42, 44, 'lf'); // inside the Waveland wall, standing on the concourse
    vb('videoRF', [377, 80], [372, 13], 34, 30, 'rf');
  }

  // ---- foul poles ------------------------------------------------------------------------------
  {
    const f = old ? fenceLine(year) : null;
    const poles: P2[] = f ? [[-0.5, f[0][1] + 0.5], [f[f.length - 1][0] + 0.5, -0.5]] : [[-0.5, 355.5], [353.5, -0.5]];
    const H = old ? 40 : 100; // about 100 ft today by three photo methods; "ninety-foot" in the 1950s (Shea)
    const poleM = sharedMat('pole' + old, () => mat({ color: old ? 0xf2efe4 : 0xf2c230, roughness: 0.45, metalness: 0.2 }));
    for (const [u, v] of poles) {
      const pole = add('foulPoles', new THREE.CylinderGeometry(0.35, 0.5, H, 10), poleM); pole.position.copy(V(u, v, H / 2));
      if (!old) {
        const g = new THREE.PlaneGeometry(2.4, H - 22); const uvA = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uvA.count; i++) uvA.setXY(i, uvA.getX(i) * 3, uvA.getY(i) * 3 * (H - 22) / 2.4);
        const scr = add('foulPoles', g, alphaMat('polescreen', T.meshTexture('pole', '#f2c230', 4, 5), { roughness: 0.5 }), { cast: false });
        scr.position.copy(V(u + (u < 10 ? 0 : 1.3), v + (u < 10 ? 1.3 : 0), 11 + H / 2)); scr.rotation.y = u < 10 ? Math.PI / 2 : 0;
        // retired numbers, top down: left, Banks 14 (1982), Santo 10 (2003), Jenkins 31 (2009); right, Williams 26 (1987),
        // Sandberg 23 (2005), Maddux 31 (2009). Each flag flies off the outfield side of the pole on its halyard.
        const nums = (u < 10 ? [[1982, '14'], [2003, '10'], [2009, '31']] : [[1987, '26'], [2005, '23'], [2009, '31']]).filter(([y0]) => year >= +y0).map(([, n]) => n as string);
        nums.forEach((num, k) => {
          const fg = new THREE.PlaneGeometry(6, 4, 8, 2); fg.translate(3.1, 0, 0);
          const pa = fg.attributes.position as THREE.BufferAttribute; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i); pa.setZ(i, Math.sin(x * 1.1 + k) * 0.22 * (x / 6)); pa.setY(i, pa.getY(i) - x * 0.06); }
          fg.computeVertexNormals();
          const fl = add('foulPoles', fg, sharedMat('retiredF' + num, () => new THREE.MeshStandardMaterial({ map: T.retiredFlagTexture(num), side: THREE.DoubleSide, roughness: 0.9 })), { cast: false });
          fl.position.copy(V(u, v, H - 3.2 - k * 5.2)); fl.rotation.y = Math.PI / 4; // the wind blowing out toward centre field
        });
        if (year >= 1999) for (const sg of [1, -1]) {
          const hg = new THREE.PlaneGeometry(2.0, 32); const hh = add('foulPoles', hg, sharedMat('heyhey', () => new THREE.MeshStandardMaterial({ map: T.heyHeyTexture(), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.6 })), { cast: false });
          hh.position.copy(V(u + (u < 10 ? 0 : 1.3) + (u < 10 ? 0.06 * sg : 0), v + (u < 10 ? 1.3 : 0) + (u < 10 ? 0 : 0.06 * sg), 30)); hh.rotation.y = u < 10 ? Math.PI / 2 : 0;
        }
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
  const LOW_RAKE = 0.235;
  const lowL = (D: number, s?: Station) => (s && !hasDeck(s) && year < 1928 ? D - 30 : Math.min(120, D * 0.68));
  const lowTop = (D: number, s?: Station) => 3.6 + lowL(D, s) * LOW_RAKE;
  const upF = (D: number, s?: Station) => (s && deckOf.get(s)?.f) ?? D * 0.42, upB = (D: number, s?: Station) => (s && deckOf.get(s)?.b) ?? D * 0.78;
  const UP_RAKE = 0.42;
  // The roof falls toward the street: its lip is about 88 ft up (2022 measurements) but the arcaded rear wall under its back edge
  // stands only about 20 ft above the ramp roofs in the 1951 aerial, so the back edge is taken about 7 ft lower than the lip.
  const upY0 = 50, upTop = (D: number, s?: Station) => upY0 + (upB(D, s) - upF(D, s) - 2) * UP_RAKE, roofY = (D: number, s?: Station) => upTop(D, s) + 13.5, roofB = (D: number, s?: Station) => upTop(D, s) + 6.5;
  const CONC = 45.5; // top of the street wall: concourse, mezzanine and bowl levels
  const [dg0, dg1] = year >= 2018 ? [72, 138] : year >= 1978 ? [44, 110] : [50, 96];
  const inDugout = (s: Station) => (s.a[0] < 0 && s.a[1] >= dg0 && s.a[1] <= dg1) || (s.a[1] < 0 && s.a[0] >= dg0 && s.a[0] <= dg1);
  const yLow = (d: number) => 3.6 + d * LOW_RAKE;
  const crossA = (D: number, s?: Station) => lowL(D, s) * 0.3, AISLE = 5;
  // front wall: brick since the 1937 rebuild (green boards before, as in the 1930 photograph), with a pipe rail on top
  // (broken at the dugouts, which open onto the field)
  const wallRuns: Station[][] = []; { let cur: Station[] = [];
    st.forEach((s, i) => { if (!inDugout(s)) { if (!cur.length && i > 0) cur.push(st[i - 1]); cur.push(s); } else if (cur.length) { cur.push(s); wallRuns.push(cur); cur = []; } });
    if (cur.length) wallRuns.push(cur); }
  for (const run of wallRuns) if (run.length > 1) {
    add('lowerDeck', ribbon(run, () => [[0, 0], [0, 3.6], [0.7, 3.6]], [8, 8]), year >= 1937 ? brickMat('red') : plankMat('#2f4a3a'));
    add('lowerDeck', ribbon(run, () => [[0.1, 3.6], [0.1, 6.1]], [6, 2.5]), alphaMat('rail-s' + steelHex, T.railTexture('#' + steelHex.toString(16).padStart(6, '0'))), { cast: false });
  }
  // concrete deck under the rows, with the cross-aisle between the boxes and the grandstand seats
  add('lowerDeck', ribbon(st, (D, s) => { const c = crossA(D, s), L = lowL(D, s); return [[0.7, 3.5], [c, yLow(c) - 0.12], [c + AISLE, yLow(c) - 0.12], [c + AISLE, yLow(c + AISLE) - 0.12], [L, lowTop(D, s) - 0.12]]; }, [10, 10]), concreteMat(treadCol));
  const chair = { kind: 'chair' as const, color: seatCol, tread: treadCol, year };
  buildSeating(add, { ...chair, feature: 'lowerDeck', stations: st, span: (D, s) => { const c = crossA(D, s), d0 = inDugout(s) ? 10 : 0.8; return c - d0 < 4 ? null : { d0, y0: yLow(d0), d1: c, y1: yLow(c) }; }, fill: 0.86, seed: 11 }, crowd);
  buildSeating(add, { ...chair, feature: 'lowerDeck', stations: st, span: (D, s) => { const c = crossA(D, s) + AISLE, L = lowL(D, s) - 0.6; return { d0: c, y0: yLow(c), d1: L, y1: yLow(L) }; }, fill: s => 0.8 - 0.12 * Math.abs(2 * s.t - 1), seed: 13 }, crowd);
  crowd.flush(park, 'lowerDeck');
  add('lowerDeck', ribbon(st, (D, s) => [[lowL(D, s), lowTop(D, s)], [lowL(D, s), lowTop(D, s) + 0.4], [D, lowTop(D, s) + 0.4]], [10, 10]), concreteMat('#9d988c'), { cast: false });
  // street wall
  // The stand ends a few feet short of both streets. The street walls run on from the foul poles to the back corners of
  // the stand, so the corners are sealed; since 2015 a low building with a roof deck fills each wedge.
  {
    const { W0, S0 } = old ? { W0: 364, S0: 361 } : streetLines(year), hW = year >= 2015 ? 18 : year >= 2006 ? 14 : 12;
    const wallM = brickMat(year >= 2015 ? 'new' : 'old');
    const run = (pts: P2[], out: P2) => add('streetWall', ribbon(pts.map((a, i) => ({ a, b: [a[0] + out[0] * 1.2, a[1] + out[1] * 1.2] as P2, t: i / (pts.length - 1) })), () => [[0, 0], [0, hW], [1.2, hW], [1.2, 0]], [8, 8]), wallM);
    const e0 = st[0], e1 = st[st.length - 1], wv = (u: number) => W0 - 0.084 * u, su = (v: number) => S0 + 0.07 * v;
    const k0 = old ? -6 : 1, wA: P2 = [k0, wv(k0)], wB: P2 = [e0.b[0] - 2, wv(e0.b[0] - 2)], sA: P2 = [su(k0), k0], sB: P2 = [su(e1.b[1] - 2), e1.b[1] - 2];
    run([wA, lerp2(wA, wB, 0.5), wB], [0.084, 1]); run([wB, lerp2(wB, e0.b, 0.5), e0.b], [-1, 0]);
    run([sB, lerp2(sA, sB, 0.5), sA], [1, -0.07]); run([e1.b, lerp2(sB, e1.b, 0.5), sB], [0, -1]);
    if (year >= 2015) for (const poly of [[e0.a, wA, wB, e0.b], [e1.a, e1.b, sB, sA]] as P2[][]) add('streetWall', flatPoly(poly, hW - 1.2, 10), concreteMat('#b4b0a5'));
  }
  // street wall of the stand, bay by bay; then the clay-tile pent roof over the sidewalk and the cornice
  buildFacade({ year, st, add });
  {
    const fe = facadeEra(year);
    if (fe === 'r' || fe === 'p') add('facade', ribbon(st, D => [[D - 0.2, CONC], [D - 0.2, CONC + 0.5], [D + 0.9, CONC + 0.5], [D + 0.9, CONC - 0.6], [D, CONC - 0.6]], [10, 2]), concreteMat('#d1d1d4')); // cornice
    // a plain backing a few feet inside, so nothing shows through the open levels
    add('facade', ribbon(st, D => [[D - 9.2, CONC], [D - 9.2, 0]], [20, 20]), sharedMat('facadeBack', () => mat({ color: 0x141a19, roughness: 1 })), { cast: false });
  }
  for (const s of [st[0], st[st.length - 1]]) {
    const D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
    const P = (d: number, y: number) => V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y);
    const L = lowL(D, s), g = new THREE.BufferGeometry().setFromPoints([P(0, 0), P(0, 3.6), P(L, lowTop(D, s)), P(0, 0), P(L, lowTop(D, s)), P(L, 0), P(L, 0), P(L, CONC - 6), P(D, CONC - 6), P(L, 0), P(D, CONC - 6), P(D, 0)]);
    g.computeVertexNormals(); add('lowerDeck', g, new THREE.MeshStandardMaterial({ color: 0xb5b0a3, side: THREE.DoubleSide, roughness: 1 }));
  }
  const roofMat = sharedMat('roof' + modern, () => new THREE.MeshStandardMaterial({ map: T.roofDetail(modern ? '#4a4d4b' : '#3d403c'), normalMap: T.grainNormal(), normalScale: new THREE.Vector2(0.3, 0.3), roughness: 0.85, side: THREE.DoubleSide }));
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
      const s = run[i], D = dist(s.a, s.b); post(s, lowL(D, s) - 64, 3.6 + (lowL(D, s) - 64) * LOW_RAKE, rY(D, s) + 2.5); post(s, lowL(D, s), lowTop(D, s), rY(D, s) + 0.5);
      trussAt(s, lowL(D, s) - 89, rY(D, s) + 3, lowL(D, s) + 1, rY(D, s), 6);
    }
  }

  const up = st.filter(hasDeck);
  if (up.length > 2) {
    const fasciaM = sharedMat('fascia' + modern, () => mat({ color: modern ? 0x1f3a2c : 0x3a5a48, roughness: 0.6, metalness: 0.25, normalMap: T.grainNormal(), normalScale: new THREE.Vector2(0.2, 0.2) }));
    add('upperDeck', ribbon(up, (D, s) => [[upF(D, s) - 1.5, upY0 - 6], [upF(D, s) - 1.5, upY0 + 2.6], [upF(D, s), upY0 + 2.6], [upF(D, s), upY0]], [20, 8]), fasciaM);
    add('upperDeck', ribbon(up, (D, s) => [[upF(D, s) - 1.2, upY0 + 2.6], [upF(D, s) - 1.2, upY0 + 4.2]], [6, 1.6]), alphaMat('rail-s' + steelHex, T.railTexture('#' + steelHex.toString(16).padStart(6, '0'))), { cast: false });
    const upMid = (D: number, s?: Station) => upF(D, s) + (upB(D, s) - upF(D, s)) * 0.36, yUp = (D: number, s: Station | undefined, d: number) => upY0 + (d - upF(D, s)) * UP_RAKE;
    add('upperDeck', ribbon(up, (D, s) => { const m = upMid(D, s); return [[upF(D, s), upY0 - 0.12], [m, yUp(D, s, m) - 0.12], [m + 4, yUp(D, s, m) - 0.12], [m + 4, yUp(D, s, m + 4) - 0.12], [upB(D, s), upTop(D, s) - 0.12]]; }, [10, 10]), concreteMat(treadCol));
    const upSeat = { ...chair, color: year >= 1968 ? (modern ? '#235c40' : '#2a5a40') : '#2f4f3a', feature: 'upperDeck', stations: up, pitch: 2.7 };
    const upFill = (s: Station) => 0.74 - 0.3 * Math.pow(Math.abs(2 * s.t - 1), 2);
    buildSeating(add, { ...upSeat, span: (D, s) => { const m = upMid(D, s), d0 = upF(D, s) + 0.6; return { d0, y0: yUp(D, s, d0), d1: m, y1: yUp(D, s, m) }; }, fill: upFill, seed: 17 }, crowd);
    buildSeating(add, { ...upSeat, span: (D, s) => { const m = upMid(D, s) + 4, d1 = upB(D, s) - 1.4; return { d0: m, y0: yUp(D, s, m), d1, y1: yUp(D, s, d1) }; }, fill: s => upFill(s) - 0.1, seed: 19 }, crowd);
    crowd.flush(park, 'upperDeck');
    add('upperDeck', ribbon(up, (D, s) => [[upF(D, s) - 1.5, upY0 - 6], [upB(D, s), upTop(D, s) - 7]], [20, 20], true), dark, { cast: false });
    // rear wall of the upper deck: cream, with blind segmental arches
    fixFacadeUV(add('upperDeck', ribbon(up, (D, s) => [[upB(D, s), roofB(D, s)], [upB(D, s), CONC + 4]], [13, 9999]), sharedMat('arch' + T.archWallKey(year), () => mat({ map: T.archWallTexture(year) }))));
    add('upperDeck', ribbon(up, (D, s) => [[upB(D, s) - 0.6, upTop(D, s)], [upB(D, s) - 0.6, roofB(D, s)]], [20, 20]), sharedMat('deckRear', () => mat({ color: 0x3a4a44, roughness: 1 })));
    const rf = (D: number, s?: Station) => upF(D, s) - 2;
    add('roof', ribbon(up, (D, s) => [[rf(D, s), roofY(D, s) - 1.6], [rf(D, s), roofY(D, s)], [upB(D, s) + 1.5, roofB(D, s) + 1.2], [upB(D, s) + 1.5, roofB(D, s)], [rf(D, s), roofY(D, s) - 1.6]], [28, 40]), roofMat);
    add('roof', ribbon(up, (D, s) => [[rf(D, s) - 0.15, roofY(D, s) - 1.75], [rf(D, s) - 0.15, roofY(D, s) + 0.2]], [20, 2]), fasciaM, { cast: false });
    // behind the deck: until the 2016-19 work a pitched roof over the ramps; since then open terraces
    // (2022 drone photographs: the terraces run from first base round to third; the outfield ends keep their roofs)
    const terrace = (s: Station) => year >= 2016 && s.t > 0.2 && s.t < 0.8;
    for (const run of splitRuns(up, s => !terrace(s))) add('roof', ribbon(run, (D, s) => [[upB(D, s), CONC + 9], [D + 1.5, CONC + 0.5], [D + 1.5, CONC - 0.5]], [28, 40]), roofMat);
    { // dormers over the ramp heads: a segmental-arched gable toward the street with a louvred opening (2017 photograph from
      // Clark Street; white-ended in the 1951 aerial: one behind home plate, others along both wings)
      const fronts: THREE.BufferGeometry[] = [], roofs: THREE.BufferGeometry[] = [];
      const sh = new THREE.Shape(); sh.moveTo(-10, 0); sh.lineTo(10, 0); sh.lineTo(10, 7.5); sh.absarc(0, 7.5 - 14.2, Math.hypot(10, 14.2), Math.atan2(14.2, 10), Math.PI - Math.atan2(14.2, 10), false); sh.lineTo(-10, 0);
      for (const t of [0.07, 0.17, 0.27, 0.38, 0.5, 0.62, 0.73, 0.83, 0.92]) {
        const s = up.reduce((a, b) => Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a); if (Math.abs(s.t - t) > 0.03) continue;
        const { D, dir } = sdir(s), d0 = terrace(s) ? D - 15 : upB(D, s) + 6, len = D - d0 + 1, rot = Math.atan2(dir[0], -dir[1]);
        const g = new THREE.ExtrudeGeometry(sh, { depth: len, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -len);
        const pos = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute, nor = g.attributes.normal as THREE.BufferAttribute;
        for (let i = 0; i < uv.count; i++) if (Math.abs(nor.getZ(i)) > 0.9) uv.setXY(i, (pos.getX(i) + 10) / 20, pos.getY(i) / 10.6); else uv.setXY(i, 0.02, 0.02);
        g.rotateY(rot); g.translate(s.a[0] + dir[0] * (D + 1), CONC + 0.4, -(s.a[1] + dir[1] * (D + 1))); fronts.push(g);
        const r = new THREE.CylinderGeometry(Math.hypot(10, 14.2) + 0.5, Math.hypot(10, 14.2) + 0.5, len + 1.2, 12, 1, true, -Math.atan2(10.8, 14.2), 2 * Math.atan2(10.8, 14.2)); r.rotateX(-Math.PI / 2); r.translate(0, 7.5 - 14.2, -len / 2 + 0.4);
        r.rotateY(rot); r.translate(s.a[0] + dir[0] * (D + 1), CONC + 0.4, -(s.a[1] + dir[1] * (D + 1))); roofs.push(r);
      }
      if (fronts.length) { add('roof', mergeGeometries(fronts)!, sharedMat('dormer' + T.archWallKey(year), () => mat({ map: T.dormerTexture(T.archWallKey(year), year >= 1960 ? '#1f3a2c' : '#3a5a48'), roughness: 0.9 }))); add('roof', mergeGeometries(roofs)!, roofMat); }
    }
    for (const run of splitRuns(up, terrace)) {
      add('upperDeck', ribbon(run, (D, s) => [[upB(D, s), CONC], [D, CONC]], [10, 10]), concreteMat('#aaa598'));
      add('upperDeck', ribbon(run, D => [[D - 0.3, CONC], [D - 0.3, CONC + 3.6]], [6, 3.6]), alphaMat('rail-terrace', T.railTexture('#1f3a2c')), { cast: false });
    }
    // columns: roof posts every other bay standing in the upper seats, deck posts through the lower stand at each bay
    for (let i = 1; i < up.length - 1; i++) {
      const s = up[i], D = dist(s.a, s.b);
      if (i % 4 === 2) {
        const d1 = upF(D, s) + (upB(D, s) - upF(D, s)) * 0.5; post(s, d1, upY0 + (d1 - upF(D, s)) * UP_RAKE, (roofY(D, s) + roofB(D, s)) / 2, 0.4);
        trussAt(s, rf(D, s) + 1, roofY(D, s) - 1.5, upB(D, s), roofB(D, s) - 0.1, 4.5);
      }
      if (i % 2 === 0) {
        const d2 = upF(D, s) + 3; post(s, d2, 3.6 + d2 * LOW_RAKE, upY0 - 4, 0.5); post(s, Math.min(lowL(D), upB(D, s) - 4), lowTop(D) - 1, upTop(D, s) - 9, 0.5);
        trussAt(s, upF(D, s) - 1, upY0 - 5.6, upB(D, s) - 1, upTop(D, s) - 7.2, 3.6); // raker girder under the deck
      }
    }
    // pennant poles along the front edge of the roof (1929 panorama, 1951 aerial, and today)
    {
      const poles: THREE.BufferGeometry[] = [], flags: number[] = [], fcol: number[] = [], pal = [0x1d3f8f, 0xc62a2f, 0xf2efe4, 0xe3b93a, 0x1c2a4a, 0xb3162c, 0x2f6a4c, 0xf2efe4];
      const tc = new THREE.Color();
      for (let i = 3; i < up.length - 2; i += 5) {
        const s = up[i], { D, dir } = sdir(s), d = rf(D, s) + 1.2, y = roofY(D, s), x = s.a[0] + dir[0] * d, v = s.a[1] + dir[1] * d;
        const c = new THREE.CylinderGeometry(0.1, 0.14, 11, 5); c.translate(x, y + 5.5, -v); poles.push(c);
        const ax: P2 = [-dir[1], dir[0]], L = 5.2, sag = 0.5 + hash(i) * 0.6;
        flags.push(x, y + 10.8, -v, x, y + 8.4, -v, x + ax[0] * L, y + 9.6 - sag, -(v + ax[1] * L));
        tc.setHex(pal[i % pal.length]); for (let k = 0; k < 3; k++) fcol.push(tc.r, tc.g, tc.b);
      }
      if (poles.length) {
        add('roof', mergeGeometries(poles)!, chalk, { cast: false });
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(flags, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(fcol, 3)); g.computeVertexNormals();
        add('roof', g, sharedMat('pennants', () => new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9 })), { cast: false });
      }
    }
    for (const s of [up[0], up[up.length - 1]]) {
      const D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
      const P = (d: number, y: number) => V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y);
      const g = new THREE.BufferGeometry().setFromPoints([P(upF(D, s), upY0 - 6), P(upF(D, s), upY0), P(upB(D, s), upTop(D, s)), P(upF(D, s), upY0 - 6), P(upB(D, s), upTop(D, s)), P(upB(D, s), upTop(D, s) - 7), P(upB(D, s), CONC), P(upB(D, s), roofB(D, s)), P(upB(D, s) - 14, roofB(D, s) + 1.6)]);
      g.computeVertexNormals(); add('upperDeck', g, new THREE.MeshStandardMaterial({ color: 0x4a5a52, side: THREE.DoubleSide, roughness: 1 }));
    }
    // press box: hung under the upper-deck front until 1989, at the top of the deck since
    const behind = st.filter(s => s.t >= 0.44 && s.t <= 0.56);
    const glass = sharedMat('glass', () => mat({ map: T.glassTexture(), roughness: 0.2, metalness: 0.5 }));
    if (year >= 1989) {
      add('pressBox', ribbon(behind, (D, s) => [[upB(D, s) - 18, upTop(D, s) - 4], [upB(D, s) - 18, roofB(D, s) + 1], [upB(D, s), roofB(D, s) - 1]], [8, 10]), glass);
      const suites = st.filter(s => s.t >= 0.12 && s.t <= 0.88);
      add('suites', ribbon(suites, (D, s) => [[upF(D, s) + 9, upY0 - 14], [upF(D, s) - 1, upY0 - 14], [upF(D, s) - 1, upY0 - 6]], [10, 7]), glass);
    } else if (year >= 1928) {
      add('pressBox', ribbon(behind, (D, s) => [[upF(D, s) + 6, upY0 - 14], [upF(D, s) - 4, upY0 - 14], [upF(D, s) - 4, upY0 - 6], [upF(D, s) - 1.5, upY0 - 6]], [8, 7]), sharedMat('pressOld', () => mat({ color: 0x33483d, roughness: 0.8 })));
      add('pressBox', ribbon(behind, (D, s) => [[upF(D, s) - 4.05, upY0 - 11.5], [upF(D, s) - 4.05, upY0 - 7.5]], [6, 4]), sharedMat('pressWin', () => mat({ map: T.glassTexture(), roughness: 0.25, metalness: 0.4 })), { cast: false });
    }
    // lights (1988): six banks standing on the rear edge of the roof, leaning forward over it
    if (year >= 1988) {
      // the lamps glow when the time of day brings the lights up (daylight.ts); the rig of spotlights that lights the field
      // stands at each bank (userData.lamp, read by the engine)
      const lampM = sharedMat('lampbank', () => { const t = T.lampBankTexture(30, 5); return nightGlow(new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xfff4e0, emissiveIntensity: 0.12, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.3, metalness: 0.2 }), 0.12, 3.4, 'emissiveIntensity', 'flood'); });
      const glowM = sharedMat('lampGlow', () => nightGlow(new THREE.PointsMaterial({ map: glowTexture(), color: 0xfff0d6, size: 15, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }), 0, 0.75, 'opacity', 'flood'));
      const latticeM = alphaMat('lattice', T.trussTexture('#c2c5c1'), { roughness: 0.5, metalness: 0.4, depthWrite: true, alphaTest: 0.4, transparent: false });
      const legM = sharedMat('lightsteel', () => mat({ color: 0xc2c5c1, metalness: 0.4, roughness: 0.55 }));
      const banks: [number, number, number][] = [[0, 78, 62], [0, 201, 97], [0, 322, 84], [1, 49, 62], [1, 145, 80], [1, 278, 96]];
      for (const [side, at0, len0] of banks) {
        // only on the roof: keep each bank between the ends of the roof on its side, so none overhangs the end of the stand
        const pool = up.filter(s => side === 0 ? s.t < 0.42 : s.t > 0.58); if (!pool.length) continue;
        const rear = pool.map(s => { const D = dist(s.a, s.b), q = lerp2(s.a, s.b, (upB(D, s) - 2) / D); return side === 0 ? q[1] : q[0]; });
        const lo = Math.min(...rear) + 5, hi = Math.max(...rear) - 5, a0 = Math.max(at0 - len0 / 2, lo), a1 = Math.min(at0 + len0 / 2, hi);
        if (a1 - a0 < 20) continue; const at = (a0 + a1) / 2, len = a1 - a0;
        const s = pool.reduce((a, b) => Math.abs(b.a[side === 0 ? 1 : 0] - at) < Math.abs(a.a[side === 0 ? 1 : 0] - at) ? b : a);
        const D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
        const g = new THREE.Group(); g.position.copy(V(s.a[0] + dir[0] * (upB(D, s) - 2), s.a[1] + dir[1] * (upB(D, s) - 2), roofB(D, s) + 1.5)); g.rotation.y = Math.atan2(-dir[0], dir[1]);
        // A braced frame on the rear roof line leaning forward over the roof, the lamp rack across its top (33-ft towers; the
        // rack tops out about 35 ft above the roof in the 2022 drone photographs and reads as a white slab from the side).
        const TOP = 34, FWD = 17;
        const pg = new THREE.PlaneGeometry(len - 1, 15); const bank = new THREE.Mesh(pg, lampM); bank.position.set(0, TOP - 5.5, FWD - 1.5); bank.rotation.x = 0.5; bank.name = 'lampBank';
        const uvA = pg.attributes.uv as THREE.BufferAttribute, rp = Math.max(0.5, Math.min(1, len / 98)); for (let i = 0; i < uvA.count; i++) uvA.setX(i, uvA.getX(i) * rp);
        const lat = new QuadList(), nF = Math.max(3, Math.round(len / 14) + 1);
        for (let k = 0; k < nF; k++) {
          const x = -len / 2 + 1.5 + (len - 3) * k / (nF - 1);
          lat.quad([x, 0, -1.4], [x, TOP, FWD - 1.4], [x, TOP, FWD + 1.4], [x, 0, 1.4], 0, 8, 0, 1);                       // leaning frame
          lat.quad([x, 0, -3], [x, TOP * 0.62, FWD * 0.62 - 1], [x, TOP * 0.62, FWD * 0.62 + 0.6], [x, 0, -1.4], 0, 5, 0, 1); // back stay
        }
        for (const f of [0.34, 0.68, 1]) lat.quad([-len / 2, TOP * f - 2.6, FWD * f], [len / 2, TOP * f - 2.6, FWD * f], [len / 2, TOP * f, FWD * f], [-len / 2, TOP * f, FWD * f], 0, Math.round(len / 5), 0, 1);
        const lg = lat.build(); if (lg) g.add(new THREE.Mesh(lg, latticeM));
        const walk = new THREE.Mesh(new THREE.BoxGeometry(len, 0.4, 3), legM); walk.position.set(0, TOP - 13, FWD - 9);
        g.add(bank, walk);
        g.traverse(m => { if ((m as THREE.Mesh).isMesh) { m.userData.feature = 'lights'; m.castShadow = true; } });
        { // glare from the lamps after dark, and where the bank's beam falls on the field
          const pts: THREE.Vector3[] = []; for (let x = -len / 2 + 4; x <= len / 2 - 4; x += 7) for (const r of [-3.5, 3.5]) pts.push(new THREE.Vector3(x, TOP - 5.5 + r * Math.cos(0.5), FWD - 1.5 + 1.2 - r * Math.sin(0.5)));
          const gp = new THREE.Points(new THREE.BufferGeometry().setFromPoints(pts), glowM); gp.raycast = () => {}; gp.renderOrder = 5; g.add(gp);
          const at = new THREE.Vector3(0, TOP - 5.5, FWD - 1.5).applyAxisAngle(new THREE.Vector3(0, 1, 0), g.rotation.y).add(g.position);
          g.userData.lamp = { pos: at.toArray(), aim: V(s.a[0] - dir[0] * 170, s.a[1] - dir[1] * 170, 0).toArray() };
        }
        park.add(g);
      }
    }
  }
  if (cols.length) add('roof', mergeGeometries(cols)!, steel);
  { const tg = truss.build(); if (tg) add('roof', tg, alphaMat('truss' + steelHex, T.trussTexture('#' + steelHex.toString(16).padStart(6, '0')), { depthWrite: true, transparent: false, alphaTest: 0.5 }), { cast: false }); }

  // ---- backstop: a tall wire screen on poles behind the plate (netting to the dugout ends since 2018) ----
  {
    // Since 2018 thin knotless netting that hardly shows: a vertical curtain from the wall, hung from a cable. Before, a wire
    // screen on poles whose top ran back to the front of the upper deck.
    const thin = year >= 2018, behind = st.filter(s => s.t >= 0.43 && s.t <= 0.57);
    const net = alphaMat('net' + (year >= 2000) + thin, T.meshTexture('net' + thin, thin ? '#3a3f3a' : year >= 2000 ? '#20241f' : '#5c6a60', 8, thin ? 1.1 : 1.6, thin ? 0.22 : year >= 2000 ? 0.5 : 0.75), { roughness: 0.8 });
    const deck = up.length > 2 && hasDeck(behind[0]);
    add('lowerDeck', ribbon(behind, (D, s) => thin ? [[-0.4, 3.6], [-0.4, 32]] : deck ? [[-0.4, 3.6], [-0.4, 30], [upF(D, s) - 1.6, upY0 - 6]] : [[-0.4, 3.6], [-0.4, 34], [-0.3, 34]], [2, 2]), net, { cast: false });
    if (thin) add('lowerDeck', ribbon(behind, () => [[-0.45, 31.9], [-0.45, 32.15]], [8, 1]), steel, { cast: false });
    if (year < 2000) { const pg: THREE.BufferGeometry[] = []; for (let i = 0; i < behind.length; i += 3) { const s = behind[i], { dir } = sdir(s); const c = new THREE.CylinderGeometry(0.22, 0.28, deck ? 27 : 31, 6); c.translate(s.a[0] - dir[0] * 0.5, 3.6 + (deck ? 13.5 : 15.5), -(s.a[1] - dir[1] * 0.5)); pg.push(c); } add('lowerDeck', mergeGeometries(pg)!, steel); }
    if (year >= 2018) for (const side of [0, 1]) { const run = st.filter(s => side === 0 ? (s.t < 0.43 && s.a[1] <= dg1 + 4) : (s.t > 0.57 && s.a[0] <= dg1 + 4)); if (run.length > 1) add('lowerDeck', ribbon(run, (D, s) => { const f = Math.min(1, Math.abs(s.t - 0.5) / 0.4); return [[-0.4, 3.6], [-0.4, 32 - 14 * f]]; }, [2, 2]), net, { cast: false }); }
  }

  // ---- dugouts: enlarged in 1978, moved about 28 ft down the lines in 2018 ------------------------
  // A dark opening the length of the dugout under a roof that runs back into the first rows; inside, the back wall, the
  // bench and a rail at the top step; steps at each end. The roof top carries the lettering of its era.
  {
    const edgeM = sharedMat('dugEdge' + (year >= 2016 ? 'a' : year >= 2012 ? 'b' : year >= 1978 ? 'c' : 'd'), () => mat({ color: year >= 2016 || (year >= 1978 && year < 2012) ? 0x2c5b3a : year >= 2012 ? 0x34505f : 0x8e908b, roughness: 0.7 }));
    const topTex = T.dugoutRoofTexture(year), topM = sharedMat('dugTop' + topTex.uuid, () => mat({ map: topTex, roughness: 0.95 }));
    const pit = sharedMat('dugPit', () => mat({ color: 0x15191a, roughness: 1, side: THREE.DoubleSide }));
    const DEEP = year >= 1978 ? 9.5 : 7.5, front = -1.6, yR = (d: number) => d <= 0 ? 4.5 : 4.5 + d * (yLow(DEEP + 0.5) + 0.2 - 4.5) / (DEEP + 0.5);
    const spots: number[][] = [];
    for (const side of [0, 1]) {
      const run = st.filter(s => side === 0 ? (s.a[0] < 0 && s.a[1] >= dg0 && s.a[1] <= dg1) : (s.a[1] < 0 && s.a[0] >= dg0 && s.a[0] <= dg1));
      if (run.length < 2) continue;
      let L = 0; for (let i = 1; i < run.length; i++) L += dist(lerp2(run[i - 1].a, run[i - 1].b, 0.4), lerp2(run[i].a, run[i].b, 0.4));
      add('dugouts', ribbon(run, () => [[front, yR(front)], [DEEP + 0.5, yR(DEEP + 0.5)]], [-L, 1]), topM);           // roof top
      add('dugouts', ribbon(run, () => [[front, 3.5], [front, yR(front)]], [6, 1]), edgeM);                             // its padded front edge
      add('dugouts', ribbon(run, () => [[front, 3.5], [DEEP, 3.9]], [10, 10], true), pit, { cast: false });              // underside
      add('dugouts', ribbon(run, () => [[0.4, 0.04], [DEEP, 0.04], [DEEP, 3.9]], [10, 10], true), pit, { cast: false }); // floor and back wall
      add('dugouts', ribbon(run, () => [[DEEP - 2.2, 0.05], [DEEP - 2.2, 1.55], [DEEP - 0.6, 1.55], [DEEP - 0.6, 2.9]], [8, 8]), plankMat(modern ? '#24432f' : '#3a4a3a'), { cast: false }); // bench
      add('dugouts', ribbon(run, () => [[0.2, 0], [0.2, 0.9], [0.6, 0.9], [0.6, 0]], [8, 8]), edgeM, { cast: false });    // the top step's lip
      add('dugouts', ribbon(run, () => [[0.35, 0.9], [0.35, 3.3]], [6, 2.4]), alphaMat('rail-dug', T.railTexture('#47683a')), { cast: false });
      for (const s of [run[0], run[run.length - 1]]) { // end walls with the steps down
        const { dir } = sdir(s), P = (d: number, y: number) => V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y);
        const g = new THREE.BufferGeometry().setFromPoints([P(front, 0), P(front, yR(front)), P(DEEP + 0.5, yR(DEEP + 0.5)), P(front, 0), P(DEEP + 0.5, yR(DEEP + 0.5)), P(DEEP + 0.5, 0)]); g.computeVertexNormals();
        add('dugouts', g, sharedMat('dugEnd', () => new THREE.MeshStandardMaterial({ color: 0x2a3a30, side: THREE.DoubleSide, roughness: 0.9 })));
      }
      // where the players stand along the rail (players.ts puts them there)
      for (let k = 0; k < 7; k++) { const s = run[Math.min(run.length - 1, Math.round((0.12 + 0.76 * k / 6) * (run.length - 1)))], { dir } = sdir(s), d = 1.6 + (k % 3) * 1.3 + hash(k + side * 9) * 0.8;
        spots.push([s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, 1 - side, k]); }
    }
    park.userData.bench = spots;
  }

  // ---- marquee (1934) ----------------------------------------------------------------------------
  if (year >= 1934) {
    const g = marquee(year, steel); g.position.copy(V(-162, -162, 0)); g.rotation.y = -Math.PI / 4; // on the chord of the corner, facing Clark & Addison
    park.add(g);
  } else {
    // before the marquee: a sign along the top of the stand at the corner
    const sign = box('facade', 60, 4, 0.6, V(-160, -160, CONC + 3), -Math.PI / 4, mat({ map: T.signTexture('CHICAGO NATIONAL LEAGUE BASEBALL CLUB'), roughness: 0.8 })); void sign;
  }
  return park;
}

/** Unshared quads with explicit UVs (for alpha-cut trusses and the like). */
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
function ivyGeometry(bl: Station[], along: number[], H: number, gaps: { at: number; w: number; h: number }[]): THREE.BufferGeometry {
  const SUB = 4, rows = [0.02, 0.14, 0.3, 0.47, 0.64, 0.8, 0.93, 1.02, 1.0];
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const dirs = bl.map(s => sdir(s).dir);
  let cols = 0;
  for (let i = 0; i < bl.length - 1; i++) for (let k = 0; k < (i === bl.length - 2 ? SUB + 1 : SUB); k++) {
    const t = k / SUB, a = lerp2(bl[i].a, bl[i + 1].a, t), d = lerp2(dirs[i], dirs[i + 1], t), s = lerp(along[i], along[i + 1], t);
    for (let j = 0; j < rows.length; j++) {
      const last = j === rows.length - 1;
      let y = rows[j] * H, off = (0.3 + 1.0 * vnoise(s / 3.1, y / 2.3) * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, rows[j])))) + 0.25 * vnoise(s / 0.9, y / 0.8);
      if (j === rows.length - 2) { y = H + 0.15 + 0.75 * vnoise(s / 1.7, 3.3); off = 0.15; }
      if (last) { y = H + 0.3; off = -0.7; }
      if (j === 0) off = 0.45;
      for (const g of gaps) if (Math.abs(s - g.at) < g.w / 2 && y < g.h) off = -0.25;
      pos.push(a[0] - d[0] * off, y, -(a[1] - d[1] * off)); uv.push(s / 16, y / 12);
    }
    cols++;
  }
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
  const dirt = sharedMat('dirt' + T.fieldColors(year).dirt, () => mat({ color: new THREE.Color(T.fieldColors(year).dirt), roughness: 1, map: T.concreteDetail('#f4f1ea', 'dirt') }));
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, cast = false) => { const x = new THREE.Mesh(geo, m); x.userData.feature = 'field'; x.receiveShadow = true; x.castShadow = cast; g.add(x); return x; };
  const mound = add(new THREE.SphereGeometry(18, 32, 8, 0, Math.PI * 2, 0, 0.5), dirt);
  mound.scale.set(1, 0.42, 1); mound.position.copy(V(41.7, 41.7, -6.7));
  const rubber = add(new THREE.BoxGeometry(2, 0.15, 0.5), chalk); rubber.position.copy(V(42.78, 42.78, 0.9)); rubber.rotation.y = Math.PI / 4;
  for (const [u, v] of [[89.4, 0.6], [90, 90], [0.6, 89.4]] as P2[]) { const b = add(new THREE.BoxGeometry(1.25, 0.25, 1.25), chalk, true); b.position.copy(V(u, v, 0.12)); }
  const plate = add(new THREE.CylinderGeometry(1, 1, 0.06, 5), chalk); plate.position.copy(V(0.5, 0.5, 0.04)); plate.rotation.y = Math.PI * 0.75; plate.scale.set(1, 1, 0.9);
  // chalk: thin strips just above the turf
  const q = new QuadList(), Y = 0.045;
  const line = (a: P2, b: P2, w = 0.33) => { const L = dist(a, b) || 1, n: P2 = [-(b[1] - a[1]) / L * w / 2, (b[0] - a[0]) / L * w / 2]; q.quad([a[0] - n[0], Y, -(a[1] - n[1])], [b[0] - n[0], Y, -(b[1] - n[1])], [b[0] + n[0], Y, -(b[1] + n[1])], [a[0] + n[0], Y, -(a[1] + n[1])], 0, 1, 0, 1); };
  const rect = (pts: P2[], w = 0.25) => pts.forEach((p, i) => line(p, pts[(i + 1) % pts.length], w));
  line([2.5, 0], [opts.rf ?? 353, 0]); line([0, 2.5], [0, opts.lf ?? 355]);
  const k = Math.SQRT1_2, R = (x: number, y: number): P2 => [(x - y) * k + 0.5, (x + y) * k + 0.5]; // x toward the mound, y across
  for (const sgn of [-1, 1]) rect([R(-3, sgn * 1.2), R(3, sgn * 1.2), R(3, sgn * 5.2), R(-3, sgn * 5.2)]); // batter's boxes, 4 x 6 ft
  rect([R(-3, -2.2), R(-8.5, -2.2), R(-8.5, 2.2), R(-3, 2.2)]);                                           // catcher's box
  rect([[75, -23], [95, -23], [95, -15], [75, -15]], 0.25); rect([[-23, 75], [-15, 75], [-15, 95], [-23, 95]], 0.25); // coaches' boxes
  if (year >= 1950) line([45, -3], [90, -3], 0.25);                                                       // running lane
  const cg = q.build(); if (cg) add(cg, chalk);
  // bullpen mounds along the foul lines (1937-2016)
  if (opts.pens) for (const [u, v] of [[-7, 200], [-7, 232], [200, -7], [232, -7]] as P2[]) {
    const m = add(new THREE.SphereGeometry(12, 16, 5, 0, Math.PI * 2, 0, 0.4), dirt); m.scale.set(1, 0.45, 1); m.position.copy(V(u, v, -4.75));
    const r = add(new THREE.BoxGeometry(2, 0.12, 0.5), chalk); r.position.copy(V(u, v, 0.66)); r.rotation.y = u < 0 ? 0 : Math.PI / 2;
  }
}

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
  const flag = add('oldScoreboard', new THREE.PlaneGeometry(12, 7), sharedMat('usflag', () => new THREE.MeshStandardMaterial({ map: T.flagTexture(), side: THREE.DoubleSide, roughness: 0.9 })), { cast: false }); flag.position.copy(V(c[0] + 14 + 6, c[1] + 14, 75));
}

/** The Clark and Addison sign: a flat single-faced board with an arched head and stepped sides, about 36 ft wide.
 *  Outline measured from a 2007 Library of Congress photograph (about ±8%). */
function marquee(year: number, steel: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const y0 = year >= 1982 ? 0 : 4.8; // the advertising panel at the bottom dates from 1982
  const half: P2[] = [[18, y0], [18, 11.4], [17.4, 12.5], [16.4, 13.9], [15.2, 16.2], [15.2, 21], [12.8, 21], [12.8, 20], [11, 20.6], [8, 21.6], [4, 22.6], [0, 22.9]];
  const sh = new THREE.Shape(); sh.moveTo(-18, y0);
  half.forEach(p => sh.lineTo(p[0], p[1])); half.slice(0, -1).reverse().forEach(p => sh.lineTo(-p[0], p[1])); sh.closePath();
  const body = new THREE.ExtrudeGeometry(sh, { depth: 1.6, bevelEnabled: false });
  const back = year >= 2016 ? 0x285e3f : year >= 1960 ? 0x7a1820 : year >= 1938 ? 0x2b3a55 : 0x44724f;
  const b = new THREE.Mesh(body, mat({ color: back, roughness: 0.6 })); b.position.set(0, 19 - (year >= 1982 ? 0 : 0), -1.6);
  const fg = new THREE.ShapeGeometry(sh); const uv = fg.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + 18) / 36, uv.getY(i) / 22.9);
  // the sign is lit after dark (its letters and border in lamps and neon)
  const tex = T.marqueeTexture(year), face = sharedMat('marqueeFace' + tex.uuid, () => nightGlow(mat({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.5 }), 0, 0.85));
  const f = new THREE.Mesh(fg, face); f.position.set(0, 19, 0.03);
  g.add(b, f);
  // steel outriggers back to the building columns, with diagonal braces
  for (const x of [-10, 10]) for (const y of [26, 38]) {
    const rod = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 5.5), steel); rod.position.set(x, y, -4.2); g.add(rod);
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 6.6), steel); br.position.set(x, y - 2, -4.2); br.rotation.x = 0.62; g.add(br);
  }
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

/** Named viewpoints, in field coordinates [u, v, height]. */
/** Camera stations. All but the overview are places to stand: the camera stays put and looks around. */
export const VIEWS: Record<string, { label: string; pos: [number, number, number]; look: [number, number, number]; orbit?: boolean; street?: boolean }> = {
  aerial: { label: 'Overview', pos: [-470, -470, 560], look: [120, 120, 0], orbit: true },
  plate: { label: 'Home plate', pos: [-17, -17, 5.6], look: [200, 200, 22] },
  upper: { label: 'Upper deck', pos: [-112, -112, 68], look: [160, 160, 0] },
  bleachers: { label: 'Bleachers', pos: [150, 352, 30], look: [40, 30, 0] },
  marquee: { label: 'Clark & Addison', pos: [-262, -262, 6], look: [-161, -161, 27], street: true },
  wavelandSt: { label: 'Waveland Ave', pos: [40, 406, 6], look: [330, 392, 16], street: true },
  sheffieldSt: { label: 'Sheffield Ave', pos: [406, 40, 6], look: [392, 330, 16], street: true },
  waveland: { label: 'Rooftop', pos: [150, 478, 64], look: [120, 130, 0], street: true },
  // on Clark by the park, a little north of Addison, looking south-south-east down the street through Wrigleyville
  wrigleyville: { label: 'Wrigleyville', pos: [-326, 22, 6.2], look: [-128, -420, 14], street: true },
};
export { dist, lerp };
