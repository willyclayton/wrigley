import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { P2, Station, V, densify, dist, flatPoly, lerp, lerp2, ribbon, smooth, wallsOf } from './geom';
import * as T from './textures';
import { buildEarlyPark } from './parkEarly';

export interface ParkOpts { home: string; vis: string }

// ---------------------------------------------------------------------------------------------
// Plan geometry (feet, field coordinates). Traced from the OpenStreetMap outline of the park and
// squared up against the published foul-line and center-field distances.
// ---------------------------------------------------------------------------------------------

/** Front (field-side) and back (street-side) edge of the grandstand, left-field corner round to right-field corner. */
const STAND_AXES: [P2, P2][] = [
  [[-4, 352], [-186, 352]],
  [[-6, 300], [-190, 300]],
  [[-9, 235], [-196, 235]],
  [[-24, 162], [-212, 165]],
  [[-46, 138], [-217, 125]],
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
  [[353, -4], [362, -150]],
];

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

function bleacherOuter(year: number) {
  const { W0, S0 } = streetLines(year);
  return (p: P2, dir: P2): P2 => {
    const tW = dir[1] + 0.084 * dir[0] > 1e-3 ? (W0 - 0.084 * p[0] - p[1]) / (dir[1] + 0.084 * dir[0]) : Infinity;
    const tS = dir[0] - 0.07 * dir[1] > 1e-3 ? (S0 + 0.07 * p[1] - p[0]) / (dir[0] - 0.07 * dir[1]) : Infinity;
    const t = Math.min(tW, tS);
    return [p[0] + dir[0] * t, p[1] + dir[1] * t];
  };
}

