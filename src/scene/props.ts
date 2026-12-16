import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { P2, hash } from './geom';

/** Accumulates quads, polygons and whole geometries into one buffer with position, uv and vertex colour. */
export class GB {
  pos: number[] = []; uv: number[] = []; col: number[] = []; idx: number[] = [];
  get empty() { return this.idx.length === 0; }
  /** Four corners in order a, b (bottom), c, d (top): two triangles a-b-c and b-d-c. */
  quad(a: number[], b: number[], c: number[], d: number[], uv: number[], k: THREE.Color) {
    const n = this.pos.length / 3; this.pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2]);
    this.uv.push(uv[0], uv[1], uv[2], uv[1], uv[0], uv[3], uv[2], uv[3]);
    for (let i = 0; i < 4; i++) this.col.push(k.r, k.g, k.b);
    this.idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
  }
  /** Vertical wall from field point a to b; faces right of the direction of travel (outward for a counter-clockwise footprint). */
  wall(a: P2, b: P2, y0: number, y1: number, u0: number, u1: number, v0: number, v1: number, k: THREE.Color) {
    this.quad([a[0], y0, -a[1]], [b[0], y0, -b[1]], [a[0], y1, -a[1]], [b[0], y1, -b[1]], [u0, v0, u1, v1], k);
  }
  /** Flat polygon facing up, planar UVs from `uvOf`. */
  poly(p: P2[], y: number, k: THREE.Color, uvOf: (q: P2) => P2) {
    const n = this.pos.length / 3; const tris = THREE.ShapeUtils.triangulateShape(p.map(q => new THREE.Vector2(q[0], q[1])), []);
    for (const q of p) { this.pos.push(q[0], y, -q[1]); const t = uvOf(q); this.uv.push(t[0], t[1]); this.col.push(k.r, k.g, k.b); }
    for (const t of tris) this.idx.push(n + t[0], n + t[1], n + t[2]);
  }
  /** Any triangle list given as field-space corner triples [u, y, v]. */
  tri(a: number[], b: number[], c: number[], k: THREE.Color, uv: number[] = [0, 0, 1, 0, 0.5, 1]) {
    const n = this.pos.length / 3; this.pos.push(a[0], a[1], -a[2], b[0], b[1], -b[2], c[0], c[1], -c[2]); this.uv.push(...uv);
    for (let i = 0; i < 3; i++) this.col.push(k.r, k.g, k.b); this.idx.push(n, n + 1, n + 2);
  }
  add(g: THREE.BufferGeometry, k?: THREE.Color) {
    const n = this.pos.length / 3, p = g.attributes.position, u = g.attributes.uv, c = g.attributes.color;
    for (let i = 0; i < p.count; i++) {
      this.pos.push(p.getX(i), p.getY(i), p.getZ(i)); this.uv.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0);
      if (k) this.col.push(k.r, k.g, k.b); else if (c) this.col.push(c.getX(i), c.getY(i), c.getZ(i)); else this.col.push(1, 1, 1);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.idx.push(n + g.index.getX(i)); else for (let i = 0; i < p.count; i++) this.idx.push(n + i);
  }
  /** Box centred at field (u, v), sitting on y0, long axis w turned by `ang` (radians, in the field plane). */
  box(u: number, v: number, y0: number, w: number, h: number, d: number, ang: number, k: THREE.Color, uvs?: BoxUV) {
    const g = new THREE.BoxGeometry(w, h, d); if (uvs) boxUV(g, uvs); g.rotateY(ang); g.translate(u, y0 + h / 2, -v); this.add(g, k);
  }
  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3)); g.setIndex(this.idx); g.computeVertexNormals();
    return g;
  }
}

export interface BoxUV { side: readonly number[]; end: readonly number[]; roof: readonly number[]; under?: readonly number[] }
/** Remap a BoxGeometry's faces into regions of one texture: long sides (±z), ends (±x), top and bottom. */
export function boxUV(g: THREE.BoxGeometry, m: BoxUV) {
  const uv = g.attributes.uv as THREE.BufferAttribute; const faces = [m.end, m.end, m.roof, m.under ?? m.roof, m.side, m.side];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i, r = faces[f]; uv.setXY(k, r[0] + uv.getX(k) * (r[2] - r[0]), r[1] + uv.getY(k) * (r[3] - r[1])); }
}

