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
const protos = registerCache(new Map<string, THREE.BufferGeometry>());
const proto = (key: string, make: () => THREE.BufferGeometry) => { let g = protos.get(key); if (!g) { g = make(); protos.set(key, g); } return g; };

/** Lowest and highest point of a closed profile at x, or null where the profile does not reach. */
function span(pts: P2[], x: number): [number, number] | null {
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    if ((x - a[0]) * (x - b[0]) > 0 || a[0] === b[0]) { if (a[0] === x) { lo = Math.min(lo, a[1]); hi = Math.max(hi, a[1]); } continue; }
    const y = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); lo = Math.min(lo, y); hi = Math.max(hi, y);
  }
  return hi > lo ? [lo, hi] : null;
}
/** What a part of a car is made of (carMaterial): its own colour kept matt, the car's paint, glass, or bright metal. */
const MATT = 0, PAINT = 1, GLASS = 2, CHROME = 3;
/** Builds a car from parts that carry a colour and what they are made of. */
class CarB {
  pos: number[] = []; col: number[] = []; pw: number[] = []; idx: number[] = [];
  v(x: number, y: number, z: number, k: THREE.Color, w: number) { this.pos.push(x, y, z); this.col.push(k.r, k.g, k.b); this.pw.push(w); }
  /** A sheet through rows of points. Its front is the side from which, going along a row, the next row lies to the left. */
  skin(rows: number[][][], k: THREE.Color, w: number, flip = false) {
    const n = rows[0].length, b0 = this.pos.length / 3; for (const r of rows) for (const p of r) this.v(p[0], p[1], p[2], k, w);
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n - 1; i++) {
      const a = b0 + j * n + i, c = a + 1, b = a + n, d = b + 1; if (flip) this.idx.push(a, c, b, b, c, d); else this.idx.push(a, b, c, b, d, c);
    }
    return b0;
  }
  /** Close the end of a skin with a fan, sharing its edge so that the corner shades round. */
  cap(b0: number, n: number, c: number[], k: THREE.Color, w: number, front: boolean) {
    const ci = this.pos.length / 3; this.v(c[0], c[1], c[2], k, w);
    for (let i = 0; i < n; i++) { const p = b0 + i, q = b0 + (i + 1) % n; if (front) this.idx.push(ci, p, q); else this.idx.push(ci, q, p); }
  }
  geo(g: THREE.BufferGeometry, k: THREE.Color, w: number) {
    const base = this.pos.length / 3, p = g.attributes.position;
    for (let i = 0; i < p.count; i++) this.v(p.getX(i), p.getY(i), p.getZ(i), k, w);
    if (g.index) for (let i = 0; i < g.index.count; i++) this.idx.push(base + g.index.getX(i)); else for (let i = 0; i < p.count; i++) this.idx.push(base + i);
  }
  box(x: number, y: number, z: number, l: number, h: number, w: number, k: THREE.Color, m: number) { const g = new THREE.BoxGeometry(l, h, w); g.translate(x, y, z); this.geo(g, k, m); }
  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('pw', new THREE.Float32BufferAttribute(this.pw, 1)); g.setIndex(this.idx); g.computeVertexNormals(); return g;
  }
}
const lerpN = (a: number, b: number, t: number) => a + (b - a) * t;
const K3 = (r: number, g: number, b: number) => new THREE.Color(r, g, b);

/** A car centred on the origin, its front toward -x (the profiles in CARS start at the front bumper): pressed body with open
 *  wheel arches, a cabin with pillars between its windows, doors, lamps, bumpers and turned wheels. The makes are nobody's;
 *  the proportions are each era's. `far`: a third of the triangles, for the parked cars streets away. */