export function bleacherStations(year: number): Station[] {
  const wall = densify(wallLine(), 14), outer = bleacherOuter(year);
  return wall.map((p, i) => {
    const ang = Math.atan2(p[1], p[0]);
    const k = THREE.MathUtils.smoothstep(ang, 0.62, 0.86); // 0 in right field, 1 in left
    const a = lerp(0.07, Math.PI / 2 + 0.084, k);
    const dir: P2 = [Math.cos(a), Math.sin(a)];
    return { a: p, b: outer(p, dir), t: i / (wall.length - 1) };
  });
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
  const steel = mat({ color: year >= 1960 ? 0x1f3a2c : 0x2c4a3a, roughness: 0.6, metalness: 0.3 });
  const dark = mat({ color: 0x1b1f22, roughness: 1 });
  const chalk = mat({ color: 0xf4f2ea });
  const brickM = mat({ map: rep(T.brickTexture('old'), 1, 1) });

  // ---- field ----------------------------------------------------------------------------------
  const outline = fieldOutline(year);
  add('field', flatPoly(outline, 0, T.FIELD_SPAN, [T.FIELD_MIN, T.FIELD_MIN]), mat({ map: T.fieldTexture(year, outline), roughness: 1 }), { cast: false });
  diamond(park, modern);

  // ---- outfield --------------------------------------------------------------------------------
  if (old) oldOutfield(park, year, o, add);
  else {
    const bl = bleacherStations(year);
    const corner = (s: Station) => (s.a[1] > 340 && s.a[0] < 92) || (s.a[0] > 345 && s.a[1] < 90);
    const WALL = 11.5;
    // ivy was planted in September 1937 and took about two seasons to cover the brick (coverage by year is an estimate)
    const ivyCover = year <= 1937 ? 0.05 : year === 1938 ? 0.4 : year < 1941 ? 0.7 : 1;
    const ivy = T.ivyTexture(ivyCover);
    add('wall', ribbon(bl, () => [[0, 0], [0, WALL], [1.2, WALL]], [24, 11.5]), mat({ map: ivy, roughness: 1 }));
    if (ivyCover > 0.8) add('wall', ribbon(bl, () => [[-0.9, 0.3], [-1.3, WALL * 0.5], [-0.7, WALL - 0.4]], [24, 11.5]), mat({ map: ivy, roughness: 1 }), { cast: false });
    // corners: green board fence on top of the brick to 2014 (15.9 ft in left, 15.5 in right), a sign band since
    for (const run of splitRuns(bl, corner)) {
      const left = run[0].a[0] < 200, top = year >= 2015 ? 18 : left ? 15.92 : 15.5;
      add('wall', ribbon(run, () => [[0.1, WALL], [0.1, top], [0.6, top], [0.6, WALL]], [12, 4]), mat({ color: year >= 2015 ? 0x1c2a24 : 0x2d5a41, roughness: 0.9 }));
    }
    // basket: in front of the seats from May 1970, round the corners from 1985
    if (year >= 1970) for (const run of splitRuns(bl, s => year >= 1985 || !corner(s)))
      add('basket', ribbon(run, () => [[0, WALL - 2], [-3.5, WALL + 0.6]], [1, 1]),
        new THREE.MeshStandardMaterial({ color: 0x25473a, transparent: true, opacity: 0.55, side: THREE.DoubleSide, roughness: 0.6 }), { cast: false });

    // bleachers: a main tier all round, a second tier climbing to the scoreboard in centre field, and (until 1985)
    // nothing but an exit ramp behind the wall in each corner
    const board: P2 = [357, 307];
    const apex = bl.reduce((a, b) => dist(b.a, board) < dist(a.a, board) ? b : a).a;
    const rake = year >= 2006 ? 0.46 : 0.42, h0 = WALL + 0.8, mainTop = year >= 2015 ? 33 : year >= 2006 ? 27 : 24;
    const seated = (s: Station) => year >= 1985 || !corner(s);
    const prof = (D: number, s: Station): P2[] => {
      if (!seated(s)) return [[1.2, 8.5], [1.3, 8.5], [D - 1.1, 8.5], [D - 1, 8.5]];
      const dM = Math.min(D - 4, 5 + (mainTop - h0) / rake), hM = h0 + Math.max(0, dM - 5) * rake;
      const k = 1 - THREE.MathUtils.smoothstep(dist(s.a, apex), 42, 100);
      const hB = Math.min(hM + (50 - hM) * k, hM + Math.max(0, D - 8 - dM) * 0.62);
      if (D - 8 - dM < 6 || hB - hM < 1.5) return [[1.2, h0], [dM, hM], [dM + 0.1, hM], [D - 4, hM]];
      return [[1.2, h0], [dM, hM], [dM + 4, hM], [D - 4, hB]];
    };
    const topH = (D: number, s: Station) => { const p = prof(D, s); return p[p.length - 1][1]; };
    const benchGreen = T.benchTexture(modern ? '#2f6a4c' : '#35553f', '#8c8a80');
    for (const run of splitRuns(bl, seated)) add('bleachers', ribbon(run, prof, [10, 2.6]), mat({ map: benchGreen }));
    for (const run of splitRuns(bl, s => !seated(s))) add('bleachers', ribbon(run, prof, [10, 10]), mat({ map: T.concreteTexture('a', '#b8b3a7') }));
    // centre-field background for the hitters: the lower centre sections, closed from the early 1950s
    const isEye = (s: Station) => year >= 1952 && s.a[0] > 262 && s.a[0] < 322 && s.a[1] > 240;
    const eyeCol = year >= 2006 ? 0x141f1a : year >= 1997 ? 0x1f4a2a : year >= 1982 ? 0x55604f : year >= 1967 ? 0x2f8a45 : 0x55604f;
    for (const run of splitRuns(bl, isEye)) add('battersEye', ribbon(run, (D, s) => prof(D, s).slice(0, 2).map(q => [q[0], q[1] + 0.25] as P2), [10, 10]), mat({ color: eyeCol, roughness: 1 }));
    // street-side wall and back rail
    const outerMat = mat({ map: rep(T.brickTexture(year >= 2015 ? 'red' : 'old'), 1, 1) });
    add('bleachers', ribbon(bl, (D, s) => [[D - 4, topH(D, s)], [D - 4, topH(D, s) + 3.5], [D, topH(D, s) + 3.5], [D, 0]], [24, 11.5]), outerMat);
    for (const s of [bl[0], bl[bl.length - 1]]) {
      const D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D], t = topH(D, s);
      const pts = ([[0, 0], [0, WALL], [D, t + 3.5], [D, 0]] as P2[]).map(p => V(s.a[0] + dir[0] * p[0], s.a[1] + dir[1] * p[0], p[1]));
      const g = new THREE.BufferGeometry().setFromPoints([pts[0], pts[1], pts[2], pts[0], pts[2], pts[3]]);
      g.computeVertexNormals(); add('bleachers', g, new THREE.MeshStandardMaterial({ color: 0x7a4a3a, side: THREE.DoubleSide, roughness: 1 }));
    }

    // ---- scoreboard: 27 x 75 ft, on a steel frame behind the top row (bottom about 58 ft above the field) ----
    {
      const n: P2 = [-0.76, -0.65];
      const sb = new THREE.Group(); sb.position.copy(V(board[0], board[1], 0)); sb.rotation.y = Math.atan2(n[0], -n[1]);
      const Y0 = 58, bodyCol = year >= 1944 ? 0x1f4a36 : 0x6a3b2b;
      const body = new THREE.Mesh(new THREE.BoxGeometry(75, 27, 7), mat({ color: bodyCol })); body.position.set(0, Y0 + 13.5, -3.5);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(75, 27), mat({ map: T.scoreboardTexture(year, o.home, o.vis) })); face.position.set(0, Y0 + 13.5, 0.06);
      const back = new THREE.Mesh(new THREE.PlaneGeometry(75, 27), mat({ color: 0xb9bcb8 })); back.position.set(0, Y0 + 13.5, -7.06); back.rotation.y = Math.PI;
      sb.add(body, face, back);
      for (const x of [-32, -11, 11, 32]) for (const z of [-1, -6]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(1.2, 14, 1.2), steel); leg.position.set(x, Y0 - 7, z); sb.add(leg); }
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 36, 8), chalk); mast.position.set(0, Y0 + 45, -3.5);
      const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 24, 6), chalk); yard.rotation.z = Math.PI / 2; yard.position.set(0, Y0 + 50, -3.5);
      sb.add(mast, yard);
      if (year >= 1938) [0x1d3f8f, 0xb3162c, 0xf2efe4, 0x1c2a4a, 0xb01224, 0x20242e].forEach((col, i) => {
        const f = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.4), new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide })); f.position.set(-10.5 + i * 4.2, Y0 + 47.5 - (i % 3) * 3, -3.5); sb.add(f);
      });
      if (year >= 1982) { const msg = new THREE.Mesh(new THREE.BoxGeometry(27, 6.5, 1.5), mat({ color: 0x14110d })); msg.position.set(-14, Y0 - 3.6, -0.8); sb.add(msg); }
      sb.traverse(m => { if ((m as THREE.Mesh).isMesh) { m.userData.feature = 'scoreboard'; m.castShadow = true; } });
      if (year >= 1941) {
        const faceCol = year >= 1944 ? 0x1f4a36 : 0xf2efe4, markCol = year >= 1944 ? 0xf4f2ea : 0x1f4a36;
        const clock = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 1.2, 40), mat({ color: faceCol })); clock.rotation.x = Math.PI / 2; clock.position.set(0, Y0 + 32.2, -1.5);
        const mk = mat({ color: markCol });
        const dial = new THREE.Mesh(new THREE.RingGeometry(3.9, 4.4, 40), mk); dial.position.set(0, Y0 + 32.2, -0.85);
        const h1 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.4, 0.1), mk); h1.position.set(0.7, Y0 + 33.3, -0.84); h1.rotation.z = -0.55;
        const h2 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.3, 0.1), mk); h2.position.set(-0.6, Y0 + 31.5, -0.84); h2.rotation.z = -0.55 + Math.PI * 0.6;
        for (const m of [clock, dial, h1, h2]) { m.userData.feature = 'clock'; sb.add(m); }
      }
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
      const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, 6), mat({ color: 0x23443a })); back.position.set(0, y0 + h / 2, 0);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(w - 3, h - 3), new THREE.MeshBasicMaterial({ map: T.videoBoardTexture(kind, o.home, o.vis), toneMapped: false })); scr.position.set(0, y0 + h / 2, 3.05);
      g.add(back, scr);
      for (const x of [-w / 2 + 6, -w / 6, w / 6, w / 2 - 6]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(2, y0, 2), steel); leg.position.set(x, y0 / 2, -1); g.add(leg); }
      const toHome = V(0, 0).sub(g.position); if (toHome.dot(new THREE.Vector3(0, 0, 1).applyEuler(g.rotation)) < 0) g.rotation.y += Math.PI;
      g.traverse(m => { if ((m as THREE.Mesh).isMesh) { m.userData.feature = feat; m.castShadow = true; } });
      park.add(g);
    };
    vb('videoLF', [132, 379], [226, 371], 42, 44, 'lf');
    vb('videoRF', [377, 80], [372, 13], 34, 30, 'rf');
  }

  // ---- foul poles ------------------------------------------------------------------------------
  {
    const f = old ? fenceLine(year) : null;
    const poles: P2[] = f ? [[-0.5, f[0][1] + 0.5], [f[f.length - 1][0] + 0.5, -0.5]] : [[-0.5, 355.5], [353.5, -0.5]];
    const H = old ? 40 : 100; // about 100 ft today by three photo methods; "ninety-foot" in the 1950s (Shea)
    for (const [u, v] of poles) {
      const pole = add('foulPoles', new THREE.CylinderGeometry(0.35, 0.5, H, 10), mat({ color: old ? 0xf2efe4 : 0xf2c230, roughness: 0.5 })); pole.position.copy(V(u, v, H / 2));
      if (!old) {
        const scr = add('foulPoles', new THREE.PlaneGeometry(2.2, H - 22), new THREE.MeshStandardMaterial({ color: 0xf2c230, side: THREE.DoubleSide, transparent: true, opacity: 0.55 }), { cast: false });
        scr.position.copy(V(u + (u < 10 ? 0 : 1.2), v + (u < 10 ? 1.2 : 0), 11 + H / 2)); scr.rotation.y = u < 10 ? Math.PI / 2 : 0;
      }
    }
  }

  // ---- grandstand ------------------------------------------------------------------------------
  // Plan from the mapped outline. Across the stand: lower seating, then the upper deck over its rear part (the mapped roof
  // starts about 44% of the way back and ends at about 78%), then the ramps and concourse out to the street wall.
  const st = standStations();
  const deckFrom = year >= 1928 ? 0.02 : year === 1927 ? 0.02 : 9, deckTo = year >= 1928 ? 0.95 : 0.5; // 1927: third-base side only
  const hasDeck = (s: Station) => s.t >= deckFrom && s.t <= deckTo;
  const LOW_RAKE = 0.235;
  const lowL = (D: number, s?: Station) => (s && !hasDeck(s) && year < 1928 ? D - 30 : Math.min(120, D * 0.68));
  const lowTop = (D: number, s?: Station) => 3.6 + lowL(D, s) * LOW_RAKE;
  const upF = (D: number) => D * 0.42, upB = (D: number) => D * 0.78;
  const upY0 = 50, upTop = (D: number) => upY0 + (upB(D) - upF(D) - 2) * 0.47, roofY = (D: number) => upTop(D) + 10;
  const CONC = 45.5; // top of the street wall: concourse, mezzanine and bowl levels
  const seatLo = T.seatTexture(modern ? '#2e6b4a' : '#3b5c44', modern ? '#8f8d84' : '#77746a');
  const seatUp = T.seatTexture(modern ? '#2e6b4a' : '#3b5c44', modern ? '#9a988e' : '#7d7a70');
  add('lowerDeck', ribbon(st, () => [[0, 0], [0, 3.6]], [24, 11.5]), mat({ map: rep(T.brickTexture('red'), 1, 1) }));
  add('lowerDeck', ribbon(st, (D, s) => [[0, 3.6], [lowL(D, s), lowTop(D, s)]], [18, 2.75]), mat({ map: seatLo }));
  add('lowerDeck', ribbon(st, (D, s) => [[lowL(D, s), lowTop(D, s)], [lowL(D, s), lowTop(D, s) + 0.4], [D, lowTop(D, s) + 0.4]], [20, 20]), mat({ map: T.concreteTexture('a', '#9d988c') }), { cast: false });
  // street wall
  const fac = add('facade', ribbon(st, D => [[D, CONC], [D, 0]], [19.5, 9999]), mat({ map: T.facadeTexture(year) })); fixFacadeUV(fac);
  for (const s of [st[0], st[st.length - 1]]) {
    const D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
    const P = (d: number, y: number) => V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y);
    const L = lowL(D, s), g = new THREE.BufferGeometry().setFromPoints([P(0, 0), P(0, 3.6), P(L, lowTop(D, s)), P(0, 0), P(L, lowTop(D, s)), P(L, 0), P(L, 0), P(L, CONC - 6), P(D, CONC - 6), P(L, 0), P(D, CONC - 6), P(D, 0)]);
    g.computeVertexNormals(); add('lowerDeck', g, new THREE.MeshStandardMaterial({ color: 0xb5b0a3, side: THREE.DoubleSide, roughness: 1 }));
  }
  const roofMat = new THREE.MeshStandardMaterial({ map: T.roofTexture(modern ? '#4a4d4b' : '#3d403c'), roughness: 0.85, side: THREE.DoubleSide });
  const cols: THREE.BufferGeometry[] = [];
  const post = (s: Station, d: number, y0: number, y1: number, r = 0.45) => {
    const D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
    const c = new THREE.CylinderGeometry(r, r, y1 - y0, 6); c.translate(s.a[0] + dir[0] * d, (y0 + y1) / 2, -(s.a[1] + dir[1] * d)); cols.push(c);
  };

  // single-deck roof of 1923: 90 ft trusses, posts 64 ft in front of the rear columns (kept on the first-base side through 1927)
  for (const run of splitRuns(st, s => !hasDeck(s) && year < 1928)) {
    const rY = (D: number, s: Station) => lowTop(D, s) + 17;
    add('roof', ribbon(run, (D, s) => [[lowL(D, s) - 90, rY(D, s) + 3], [lowL(D, s) - 90, rY(D, s) + 5], [lowL(D, s) + 2, rY(D, s) + 1], [lowL(D, s) + 2, rY(D, s)], [lowL(D, s) - 90, rY(D, s) + 3]], [28, 40]), roofMat);
    for (let i = 1; i < run.length - 1; i += 3) { const s = run[i], D = dist(s.a, s.b); post(s, lowL(D, s) - 64, 3.6 + (lowL(D, s) - 64) * LOW_RAKE, rY(D, s) + 2.5); post(s, lowL(D, s), lowTop(D, s), rY(D, s) + 0.5); }
  }

  const up = st.filter(hasDeck);
  if (up.length > 2) {
    add('upperDeck', ribbon(up, D => [[upF(D) - 1.5, upY0 - 6], [upF(D) - 1.5, upY0 + 2.6], [upF(D), upY0 + 2.6], [upF(D), upY0]], [20, 8]), mat({ color: modern ? 0x1f3a2c : 0x3a5a48, roughness: 0.7 }));
    add('upperDeck', ribbon(up, D => [[upF(D), upY0], [upB(D), upTop(D)]], [18, 2.75]), mat({ map: seatUp }));
    add('upperDeck', ribbon(up, D => [[upF(D) - 1.5, upY0 - 6], [upB(D), upTop(D) - 7]], [20, 20], true), dark, { cast: false });
    // rear wall of the upper deck: cream, with blind segmental arches
    add('upperDeck', ribbon(up, D => [[upB(D), roofY(D)], [upB(D), CONC + 4]], [13, 9999]), mat({ map: T.archWallTexture(year) })).geometry && fixFacadeUV(park.children[park.children.length - 1] as THREE.Mesh);
    add('upperDeck', ribbon(up, D => [[upB(D) - 0.6, upTop(D)], [upB(D) - 0.6, roofY(D)]], [20, 20]), mat({ color: 0x3a4a44, roughness: 1 }));
    const rf = (D: number) => upF(D) - 2;
    add('roof', ribbon(up, D => [[rf(D), roofY(D) - 1.6], [rf(D), roofY(D)], [upB(D) + 1.5, roofY(D) + 1.5], [upB(D) + 1.5, roofY(D)], [rf(D), roofY(D) - 1.6]], [28, 40]), roofMat);
    // behind the deck: until the 2016-19 work a pitched roof over the ramps; since then open terraces
    if (year < 2016) add('roof', ribbon(up, D => [[upB(D), CONC + 9], [D + 1.5, CONC + 0.5], [D + 1.5, CONC - 0.5]], [28, 40]), roofMat);
    else {
      add('upperDeck', ribbon(up, D => [[upB(D), CONC], [D, CONC]], [20, 20]), mat({ map: T.concreteTexture('a', '#aaa598') }));
      add('upperDeck', ribbon(up, D => [[D - 0.3, CONC], [D - 0.3, CONC + 3.6]], [2, 3.6]), new THREE.MeshStandardMaterial({ color: 0x1f3a2c, transparent: true, opacity: 0.6, side: THREE.DoubleSide }), { cast: false });
    }
    // columns: roof posts every other bay standing in the upper seats, deck posts through the lower stand at each bay
    for (let i = 1; i < up.length - 1; i++) {
      const s = up[i], D = dist(s.a, s.b);
      if (i % 4 === 2) { const d1 = upF(D) + (upB(D) - upF(D)) * 0.5; post(s, d1, upY0 + (d1 - upF(D)) * 0.47, roofY(D) + 0.5, 0.4); }
      if (i % 2 === 0) { const d2 = upF(D) + 3; post(s, d2, 3.6 + d2 * LOW_RAKE, upY0 - 4, 0.5); post(s, Math.min(lowL(D), upB(D) - 4), lowTop(D) - 1, upTop(D) - 9, 0.5); }
    }
    for (const s of [up[0], up[up.length - 1]]) {
      const D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
      const P = (d: number, y: number) => V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y);
      const g = new THREE.BufferGeometry().setFromPoints([P(upF(D), upY0 - 6), P(upF(D), upY0), P(upB(D), upTop(D)), P(upF(D), upY0 - 6), P(upB(D), upTop(D)), P(upB(D), upTop(D) - 7), P(upB(D), CONC), P(upB(D), roofY(D)), P(upB(D) - 14, roofY(D))]);
      g.computeVertexNormals(); add('upperDeck', g, new THREE.MeshStandardMaterial({ color: 0x4a5a52, side: THREE.DoubleSide, roughness: 1 }));
    }
    // press box: hung under the upper-deck front until 1989, at the top of the deck since
    const behind = st.filter(s => s.t >= 0.44 && s.t <= 0.56);
    if (year >= 1989) {
      add('pressBox', ribbon(behind, D => [[upB(D) - 18, upTop(D) - 4], [upB(D) - 18, roofY(D) - 1], [upB(D), roofY(D) - 1]], [8, 10]), mat({ map: T.glassTexture(), roughness: 0.3 }));
      const suites = st.filter(s => s.t >= 0.12 && s.t <= 0.88);
      add('suites', ribbon(suites, D => [[upF(D) + 9, upY0 - 14], [upF(D) - 1, upY0 - 14], [upF(D) - 1, upY0 - 6]], [10, 7]), mat({ map: T.glassTexture(), roughness: 0.3 }));
    } else if (year >= 1928) {
      add('pressBox', ribbon(behind, D => [[upF(D) + 6, upY0 - 14], [upF(D) - 4, upY0 - 14], [upF(D) - 4, upY0 - 6], [upF(D) - 1.5, upY0 - 6]], [8, 7]), mat({ color: 0x33483d, roughness: 0.8 }));
    }
    // lights (1988): six banks standing on the rear edge of the roof, leaning forward over it
    if (year >= 1988) {
      const lamp = new THREE.MeshBasicMaterial({ map: T.lampTexture(), toneMapped: false });
      const banks: [number, number, number][] = [[0, 78, 62], [0, 201, 97], [0, 322, 84], [1, 49, 62], [1, 145, 80], [1, 278, 96]];
      for (const [side, at, len] of banks) {
        const pool = st.filter(s => side === 0 ? s.t < 0.42 : s.t > 0.58);
        const s = pool.reduce((a, b) => Math.abs(b.a[side === 0 ? 1 : 0] - at) < Math.abs(a.a[side === 0 ? 1 : 0] - at) ? b : a);
        const D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
        const g = new THREE.Group(); g.position.copy(V(s.a[0] + dir[0] * (upB(D) - 2), s.a[1] + dir[1] * (upB(D) - 2), roofY(D) + 1.5)); g.rotation.y = Math.atan2(-dir[0], dir[1]);
        const bank = new THREE.Mesh(new THREE.PlaneGeometry(len - 2, 13), lamp); bank.position.set(0, 25.6, 7.6); bank.rotation.x = 0.3; bank.name = 'lampBank';
        const frame = new THREE.Mesh(new THREE.BoxGeometry(len, 15, 1), mat({ color: 0xc9ccc8, metalness: 0.4, roughness: 0.6 })); frame.position.set(0, 25.5, 7); frame.rotation.x = 0.3;
        g.add(frame, bank);
        const legM = mat({ color: 0xc2c5c1, metalness: 0.4, roughness: 0.6 });
        for (let x = -len / 2 + 4; x <= len / 2 - 3; x += (len - 8) / 4) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.9, 27, 0.9), legM); leg.position.set(x, 13.5, 0); g.add(leg); const br = new THREE.Mesh(new THREE.BoxGeometry(0.6, 15, 0.6), legM); br.position.set(x, 22, 3.8); br.rotation.x = 0.62; g.add(br); }
        g.traverse(m => { if ((m as THREE.Mesh).isMesh) { m.userData.feature = 'lights'; m.castShadow = true; } });
        park.add(g);
      }
    }
  }
  if (cols.length) add('roof', mergeGeometries(cols)!, steel);

  // ---- dugouts: enlarged in 1978, moved about 28 ft down the lines in 2018 ------------------------
  {
    const [d0, d1] = year >= 2018 ? [72, 138] : year >= 1978 ? [44, 110] : [50, 96];
    const roofM = mat({ color: modern ? 0x2f5a45 : 0x39503f });
    for (const side of [0, 1]) {
      const run = st.filter(s => side === 0 ? (s.a[0] < 0 && s.a[1] >= d0 && s.a[1] <= d1) : (s.a[1] < 0 && s.a[0] >= d0 && s.a[0] <= d1));
      if (run.length < 2) continue;
      add('dugouts', ribbon(run, () => [[-1.5, 3.2], [-1.5, 4.3], [9, 4.6], [9, 3.4]], [10, 10]), roofM);
      add('dugouts', ribbon(run, () => [[-0.2, 0.05], [8.5, 0.05], [8.5, 3.4]], [10, 10], true), dark, { cast: false });
    }
  }

  // ---- marquee (1934) ----------------------------------------------------------------------------
  if (year >= 1934) {
    const g = marquee(year, steel); g.position.copy(V(-162, -162, 0)); g.rotation.y = -Math.PI / 4; // on the chord of the corner, facing Clark & Addison
    park.add(g);
  } else {
    // before the marquee: a sign along the top of the stand at the corner
    const sign = box('facade', 60, 4, 0.6, V(-160, -160, CONC + 3), -Math.PI / 4, mat({ map: T.signTexture('CHICAGO NATIONAL LEAGUE BASEBALL CLUB'), roughness: 0.8 })); void sign;
  }
  void brickM;
  return park;
}

