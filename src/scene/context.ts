import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { P2, V, dist, flatPoly, hash, pointInPoly, wallsOf } from './geom';
import * as T from './textures';
import { FEATURES } from '../data/features';
import { smooth } from './geom';

/** Chicago's grid in field coordinates: unit vectors for grid east and grid north. */
const GE: P2 = [0.9964, -0.0842], GN: P2 = [0.0842, 0.9964];
/** Rectangle on the street grid: (u,v) is its south-west corner, w runs east, d runs north. */
const gridRect = (u: number, v: number, w: number, d: number): P2[] => [
  [u, v], [u + GE[0] * w, v + GE[1] * w], [u + GE[0] * w + GN[0] * d, v + GE[1] * w + GN[1] * d], [u + GN[0] * d, v + GN[1] * d],
];

/** First year each present-day building is drawn, where research gave a date (research/neighborhood.md). */
const BUILT: Record<number, number> = {
  1265761908: 1923, // caretaker's house
  210328543: 1915, // Engine Co. 78 firehouse
  31136054: 1941, // tavern on the Waveland/Sheffield corner (a stand before that)
  210328639: 2005, // 1044 W Waveland, purpose-built rooftop building (1999-2010)
  424621447: 2018, 445947686: 2018, 445947685: 2018, 1265638381: 2023, 210331414: 1900,
};
const SKIP = new Set([1161285297]); // mapped as building=no
/** Storey counts read from photographs where the map has none. */
const STOREYS: Record<number, number> = { 210329839: 3, 210329869: 3, 31136054: 2 };

interface Lost { feature: string; from: number; to: number; p: P2[]; storeys: number; roof?: 'hip' | 'flat'; color: number; }
/** Buildings that stood near the park and are gone, or stood before today's replaced them. */
const LOST: Lost[] = [
  { feature: 'seminary', from: 1893, to: 1914, p: [[73, 342], [136, 336], [132, 294], [69, 300]], storeys: 3.5, roof: 'hip', color: 0x8a4a3a },
  { feature: 'seminary', from: 1892, to: 1914, p: [[252, 339], [321, 333], [318, 303], [250, 309]], storeys: 2.2, roof: 'hip', color: 0x6e4638 },
  // 3627, 3631 and 3633 N Sheffield, three-flats demolished 2025-26
  ...[8, 35, 62].map((v, i): Lost => ({ feature: 'sheffieldFlats', from: 1905, to: 2024, p: gridRect(453 + 0.0845 * v, v, 90, 25), storeys: 3, color: [0x9a5a44, 0xa56a4f, 0x8a4f3c][i] })),
  // south side of Addison before the 2016 clearance: low shops, a garage and flats
  ...[[40, 38, 70, 1], [78, 30, 90, 2], [108, 44, 64, 1], [152, 26, 100, 3], [178, 40, 80, 2], [218, 34, 60, 1], [252, 44, 96, 3]].map(([u, w, d, st], i): Lost =>
    ({ feature: 'addisonRow', from: 1914, to: 2015, p: gridRect(u - GN[0] * d, -297 - 0.0845 * u - GN[1] * d, w, d), storeys: st, color: [0xa39480, 0x8f6b55, 0x9a5a44, 0xb08a68, 0x7d5544, 0xa56a4f, 0x8a4f3c][i] })),
  { feature: 'addisonRow', from: 1923, to: 2015, p: gridRect(70, -478, 96, 70), storeys: 5.5, color: 0x8b5a46 }, // storage warehouse seen in 1951
  { feature: 'gasStation', from: 1930, to: 1975, p: gridRect(305, -372, 46, 26), storeys: 1, color: 0xe4e0d6 }, // Addison/Sheffield, seen 1951
  { feature: 'addisonRow', from: 1914, to: 1929, p: gridRect(300, -392, 40, 70), storeys: 2, color: 0x8f6b55 },
  { feature: 'addisonRow', from: 1976, to: 2015, p: gridRect(300, -392, 40, 70), storeys: 1, color: 0xa39480 },
  { feature: 'gasStation', from: 1930, to: 1975, p: gridRect(500, 418, 64, 30), storeys: 1, color: 0xe8e4da }, // Waveland/Sheffield, seen 1951
  { feature: 'cornerStand', from: 1933, to: 1940, p: gridRect(470, 288, 26, 30), storeys: 0.8, color: 0xc9c2b0 },
  { feature: 'frameHouse', from: 1890, to: 2004, p: [[-67, 505], [-50, 504], [-53, 468], [-70, 469]], storeys: 1.8, roof: 'hip', color: 0xc8c0ae },
  { feature: 'pipeYard', from: 1890, to: 1929, p: gridRect(-455, -160, 28, 110), storeys: 1, color: 0x77695a },
  { feature: 'pipeYard', from: 1890, to: 1929, p: gridRect(-410, -150, 26, 100), storeys: 1, color: 0x77695a },
  { feature: 'mcdonalds', from: 1980, to: 2015, p: gridRect(-440, -135, 52, 86), storeys: 1.2, color: 0xb9a88c },
  { feature: 'lotShops', from: 1965, to: 2004, p: gridRect(-372, 150, 30, 46), storeys: 1, color: 0xc7bfae },
  { feature: 'lotShops', from: 1965, to: 2004, p: gridRect(-400, 215, 34, 70), storeys: 1, color: 0xa7a59c },
];

