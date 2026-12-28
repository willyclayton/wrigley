import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { P2, hash } from './geom';
import { registerCache } from './cache';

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

const protos = registerCache(new Map<string, THREE.BufferGeometry>());
const proto = (key: string, make: () => THREE.BufferGeometry) => { let g = protos.get(key); if (!g) { g = make(); protos.set(key, g); } return g; };

const cyl = (r0: number, r1: number, h: number, y: number, k: THREE.Color, seg = 10) => { const g = new THREE.CylinderGeometry(r0, r1, h, seg, 1, true); g.translate(0, y + h / 2, 0); return paint(g, k); };
const bx = (w: number, h: number, d: number, x: number, y: number, z: number, k: THREE.Color) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return paint(g, k); };

/** The pair of banners on a scroll-arm lamp: how far out each hangs, its foot, width and height (43344242442, 2018, measured). */
export const BANNER = { x: 1.95, y0: 15.8, w: 3, h: 8.5 };
export type LampKind = 'post' | 'cobra' | 'cobraRod' | 'acorn' | 'davitG' | 'davitB' | 'davitN' | 'scroll' | 'globe';
/** Where the light of each kind of lamp sits, in the lamp's own frame (x toward the roadway). */
export const LAMP_HEAD: Record<LampKind, [number, number]> = { post: [0, 13.9], acorn: [0, 13.9], cobra: [8.6, 29.3], cobraRod: [10.2, 29], davitG: [8.4, 28.7], davitB: [8.4, 28.7], davitN: [8.4, 28.7], scroll: [9.4, 30.5], globe: [0, 13.9] };
/** Street lamps. The arm or lantern reaches toward +x (the roadway). */
export function lampGeo(kind: LampKind): THREE.BufferGeometry {
  return proto('lamp' + kind, () => {
    if (kind === 'davitG' || kind === 'davitB' || kind === 'davitN') {
      // Clark and Addison from 2007: a tall davit pole, its arm curving out to a cobra head, a white acorn lantern lower on the pole
      // and a pair of banners on brackets across it. Green with purple banners in 2007-10 (research/img/p2/clark/957976020.jpg,
      // 957978570.jpg, research/img/p2/flickr/4515963344.jpg); black with red banners in 2016 (research/img/p2/flickr/
      // 23967798635.jpg); black and bare between the scroll-arm lamps in 2018 (research/img/p2/clark/42488124325.jpg).
      // The banners' words are not drawn.
      const k = C(kind === 'davitG' ? 0x2f5a40 : 0x17191b), g: THREE.BufferGeometry[] = [cyl(0.28, 0.42, 27, 0, k), cyl(0.62, 0.72, 2.6, 0, k)];
      const a1 = bx(4.2, 0.3, 0.3, 2.1, 0, 0, k); a1.rotateZ(0.42); a1.translate(0, 27.4, 0); g.push(a1); // rises to (3.8, 29.1)
      g.push(bx(4.6, 0.3, 0.3, 5.9, 29.1, 0, k), bx(2.6, 0.5, 1.1, 8.3, 29.1, 0, k), bx(1.8, 0.12, 0.8, 8.4, 28.8, 0, C(0xf2efdc)));
      if (kind !== 'davitN') {
        g.push(bx(1.7, 0.2, 0.2, -0.85, 13.2, 0, k)); const gl = new THREE.SphereGeometry(0.7, 14, 8); gl.scale(1, 1.35, 1); gl.translate(-1.7, 14.2, 0); g.push(paint(gl, C(0xf4eed8)), bx(1.3, 0.3, 1.3, -1.7, 15.2, 0, k));
        const bn = C(kind === 'davitG' ? 0x3d3a78 : 0xb3242a);
        g.push(bx(4.6, 0.12, 0.12, 0, 22.6, 0, k), bx(4.6, 0.12, 0.12, 0, 16.8, 0, k), bx(1.8, 5.6, 0.06, -1.35, 19.7, 0, bn), bx(1.8, 5.6, 0.06, 1.35, 19.7, 0, bn));
      }
      return fuse(g);
    }
    if (kind === 'scroll') {
      // Clark and Addison from 2018: a black cast post 36 ft high with a spike, a level arm 9.5 ft out over the street on a thin quarter
      // hoop, and an acorn lantern hanging from its end with the glass 30 ft up. Measured on two posts through the solved camera of
      // research/img/p2/facade-new/2018_gallagher-way-pylon-zachary_43344242442.jpg; the scroll and collars from the same picture. The
      // rods carry a pair of banners across the street (streetFurniture.ts). Until 28 Dec 2026 it was 26 ft high.
      const k = C(0x17191b), g: THREE.BufferGeometry[] = [bx(1.9, 1, 1.9, 0, 0.5, 0, k)];
      const turned = (p: number[][], x: number, col: THREE.Color, seg = 14) => { const q = new THREE.LatheGeometry(p.map(v => new THREE.Vector2(v[0], v[1])), seg); q.translate(x, 0, 0); g.push(paint(q, col)); };
      turned([[0.85, 1], [0.62, 1.7], [0.6, 3.4], [0.7, 3.5], [0.7, 3.7], [0.42, 3.9], [0.36, 15], [0.29, 32.2], [0.36, 32.3], [0.36, 32.6], [0.3, 32.8], [0.34, 33.2], [0.4, 33.7], [0.4, 34], [0.18, 34.3], [0.27, 34.5], [0.27, 34.7], [0.14, 34.85], [0.23, 34.98], [0, 36.3]], 0, k);
      for (const y of [BANNER.y0 - 0.12, BANNER.y0 + BANNER.h + 0.12]) { turned([[0.3, y - 0.28], [0.48, y - 0.22], [0.48, y + 0.22], [0.3, y + 0.28]], 0, k); g.push(bx(2 * (BANNER.x + BANNER.w / 2) + 0.5, 0.11, 0.11, 0, y, 0, k)); for (const e of [-1, 1]) { const b = new THREE.SphereGeometry(0.11, 8, 6); b.translate(e * (BANNER.x + BANNER.w / 2 + 0.28), y, 0); g.push(paint(b, k)); } }
      const arm = new THREE.CylinderGeometry(0.08, 0.1, 9.2, 8); arm.rotateZ(-Math.PI / 2 + 0.02); arm.translate(4.85, 33.4, 0); g.push(paint(arm, k));
      const hoop = new THREE.TorusGeometry(2.3, 0.05, 6, 18, Math.PI / 2); hoop.rotateZ(Math.PI / 2); hoop.scale(1.8, 1, 1); hoop.translate(4.45, 31, 0); g.push(paint(hoop, k)); // from the shaft, rising out to the arm
      const curl = new THREE.TorusGeometry(0.34, 0.05, 6, 16, Math.PI * 1.5); curl.translate(0.95, 32.4, 0); g.push(paint(curl, k)); const nut = new THREE.SphereGeometry(0.14, 8, 6); nut.translate(4.45, 33.28, 0); g.push(paint(nut, k));
      turned([[0, 33.95], [0.1, 33.8], [0.12, 33.2], [0.33, 32.95], [0.35, 32.4], [0.33, 31.85], [0.5, 31.6], [0.62, 31.3], [0.6, 31.2]].reverse(), 9.4, k); turned([[0, 29.9], [0.16, 30], [0.4, 30.4], [0.54, 30.85], [0.56, 31.25]], 9.4, C(0xf4eed8));
      return fuse(g);
    }
    if (kind === 'globe') {
      // the park's own kerb posts at Clark and Addison: a black cast post on a stepped, flared foot, one white acorn globe with a small
      // finial, 15 ft over all by the 2007 photograph (research/img/p2/facade-old/2007_clark_addison_overall_highsm64239.jpg)
      const k = C(0x141617), g: THREE.BufferGeometry[] = [cyl(0.78, 0.8, 0.45, 0, k, 12), cyl(0.5, 0.72, 0.5, 0.45, k, 12), cyl(0.33, 0.5, 1.1, 0.95, k, 12), cyl(0.38, 0.38, 0.16, 2.05, k, 12), cyl(0.21, 0.3, 9.9, 2.2, k, 12), cyl(0.34, 0.21, 0.45, 12.1, k, 12), cyl(0.46, 0.34, 0.25, 12.55, k, 12), cyl(0.02, 0.46, 0.03, 12.8, k, 12)];
      const globe = new THREE.LatheGeometry([[0.4, 12.8], [0.66, 13.15], [0.77, 13.6], [0.74, 13.95], [0.55, 14.3], [0.26, 14.52], [0.12, 14.6], [0.13, 14.75], [0.06, 14.9], [0, 15]].map(q => new THREE.Vector2(q[0], q[1])), 16);
      g.push(paint(globe, C(0xf6f3ea))); return fuse(g);
    }
    if (kind === 'cobraRod') {
      // a plain round pole, its long arm of two rods that meet two thirds of the way out, rising a little to the lamp (Sheffield, 6 August
      // 1977, Library of Congress afc1981004.b71991, research/img/realism-new/loc1977-22.jpg); every cobra head from 1956 to 1999, an assumption
      const k = C(0x84898a), rod = (x0: number, y0: number, x1: number, y1: number) => { const L = Math.hypot(x1 - x0, y1 - y0), b = bx(L, 0.2, 0.2, 0, 0, 0, k); b.rotateZ(Math.atan2(y1 - y0, x1 - x0)); b.translate((x0 + x1) / 2, (y0 + y1) / 2, 0); return b; };
      return fuse([cyl(0.27, 0.4, 28.4, 0, k), rod(0, 27.4, 3.4, 28.5), rod(3.4, 28.5, 6.4, 29.2), rod(0, 25.2, 3.4, 27.5), rod(3.4, 27.5, 6.4, 29.1), rod(6.3, 29.17, 9, 29.4), bx(2.5, 0.42, 1, 10.1, 29.42, 0, C(0x9ea4a6)), bx(1.5, 0.42, 0.8, 10.3, 29.05, 0, C(0xe9e7d8))]);
    }
    if (kind === 'cobra') {
      // the arm leaves the top of the pole and bends out over the street (2006, 2017 photographs research/img/p2/outfield/
      // ov_169955121.jpg, ov_34097114982.jpg); until 26 Dec 2026 it hung a foot clear of the pole
      const k = C(0x8d9396), a1 = bx(5.4, 0.3, 0.3, 2.6, 0, 0, k), a2 = bx(3.2, 0.28, 0.28, 1.5, 0, 0, k); a1.rotateZ(0.32); a1.translate(0, 27.8, 0); a2.rotateZ(0.08); a2.translate(4.95, 29.45, 0);
      return fuse([cyl(0.28, 0.42, 28, 0, k), a1, a2, bx(2.6, 0.45, 1.0, 8.6, 29.72, 0, C(0x9ea4a6)), bx(1.8, 0.12, 0.8, 8.7, 29.46, 0, C(0xf2efdc)), cyl(0.6, 0.7, 2.4, 0, C(0x6e7477))]);
    }
    const k = kind === 'post' ? C(0x1f2a24) : C(0x17191b), g: THREE.BufferGeometry[] = [cyl(0.22, 0.34, 12.5, 0, k), cyl(0.5, 0.62, 2.2, 0, k), cyl(0.42, 0.22, 0.6, 12.5, k)];
    const globe = new THREE.SphereGeometry(kind === 'post' ? 0.95 : 0.8, 16, 10); globe.scale(1, kind === 'post' ? 1 : 1.35, 1); globe.translate(0, 13.9, 0); g.push(paint(globe, C(0xf4eed8)));
    if (kind === 'acorn') g.push(cyl(0.1, 0.7, 0.5, 14.9, k));
    return fuse(g);
  });
}
/** Wooden line pole with two cross-arms; `span` arms reach along ±z. */
export function poleGeo(kind: 'utility' | 'trolley'): THREE.BufferGeometry {
  return proto('pole' + kind, () => {
    // a plain pole at the kerb carrying a span wire across the street (1935 photograph research/img/p2/flickr/33922350116.jpg)
    if (kind === 'trolley') { const k = C(0x2b2f2c); return fuse([cyl(0.22, 0.4, 24, 0, k), cyl(0.3, 0.3, 0.6, 21.6, k)]); }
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