/** Infield furniture shared by every era: mound, rubber, bases, plate. */
export function diamond(g: THREE.Group, modern: boolean) {
  const chalk = mat({ color: 0xf4f2ea });
  const add = (geo: THREE.BufferGeometry, m: THREE.Material) => { const x = new THREE.Mesh(geo, m); x.userData.feature = 'field'; x.receiveShadow = true; g.add(x); return x; };
  const mound = add(new THREE.SphereGeometry(18, 32, 8, 0, Math.PI * 2, 0, 0.5), mat({ color: modern ? 0xa8744b : 0x9a7350 }));
  mound.scale.set(1, 0.42, 1); mound.position.copy(V(41.7, 41.7, -6.7));
  const rubber = add(new THREE.BoxGeometry(2, 0.15, 0.5), chalk); rubber.position.copy(V(42.78, 42.78, 0.9)); rubber.rotation.y = Math.PI / 4;
  for (const [u, v] of [[89.4, 0.6], [90, 90], [0.6, 89.4]] as P2[]) { const b = add(new THREE.BoxGeometry(1.25, 0.25, 1.25), chalk); b.position.copy(V(u, v, 0.12)); }
  const plate = add(new THREE.CylinderGeometry(1, 1, 0.06, 5), chalk); plate.position.copy(V(0.5, 0.5, 0.04)); plate.rotation.y = Math.PI * 0.75; plate.scale.set(1, 1, 0.9);
}