export function carGeo(style: CarStyle, far = false): THREE.BufferGeometry {
  return proto('car3' + style + (far ? 'f' : ''), () => {
    const s = CARS[style], b = new CarB(), W = K3(1, 1, 1), dark = K3(0.018, 0.018, 0.02), rubber = K3(0.022, 0.022, 0.024), glassK = K3(0.17, 0.20, 0.22), chr = K3(0.78, 0.78, 0.77);
    const old = style === 't' || style === 'thirties', brightwork = style === 'fifties' || style === 'sixties' || style === 'thirties', late = style === 'sedan' || style === 'suv';
    const hw0 = s.W / 2 * (style === 't' ? 0.70 : style === 'thirties' ? 0.78 : 1), R = s.wheel, Ra = R + (late ? 0.16 : 0.2);
    const xs = s.body.map(p => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), sill = late ? 0.85 : 0.95;
    // the top line of the body, smoothed, and its half-width in plan
    const topAt = (x: number) => { let t = 0, w = 0; for (let i = -3; i <= 3; i++) { const q = Math.min(x1 - 0.03, Math.max(x0 + 0.03, x + i * 0.16)), sp = span(s.body, q); if (sp) { t += sp[1]; w++; } } return t / Math.max(1, w); };
    const wide = (x: number) => { const e = Math.max(0, 1 - Math.min(x - x0, x1 - x) / 1.7); return hw0 * (1 - (old ? 0.24 : 0.15) * e * e - (old && x < s.glass[0][0] ? 0.28 * (1 - (x - x0) / (s.glass[0][0] - x0)) : 0)); };
    const foot = (x: number) => { let y = sill + 0.35 * Math.max(0, 1 - Math.min(x - x0, x1 - x) / 0.8); if (!old) for (const a of s.axles) { const d = Math.abs(x - a); if (d < Ra) y = Math.max(y, R + Math.sqrt(Ra * Ra - d * d)); } return y; };
    const at = new Set<number>(); const NB = far ? 7 : 13; for (let i = 0; i <= NB; i++) at.add(lerpN(x0, x1, (1 - Math.cos(Math.PI * i / NB)) / 2));
    if (!old) for (const a of s.axles) for (const t of far ? [-1.001, -0.9, 0, 0.9, 1.001] : [-1.001, -0.96, -0.8, -0.5, 0, 0.5, 0.8, 0.96, 1.001]) at.add(a + t * Ra);
    const X = [...at].sort((p, q) => p - q).filter((x, i, l) => x >= x0 && x <= x1 && (!i || x - l[i - 1] > 0.02));
    const ring = (x: number) => {
      const y1 = topAt(x), y0 = Math.min(foot(x), y1 - 0.5), w = wide(x), h = y1 - y0, low = Math.min(y0 + 0.4, y0 + h * 0.3), half: [number, number][] = [[w * 0.955, y0], [w * 0.995, low], [w, Math.max(low, y1 - h * 0.42)], [w * 0.985, y1 - Math.min(0.34, h * 0.24)], [w * 0.93, y1 - 0.1], [w * 0.80, y1], [w * 0.4, y1 + 0.09]];
      return [...half.map(([z, y]) => [x, y, z]), [x, y1 + 0.12, 0], ...half.slice().reverse().map(([z, y]) => [x, y, -z])];
    };
    const rows = X.map(ring), nr = rows[0].length, b0 = b.skin(rows, W, PAINT), mid = (r: number[][]) => (r[0][1] + r[7][1]) / 2;
    b.cap(b0, nr, [x0 - 0.12, mid(rows[0]), 0], W, PAINT, true); b.cap(b0 + (rows.length - 1) * nr, nr, [x1 + 0.1, mid(rows[rows.length - 1]), 0], W, PAINT, false);
    // under the floor, and the dark of the wheel wells
    b.box((x0 + x1) / 2, (sill + R * 1.75) / 2 + 0.1, 0, x1 - x0 - 1.2, R * 1.75 - sill + 0.2, hw0 * 2 - 1.75, dark, MATT); if (!old) b.box((x0 + x1) / 2, sill + 0.06, 0, s.axles[1] - s.axles[0] - 2 * Ra - 0.1, 0.18, hw0 * 1.9, dark, MATT);
    // the cabin: windscreen, roof and rear window as one skin, its sides leaning in
    const gx = s.glass.map(p => p[0]), A = gx[0], B = gx[1], Cx = gx[2], D = gx[3], belt = Math.min(topAt(A), topAt(D)) - 0.05, roof = Math.max(...s.roof.map(p => p[1])), wb = hw0 * 0.93, wr = hw0 * (old ? 0.86 : late ? 0.72 : 0.76);
    const wAt = (y: number) => lerpN(wb, wr, Math.max(0, (y - belt) / (roof - belt)));
    const line: [number, number][] = [[A, belt], [lerpN(A, B, 0.5), lerpN(belt, roof - 0.12, 0.5)], [lerpN(A, B, 0.93), roof - 0.22], [B + 0.25, roof - 0.07], [lerpN(B, Cx, 0.35), roof], [lerpN(B, Cx, 0.7), roof], [Cx - 0.25, roof - 0.07], [lerpN(D, Cx, 0.93), roof - 0.22], [lerpN(D, Cx, 0.5), lerpN(belt, roof - 0.12, 0.5)], [D, belt]];
    b.skin(line.map(([x, y]) => { const e = y - belt, half: [number, number][] = [[wAt(belt), belt - 0.1], [wAt(belt + e * 0.5), belt + e * 0.5], [wAt(y - Math.min(0.14, e * 0.2)), y - Math.min(0.14, e * 0.2)], [wAt(y) * 0.93, y]]; return [...half.map(([z, h]) => [x, h, z]), [x, y + 0.07 * Math.min(1, e), 0], ...half.slice().reverse().map(([z, h]) => [x, h, -z])]; }), W, PAINT);
    // glass, let in a finger's width outside the skin
    const across = (xa: number, xb: number, t0: number, t1: number, inset: number, front: boolean) => {
      const r: number[][][] = []; for (const t of [t0, (t0 + t1) / 2, t1]) { const y = lerpN(belt, roof - 0.1, t), x = lerpN(xa, xb, t) + (front ? -0.07 : 0.07), z = wAt(y) - inset; r.push([1, 0.5, 0, -0.5, -1].map(q => [x - (front ? 1 : -1) * 0.07 * (1 - q * q), y + 0.05, z * q])); } b.skin(r, glassK, GLASS, !front);
    };
    across(A, B, 0.09, 0.9, 0.24, true); across(D, Cx, 0.12, 0.88, 0.3, false);
    const yb = belt + 0.13, yt = roof - 0.3, edge = (y: number, front: boolean) => { const t = (y - belt) / (roof - 0.1 - belt); return front ? lerpN(A, B, t) + 0.42 : lerpN(D, Cx, t) - 0.42; };
    const cuts = style === 't' ? [0.5] : style === 'suv' ? [0.36, 0.7] : style === 'eighties' ? [0.52] : style === 'sedan' ? [0.45, 0.86] : [0.5];
    const posts = cuts.map(c => lerpN(edge(yt, true), edge(yt, false), c)), stops = [null, ...posts, null];
    for (let i = 0; i < stops.length - 1; i++) for (const z of [1, -1]) {
      const l = (y: number) => stops[i] === null ? edge(y, true) : stops[i]! + 0.11, r = (y: number) => stops[i + 1] === null ? edge(y, false) : stops[i + 1]! - 0.11; if (r(yt) - l(yt) < 0.15) continue;
      const p = (x: number, y: number) => [x, y, z * (wAt(y) + 0.035)];
      b.skin([[p(l(yb), yb), p(l(yt), yt)], [p(r(yb), yb), p(r(yt), yt)]], glassK, GLASS, z < 0);
    }
    if (brightwork || style === 'eighties') for (const z of [1, -1]) b.box((edge(yb, true) + edge(yb, false)) / 2, yb - 0.07, z * (wAt(yb) + 0.02), edge(yb, false) - edge(yb, true) + 0.2, 0.06, 0.07, brightwork ? chr : dark, brightwork ? CHROME : MATT);
    // doors: the gaps round them, and their handles
    const seams = [A + 0.35, ...posts.slice(0, late ? 2 : 1)];
    if (style !== 't' && !far) for (const x of seams) for (const z of [1, -1]) { const f = foot(x), t = topAt(x); if (f > R + 0.3) continue; const y0 = f + 0.32, y1 = t - 0.36; b.box(x, (y0 + y1) / 2, z * (wide(x) + 0.004), 0.045, y1 - y0, 0.03, dark, MATT); }
    if (!far) for (const x of posts.slice(0, 2)) for (const z of [1, -1]) if (foot(x) < R + 0.3 || !late) b.box(x - 0.42, topAt(x) - 0.62, z * (wide(x) + 0.05), 0.5, 0.09, 0.09, late ? W : chr, late ? PAINT : CHROME);
    if (!old && !far) for (const z of [1, -1]) { const m = new THREE.SphereGeometry(1, 7, 5); m.scale(0.18, 0.2, 0.3); m.translate(A + 0.75, belt + 0.28, z * (wb + 0.34)); b.geo(m, late ? W : chr, late ? PAINT : CHROME); }
    if (style === 'fifties' || style === 'sixties') for (const z of [1, -1]) b.box((x0 + x1) / 2, style === 'fifties' ? 2.35 : 2.1, z * (hw0 + 0.01), x1 - x0 - 3.2, 0.09, 0.06, chr, CHROME);
    // wheels: a rounded tyre and a turned or spoked rim
    const NW = far ? 9 : 16, rim = R * (old ? 0.74 : late ? 0.72 : 0.6);
    for (const a of s.axles) for (const z of [1, -1]) {
      const zo = z * (old ? s.W / 2 - 0.05 : hw0 - 0.06), prof: [number, number][] = far ? [[rim, -0.02], [R, -0.06], [R, -0.62]] : [[rim, -0.02], [R * 0.93, 0], [R, -0.12], [R, -0.56], [R * 0.9, -0.68]], r: number[][][] = [];
      for (let i = 0; i <= NW; i++) { const t = i / NW * Math.PI * 2; r.push(prof.map(([q, d]) => [a + Math.cos(t) * q, R + Math.sin(t) * q, zo + z * d])); } b.skin(r, rubber, MATT, z < 0);
      const disc = (q: number, d: number, k: THREE.Color, m: number, n = 14) => { const g = new THREE.CircleGeometry(q, n); if (z < 0) g.rotateY(Math.PI); g.translate(a, R, zo + z * d); b.geo(g, k, m); };
      if (far) disc(rim, -0.06, style === 't' ? dark : K3(0.5, 0.5, 0.51), style === 't' ? MATT : CHROME, 8);
      else if (late) { disc(rim, -0.16, dark, MATT); for (let i = 0; i < 5; i++) for (const f of [-0.13, 0.13]) { const g = new THREE.BoxGeometry(rim * 0.94, 0.12, 0.08); g.translate(rim * 0.48, 0, 0); g.rotateZ(i / 5 * Math.PI * 2 + f); g.translate(a, R, zo - z * 0.07); b.geo(g, K3(0.62, 0.63, 0.65), CHROME); } disc(R * 0.18, -0.02, K3(0.5, 0.5, 0.52), CHROME, 8);
        const lip = new THREE.RingGeometry(rim * 0.92, rim * 1.01, NW, 1); if (z < 0) lip.rotateY(Math.PI); lip.translate(a, R, zo + z * 0.005); b.geo(lip, K3(0.62, 0.63, 0.65), CHROME); }
      else if (style === 't') { disc(rim, -0.2, dark, MATT); for (let i = 0; i < 6; i++) { const g = new THREE.BoxGeometry(rim * 2, 0.13, 0.1); g.rotateZ(i / 6 * Math.PI); g.translate(a, R, zo - z * 0.12); b.geo(g, K3(0.10, 0.08, 0.06), MATT); } disc(R * 0.2, -0.03, K3(0.45, 0.42, 0.3), CHROME, 8); }
      else { disc(rim, -0.06, style === 'eighties' ? K3(0.4, 0.4, 0.41) : W, style === 'eighties' ? CHROME : PAINT); const h = new THREE.SphereGeometry(rim * (style === 'sixties' ? 0.86 : 0.66), 12, 3, 0, Math.PI * 2, 0, Math.PI / 2); h.scale(1, 0.22, 1); h.rotateX(z * Math.PI / 2); h.translate(a, R, zo - z * 0.06); b.geo(h, chr, CHROME);
        if (style === 'fifties') { const ww = new THREE.RingGeometry(rim * 1.02, R * 0.86, NW, 1); if (z < 0) ww.rotateY(Math.PI); ww.translate(a, R, zo + z * 0.02); b.geo(ww, K3(0.72, 0.71, 0.66), MATT); } }
    }
    if (old) { // wings over the wheels and the running boards between them, all pressed steel; the headlamps stand between
      const wk = style === 't' ? dark : W, wm = style === 't' ? MATT : PAINT;
      for (const [i, a] of s.axles.entries()) for (const z of [1, -1]) {
        const rr = R + 0.3, zc = z * (s.W / 2 - 0.42), r: number[][][] = [], from = i ? -0.15 : -0.35, to = i ? 1.12 : 1.02;
        for (let j = 0; j <= 11; j++) { const t = Math.PI * (1 - lerpN(from, to, j / 11)), fl = style === 't' ? 1 : 1.0 + 0.12 * Math.abs(Math.cos(t)); r.push([0.58, 0.42, 0, -0.42, -0.62].map((q, n) => [a + Math.cos(t) * (rr - (n === 0 || n === 4 ? 0.22 : n === 2 ? -0.06 : 0)) * fl, R + Math.sin(t) * (rr - (n === 0 || n === 4 ? 0.22 : n === 2 ? -0.06 : 0)), zc + q])); }
        b.skin(r, wk, wm); b.skin(r.map(q => q.map(p => [lerpN(p[0], a, 0.03), lerpN(p[1], R, 0.03), p[2]])), dark, MATT, true);
      }
      for (const z of [1, -1]) b.box((s.axles[0] + s.axles[1]) / 2, 1.0, z * (s.W / 2 - 0.42), s.axles[1] - s.axles[0] - 2 * R - 0.3, 0.12, 0.95, dark, MATT);
      const fr = topAt(x0 + 0.3); b.box(x0 - 0.02, (fr + 1.3) / 2, 0, 0.28, fr - 1.2, wide(x0) * 1.75, style === 't' ? K3(0.5, 0.42, 0.2) : chr, CHROME); b.box(x0 - 0.15, (fr + 1.3) / 2, 0, 0.08, fr - 1.5, wide(x0) * 1.5, dark, MATT);
    }
    // lamps, grille, bumpers and plates
    const lens = K3(0.92, 0.92, 0.9), red = K3(0.42, 0.02, 0.018), fw = wide(x0 + 0.25), rw = wide(x1 - 0.25), fy = topAt(x0 + 0.35), ry = topAt(x1 - 0.3);
    for (const z of [1, -1]) {
      if (old || brightwork) { const r = style === 't' ? 0.42 : 0.4, y = old ? fy + 0.05 : fy - 0.55, zz = z * fw * (old ? 1.15 : 0.74), xx = old ? x0 + 0.35 : x0 - 0.02; const h = new THREE.SphereGeometry(r, 10, 6); h.scale(old ? 1.2 : 0.5, 1, 1); h.translate(xx + 0.12, y, zz); b.geo(h, chr, CHROME); const g = new THREE.SphereGeometry(r * 0.84, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, 0.4, 1); g.rotateZ(Math.PI / 2); g.translate(xx - (old ? 0.3 : 0.06), y, zz); b.geo(g, lens, GLASS); }
      else { const g = new THREE.SphereGeometry(1, 8, 5); g.scale(late ? 0.5 : 0.16, style === 'eighties' ? 0.24 : 0.2, late ? 0.62 : 0.5); g.rotateY(z * (late ? 0.35 : 0)); g.translate(x0 + (late ? 0.32 : 0.0), fy - 0.42, z * fw * 0.76); b.geo(g, lens, GLASS); }
      const th = style === 'suv' ? 0.8 : style === 'fifties' ? 0.55 : 0.34; b.box(x1 + 0.02, ry - 0.45 - (style === 'suv' ? 0.25 : 0), z * rw * (style === 'fifties' ? 0.88 : 0.78), 0.2, th, style === 'fifties' ? 0.3 : style === 'suv' ? 0.45 : rw * 0.36, red, GLASS);
    }
    if (!old) { b.box(x0 - 0.06, fy - (late ? 0.95 : 0.62), 0, 0.14, late ? 0.5 : 0.4, fw * (late ? 1.15 : 1.0), dark, MATT); if (brightwork) for (const d of [-0.12, 0.02, 0.16]) b.box(x0 - 0.12, fy - 0.62 + d, 0, 0.06, 0.05, fw * 1.0, chr, CHROME); }
    if (brightwork || style === 'eighties') for (const [x, w] of [[x0 - (old ? 0.75 : 0.2), old ? s.W * 0.47 : fw], [x1 + (old ? 0.5 : 0.18), old ? s.W * 0.45 : rw]] as const) { const r = [1.04, 0.8, 0, -0.8, -1.04].map(q => q * w), sgn = x < 1 ? -1 : 1; b.skin([1.62, 1.55, 1.25, 1.16].map((y, j) => r.map((z, i) => [x + (Math.abs(i - 2) === 2 ? -sgn * 0.55 : 0) + (j === 0 || j === 3 ? -sgn * 0.14 : 0), y, z])), style === 'eighties' ? K3(0.13, 0.13, 0.14) : chr, style === 'eighties' ? MATT : CHROME, sgn < 0); }
    else if (late) for (const [x, w] of [[x0 - 0.05, fw], [x1 + 0.03, rw]] as const) b.box(x, 1.12, 0, 0.16, 0.3, w * 1.5, dark, MATT);
    b.box(x1 + 0.2, late ? 2.05 : 1.75, 0, 0.05, 0.42, 0.95, K3(0.6, 0.62, 0.62), MATT);
    const g = b.build(); g.translate(-s.L / 2, 0, 0); return g;
  });
}
let carMatV: THREE.MeshStandardMaterial | null = null;
/** Car paint, glass, chrome and rubber in one material: `pw` says which, and only paint takes the instance's colour. */
export function carMaterial(): THREE.MeshStandardMaterial {
  if (carMatV) return carMatV;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0 });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float pw;\nvarying float vPart;')
      .replace('#include <color_vertex>', 'vPart = pw;\nvColor = vec4(1.0);\n#ifdef USE_COLOR\n\tvColor.rgb *= color;\n#endif\n#ifdef USE_INSTANCING_COLOR\n\tvColor.rgb *= mix(vec3(1.0), instanceColor.rgb * 0.72, step(0.5, pw) * step(pw, 1.5));\n#endif');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPart;')
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
        if (vPart < 0.5) { roughnessFactor = 0.85; } else if (vPart < 1.5) { roughnessFactor = 0.2; metalnessFactor = 0.12; } else if (vPart < 2.5) { roughnessFactor = 0.06; metalnessFactor = 0.75; } else { roughnessFactor = 0.16; metalnessFactor = 0.95; }`);
  };
  m.customProgramCacheKey = () => 'car-v3';
  carMatV = m; return m;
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

/** A street tree in two parts, bark and leaves, about 34 ft tall at scale 1 (trunk base at the origin). The limbs branch three
 *  times; leaf clusters (crossed cards with a cut-out leaf texture) sit at the ends of the last limbs and along the ones before.
 *  `vase` gives the American elm: a short trunk that splits into steep limbs arching out into a high, wide crown with drooping
 *  edges. Otherwise the rounder crown of the lindens, honey locusts and maples planted since. */
function treeParts(vase: boolean): { wood: THREE.BufferGeometry; leaves: THREE.BufferGeometry } {
  const key = 'tree4' + vase, hit = protos.get(key);
  if (hit) return { wood: hit, leaves: protos.get(key + 'L')! };
  let sd = vase ? 1234567 : 7654321; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const V = THREE.Vector3, bark = C(0x463a30), wp: number[] = [], wc: number[] = [], wi: number[] = [];
  const tips: { p: THREE.Vector3; s: number; d: THREE.Vector3 }[] = [];
  /** A tapered tube from a to b. */
  const tube = (a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number, n: number) => {
    const ax = b.clone().sub(a).normalize(), ref = Math.abs(ax.y) > 0.9 ? new V(1, 0, 0) : new V(0, 1, 0);
    const e1 = new V().crossVectors(ax, ref).normalize(), e2 = new V().crossVectors(ax, e1), base = wp.length / 3;
    for (const [c, rr, sh] of [[a, ra, 0.75], [b, rb, 0.95]] as [THREE.Vector3, number, number][]) for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2, q = c.clone().addScaledVector(e1, Math.cos(t) * rr).addScaledVector(e2, Math.sin(t) * rr);
      wp.push(q.x, q.y, q.z); const k = sh * (0.85 + 0.15 * Math.cos(t)); wc.push(bark.r * k, bark.g * k, bark.b * k);
    }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; wi.push(base + i, base + j, base + n + j, base + i, base + n + j, base + n + i); }
  };
  /** Turn a direction away from itself by `tilt`, round it by `az`. */
  const turn = (d: THREE.Vector3, tilt: number, az: number) => {
    const ref = Math.abs(d.y) > 0.9 ? new V(1, 0, 0) : new V(0, 1, 0), e1 = new V().crossVectors(d, ref).normalize(), e2 = new V().crossVectors(d, e1);
    return d.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(e1, Math.sin(tilt) * Math.cos(az)).addScaledVector(e2, Math.sin(tilt) * Math.sin(az)).normalize();
  };
  // shape of each order of limb: [children, tilt from the parent, length, radius at the base, sides]
  const plan = vase
    ? [[5, 0.42, 15, 0.62, 5], [3, 0.5, 10.5, 0.36, 4], [3, 0.62, 7, 0.2, 3]]
    : [[3, 0.72, 10, 0.5, 5], [3, 0.6, 8.5, 0.3, 4], [3, 0.62, 6, 0.17, 3]];
  const grow = (p: THREE.Vector3, d: THREE.Vector3, order: number) => {
    const [nk, tilt, len, rad, sides] = plan[order], az0 = r() * Math.PI * 2;
    for (let i = 0; i < nk; i++) {
      let dir = turn(d, tilt * (0.75 + 0.5 * r()), az0 + (i / nk) * Math.PI * 2 + (r() - 0.5) * 0.9);
      if (dir.y < 0.15) dir = dir.setY(0.15).normalize();
      const L = len * (0.8 + 0.4 * r());
      // each limb in two pieces, bending outward and (for the elm's outer twigs) down
      const mid = p.clone().addScaledVector(dir, L * 0.5), out = new V(dir.x, 0, dir.z).normalize();
      const d2 = dir.clone().addScaledVector(out, 0.35).add(new V(0, vase && order === 2 ? -0.35 : order === 2 ? -0.1 : 0, 0)).normalize();
      const end = mid.clone().addScaledVector(d2, L * 0.5);
      tube(p, mid, rad, rad * 0.8, sides); tube(mid, end, rad * 0.8, rad * 0.55, sides);
      if (order < plan.length - 1) { grow(end, d2, order + 1); if (order > 0) tips.push({ p: mid, s: 0.8, d: d2 }); }
      else { tips.push({ p: end, s: 1, d: d2 }); tips.push({ p: mid.clone().lerp(end, 0.3), s: 0.85, d: d2 }); }
    }
  };
  const trunkH = vase ? 11 : 8, top = new V(0.4, trunkH, -0.2);
  tube(new V(0, -0.5, 0), new V(0.15, trunkH * 0.5, -0.05), vase ? 1.25 : 0.85, vase ? 0.95 : 0.65, 7);
  tube(new V(0.15, trunkH * 0.5, -0.05), top, vase ? 0.95 : 0.65, vase ? 0.8 : 0.55, 7);
  grow(top, new V(0.04, 1, -0.02).normalize(), 0);
  const wood = new THREE.BufferGeometry();
  wood.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wood.setAttribute('color', new THREE.Float32BufferAttribute(wc, 3)); wood.setIndex(wi); wood.computeVertexNormals();
  // leaves: three crossed cards per cluster; normals point out from the middle of the crown so the whole crown shades as one
  // mass, and the colour darkens toward the inside and the underside
  const box = new THREE.Box3(); for (const t of tips) box.expandByPoint(t.p);
  const cen = box.getCenter(new V()), R = box.getSize(new V()).multiplyScalar(0.5);
  const lp: number[] = [], ln: number[] = [], lu: number[] = [], lc: number[] = [], li: number[] = [];
  for (const t of tips) {
    const warm = r() * 2 - 1, cs = (vase ? 4.6 : 4.4) * t.s * (0.8 + 0.4 * r()), c = t.p.clone().addScaledVector(t.d, cs * 0.35);
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6.3, r() * 6.3, r() * 6.3));
    const axes = [new V(1, 0, 0), new V(0, 1, 0), new V(0, 0, 1)].map(a => a.applyQuaternion(q));
    for (let k = 0; k < 3; k++) {
      const a = axes[k], b = axes[(k + 1) % 3], base = lp.length / 3, u0 = r() < 0.5 ? 0 : 1;
      for (const [sa, sb] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const v = c.clone().addScaledVector(a, sa * cs).addScaledVector(b, sb * cs); lp.push(v.x, v.y, v.z);
        const rel = new V((v.x - cen.x) / R.x, (v.y - cen.y) / Math.max(R.y, 1) + 0.35, (v.z - cen.z) / R.z), n = rel.clone().normalize(); ln.push(n.x, n.y, n.z);
        lu.push(sa > 0 ? 1 - u0 : u0, sb > 0 ? 1 : 0);
        const reach = Math.min(1, rel.length() * 0.9), k2 = (0.5 + 0.5 * reach) * (0.78 + 0.22 * Math.max(-1, Math.min(1, rel.y))) * (0.9 + 0.2 * r());
        { const w = warm * reach; lc.push(k2 * (1 + 0.16 * w), k2 * (1 + 0.04 * w), k2 * (1 - 0.12 * w)); }
      }
      li.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }
  const leaves = new THREE.BufferGeometry();
  leaves.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); leaves.setAttribute('normal', new THREE.Float32BufferAttribute(ln, 3));
  leaves.setAttribute('uv', new THREE.Float32BufferAttribute(lu, 2)); leaves.setAttribute('color', new THREE.Float32BufferAttribute(lc, 3)); leaves.setIndex(li);
  protos.set(key, wood); protos.set(key + 'L', leaves);
  return { wood, leaves };
}
let leafTexV: THREE.CanvasTexture | null = null;
/** A spray of leaves on a clear ground: twigs reaching out from the middle, each with its leaves, about nine feet across, so
 *  that a leaf comes out near its real size. Ragged at the edge and open enough to see sky through. */
function leafTex(): THREE.CanvasTexture {
  if (leafTexV) return leafTexV;
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d')!;
  let sd = 99; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const leaf = (px: number, py: number, rot: number, L: number, l: number) => {
    x.fillStyle = `hsl(${78 + r() * 28},${34 + r() * 22}%,${l}%)`;
    const c = Math.cos(rot), s = Math.sin(rot), w = L * (0.34 + r() * 0.2); // narrower where it is seen edge on
    x.beginPath(); x.moveTo(px - c * L, py - s * L); x.quadraticCurveTo(px - s * w, py + c * w, px + c * L, py + s * L); x.quadraticCurveTo(px + s * w, py - c * w, px - c * L, py - s * L); x.fill();
  };
  // shaded leaves behind, sunlit ones in front
  for (let pass = 0; pass < 3; pass++) for (let i = 0; i < 46; i++) {
    const a0 = r() * Math.PI * 2, reach = S * (0.26 + 0.22 * Math.sqrt(r())), bend = (r() - 0.5) * 0.9; let px = S / 2 + (r() - 0.5) * S * 0.22, py = S / 2 + (r() - 0.5) * S * 0.22;
    const n = 20; x.strokeStyle = 'rgba(62,50,34,0.9)'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(px, py);
    const at: [number, number, number][] = []; for (let k = 0; k < n; k++) { const a = a0 + bend * k / n; px += Math.cos(a) * reach / n; py += Math.sin(a) * reach / n; if (Math.hypot(px - S / 2, py - S / 2) > S * 0.485) break; at.push([px, py, a]); x.lineTo(px, py); }
    if (pass < 2) x.stroke();
    for (const [qx, qy, a] of at) for (const side of [-1, 1]) { if (r() < 0.12) continue; const L = 5.5 + r() * 5, rot = a + side * (0.6 + r() * 0.7), l = 15 + pass * 7 + r() * 13; leaf(qx + Math.cos(rot) * L, qy + Math.sin(rot) * L, rot, L, l); }
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (leafTexV = t);
}
let treeMatsV: { bark: THREE.MeshStandardMaterial; leaf: THREE.MeshStandardMaterial; depth: THREE.MeshDepthMaterial } | null = null;
function treeMats() {
  if (treeMatsV) return treeMatsV;
  const bark = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
  const leaf = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, map: leafTex(), alphaTest: 0.42, alphaToCoverage: true, side: THREE.DoubleSide });
  // keep the crown's own normals on both faces of a card
  leaf.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', '')
      // each card tips the crown's normal a little its own way, so that leaves catch the light one by one
      + '\n{ vec3 card = normalize( cross( dFdx( vViewPosition ), dFdy( vViewPosition ) ) ); normal = normalize( normal + card * ( dot( card, normal ) < 0.0 ? -0.55 : 0.55 ) ); }')
      // far off, where the leaves run together in the smaller copies of the map, keep the crown as full as it is close to
      .replace('#include <map_fragment>', `#include <map_fragment>
        { vec2 tx = vMapUv * 512.0, ax = dFdx( tx ), ay = dFdy( tx ); diffuseColor.rgb *= vec3( 1.36, 1.40, 1.22 ); diffuseColor.a *= 1.0 + 0.32 * max( 0.0, 0.5 * log2( max( dot( ax, ax ), dot( ay, ay ) ) ) ); }`)
      // light through the leaves: seen from the shaded side, a crown glows yellow-green with the sun behind it
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
        { vec3 sd = directionalLights[ 0 ].direction; float thru = pow( max( dot( - normalize( vViewPosition ), sd ), 0.0 ), 3.0 ) * 0.8 + 0.22 * max( 0.35 - dot( normal, sd ), 0.0 );
          reflectedLight.directDiffuse += directionalLights[ 0 ].color * diffuseColor.rgb * vec3( 1.05, 1.0, 0.42 ) * thru * 0.42 * vColor.r; }
        #endif`); };
  leaf.customProgramCacheKey = () => 'leaf-v6';
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: leafTex(), alphaTest: 0.42, side: THREE.DoubleSide });
  return (treeMatsV = { bark, leaf, depth });
}
/** Instanced street trees: bark and leaves, the leaves casting dappled shadows. */
export function treeMeshes(vase: boolean, places: Place[], feature: string): THREE.InstancedMesh[] {
  const p = treeParts(vase), m = treeMats(), out: THREE.InstancedMesh[] = [];
  const w = instances(p.wood, m.bark, places, feature), l = instances(p.leaves, m.leaf, places, feature);
  if (w) out.push(w); if (l) { l.customDepthMaterial = m.depth; out.push(l); }
  return out;
}