const C = (hex: number) => new THREE.Color(hex);
const paint = (g: THREE.BufferGeometry, k: THREE.Color, shade?: (y: number) => number) => {
  const n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const s = shade ? shade(g.attributes.position.getY(i)) : 1; a[i * 3] = k.r * s; a[i * 3 + 1] = k.g * s; a[i * 3 + 2] = k.b * s; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
};
function fuse(parts: THREE.BufferGeometry[]): THREE.BufferGeometry { const b = new GB(); for (const p of parts) b.add(p); const g = b.build(); g.deleteAttribute('uv'); return g; }

/** Side profile (x along the car, y up) pushed out to a width, flat shaded. */
function extrude(pts: P2[], width: number, k: THREE.Color): THREE.BufferGeometry {
  const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
  const g = new THREE.ExtrudeGeometry(s, { depth: width, bevelEnabled: false, steps: 1 }); g.translate(0, 0, -width / 2);
  g.deleteAttribute('uv'); return paint(g, k);
}

export type CarStyle = 't' | 'thirties' | 'fifties' | 'sixties' | 'eighties' | 'sedan' | 'suv';
interface CarSpec { L: number; W: number; body: P2[]; glass: P2[]; roof: P2[]; wheel: number; axles: [number, number] }
const CARS: Record<CarStyle, CarSpec> = {
  t: { L: 11.6, W: 5.4, wheel: 1.3, axles: [1.9, 9.6], body: [[0.3, 1.5], [0.3, 3.5], [3.4, 3.8], [3.5, 4.3], [9.4, 4.3], [9.6, 1.5]], glass: [[3.7, 4.3], [3.7, 5.9], [9.2, 5.9], [9.2, 4.3]], roof: [[3.2, 5.9], [3.3, 6.25], [9.5, 6.25], [9.6, 5.9]] },
  thirties: { L: 15.6, W: 5.9, wheel: 1.2, axles: [2.7, 12.4], body: [[0, 1], [0.2, 2.7], [1, 3.2], [4.6, 3.6], [11.6, 3.6], [14.6, 2.9], [15.6, 2], [15.6, 1]], glass: [[5, 3.6], [5.7, 5.2], [10.6, 5.2], [12.6, 3.6]], roof: [[5.5, 5.2], [6, 5.6], [10, 5.6], [10.9, 5.2]] },
  fifties: { L: 17, W: 6.3, wheel: 1.15, axles: [3, 13.6], body: [[0, 1], [0, 2.8], [0.7, 3.3], [16.2, 3.3], [17, 2.9], [17, 1]], glass: [[5, 3.3], [6.1, 4.9], [10.9, 4.9], [12.5, 3.3]], roof: [[5.9, 4.9], [6.4, 5.2], [10.6, 5.2], [11.1, 4.9]] },
  sixties: { L: 18, W: 6.5, wheel: 1.1, axles: [3.2, 14.2], body: [[0, 0.9], [0, 2.6], [0.4, 2.95], [17.6, 2.95], [18, 2.6], [18, 0.9]], glass: [[5.6, 2.95], [6.9, 4.4], [11.6, 4.4], [13.2, 2.95]], roof: [[6.7, 4.4], [7, 4.62], [11.5, 4.62], [11.8, 4.4]] },
  eighties: { L: 15, W: 5.7, wheel: 1.05, axles: [2.7, 12], body: [[0, 0.9], [0, 2.5], [4, 3], [15, 3.1], [15, 0.9]], glass: [[4.3, 3], [5.6, 4.5], [10.8, 4.5], [12.6, 3.08]], roof: [[5.4, 4.5], [5.7, 4.7], [10.7, 4.7], [11, 4.5]] },
  sedan: { L: 15.6, W: 5.9, wheel: 1.1, axles: [2.9, 12.6], body: [[0, 0.9], [0.2, 2.4], [1, 2.8], [4.2, 3.15], [12.6, 3.3], [15.4, 3.05], [15.6, 0.9]], glass: [[4.4, 3.16], [6.7, 4.6], [10.6, 4.6], [13.1, 3.3]], roof: [[6.5, 4.6], [6.9, 4.78], [10.4, 4.78], [10.8, 4.6]] },
  suv: { L: 15.6, W: 6.2, wheel: 1.25, axles: [2.9, 12.5], body: [[0, 1.1], [0.1, 3.1], [0.9, 3.5], [3.8, 3.75], [15.3, 3.8], [15.6, 1.1]], glass: [[4, 3.76], [5.6, 5.45], [14.3, 5.45], [15, 3.8]], roof: [[5.4, 5.45], [5.8, 5.7], [14.1, 5.7], [14.4, 5.45]] },
};
const protos = new Map<string, THREE.BufferGeometry>();
const proto = (key: string, make: () => THREE.BufferGeometry) => { let g = protos.get(key); if (!g) { g = make(); protos.set(key, g); } return g; };