export type Adder = (feature: string, geo: THREE.BufferGeometry, material: THREE.Material, opts?: { cast?: boolean; receive?: boolean }) => THREE.Mesh;
/** A simple bank of bench seats between a front line and a back line. */
export function bank(add: Adder, feature: string, front: P2[], back: P2[], y0: number, y1: number, bench: THREE.Material, wallM: THREE.Material, wallTop = 0) {
  const stn: Station[] = front.map((a, i) => ({ a, b: back[i], t: i / (front.length - 1) }));
  add(feature, ribbon(stn, D => [[0, 0], [0, y0 + 3.5], [0.4, y0 + 3.5], [0.4, y0], [5, y0], [D - 1, y1]], [10, 2.2]), bench);
  add(feature, ribbon(stn, D => [[D - 1, y1], [D - 1, Math.max(y1 + 1, wallTop)], [D, Math.max(y1 + 1, wallTop)], [D, 0]], [24, 11.5]), wallM);
  for (const s of [stn[0], stn[stn.length - 1]]) {
    const D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
    const P = (d: number, y: number) => V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y);
    const g = new THREE.BufferGeometry().setFromPoints([P(0, 0), P(5, y0), P(D, y1), P(0, 0), P(D, y1), P(D, 0)]);
    g.computeVertexNormals(); add(feature, g, new THREE.MeshStandardMaterial({ color: 0x6b655c, side: THREE.DoubleSide, roughness: 1 }));
  }
}

