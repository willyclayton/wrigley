import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { P2, Station, V, densify, dist, flatPoly, lerp, lerp2, ribbon, smooth, wallsOf } from './geom';
import * as T from './textures';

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
  const arc = smooth([[98, 337], [250, 302], [283, 286], [311, 261], [329, 229], [336, 192], [339, 96]], 5).slice(5, 26);
  return [[0, 355], [87, 346], [98, 337], ...arc, [339, 96], [352, 83], [353, 0]];
}

/** Street-side edge of the bleachers for a season: original line (1937), widened (2006), rebuilt further out (2015). */
function bleacherOuter(year: number) {
  const W0 = year >= 2015 ? 399 : year >= 2006 ? 391 : 383;
  const S0 = year >= 2015 ? 392 : year >= 2006 ? 381 : 373;
  return (p: P2, dir: P2): P2 => {
    // intersect ray p + t*dir with Waveland line v = W0 - 0.084u and Sheffield line u = S0 + 0.07v
    const tW = dir[1] + 0.084 * dir[0] > 1e-3 ? (W0 - 0.084 * p[0] - p[1]) / (dir[1] + 0.084 * dir[0]) : Infinity;
    const tS = dir[0] - 0.07 * dir[1] > 1e-3 ? (S0 + 0.07 * p[1] - p[0]) / (dir[0] - 0.07 * dir[1]) : Infinity;
    const t = Math.min(tW, tS);
    return [p[0] + dir[0] * t, p[1] + dir[1] * t];
  };
}

export function bleacherStations(year: number): Station[] {
  const wall = densify(wallLine(), 14), outer = bleacherOuter(year);
  return wall.map((p, i) => {
    // outward direction swings from "toward Waveland" in left field to "toward Sheffield" in right
    const ang = Math.atan2(p[1], p[0]);
    const k = THREE.MathUtils.smoothstep(ang, 0.62, 0.86); // 0 in right field, 1 in left
    const a = lerp(0.07, Math.PI / 2 + 0.084, k);
    const dir: P2 = [Math.cos(a), Math.sin(a)];
    return { a: p, b: outer(p, dir), t: i / (wall.length - 1) };
  });
}

export function fieldOutline(): P2[] {
  const st = standStations().map(s => s.a);
  return [...st, ...wallLine().slice().reverse()];
}

// ---------------------------------------------------------------------------------------------

const mat = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, ...o });
function rep(t: THREE.Texture, x: number, y: number) { const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c; }

