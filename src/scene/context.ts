import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { P2, V, dist, flatPoly, hash, pointInPoly, wallsOf } from './geom';
import * as T from './textures';
import { FEATURES } from '../data/features';

export interface ContextData {
  buildings: { id: number; name: string | null; levels: number; kind: string; p: P2[] }[];
  rooftops: { id: number; p: P2[] }[];
  roads: { id: number; name: string | null; kind: string; p: P2[] }[];
  rails: { id: number; kind: string; bridge: boolean; p: P2[] }[];
}

const cen = (p: P2[]): P2 => p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length] as P2, [0, 0] as P2);
const area = (p: P2[]) => Math.abs(p.reduce((a, q, i) => a + q[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * q[1], 0)) / 2;
/** Clark Street runs diagonally; this is its east curb line as u for a given v. */
const clarkU = (v: number) => -352 - (v + 100) * 0.52;

function classify(b: ContextData['buildings'][0]): string {
  const c = cen(b.p), n = b.name || '';
  if (/Caretaker/.test(n)) return 'caretaker';
  if (/Zachary/.test(n)) return 'hotel';
  if (/Gallagher/.test(n)) return 'gallagher';
  if (/Addison & Clark|DraftKings|Chick-fil-A/.test(n)) return 'newBuild';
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
    if (FEATURES[feat].from > year) continue;
    if (b.p.length < 3) continue;
    const a = area(b.p);
    const lv = b.levels || (a < 500 ? 1 : 2 + (hash(b.id) > 0.45 ? 1 : 0));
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
  for (const [feat, geos] of buckets) {
    const tex = T.windowTexture(feat === 'blockOld' ? 'old' : 'new');
    add(feat, mergeGeometries(geos)!, new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 0.92 }));
  }

  // rooftop grandstands on Waveland and Sheffield
  if (year >= FEATURES.rooftops.from) {
    const geos: THREE.BufferGeometry[] = [];
    for (const r of data.rooftops) {
      const c = cen(r.p); const host = data.buildings.find(b => pointInPoly(c, b.p));
      const base = host ? heights.get(host.id) ?? 38 : 38;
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

  // rail spur and coal yard west of the park
  const cy = FEATURES.coalYard;
  if (year >= cy.from && year <= (cy.to ?? 9999)) {
    const geos: THREE.BufferGeometry[] = [], darkGeos: THREE.BufferGeometry[] = [], roofGeos: THREE.BufferGeometry[] = [];
    const north: P2 = [0.1045, 0.9945];
    for (const off of [-252, -262]) {
      for (const railOff of [-2.35, 2.35]) {
        const rail = new THREE.BoxGeometry(0.3, 0.5, 900); rail.rotateY(-Math.atan2(north[0], north[1])); rail.translate(off + railOff + north[0] * 80, 0.1, -(north[1] * 80)); darkGeos.push(rail);
      }
      const bed = new THREE.BoxGeometry(9, 0.3, 900); bed.rotateY(-Math.atan2(north[0], north[1])); bed.translate(off + north[0] * 80, -0.25, -(north[1] * 80)); geos.push(bed);
    }
    for (const [u, v, w, d, h] of [[-300, 40, 30, 70, 16], [-345, 150, 34, 60, 14], [-400, 250, 40, 50, 18], [-320, 300, 26, 44, 12]]) {
      const shed = new THREE.BoxGeometry(w, h, d); shed.translate(u, h / 2, -v); geos.push(shed);
      const roof = new THREE.CylinderGeometry(0.1, w * 0.74, 8, 4, 1); roof.rotateY(Math.PI / 4); roof.scale(1, 1, d / w); roof.translate(u, h + 4, -v); roofGeos.push(roof);
    }
    for (const [u, v, r] of [[-292, 120, 22], [-330, 215, 26], [-285, 245, 18], [-372, 320, 24], [-300, 355, 16], [-310, -40, 18]]) {
      const pile = new THREE.ConeGeometry(r, r * 0.55, 14); pile.translate(u, r * 0.27, -v); darkGeos.push(pile);
    }
    for (const u of [-280, -296, -312]) { const silo = new THREE.CylinderGeometry(7, 7, 42, 14); silo.translate(u, 21, 4 - (u + 296) * 0.05); geos.push(silo); }
    add('coalYard', mergeGeometries(geos)!, new THREE.MeshStandardMaterial({ color: 0x77695a, roughness: 1 }));
    add('coalYard', mergeGeometries(roofGeos)!, new THREE.MeshStandardMaterial({ color: 0x4d443b, roughness: 1 }));
    add('coalYard', mergeGeometries(darkGeos)!, new THREE.MeshStandardMaterial({ color: 0x1d1c1b, roughness: 1 }));
  } else if (year >= 2017) {
    // Gallagher Way lawn
    const lawn = flatPoly([[-300, -60], [-300, 120], [-380, 120], [-420, 60], [-372, -60]], -0.2, 40);
    add('gallagher', lawn, new THREE.MeshStandardMaterial({ color: 0x4f8a43, roughness: 1 }), false);
  }
  void V;
  return g;
}