/** A car about 16 ft long centred on the origin, nose toward +x. Body vertices are white so the instance colour paints them. */
export function carGeo(style: CarStyle): THREE.BufferGeometry {
  return proto('car' + style, () => {
    const s = CARS[style], parts: THREE.BufferGeometry[] = [];
    parts.push(extrude(s.body, s.W, C(0xffffff)));
    parts.push(extrude(s.glass, s.W - 0.5, new THREE.Color(0.05, 0.07, 0.09)));
    parts.push(extrude(s.roof, s.W - 0.35, C(0xffffff)));
    for (const x of s.axles) { const w = new THREE.CylinderGeometry(s.wheel, s.wheel, s.W + 0.12, 8, 1); w.rotateX(Math.PI / 2); w.translate(x, s.wheel, 0); w.deleteAttribute('uv'); parts.push(paint(w.toNonIndexed(), new THREE.Color(0.035, 0.035, 0.035))); }
    if (style === 't' || style === 'thirties') { // running boards and mudguards
      const f = new THREE.BoxGeometry(s.L - 1.2, 0.25, s.W + 0.9); f.translate(s.L / 2, 1.35, 0); f.deleteAttribute('uv'); parts.push(paint(f.toNonIndexed(), new THREE.Color(0.04, 0.04, 0.04)));
    }
    const g = fuse(parts.map(p => p.index ? p.toNonIndexed() : p)); g.translate(-s.L / 2, 0, 0); return g;
  });
}
export const CAR_LEN: Record<CarStyle, number> = { t: 11.6, thirties: 15.6, fifties: 17, sixties: 18, eighties: 15, sedan: 15.6, suv: 15.6 };

/** Which car shapes are on the street in a given year, with their share. Older cars linger for a decade or so. */
export function fleet(year: number): [CarStyle, number][] {
  if (year < 1932) return [['t', 1]];
  if (year < 1940) return [['thirties', 0.75], ['t', 0.25]];
  if (year < 1950) return [['thirties', 1]];
  if (year < 1958) return [['fifties', 0.6], ['thirties', 0.4]];
  if (year < 1964) return [['fifties', 0.7], ['sixties', 0.3]];
  if (year < 1980) return [['sixties', 0.85], ['fifties', 0.15]];
  if (year < 1988) return [['eighties', 0.5], ['sixties', 0.5]];
  if (year < 2000) return [['eighties', 0.6], ['sedan', 0.4]];
  if (year < 2010) return [['sedan', 0.65], ['suv', 0.25], ['eighties', 0.1]];
  return [['suv', 0.55], ['sedan', 0.45]];
}
export function carColors(year: number): number[] {
  if (year < 1932) return [0x121212, 0x121212, 0x121212, 0x16241c, 0x2a1512, 0x1a1a1a];
  if (year < 1950) return [0x111111, 0x151515, 0x1a2436, 0x3a1716, 0x1c2e24, 0x55585a, 0x2b2b2e, 0x4a3c2c];
  if (year < 1964) return [0x7fb5b0, 0xe6dfc8, 0xc9705a, 0x9cc0a0, 0x151515, 0x2c4a70, 0xd8d8d2, 0x8a2a26, 0x6a8fb0, 0xe9d38a, 0x33383c];
  if (year < 1988) return [0xe8e6de, 0x8fb0c9, 0xb89a48, 0x6e7a3c, 0x6a4630, 0xa82a22, 0xd2c4a0, 0x2f4f7a, 0x1c1c1c, 0xc97a2e, 0x8a8f92, 0x3f6a50];
  if (year < 2004) return [0xb9bcc0, 0x6a1f24, 0x1f2f55, 0xe8e8e4, 0xc9bfa6, 0xa82a22, 0x86a6c0, 0x1c1c1c, 0x2f5a48, 0x8a8f92, 0x4a4f55];
  return [0xd0d3d6, 0xf2f2f0, 0x1c1c1f, 0x8a8f95, 0x2f4a78, 0xa82a26, 0xf2f2f0, 0x6a6f75, 0xc4c7ca, 0x3a6a9a, 0xe4e2da, 0x9a2f2a];
}