export function buildPark(year: number, o: ParkOpts): THREE.Group {
  const park = new THREE.Group(); park.name = 'park-' + year;
  const add = (feature: string, geo: THREE.BufferGeometry, material: THREE.Material, opts: { cast?: boolean; receive?: boolean } = {}) => {
    const m = new THREE.Mesh(geo, material); m.userData.feature = feature;
    m.castShadow = opts.cast ?? true; m.receiveShadow = opts.receive ?? true; park.add(m); return m;
  };
  const box = (feature: string, w: number, h: number, d: number, at: THREE.Vector3, rotY: number, material: THREE.Material) => {
    const m = add(feature, new THREE.BoxGeometry(w, h, d), material); m.position.copy(at); m.rotation.y = rotY; return m;
  };

  const modern = year >= 1990;
  const steel = mat({ color: year >= 1960 ? 0x2f5a45 : 0x2c4a3a, roughness: 0.6, metalness: 0.3 });
  const concrete = mat({ map: T.concreteTexture('a', '#b8b3a7') });
  const dark = mat({ color: 0x1b1f22, roughness: 1 });
  const brick = mat({ map: rep(T.brickTexture('red'), 1, 1) });

  // ---- field ----------------------------------------------------------------------------------
  const outline = fieldOutline();
  const fg = flatPoly(outline, 0, T.FIELD_SPAN, [T.FIELD_MIN, T.FIELD_MIN]);
  add('field', fg, mat({ map: T.fieldTexture(year, outline), roughness: 1 }), { cast: false });
  const chalk = mat({ color: 0xf4f2ea });
  const mound = add('field', new THREE.SphereGeometry(18, 32, 8, 0, Math.PI * 2, 0, 0.5), mat({ color: modern ? 0xa8744b : 0x9a7350 }), { cast: false });
  mound.scale.set(1, 0.42, 1); mound.position.copy(V(41.7, 41.7, -6.7));
  box('field', 2, 0.15, 0.5, V(42.78, 42.78, 0.9), Math.PI / 4, chalk);
  for (const [u, v] of [[89.4, 0.6], [90, 90], [0.6, 89.4]] as P2[]) box('field', 1.25, 0.25, 1.25, V(u, v, 0.12), 0, chalk);
  const plate = add('field', new THREE.CylinderGeometry(1, 1, 0.06, 5), chalk, { cast: false }); plate.position.copy(V(0.5, 0.5, 0.04)); plate.rotation.y = Math.PI * 0.75; plate.scale.set(1, 1, 0.9);

  // ---- outfield wall, ivy, bleachers -----------------------------------------------------------
  const bl = bleacherStations(year);
  const cornerH = (s: Station) => (s.a[1] > 340 && s.a[0] < 92) || (s.a[0] > 345 && s.a[1] < 90) ? 15 : 11.5;
  const ivyCover = year <= 1937 ? 0 : year === 1938 ? 0.42 : year < 1941 ? 0.7 : 1;
  const ivy = T.ivyTexture(ivyCover);
  add('wall', ribbon(bl, (D, s) => [[0, 0], [0, cornerH(s)], [1.2, cornerH(s)]], [24, 11.5]), mat({ map: ivy, roughness: 1 }));
  if (ivyCover > 0.8) { // leafy bulk standing proud of the brick
    add('wall', ribbon(bl, (D, s) => [[-0.9, 0.3], [-1.3, cornerH(s) * 0.5], [-0.7, cornerH(s) - 0.4]], [24, 11.5]), mat({ map: ivy, roughness: 1 }), { cast: false });
  }
  if (year >= 1970) {
    add('basket', ribbon(bl, (D, s) => [[0, cornerH(s) - 1.6], [-3.2, cornerH(s) + 1.2]], [1, 1]),
      new THREE.MeshStandardMaterial({ color: 0x25473a, transparent: true, opacity: 0.55, side: THREE.DoubleSide, roughness: 0.6 }), { cast: false });
  }
  const rake = year >= 2006 ? 0.46 : 0.42;
  const topOf = (D: number, s: Station) => cornerH(s) + 0.8 + Math.max(0, D - 5) * rake;
  // center field: seats in 1938, closed for a batter's background from 1952
  const isEye = (s: Station) => year >= 1952 && s.a[0] > 262 && s.a[0] < 322 && s.a[1] > 240;
  const benchGreen = T.benchTexture(modern ? '#2f6a4c' : '#35553f', '#8c8a80');
  const groups: [string, Station[][], THREE.Material][] = [
    ['bleachers', splitRuns(bl, s => !isEye(s)), mat({ map: benchGreen })],
    ['battersEye', splitRuns(bl, isEye), mat({ color: 0x173524, roughness: 1 })],
  ];
  for (const [feat, runs, m] of groups) for (const run of runs)
    add(feat, ribbon(run, (D, s) => [[1.2, cornerH(s) + 0.8], [D - 4, topOf(D, s)]], [10, 2.6]), m);
  // street-side wall, back rail and the brick return under the stands
  const outerMat = mat({ map: rep(T.brickTexture(year >= 2015 ? 'red' : 'old'), 1, 1) });
  add('bleachers', ribbon(bl, (D, s) => [[D - 4, topOf(D, s)], [D - 4, topOf(D, s) + 3.5], [D, topOf(D, s) + 3.5], [D, 0]], [24, 11.5]), outerMat);
  // end caps at the foul poles so the section reads as solid
  for (const s of [bl[0], bl[bl.length - 1]]) {
    const D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
    const prof: P2[] = [[0, 0], [0, cornerH(s) + 0.8], [D - 4, topOf(D, s) + 3.5], [D, topOf(D, s) + 3.5], [D, 0]];
    const pts = prof.map(p => V(s.a[0] + dir[0] * p[0], s.a[1] + dir[1] * p[0], p[1]));
    const g = new THREE.BufferGeometry().setFromPoints([pts[0], pts[1], pts[2], pts[0], pts[2], pts[4], pts[2], pts[3], pts[4]]);
    g.computeVertexNormals(); add('bleachers', g, new THREE.MeshStandardMaterial({ color: 0x7a4a3a, side: THREE.DoubleSide, roughness: 1 }));
  }

  // ---- scoreboard ------------------------------------------------------------------------------
  {
    const c: P2 = [357, 307], n: P2 = [-0.76, -0.65]; // face normal, toward home
    const rot = Math.atan2(n[0], -n[1]) + Math.PI; // box +z faces along the normal
    const sb = new THREE.Group(); sb.position.copy(V(c[0], c[1], 0)); sb.rotation.y = Math.atan2(n[0], -n[1]);
    const bodyCol = year >= 1944 ? 0x1f4a36 : 0x6a3b2b;
    const body = new THREE.Mesh(new THREE.BoxGeometry(75, 27, 9), mat({ color: bodyCol })); body.position.set(0, 68.5, -4.5);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(75, 27), mat({ map: T.scoreboardTexture(year, o.home, o.vis) })); face.position.set(0, 68.5, 0.06);
    sb.add(body, face);
    for (const x of [-30, -10, 10, 30]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(1.6, 56, 1.6), steel); leg.position.set(x, 28, -5); sb.add(leg); }
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 36, 8), chalk); mast.position.set(0, 100, -4.5);
    const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 44, 6), chalk); yard.rotation.z = Math.PI / 2; yard.position.set(0, 104, -4.5);
    sb.add(mast, yard);
    const flagCols = [0x1d3f8f, 0xb3162c, 0xf2efe4, 0x1c2a4a, 0xb01224, 0x20242e];
    flagCols.forEach((col, i) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 2.6), new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide })); f.position.set(-19 + i * 7.6 + 2.3, 101.5 - (i % 3) * 3.2, -4.5); sb.add(f); });
    if (year >= 1982) { const msg = new THREE.Mesh(new THREE.BoxGeometry(75, 4.5, 2), mat({ color: 0x14110d })); msg.position.set(0, 52.4, -1); sb.add(msg); }
    sb.traverse(m => { if ((m as THREE.Mesh).isMesh) { m.userData.feature = 'scoreboard'; m.castShadow = true; } });
    if (year >= 1941) {
      const clock = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 1.2, 40), mat({ color: bodyCol })); clock.rotation.x = Math.PI / 2; clock.position.set(0, 87.2, -1.5);
      const dial = new THREE.Mesh(new THREE.RingGeometry(3.9, 4.4, 40), chalk); dial.position.set(0, 87.2, -0.85);
      const h1 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.4, 0.1), chalk); h1.position.set(0.7, 88.3, -0.84); h1.rotation.z = -0.55;
      const h2 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.3, 0.1), chalk); h2.position.set(-0.6, 86.5, -0.84); h2.rotation.z = -0.55 + Math.PI * 0.6;
      for (const m of [clock, dial, h1, h2]) { m.userData.feature = 'clock'; sb.add(m); }
    }
    void rot; park.add(sb);
  }

  // ---- video boards (2015) ----------------------------------------------------------------------
  if (year >= 2015) {
    const board = (feat: string, a: P2, b: P2, h: number, y0: number, kind: 'lf' | 'rf') => {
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
    board('videoLF', [133, 380], [227, 371], 42, 46, 'lf');
    board('videoRF', [379, 80], [374, 13], 36, 44, 'rf');
  }

  // ---- foul poles ------------------------------------------------------------------------------
  for (const [u, v] of [[-0.5, 355.5], [353.5, -0.5]] as P2[]) {
    const pole = add('foulPoles', new THREE.CylinderGeometry(0.35, 0.45, 45, 10), mat({ color: 0xf2c230, roughness: 0.5 })); pole.position.copy(V(u, v, 22.5));
    const scr = add('foulPoles', new THREE.PlaneGeometry(2.2, 28), new THREE.MeshStandardMaterial({ color: 0xf2c230, side: THREE.DoubleSide, transparent: true, opacity: 0.55 }), { cast: false });
    scr.position.copy(V(u + (u < 10 ? 0 : 1.2), v + (u < 10 ? 1.2 : 0), 30)); scr.rotation.y = u < 10 ? Math.PI / 2 : 0;
  }

  // ---- grandstand ------------------------------------------------------------------------------
  const st = standStations();
  const lowL = (D: number) => Math.min(120, D * 0.68), lowTop = (D: number) => 3.6 + lowL(D) * 0.205;
  const upF = (D: number) => D * 0.47, upB = (D: number) => D - 7;
  const upY0 = 37, upTop = (D: number) => upY0 + (upB(D) - upF(D) - 2) * 0.52, roofY = (D: number) => upTop(D) + 13;
  const seatLo = T.seatTexture(modern ? '#2e6b4a' : '#3b5c44', modern ? '#8f8d84' : '#77746a');
  const seatUp = T.seatTexture(modern ? '#2e6b4a' : '#3b5c44', modern ? '#9a988e' : '#7d7a70');
  add('lowerDeck', ribbon(st, D => [[0, 0], [0, 3.6]], [24, 11.5]), mat({ map: rep(T.brickTexture('red'), 1, 1) }));
  add('lowerDeck', ribbon(st, D => [[0, 3.6], [lowL(D), lowTop(D)]], [18, 2.75]), mat({ map: seatLo }));
  add('lowerDeck', ribbon(st, D => [[lowL(D), lowTop(D)], [lowL(D), upY0 - 2], [D, upY0 - 2]], [20, 20]), dark, { cast: false });
  // exterior wall and gates
  const facH = (D: number) => (year >= 1927 ? roofY(D) - 3 : lowTop(D) + 16);
  add('facade', ribbon(st, D => [[D, facH(D)], [D, 0]], [26, 9999]), mat({ map: T.facadeTexture(year) })).geometry.attributes.uv && fixFacadeUV(park.children[park.children.length - 1] as THREE.Mesh);
  // grandstand ends (the cut faces beside the bleachers)
  for (const s of [st[0], st[st.length - 1]]) {
    const D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
    const P = (d: number, y: number) => V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y);
    const g = new THREE.BufferGeometry().setFromPoints([P(0, 0), P(0, 3.6), P(lowL(D), lowTop(D)), P(0, 0), P(lowL(D), lowTop(D)), P(lowL(D), 0), P(lowL(D), 0), P(lowL(D), upY0 - 2), P(D, upY0 - 2), P(lowL(D), 0), P(D, upY0 - 2), P(D, 0)]);
    g.computeVertexNormals(); add('lowerDeck', g, new THREE.MeshStandardMaterial({ color: 0xb5b0a3, side: THREE.DoubleSide, roughness: 1 }));
  }

  if (year >= 1927) {
    // upper deck: in 1927 only the third-base side existed
    const u0 = 0.045, u1 = year === 1927 ? 0.5 : 0.955;
    const up = st.filter(s => s.t >= u0 && s.t <= u1);
    add('upperDeck', ribbon(up, D => [[upF(D) - 1.5, upY0 - 5], [upF(D) - 1.5, upY0 + 2.6], [upF(D), upY0 + 2.6], [upF(D), upY0]], [20, 8]), mat({ color: modern ? 0x2f5a45 : 0x3a5a48, roughness: 0.7 }));
    add('upperDeck', ribbon(up, D => [[upF(D), upY0], [upB(D), upTop(D)]], [18, 2.75]), mat({ map: seatUp }));
    add('upperDeck', ribbon(up, D => [[upB(D), upTop(D)], [upB(D), roofY(D)]], [20, 20]), mat({ color: 0x3a4a44, roughness: 1 }));
    add('upperDeck', ribbon(up, D => [[upF(D) - 1.5, upY0 - 5], [D, upTop(D) - 9]], [20, 20], true), dark, { cast: false });
    const rf = (D: number) => upF(D) + 14;
    const roofMat = new THREE.MeshStandardMaterial({ map: T.roofTexture(modern ? '#8e9188' : '#6c6f68'), roughness: 0.85, side: THREE.DoubleSide });
    add('roof', ribbon(up, D => [[rf(D), roofY(D) - 1.2], [rf(D), roofY(D)], [D + 2, roofY(D) + 2.5], [D + 2, roofY(D) + 1.3], [rf(D), roofY(D) - 1.2]], [28, 40]), roofMat);
    // columns: roof posts at the upper deck, and the posts through the lower stands that fans still peer around
    const colGeo: THREE.BufferGeometry[] = [];
    for (let i = 2; i < up.length - 1; i += 3) {
      const s = up[i], D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
      const d1 = rf(D) + 8, yb = upY0 + (d1 - upF(D)) * 0.52, h1 = roofY(D) - yb;
      const c1 = new THREE.CylinderGeometry(0.45, 0.45, h1, 6); c1.translate(s.a[0] + dir[0] * d1, yb + h1 / 2, -(s.a[1] + dir[1] * d1)); colGeo.push(c1);
      const d2 = upF(D) + 7, yl = 3.6 + d2 * 0.205, h2 = upY0 - 3 - yl;
      const c2 = new THREE.CylinderGeometry(0.5, 0.5, h2, 6); c2.translate(s.a[0] + dir[0] * d2, yl + h2 / 2, -(s.a[1] + dir[1] * d2)); colGeo.push(c2);
    }
    add('roof', mergeGeometries(colGeo)!, steel);
    // end caps of the upper deck
    for (const s of [up[0], up[up.length - 1]]) {
      const D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
      const P = (d: number, y: number) => V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y);
      const g = new THREE.BufferGeometry().setFromPoints([P(upF(D), upY0 - 5), P(upF(D), upY0), P(upB(D), upTop(D)), P(upF(D), upY0 - 5), P(upB(D), upTop(D)), P(D, upTop(D) - 9), P(upB(D), upTop(D)), P(D, upTop(D)), P(D, upTop(D) - 9)]);
      g.computeVertexNormals(); add('upperDeck', g, new THREE.MeshStandardMaterial({ color: 0x4a5a52, side: THREE.DoubleSide, roughness: 1 }));
    }
    // press box: hung from the upper deck front until 1989, at the top of the deck since
    const behind = st.filter(s => s.t >= 0.44 && s.t <= 0.56);
    if (year >= 1989) {
      add('pressBox', ribbon(behind, D => [[upB(D) - 22, upTop(D) - 2], [upB(D) - 22, roofY(D) - 1.5], [upB(D), roofY(D) - 1.5]], [8, 10]), mat({ map: T.glassTexture(), roughness: 0.3 }));
      const suites = st.filter(s => s.t >= 0.12 && s.t <= 0.88);
      add('suites', ribbon(suites, D => [[upF(D) + 9, upY0 - 12], [upF(D) - 1, upY0 - 12], [upF(D) - 1, upY0 - 5]], [10, 7]), mat({ map: T.glassTexture(), roughness: 0.3 }));
    } else {
      add('pressBox', ribbon(behind, D => [[upF(D) + 6, upY0 - 12], [upF(D) - 4, upY0 - 12], [upF(D) - 4, upY0 - 5], [upF(D) - 1.5, upY0 - 5]], [8, 7]), mat({ color: 0x33483d, roughness: 0.8 }));
    }
    // lights (1988): three banks on each side of the roof
    if (year >= 1988) {
      const lamp = new THREE.MeshBasicMaterial({ map: T.lampTexture(), toneMapped: false });
      for (const t of [0.14, 0.26, 0.38, 0.62, 0.74, 0.86]) {
        const s = st.reduce((a, b) => Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a);
        const D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
        const p = V(s.a[0] + dir[0] * (rf(D) + 3), s.a[1] + dir[1] * (rf(D) + 3), roofY(D));
        const g = new THREE.Group(); g.position.copy(p); g.rotation.y = Math.atan2(-dir[0], dir[1]);
        const bank = new THREE.Mesh(new THREE.PlaneGeometry(58, 20), lamp); bank.position.set(0, 30.1, 0.62); bank.rotation.x = 0.2; bank.name = 'lampBank';
        const frame = new THREE.Mesh(new THREE.BoxGeometry(60, 22, 1), mat({ color: 0x3b3f40, metalness: 0.4, roughness: 0.6 })); frame.position.set(0, 30, 0); frame.rotation.x = 0.2;
        g.add(frame, bank);
        for (const x of [-26, -9, 9, 26]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.9, 21, 0.9), steel); leg.position.set(x, 10, 1.5); g.add(leg); const br = new THREE.Mesh(new THREE.BoxGeometry(0.6, 24, 0.6), steel); br.position.set(x, 10, 7); br.rotation.x = 0.52; g.add(br); }
        g.traverse(m => { if ((m as THREE.Mesh).isMesh) { m.userData.feature = 'lights'; m.castShadow = true; } });
        park.add(g);
      }
    }
  }

  // ---- dugouts ---------------------------------------------------------------------------------
  {
    const [d0, d1] = year >= 2018 ? [72, 138] : [18, 78];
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
    const g = new THREE.Group(); g.position.copy(V(-161, -161, 0)); g.rotation.y = -Math.PI / 4; // faces Clark & Addison
    const mm = mat({ map: T.marqueeTexture(year), roughness: 0.55 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(34, 15, 2.4), mat({ color: year >= 1965 ? 0x9c1c25 : 0x285e54 })); body.position.set(0, 27, 0);
    const f1 = new THREE.Mesh(new THREE.PlaneGeometry(33, 14), mm); f1.position.set(0, 27, 1.25);
    g.add(body, f1);
    for (const x of [-14, 14]) { const rod = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 7), steel); rod.position.set(x, 30, -3.5); g.add(rod); }
    g.traverse(m => { if ((m as THREE.Mesh).isMesh) { m.userData.feature = 'marquee'; m.castShadow = true; } });
    park.add(g);
  }

  return park;
}

/** Facade texture is one bay wide and exactly one wall tall. */
function fixFacadeUV(m: THREE.Mesh) {
  const uv = m.geometry.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setY(i, i % 2 === 0 ? 1 : 0);
  uv.needsUpdate = true;
}

function splitRuns(st: Station[], keep: (s: Station) => boolean): Station[][] {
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