/** Year the rooftop grandstand on each mapped roof is first drawn. Only 1050 W Waveland (1999) has a published year;
 *  the rest are spread across 1996-2006, by which time nearly every roof had been rebuilt in steel. */
const STAND_FROM: Record<number, number> = {
  451958286: 1999, 450948749: 1996, 451958287: 1998, 451958285: 2000, 450948750: 2005, 451958288: 2004, 451958289: 2002, 451958290: 2003, 451958291: 2001,
};

/** Centre-line of the Chicago & Evanston (Milwaukee Road) double track, from the 1894 Sanborn sheet. */
const TRACK: P2[] = [[-133, 1070], [-188, 424], [-221, 53], [-265, -38], [-373, -188], [-520, -330]];
const offsetLine = (p: P2[], o: number): P2[] => p.map((q, i) => {
  const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], L = dist(a, b) || 1;
  return [q[0] - (b[1] - a[1]) / L * o, q[1] + (b[0] - a[0]) / L * o] as P2;
});
const railsAlong = (line: P2[], gauge: number, out: THREE.BufferGeometry[], h = 0.35) => {
  for (const o of [-gauge / 2, gauge / 2]) {
    const l = offsetLine(line, o);
    for (let i = 0; i < l.length - 1; i++) {
      const a = l[i], b = l[i + 1], L = dist(a, b); if (L < 0.3) continue;
      const r = new THREE.BoxGeometry(L + 0.2, h, 0.35); r.rotateY(Math.atan2(b[1] - a[1], b[0] - a[0])); r.translate((a[0] + b[0]) / 2, h / 2 - 0.2, -(a[1] + b[1]) / 2); out.push(r);
    }
  }
};
const strip = (line: P2[], w: number, y: number): THREE.BufferGeometry[] => {
  const L = offsetLine(line, -w / 2), R = offsetLine(line, w / 2), out: THREE.BufferGeometry[] = [];
  for (let i = 0; i < line.length - 1; i++) out.push(flatPoly([L[i], L[i + 1], R[i + 1], R[i]], y));
  return out;
};

export interface ContextData {
  buildings: { id: number; name: string | null; levels: number; kind: string; p: P2[] }[];
  rooftops: { id: number; p: P2[] }[];
  roads: { id: number; name: string | null; kind: string; p: P2[] }[];
  rails: { id: number; kind: string; bridge: boolean; p: P2[] }[];
}