/** Deciduous street tree about 30 ft tall at scale 1 (trunk base at the origin). `vase` gives the high elm shape. */
export function treeGeo(vase: boolean): THREE.BufferGeometry {
  return proto('tree' + vase, () => {
    const parts: THREE.BufferGeometry[] = [];
    const trunk = new THREE.CylinderGeometry(vase ? 0.55 : 0.45, 0.85, vase ? 22 : 14, 5, 1, true); trunk.translate(0, vase ? 11 : 7, 0); trunk.deleteAttribute('uv'); parts.push(paint(trunk.toNonIndexed(), C(0x3d3128)));
    const blobs: [number, number, number, number, number][] = vase ? [[0, 29, 0, 12, 10], [5, 25, 3, 8, 7]] : [[0, 21, 0, 10, 9], [4, 18, -3, 6.5, 6]];
    blobs.forEach(([x, y, z, rx, ry], bi) => {
      let ico: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, bi ? 0 : 1); ico.deleteAttribute('uv'); ico.deleteAttribute('normal'); ico = mergeVertices(ico, 1e-3);
      const p = ico.attributes.position as THREE.BufferAttribute, col = new Float32Array(p.count * 3), base = C(bi ? 0x2c4a22 : 0x33562a);
      for (let i = 0; i < p.count; i++) {
        const k = 0.78 + 0.44 * hash(i * 7.3 + bi * 31), yy = p.getY(i);
        p.setXYZ(i, x + p.getX(i) * rx * k, y + yy * ry * k * (yy < 0 ? 0.7 : 1), z + p.getZ(i) * rx * k);
        const s = 0.45 + 0.6 * (yy * 0.5 + 0.5) + 0.3 * hash(i * 3.1 + bi); col[i * 3] = base.r * s; col[i * 3 + 1] = base.g * s; col[i * 3 + 2] = base.b * s;
      }
      ico.setAttribute('color', new THREE.BufferAttribute(col, 3)); ico.computeVertexNormals(); parts.push(ico);
    });
    // keep the crowns' shared vertices so they shade round
    const b = new GB(); for (const q of parts) b.add(q); const g = b.build(); g.deleteAttribute('uv'); return g;
  });
}

const cyl = (r0: number, r1: number, h: number, y: number, k: THREE.Color, seg = 6) => { const g = new THREE.CylinderGeometry(r0, r1, h, seg, 1, true); g.translate(0, y + h / 2, 0); return paint(g, k); };
const bx = (w: number, h: number, d: number, x: number, y: number, z: number, k: THREE.Color) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return paint(g, k); };