/** 1923-1936: brick street walls, two steel bleachers, and the scoreboard at field level in the centre-field corner. */
function oldOutfield(park: THREE.Group, year: number, o: ParkOpts, add: Adder) {
  const brick = mat({ map: rep(T.brickTexture('old'), 1, 1) });
  const bench = mat({ map: T.benchTexture('#8a7a62', '#9b968a') });
  const WALLH = 11.5;
  const line = (f: (t: number) => P2, a: number, b: number, n = 12): P2[] => Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * i / n));
  const wallAlong = (pts: P2[], out: P2) => add('streetWall', ribbon(pts.map((a, i) => ({ a, b: [a[0] + out[0] * 1.4, a[1] + out[1] * 1.4] as P2, t: i / (pts.length - 1) })), () => [[0, 0], [0, WALLH], [1.4, WALLH], [1.4, 0]], [24, 11.5]), brick);
  const corner: P2 = [SHE(336), 336]; // where the two street walls meet
  wallAlong(line(u => [u, WAV(u)], -6, corner[0]), [0.084, 1]);
  wallAlong(line(v => [SHE(v), v], -6, WAV(corner[0])), [1, -0.07]);
  const [l0, l1] = lfBleacherRange(year);
  bank(add, 'oldBleachers', line(u => [u, WAV(u, BL_DEPTH)], l0, l1), line(u => [u, WAV(u, 1)], l0, l1), 3.5, 17, bench, brick, WALLH);
  bank(add, 'oldBleachers', line(v => [SHE(v, BL_DEPTH), v], RF_BLEACHER[1], RF_BLEACHER[0]), line(v => [SHE(v, 1), v], RF_BLEACHER[1], RF_BLEACHER[0]), 3.5, 17, bench, brick, WALLH);
  // low fences closing the field between the stands and the board
  const fence = mat({ color: 0x2d4a3a, roughness: 1 });
  const seg = (a: P2, b: P2, h: number) => { const L = dist(a, b), m = add('streetWall', new THREE.BoxGeometry(L, h, 0.5), fence); m.position.copy(V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, h / 2)); m.rotation.y = Math.atan2(b[1] - a[1], b[0] - a[0]); };
  seg([l1, WAV(l1, BL_DEPTH)], OLD_BOARD[0], 8); seg(OLD_BOARD[1], [SHE(RF_BLEACHER[1], BL_DEPTH), RF_BLEACHER[1]], 8);
  seg([SHE(RF_BLEACHER[0], BL_DEPTH), RF_BLEACHER[0]], [SHE(RF_BLEACHER[0]), RF_BLEACHER[0]], 8);
  if (l0 > 0) seg([l0, WAV(l0)], [l0, WAV(l0, BL_DEPTH)], 8);
  // scoreboard: green, at field level, facing the plate (size not documented)
  const c = lerp2(OLD_BOARD[0], OLD_BOARD[1], 0.5), w = dist(OLD_BOARD[0], OLD_BOARD[1]);
  const g = new THREE.Group(); g.position.copy(V(c[0] + 2, c[1] + 2, 0)); g.rotation.y = Math.atan2(-c[0], c[1]) + Math.PI;
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, 30, 4), mat({ color: 0x1f4a36 })); body.position.set(0, 15, -2.1);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, 30), mat({ map: T.oldBoardTexture(o.home, o.vis) })); face.position.set(0, 15, 0);
  g.add(body, face);
  if (year >= 1934) { const cl = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 1, 32), mat({ color: 0xf2efe4 })); cl.rotation.x = Math.PI / 2; cl.position.set(0, 35, -2); g.add(cl); }
  g.traverse(m => { if ((m as THREE.Mesh).isMesh) { m.userData.feature = 'oldScoreboard'; m.castShadow = true; } });
  park.add(g);
  const pole = add('oldScoreboard', new THREE.CylinderGeometry(0.4, 0.6, 80, 8), mat({ color: 0xf2efe4 })); pole.position.copy(V(c[0] + 14, c[1] + 14, 40));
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
  const f = new THREE.Mesh(fg, mat({ map: T.marqueeTexture(year), roughness: 0.5 })); f.position.set(0, 19, 0.03);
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
export const VIEWS: Record<string, { label: string; pos: [number, number, number]; look: [number, number, number] }> = {
  aerial: { label: 'Aerial', pos: [-470, -470, 560], look: [120, 120, 0] },
  upper: { label: 'Upper deck', pos: [-112, -112, 68], look: [160, 160, 0] },
  plate: { label: 'Home plate', pos: [-17, -17, 5.6], look: [200, 200, 22] },
  bleachers: { label: 'Bleachers', pos: [150, 352, 30], look: [40, 30, 0] },
  marquee: { label: 'Marquee', pos: [-262, -262, 7], look: [-161, -161, 27] },
  waveland: { label: 'Rooftops', pos: [150, 478, 64], look: [120, 130, 0] },
};
export { dist, lerp };