const cen = (p: P2[]): P2 => p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length] as P2, [0, 0] as P2);
const area = (p: P2[]) => Math.abs(p.reduce((a, q, i) => a + q[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * q[1], 0)) / 2;
/** Clark Street runs diagonally; this is its east curb line as u for a given v. */
const clarkU = (v: number) => -200 - (v + 210) * 0.472;

function classify(b: ContextData['buildings'][0]): string {
  const c = cen(b.p), n = b.name || '';
  if (/Caretaker/.test(n)) return 'caretaker';
  if (/Zachary/.test(n)) return 'hotel';
  if (/Gallagher/.test(n)) return 'gallagher';
  if (/Addison & Clark|DraftKings|Chick-fil-A/.test(n) || b.id === 445947685) return 'newBuild';
  // the triangle between the park and Clark Street was rail yard, then parking, until 2017
  if (c[0] < -228 && c[0] > clarkU(c[1]) - 10 && c[1] > -120 && c[1] < 400) return 'gallagher';
  if (c[0] < clarkU(c[1]) && c[0] > clarkU(c[1]) - 190 && c[1] > -190 && c[1] < 60 && b.levels >= 5) return 'hotel';
  if (b.levels >= 6) return 'newBuild';
  return 'blockOld';
}

const PALETTE_OLD = [0x9a5a44, 0x8a4f3c, 0xa56a4f, 0xb08a68, 0x7d5544, 0xa39480, 0x8f6b55];
const PALETTE_NEW = [0xb8b2a6, 0x8a8f94, 0xa89f90, 0x9aa3a8];

export function buildContext(data: ContextData, year: number): THREE.Group {
  const g = new THREE.Group(); g.name = 'context-' + year;
  const old = year < 1960;
  const add = (feature: string, geo: THREE.BufferGeometry, m: THREE.Material, cast = true) => {
    const mesh = new THREE.Mesh(geo, m); mesh.userData.feature = feature; mesh.castShadow = cast; mesh.receiveShadow = true; g.add(mesh); return mesh;
  };

  // ground
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(5200, 5200), new THREE.MeshStandardMaterial({ color: old ? 0x8d877a : 0x93928c, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.4; ground.receiveShadow = true; ground.userData.feature = 'streets'; g.add(ground);

  // streets
  const W: Record<string, number> = { secondary: 46, tertiary: 42, residential: 30, unclassified: 26, service: 14 };
  const roadGeo: THREE.BufferGeometry[] = [];
  for (const r of data.roads) {
    const w = (W[r.kind] ?? 20) / 2;
    for (let i = 0; i < r.p.length - 1; i++) {
      const a = r.p[i], b = r.p[i + 1], L = dist(a, b); if (L < 0.5) continue;
      const nx = -(b[1] - a[1]) / L * w, ny = (b[0] - a[0]) / L * w, ex = (b[0] - a[0]) / L * w * 0.5, ey = (b[1] - a[1]) / L * w * 0.5;
      roadGeo.push(flatPoly([[a[0] + nx - ex, a[1] + ny - ey], [b[0] + nx + ex, b[1] + ny + ey], [b[0] - nx + ex, b[1] - ny + ey], [a[0] - nx - ex, a[1] - ny - ey]], r.kind === 'service' ? -0.3 : -0.25));
    }
  }
  if (roadGeo.length) add('streets', mergeGeometries(roadGeo)!, new THREE.MeshStandardMaterial({ color: old ? 0x5f5a54 : 0x3f4245, roughness: 1 }), false);

  // buildings, bucketed by feature so each bucket can be picked and tier-colored
  const buckets = new Map<string, THREE.BufferGeometry[]>();
  const heights = new Map<number, number>();
  for (const b of data.buildings) {
    const feat = classify(b);
    if (SKIP.has(b.id) || (BUILT[b.id] ?? FEATURES[feat].from) > year) continue;
    if (b.p.length < 3) continue;
    const a = area(b.p);
    const lv = b.levels || STOREYS[b.id] || (a < 500 ? 1 : 2 + (hash(b.id) > 0.45 ? 1 : 0));
    const h = lv * 11.5 + 3; heights.set(b.id, h);
    const pal = feat === 'blockOld' || feat === 'caretaker' ? PALETTE_OLD : PALETTE_NEW;
    const col = new THREE.Color(pal[Math.floor(hash(b.id * 1.7) * pal.length)]);
    if (old) col.lerp(new THREE.Color(0x6e5a4e), 0.25);
    const walls = wallsOf(b.p, -0.4, h, [11, 11.5]);
    const roof = flatPoly(b.p, h, 30);
    const paint = (geo: THREE.BufferGeometry, c: THREE.Color) => { const n = geo.attributes.position.count, arr = new Float32Array(n * 3); for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; } geo.setAttribute('color', new THREE.BufferAttribute(arr, 3)); };
    paint(walls, col);
    // roofs sample a blank corner of the window tile so they stay plain
    paint(roof, new THREE.Color(0x4a4744)); const ruv = roof.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < ruv.count; i++) ruv.setXY(i, 0.05, 0.9);
    if (!buckets.has(feat)) buckets.set(feat, []);
    buckets.get(feat)!.push(walls, roof);
  }
  const hips: THREE.BufferGeometry[] = [];
  for (const l of LOST) {
    if (year < l.from || year > l.to || year < FEATURES[l.feature].from) continue;
    const h = l.storeys * 11.5 + 3, col = new THREE.Color(l.color); if (old) col.lerp(new THREE.Color(0x6e5a4e), 0.2);
    const walls = wallsOf(l.p, -0.4, h, [11, 11.5]), roof = flatPoly(l.p, h, 30);
    const paint = (geo: THREE.BufferGeometry, c: THREE.Color) => { const n = geo.attributes.position.count, arr = new Float32Array(n * 3); for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; } geo.setAttribute('color', new THREE.BufferAttribute(arr, 3)); };
    paint(walls, col); paint(roof, new THREE.Color(0x4a4744)); const ruv = roof.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < ruv.count; i++) ruv.setXY(i, 0.05, 0.9);
    if (!buckets.has(l.feature)) buckets.set(l.feature, []);
    buckets.get(l.feature)!.push(walls, roof);
    if (l.roof === 'hip') {
      const c = cen(l.p), w = dist(l.p[0], l.p[1]), d = dist(l.p[1], l.p[2]), rise = Math.min(w, d) * 0.42;
      const hip = new THREE.CylinderGeometry(0.1, Math.SQRT1_2 * 1.06, rise, 4, 1); hip.rotateY(Math.PI / 4); hip.scale(w, 1, d);
      hip.rotateY(Math.atan2(l.p[1][1] - l.p[0][1], l.p[1][0] - l.p[0][0])); hip.translate(c[0], h + rise / 2, -c[1]); hips.push(hip);
    }
  }
  if (hips.length) add('seminary', mergeGeometries(hips)!, new THREE.MeshStandardMaterial({ color: 0x3f3a37, roughness: 1 })).userData.feature = year <= 1914 ? 'seminary' : 'frameHouse';
  for (const [feat, geos] of buckets) {
    const tex = T.windowTexture(/^(hotel|gallagher|newBuild)$/.test(feat) ? 'new' : 'old');
    add(feat, mergeGeometries(geos)!, new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 0.92 }));
  }

  // rooftop grandstands on Waveland and Sheffield
  if (year >= FEATURES.rooftops.from) {
    const geos: THREE.BufferGeometry[] = [];
    const roofs = data.rooftops.filter(r => year >= (STAND_FROM[r.id] ?? 9999)).map(r => ({ p: r.p, base: -1 }));
    // the first two formal clubs, 3633 (1988) and 3627 N Sheffield (1993), on buildings since demolished
    for (const [v, from] of [[62, 1988], [8, 1993]]) if (year >= from && year <= 2024) roofs.push({ p: gridRect(463 + 0.0845 * v, v + 2, 60, 21), base: 37.5 });
    for (const r of roofs) {
      const c = cen(r.p); const host = data.buildings.find(b => pointInPoly(c, b.p));
      const base = r.base > 0 ? r.base : host ? heights.get(host.id) ?? 38 : 38;
      // seating steps up away from the park
      const away = Math.atan2(c[1] - 150, c[0] - 150), dir: P2 = [Math.cos(away), Math.sin(away)];
      const prj = r.p.map(p => p[0] * dir[0] + p[1] * dir[1]), lo = Math.min(...prj), hi = Math.max(...prj);
      const top = flatPoly(r.p, 0, 3); const pos = top.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) { const k = (r.p[i][0] * dir[0] + r.p[i][1] * dir[1] - lo) / Math.max(1, hi - lo); pos.setY(i, base + 3 + k * 13); }
      top.computeVertexNormals(); geos.push(top, wallsOf(r.p, base, base + 3, [6, 6]));
    }
    if (geos.length) add('rooftops', mergeGeometries(geos)!, new THREE.MeshStandardMaterial({ map: T.benchTexture('#3d4a52', '#7d8388'), roughness: 0.8, side: THREE.DoubleSide }));
  }

  // elevated railway east of Sheffield
  {
    const geos: THREE.BufferGeometry[] = [];
    for (const r of data.rails) {
      if (!r.bridge) continue;
      for (let i = 0; i < r.p.length - 1; i++) {
        const a = r.p[i], b = r.p[i + 1], L = dist(a, b); if (L < 1) continue;
        const deck = new THREE.BoxGeometry(L + 0.5, 2.2, 13); deck.rotateY(Math.atan2(b[1] - a[1], b[0] - a[0])); deck.translate((a[0] + b[0]) / 2, 21, -(a[1] + b[1]) / 2); geos.push(deck);
        if (L > 12) { const col = new THREE.BoxGeometry(1.4, 20, 1.4); col.translate(a[0], 10, -a[1]); geos.push(col); }
      }
    }
    if (geos.length) add('elevated', mergeGeometries(geos)!, new THREE.MeshStandardMaterial({ color: old ? 0x3d3a36 : 0x4b4f52, roughness: 0.8, metalness: 0.2 }));
  }

  // ---- west of the park: railroad, coal yard, parking, plaza ----
  const flat = (feature: string, p: P2[], color: number, y = -0.22) => add(feature, flatPoly(p, y, 40), new THREE.MeshStandardMaterial({ color, roughness: 1 }), false);
  const TRI: P2[] = [[-243, 24], [-212, 410], [-486, 434], [-312, 24]]; // between the tracks, Waveland and Clark
  const DEE: P2[] = [[-473, -58], [-322, -33], [-324, -192], [-483, -178]]; // west side of Clark at Addison

  // Chicago & Evanston / Milwaukee Road double track in Seminary Avenue, 1885 to about 1973
  if (year <= FEATURES.railroad.to!) {
    const line = smooth(TRACK.map(q => [q[0] - 14, q[1]] as P2), 6), rails: THREE.BufferGeometry[] = [], bed: THREE.BufferGeometry[] = [];
    for (const o of [-6.5, 6.5]) { const l = offsetLine(line, o); railsAlong(l, 4.71, rails); bed.push(...strip(l, 9, -0.24)); }
    add('railroad', mergeGeometries(bed)!, new THREE.MeshStandardMaterial({ color: 0x57504a, roughness: 1 }), false);
    add('railroad', mergeGeometries(rails)!, new THREE.MeshStandardMaterial({ color: 0x1d1c1b, roughness: 0.6, metalness: 0.4 }), false);
  }
  // streetcar tracks in Clark Street until September 1957
  if (year <= FEATURES.streetcar.to!) {
    const rails: THREE.BufferGeometry[] = [];
    for (const r of data.roads) if (r.name && /Clark/.test(r.name)) for (const o of [-5.2, 5.2]) railsAlong(offsetLine(r.p, o), 4.71, rails, 0.12);
    if (rails.length) add('streetcar', mergeGeometries(rails)!, new THREE.MeshStandardMaterial({ color: 0x2a2826, roughness: 0.5, metalness: 0.5 }), false);
  }

  if (year <= 1961) {
    // coal yard: open yard with sheds before 1920, five concrete silos and a tipple 1920-1961
    flat('coalYard', TRI.slice(0, 2).concat([[-395, 210], [-312, 24]]), 0x3b3733);
    const geos: THREE.BufferGeometry[] = [], darkGeos: THREE.BufferGeometry[] = [], roofGeos: THREE.BufferGeometry[] = [];
    const sheds = year < 1920 ? [[-300, 150, 30, 60, 16], [-325, 205, 34, 50, 14], [-290, 60, 22, 40, 12]] : [[-345, 230, 26, 40, 12]];
    for (const [u, v, w, d, h] of sheds) {
      const shed = new THREE.BoxGeometry(w, h, d); shed.translate(u, h / 2, -v); geos.push(shed);
      const roof = new THREE.CylinderGeometry(0.1, w * 0.74, 8, 4, 1); roof.rotateY(Math.PI / 4); roof.scale(1, 1, d / w); roof.translate(u, h + 4, -v); roofGeos.push(roof);
    }
    for (const [u, v, r] of year < 1920 ? [[-285, 105, 14], [-340, 150, 16], [-275, 225, 14], [-330, 255, 15]] : [[-282, 95, 12], [-275, 215, 13], [-318, 250, 12]]) {
      const pile = new THREE.ConeGeometry(r, r * 0.55, 14); pile.translate(u, r * 0.27, -v); darkGeos.push(pile);
    }
    if (year >= 1920) {
      const silos: THREE.BufferGeometry[] = [];
      for (const [u, v] of [[-316, 132], [-327, 156], [-338, 180], [-296, 143], [-307, 167]]) { const silo = new THREE.CylinderGeometry(11.5, 11.5, 64, 18); silo.translate(u, 32, -v); silos.push(silo); }
      const tip = new THREE.BoxGeometry(16, 76, 16); tip.translate(-300, 38, -116); silos.push(tip);
      const head = new THREE.BoxGeometry(46, 9, 14); head.rotateY(Math.atan2(24, -11) ); head.translate(-316, 69, -158); silos.push(head);
      add('coalYard', mergeGeometries(silos)!, new THREE.MeshStandardMaterial({ color: 0xcfc9bb, roughness: 0.95 }));
      // siding between the silos and the park
      const spur = smooth([[-262, 40], [-268, 110], [-266, 200], [-246, 290]] as P2[], 6), sr: THREE.BufferGeometry[] = []; railsAlong(spur, 4.71, sr); darkGeos.push(...sr);
      for (const t of [0.3, 0.42, 0.54]) { const q = spur[Math.floor(t * spur.length)]; const car = new THREE.BoxGeometry(9.5, 10, 38); car.translate(q[0], 6.5, -q[1]); roofGeos.push(car); }
      // board fence along Clark
      const fence: THREE.BufferGeometry[] = [];
      for (let v = 40; v < 250; v += 30) { const a: P2 = [clarkU(v) + 8, v], b: P2 = [clarkU(v + 30) + 8, v + 30], L = dist(a, b); const f = new THREE.BoxGeometry(L, 9, 0.5); f.rotateY(Math.atan2(b[1] - a[1], b[0] - a[0])); f.translate((a[0] + b[0]) / 2, 4.5, -(a[1] + b[1]) / 2); fence.push(f); }
      add('coalYard', mergeGeometries(fence)!, new THREE.MeshStandardMaterial({ color: 0x2e3d33, roughness: 1 }));
    }
    add('coalYard', mergeGeometries(geos)!, new THREE.MeshStandardMaterial({ color: 0x77695a, roughness: 1 }));
    add('coalYard', mergeGeometries(roofGeos)!, new THREE.MeshStandardMaterial({ color: 0x4d443b, roughness: 1 }));
    add('coalYard', mergeGeometries(darkGeos)!, new THREE.MeshStandardMaterial({ color: 0x1d1c1b, roughness: 1 }));
  } else if (year <= 2014) {
    flat('parking', TRI, 0x4a4b4c);
  } else if (year <= 2016) {
    flat('gallagher', TRI, 0x7b6a55); // excavated for the clubhouse and plaza works
  } else {
    flat('gallagher', [[-245, 95], [-245, 250], [-372, 250], [-318, 95]], 0x4f8a43, -0.2);
  }
  // the Clark/Addison corner lot: pipe yard, then parking, then a restaurant and its lot, then the hotel
  if (year <= 2015) flat(year < 1930 ? 'pipeYard' : 'parking', DEE, year < 1930 ? 0x6f675b : 0x4a4b4c);
  else if (year <= 2017) flat('hotel', DEE, 0x7b6a55);
  void V;
  return g;
}