/** Street lamps. The arm or lantern reaches toward +x (the roadway). */
export function lampGeo(kind: 'post' | 'cobra' | 'acorn'): THREE.BufferGeometry {
  return proto('lamp' + kind, () => {
    if (kind === 'cobra') {
      const k = C(0x8d9396); const arm = bx(8.5, 0.35, 0.35, 4, 29.2, 0, k); arm.rotateZ(0.1);
      return fuse([cyl(0.28, 0.42, 28, 0, k), arm, bx(2.6, 0.5, 1.1, 8.6, 29.9, 0, C(0x9ea4a6)), bx(1.8, 0.12, 0.8, 8.7, 29.6, 0, C(0xf2efdc)), cyl(0.6, 0.7, 2.4, 0, C(0x6e7477))]);
    }
    const k = kind === 'post' ? C(0x1f2a24) : C(0x17191b), g: THREE.BufferGeometry[] = [cyl(0.22, 0.34, 12.5, 0, k), cyl(0.5, 0.62, 2.2, 0, k), cyl(0.42, 0.22, 0.6, 12.5, k)];
    const globe = new THREE.SphereGeometry(kind === 'post' ? 0.95 : 0.8, 7, 5); globe.scale(1, kind === 'post' ? 1 : 1.35, 1); globe.translate(0, 13.9, 0); g.push(paint(globe, C(0xf4eed8)));
    if (kind === 'acorn') g.push(cyl(0.1, 0.7, 0.5, 14.9, k));
    return fuse(g);
  });
}
/** Wooden line pole with two cross-arms; `span` arms reach along ±z. */
export function poleGeo(kind: 'utility' | 'trolley'): THREE.BufferGeometry {
  return proto('pole' + kind, () => {
    if (kind === 'trolley') { const k = C(0x2b2f2c); const arm = bx(13, 0.25, 0.25, 6.5, 21.2, 0, k); return fuse([cyl(0.22, 0.4, 24, 0, k), arm, bx(13, 0.1, 0.1, 6.5, 22.6, 0, k).rotateZ(0.0)]); }
    const k = C(0x4a3b2c);
    return fuse([cyl(0.36, 0.55, 34, 0, k, 5), bx(0.35, 0.4, 8, 0, 31.5, 0, C(0x3f3226)), bx(0.35, 0.4, 6.4, 0, 28.8, 0, C(0x3f3226)), cyl(0.9, 0.9, 2.6, 23.5, C(0x5d6466), 6).translate(0.9, 0, 0)]);
  });
}

/** A horse and coal wagon, about 20 ft long, nose toward +x. */
export function wagonGeo(): THREE.BufferGeometry {
  return proto('wagon', () => {
    const wood = C(0x4a3626), dark = C(0x191817), horse = C(0x3a2a1e), g: THREE.BufferGeometry[] = [];
    g.push(bx(9, 2.6, 4.6, -4, 4.4, 0, wood), bx(8.4, 0.5, 4, -4, 5.9, 0, dark), bx(1.4, 1.2, 4, 0.8, 5.2, 0, wood));
    for (const x of [-6.6, -1.2]) { const w = new THREE.CylinderGeometry(x < -4 ? 2.3 : 1.8, x < -4 ? 2.3 : 1.8, 5.4, 8, 1); w.rotateX(Math.PI / 2); w.translate(x, x < -4 ? 2.3 : 1.8, 0); g.push(paint(w, C(0x2a211a))); }
    g.push(bx(6.2, 2.4, 1.9, 6.4, 4.5, 0, horse), bx(1.3, 2.6, 1.2, 9.6, 5.9, 0, horse).rotateZ(0), bx(2.2, 1.1, 1, 10.7, 6.9, 0, horse));
    for (const x of [4, 8.8]) for (const z of [-0.6, 0.6]) g.push(bx(0.5, 3.4, 0.5, x, 1.7, z, horse));
    g.push(bx(5, 0.2, 0.2, 2.6, 3.6, 1.2, wood), bx(5, 0.2, 0.2, 2.6, 3.6, -1.2, wood));
    return fuse(g);
  });
}

export interface Place { u: number; v: number; ang: number; s?: number; sy?: number; y?: number; color?: number }
/** Instanced copies of a prototype. They cast shadows but are skipped by picking and by the walk-mode ground probe. */
export function instances(geo: THREE.BufferGeometry, material: THREE.Material, places: Place[], feature: string, cast = true): THREE.InstancedMesh | null {
  if (!places.length) return null;
  const m = new THREE.InstancedMesh(geo, material, places.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), k = new THREE.Color();
  places.forEach((p, i) => {
    q.setFromAxisAngle(up, p.ang); M.compose(new THREE.Vector3(p.u, p.y ?? 0, -p.v), q, new THREE.Vector3(p.s ?? 1, p.sy ?? p.s ?? 1, p.s ?? 1)); m.setMatrixAt(i, M);
    if (p.color !== undefined) m.setColorAt(i, k.setHex(p.color));
  });
  m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  m.userData.feature = feature; m.castShadow = cast; m.receiveShadow = true; m.raycast = () => {}; m.frustumCulled = false;
  return m;
}