const cyl = (r0: number, r1: number, h: number, y: number, k: THREE.Color, seg = 10) => { const g = new THREE.CylinderGeometry(r0, r1, h, seg, 1, true); g.translate(0, y + h / 2, 0); return paint(g, k); };
const bx = (w: number, h: number, d: number, x: number, y: number, z: number, k: THREE.Color) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return paint(g, k); };

export type LampKind = 'post' | 'cobra' | 'acorn' | 'davitG' | 'davitB' | 'davitN' | 'scroll';
/** Where the light of each kind of lamp sits, in the lamp's own frame (x toward the roadway). */
export const LAMP_HEAD: Record<LampKind, [number, number]> = { post: [0, 13.9], acorn: [0, 13.9], cobra: [8.6, 29.3], davitG: [8.4, 28.7], davitB: [8.4, 28.7], davitN: [8.4, 28.7], scroll: [4.3, 22.4] };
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
      // Clark and Addison in 2018: a black post with a scroll arm and a hanging acorn lantern, a pair of blue banners across it
      // (research/img/p2/clark/42675599654.jpg, 42488124325.jpg); the banners' words are not drawn
      // a tall post with a finial; the lantern hangs at about 22 ft, well above the 12-14 ft signal heads (42488124325)
      const k = C(0x17191b), bn = C(0x1f3c8c), g: THREE.BufferGeometry[] = [cyl(0.2, 0.34, 24.5, 0, k), cyl(0.55, 0.65, 2.4, 0, k), cyl(0.02, 0.18, 1.6, 24.5, k), bx(4.4, 0.18, 0.18, 2.2, 24, 0, k)];
      const curl = new THREE.TorusGeometry(0.9, 0.07, 6, 16, Math.PI * 1.5); curl.translate(1.3, 23, 0); g.push(paint(curl, k));
      const gl = new THREE.SphereGeometry(0.6, 14, 8); gl.scale(1, 1.3, 1); gl.translate(4.3, 22.4, 0); g.push(paint(gl, C(0xf4eed8)), bx(1.1, 0.35, 1.1, 4.3, 23.3, 0, k), bx(0.12, 0.6, 0.12, 4.3, 23.7, 0, k));
      g.push(bx(4.2, 0.1, 0.1, 0, 14.6, 0, k), bx(4.2, 0.1, 0.1, 0, 9.6, 0, k), bx(1.6, 4.9, 0.06, -1.25, 12.1, 0, bn), bx(1.6, 4.9, 0.06, 1.25, 12.1, 0, bn));
      return fuse(g);
    }
    if (kind === 'cobra') {
      const k = C(0x8d9396); const arm = bx(8.5, 0.35, 0.35, 4, 29.2, 0, k); arm.rotateZ(0.1);
      return fuse([cyl(0.28, 0.42, 28, 0, k), arm, bx(2.6, 0.5, 1.1, 8.6, 29.9, 0, C(0x9ea4a6)), bx(1.8, 0.12, 0.8, 8.7, 29.6, 0, C(0xf2efdc)), cyl(0.6, 0.7, 2.4, 0, C(0x6e7477))]);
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
