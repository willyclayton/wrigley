import * as THREE from 'three';
import { P2 } from './geom';
import { registerCache } from './cache';
import type { Place } from './props';
import { moves, still } from './sunmap';

// The cars at the kerb and in the traffic. The makes are nobody's; the proportions, the glass and the fittings are each era's.
// The kinds on the street follow photographs taken at the park: the open and closed high-wheeled cars of the 1914 game-day
// picture (early-outside.md), the long low sedans of the 1951 aerial (neighborhood/loc_1951_aerial_crop_sheffield.jpg), the
// sedans, coupe, pickup and boxy sport-utility at Sheffield and Addison in the 2000s
// (p2/streetwalls/2000s_sheffield_addison_gate_d_fcd3c018.jpg), and the crossover on Addison in 2025
// (p2/facade-new/2025_addison-sheffield-corner-sportsbook_4921.jpg). The shares between those years are assumptions.

export type CarStyle = 'open' | 't' | 'coach' | 'thirties' | 'fifties' | 'sixties' | 'eighties' | 'sedan' | 'suv' | 'saloon' | 'crossover' | 'pickup';
const protos = registerCache(new Map<string, THREE.BufferGeometry>());
const proto = (key: string, make: () => THREE.BufferGeometry) => { let g = protos.get(key); if (!g) { g = make(); protos.set(key, g); } return g; };

/** What a part of a car is made of (carMaterial): its own colour kept matt, the car's paint, glass, bright metal, a lamp's lens, polished leather or wood, black enamel. */
const MATT = 0, PAINT = 1, GLASS = 2, CHROME = 3, LENS = 4, SHEEN = 5, PAINT_BLACK = 6;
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
/** Builds a car from parts that carry a colour and what they are made of. */
class CarB {
  pos: number[] = []; col: number[] = []; pw: number[] = []; idx: number[] = []; /** Normals given by hand, by vertex. */ nor = new Map<number, number[]>();
  v(x: number, y: number, z: number, k: THREE.Color, w: number) { this.pos.push(x, y, z); this.col.push(k.r, k.g, k.b); this.pw.push(w); }
  /** A sheet through rows of points. Its front is the side from which, going along a row, the next row lies to the left. */
  skin(rows: number[][][], k: THREE.Color, w: number, flip = false, nor?: number[][][]) {
    const n = rows[0].length, b0 = this.pos.length / 3; for (const r of rows) for (const p of r) this.v(p[0], p[1], p[2], k, w);
    if (nor) nor.forEach((r, j) => r.forEach((q, i) => this.nor.set(b0 + j * n + i, q)));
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
  build(cab: number[]): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('pw', new THREE.Float32BufferAttribute(this.pw, 1)); g.setAttribute('cab', new THREE.Float32BufferAttribute(new Float32Array(this.pos.length / 3 * 4).map((_, i) => cab[i % 4]), 4)); g.setIndex(this.idx); g.computeVertexNormals(); for (const [i, q] of this.nor) g.attributes.normal.setXYZ(i, q[0], q[1], q[2]); return g;
  }
}
const lerpN = (a: number, b: number, t: number) => a + (b - a) * t;
const K3 = (r: number, g: number, b: number) => new THREE.Color(r, g, b);

/** One of the cars pressed as a single body, from the 1950s on. Feet, from the front bumper back and up from the road. */
type Pressed = Exclude<CarStyle, 'open' | 't' | 'coach' | 'thirties'>;
interface Shape {
  L: number; W: number; roof: number; R: number; axles: [number, number]; sill: number;
  /** The body's top edge: bonnet, waist and boot. */ top: P2[];
  /** How far the front and rear corners sweep back, and how square they are. */ bow: [number, number]; square: number;
  /** Outward offsets up the side, nose and tail, by share of the body's height. */ side: P2[]; nose: P2[]; tail: P2[];
  /** Foot and head of the windscreen, head and foot of the rear window; the roof's width against the waist. */ cabin: [number, number, number, number]; lean: number;
  /** Pillars between the doors, and the rear edge of the last side window at the waist and at the roof. */ posts: number[]; end: [number, number];
  /** How much the bonnet and boot rise above the wings (below zero: they lie lower). */ crown: number;
  /** An open bed behind this point. */ bed?: number;
}
const MODERN: P2[] = [[0, -0.16], [0.08, -0.04], [0.30, -0.075], [0.58, 0.0], [0.66, -0.005], [0.86, -0.05], [0.95, -0.12], [1, -0.24]];
const SLAB: P2[] = [[0, -0.12], [0.10, -0.01], [0.45, 0.03], [0.80, 0.0], [0.93, -0.05], [1, -0.17]];
const SHAPES: Record<Pressed, Shape> = {
  fifties: { L: 17, W: 6.3, roof: 5.05, R: 1.16, axles: [3.2, 12.6], sill: 0.95, top: [[0, 2.95], [0.6, 3.2], [5, 3.38], [12.8, 3.32], [16, 3.42], [17, 3.25]], bow: [0.75, 0.8], square: 3.4,
    side: SLAB, nose: [[0, -0.35], [0.3, -0.06], [0.7, 0], [0.9, -0.08], [1, -0.4]], tail: [[0, -0.3], [0.3, 0], [0.7, 0], [0.9, -0.1], [1, -0.35]], cabin: [5.0, 6.6, 10.7, 12.7], lean: 0.78, posts: [8.75], end: [11.6, 10.7], crown: 0.10 },
  sixties: { L: 17.6, W: 6.5, roof: 4.6, R: 1.1, axles: [3.3, 13.1], sill: 0.85, top: [[0, 2.75], [0.5, 2.92], [5.6, 3.02], [13, 3.02], [17.2, 2.98], [17.6, 2.85]], bow: [0.4, 0.4], square: 5,
    side: [[0, -0.14], [0.10, -0.02], [0.5, 0.02], [0.78, 0.0], [0.90, -0.02], [1, -0.10]], nose: [[0, -0.4], [0.3, -0.05], [0.75, 0.05], [0.93, 0.02], [1, -0.2]], tail: [[0, -0.35], [0.35, 0], [0.8, 0.02], [0.94, 0], [1, -0.18]], cabin: [5.7, 7.5, 11.2, 13.2], lean: 0.77, posts: [9.2], end: [12.0, 11.0], crown: -0.03 },
  eighties: { L: 15.4, W: 5.8, roof: 4.6, R: 1.02, axles: [3.0, 11.9], sill: 0.8, top: [[0, 2.5], [0.4, 2.66], [4.7, 3.0], [12.2, 3.08], [15, 3.12], [15.4, 2.95]], bow: [0.32, 0.3], square: 5,
    side: [[0, -0.12], [0.09, -0.01], [0.45, 0.02], [0.60, 0.0], [0.90, -0.03], [1, -0.11]], nose: [[0, -0.3], [0.25, 0.02], [0.5, 0], [0.9, -0.12], [1, -0.32]], tail: [[0, -0.3], [0.25, 0.02], [0.6, 0], [0.92, -0.04], [1, -0.2]], cabin: [4.75, 6.75, 10.7, 12.3], lean: 0.75, posts: [8.7], end: [11.5, 10.75], crown: 0.05 },
  sedan: { L: 15.7, W: 5.9, roof: 4.75, R: 1.06, axles: [3.0, 12.0], sill: 0.72, top: [[0, 2.15], [0.5, 2.42], [1.6, 2.72], [4.4, 3.1], [8.5, 3.22], [12.9, 3.36], [15.3, 3.34], [15.7, 3.15]], bow: [1.0, 0.75], square: 2.7,
    side: MODERN, nose: [[0, -0.3], [0.18, 0], [0.45, -0.04], [0.75, -0.16], [0.9, -0.30], [1, -0.50]], tail: [[0, -0.3], [0.2, 0.02], [0.5, 0], [0.62, -0.12], [0.92, -0.2], [1, -0.4]], cabin: [4.2, 7.0, 10.6, 13.2], lean: 0.73, posts: [8.75], end: [12.0, 10.95], crown: 0.14 },
  suv: { L: 15.6, W: 6.1, roof: 5.85, R: 1.2, axles: [2.95, 11.9], sill: 1.0, top: [[0, 3.0], [0.4, 3.25], [1.2, 3.42], [4.2, 3.72], [15.2, 3.82], [15.6, 3.7]], bow: [0.55, 0.45], square: 3.6,
    side: [[0, -0.14], [0.10, -0.02], [0.45, 0], [0.65, 0.01], [0.90, -0.04], [1, -0.14]], nose: [[0, -0.3], [0.2, 0], [0.5, -0.02], [0.85, -0.1], [1, -0.42]], tail: [[0, -0.25], [0.18, 0.06], [0.3, 0.05], [0.34, -0.06], [0.92, -0.1], [1, -0.16]], cabin: [4.1, 5.9, 14.35, 14.9], lean: 0.80, posts: [8.0, 11.2], end: [14.35, 14.0], crown: 0.10 },
  saloon: { L: 16, W: 6.05, roof: 4.75, R: 1.13, axles: [3.05, 12.35], sill: 0.68, top: [[0, 2.2], [0.5, 2.5], [1.6, 2.86], [4.2, 3.2], [9, 3.38], [13.6, 3.6], [15.6, 3.62], [16, 3.42]], bow: [1.15, 0.9], square: 2.5,
    side: MODERN, nose: [[0, -0.35], [0.15, 0], [0.45, -0.02], [0.7, -0.12], [0.88, -0.28], [1, -0.52]], tail: [[0, -0.35], [0.2, 0], [0.45, -0.05], [0.6, -0.16], [0.93, -0.1], [1, -0.35]], cabin: [3.9, 7.2, 10.9, 14.3], lean: 0.71, posts: [9.0], end: [12.9, 11.6], crown: 0.16 },
  crossover: { L: 15.2, W: 6.1, roof: 5.5, R: 1.2, axles: [2.95, 11.8], sill: 0.88, top: [[0, 2.62], [0.4, 2.95], [1.3, 3.32], [3.7, 3.62], [8, 3.74], [12.5, 3.98], [14.9, 4.02], [15.2, 3.8]], bow: [1.0, 0.85], square: 2.7,
    side: MODERN, nose: [[0, -0.35], [0.18, 0], [0.5, 0], [0.75, -0.1], [0.9, -0.24], [1, -0.46]], tail: [[0, -0.35], [0.16, 0.05], [0.34, 0.02], [0.42, -0.12], [0.7, -0.2], [0.93, -0.16], [1, -0.3]], cabin: [3.5, 6.2, 12.8, 14.3], lean: 0.75, posts: [8.35, 11.4], end: [13.3, 12.55], crown: 0.14 },
  pickup: { L: 18.6, W: 6.5, roof: 6.1, R: 1.3, axles: [3.2, 14.6], sill: 1.15, top: [[0, 3.4], [0.4, 3.65], [1.2, 3.82], [4.4, 4.0], [10.6, 4.05], [18.3, 4.05], [18.6, 3.95]], bow: [0.6, 0.3], square: 3.6,
    side: [[0, -0.12], [0.08, -0.02], [0.4, 0], [0.62, 0.02], [0.9, -0.03], [1, -0.12]], nose: [[0, -0.3], [0.2, 0.05], [0.5, 0], [0.88, -0.06], [1, -0.4]], tail: [[0, -0.2], [0.14, 0.05], [0.24, 0.05], [0.28, -0.05], [0.95, -0.05], [1, -0.1]], cabin: [4.5, 6.3, 10.2, 10.7], lean: 0.80, posts: [8.4], end: [10.15, 9.9], crown: 0.08, bed: 11.0 },
};
/** A smooth line through points in order of their first coordinate. */
function curve(p: P2[], x: number): number {
  const n = p.length; if (x <= p[0][0]) return p[0][1]; if (x >= p[n - 1][0]) return p[n - 1][1];
  let i = 0; while (x > p[i + 1][0]) i++;
  const sl = (k: number) => (p[k + 1][1] - p[k][1]) / (p[k + 1][0] - p[k][0]), m = (k: number) => { if (k === 0) return sl(0); if (k === n - 1) return sl(n - 2); const a = sl(k - 1), b = sl(k); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const h = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * p[i][1] + (t3 - 2 * t2 + t) * h * m(i) + (3 * t2 - 2 * t3) * p[i + 1][1] + (t3 - t2) * h * m(i + 1);
}
const steps = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

/** A car from the 1950s on, centred on the origin, its front toward -x. The body is one skin that runs right round the car:
 *  `u` goes along it from the middle of the nose (0) round the corner (1), down the side to the rear corner (2) and to the
 *  middle of the tail (3); lamps, grilles and seams are laid on the same skin, so they follow its curves. */
function pressed(style: Pressed, far: Far): THREE.BufferGeometry {
  const s = SHAPES[style], b = new CarB(), hw = s.W / 2, late = style !== 'fifties' && style !== 'sixties' && style !== 'eighties', bright = style === 'fifties' || style === 'sixties', clad = style === 'crossover';
  const W = K3(1, 1, 1), dark = K3(0.018, 0.018, 0.02), black = K3(0.03, 0.03, 0.032), chr = K3(0.78, 0.78, 0.77), glassK = K3(1, 1, 1), smoke = clad || style === 'suv' ? K3(0.35, 0.35, 0.35) : K3(0.8, 0.8, 0.8), red = K3(0.36, 0.012, 0.012), Ra = s.R + (late ? 0.13 : 0.17);
  const xa = s.bow[0], xb = s.L - s.bow[1], top = (x: number) => curve(s.top, Math.max(0, Math.min(s.L, x))), wide = (x: number) => hw * (1 - 0.045 * ((x - s.L * 0.52) / (s.L / 2)) ** 2);
  const plan = (u: number): [number, number] => {
    if (u >= 1 && u <= 2) { const x = lerpN(xa, xb, u - 1); return [x, wide(x)]; }
    const f = u < 1, p = (f ? u : 3 - u) * Math.PI / 2, e = 2 / s.square, w = wide(f ? xa : xb), c = Math.pow(Math.max(0, Math.cos(p)), e), z = w * Math.pow(Math.max(0, Math.sin(p)), e); return f ? [xa - xa * c, z] : [xb + (s.L - xb) * c, z];
  };
  const out = (u: number): [number, number] => { const d = 0.012, a = plan(Math.max(0, u - d)), c = plan(Math.min(3, u + d)), tx = c[0] - a[0], tz = c[1] - a[1], l = Math.hypot(tx, tz) || 1; if (u < d) return [-1, 0]; if (u > 3 - d) return [1, 0]; return [-tz / l, tx / l]; };
  const base = (u: number) => s.sill + (u < 1 ? 0.12 * (1 - u) : u > 2 ? 0.25 * (u - 2) : 0);
  /** The skin at `u` and height y, `o` feet proud of it, on the near (z = 1) or far (-1) side. */
  const at = (u: number, y: number, z: number, o = 0): number[] => {
    const [x, w] = plan(u), [nx, nz] = out(u), y0 = base(u), t = Math.max(0, Math.min(1, (y - y0) / (top(x) - y0))), f = nx * nx, off = curve(s.side, t) * (1 - f) + curve(nx < 0 ? s.nose : s.tail, t) * f + o;
    return [x + nx * off, y, z * Math.max(0, w + nz * off)];
  };
  /** The way the skin faces there. */
  const facing = (u: number, y: number, z: number): number[] => { const a = at(Math.max(0, u - 0.02), y, 1), c = at(Math.min(3, u + 0.02), y, 1), lo = at(u, y - 0.06, 1), hi = at(u, y + 0.06, 1), p = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], q = [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]]; if (u < 0.01 || u > 2.99) p[0] = p[1] = 0;
    const n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], l = Math.hypot(n[0], n[1], n[2]) || 1; return [n[0] / l, n[1] / l, z * n[2] / l]; };
  const uAt = (x: number) => 1 + (x - xa) / (xb - xa), uz = (q: number, rear = false) => { const v = Math.asin(Math.pow(q, s.square / 2)) / (Math.PI / 2); return rear ? 3 - v : v; };
  // the shell, with the wheel arches cut out of it
  const lo2 = far === 2, nc = lo2 ? 2 : far ? 3 : 8, us = new Set<number>(); for (const v of steps(0, 1, nc)) { us.add(v); us.add(3 - v); } for (const v of steps(1, 2, lo2 ? 1 : far ? 3 : 9)) us.add(v);
  for (const a of s.axles) for (const t of lo2 ? [-0.85, -0.849, 0.849, 0.85] : far ? [-1.001, -1, -0.7, 0, 0.7, 1, 1.001] : [-1.001, -1, -0.951, -0.809, -0.588, -0.309, 0, 0.309, 0.588, 0.809, 0.951, 1, 1.001]) us.add(uAt(a + t * Ra));
  const U = [...us].sort((p, q) => p - q), arch = (u: number) => { const x = plan(u)[0]; if (u < 1 || u > 2) return 0; for (const a of s.axles) { const d = Math.abs(x - a); if (d <= Ra + 1e-6) return s.R + Math.sqrt(Math.max(0, Ra * Ra - d * d)); } return 0; };
  const T = lo2 ? [0, 0.6, 1] : far ? [0, 0.12, 0.6, 0.9, 1] : [...new Set([...s.side, ...s.nose, ...s.tail].map(p => p[0]))].sort((p, q) => p - q).filter((t, i, l) => !i || t - l[i - 1] > 0.035 || t === 1);
  for (const z of [1, -1]) b.skin(U.map(u => { const y0 = base(u), y1 = top(plan(u)[0]), lo = arch(u); return T.map(t => at(u, Math.max(lo, lerpN(y0, y1, t)), z)); }), W, PAINT, z < 0, U.map(u => { const y0 = base(u), y1 = top(plan(u)[0]), lo = arch(u); return T.map(t => facing(u, Math.max(lo, lerpN(y0, y1, t)), z)); }));
  // bonnet, waist and boot: from wing to wing
  const bedAt = s.bed === undefined ? 99 : s.bed, lid = (us: number[]) => us.map(u => { const e = at(u, top(plan(u)[0]), 1); return (lo2 ? [1, 0, -1] : [1, 0.9, 0.55, 0, -0.55, -0.9, -1]).map(q => [e[0], e[1] + s.crown * e[2] * e[2] / (hw * hw) * (1 - q * q), e[2] * q]); });
  b.skin(lid(U.filter(u => u < 1 || plan(u)[0] < Math.min(bedAt, s.L))), W, PAINT);
  if (s.bed !== undefined) { // the bed: rails, sides, floor and the inside of the tailgate
    const x0 = s.bed, x1 = s.L - 0.28, y1 = top(x0), w = hw - 0.42, fl = 2.55; b.box((x0 + x1) / 2, fl, 0, x1 - x0, 0.06, w * 2, black, MATT);
    for (const z of [1, -1]) { b.box((x0 + x1) / 2, y1 - 0.02, z * (w + 0.13), x1 - x0 + 0.2, 0.1, 0.36, black, MATT); b.box((x0 + x1) / 2, (fl + y1) / 2, z * w, x1 - x0, y1 - fl, 0.05, W, PAINT); }
    b.box(x0, (fl + y1) / 2, 0, 0.06, y1 - fl, w * 2, W, PAINT); b.box(x1 + 0.08, (fl + y1) / 2 + 0.02, 0, 0.16, y1 - fl, w * 2 + 0.3, W, PAINT);
  }
  // floor and wheel wells
  if (!lo2) b.box(s.L / 2, s.sill + 0.12, 0, s.L - 1.6, 0.2, s.W - 0.9, dark, MATT); if (!lo2) for (const x of [[0.7, s.axles[0] - Ra], [s.axles[0] + Ra, s.axles[1] - Ra], [s.axles[1] + Ra, s.L - 0.7]]) b.box((x[0] + x[1]) / 2, s.sill + 0.7, 0, x[1] - x[0], 1.2, s.W - 0.75, dark, MATT); b.box(s.L / 2, s.sill + 0.9, 0, s.L - 2, 1.5, s.W - 2.6, dark, MATT);
  if (!lo2) for (const a of s.axles) for (const z of [1, -1]) {
    const ring = steps(-0.32, Math.PI + 0.32, far ? 6 : 12), w = (x: number, y: number) => Math.abs(at(uAt(Math.max(xa, Math.min(xb, x))), y, 1)[2]);
    b.skin(ring.map(t => { const x = a - Math.cos(t) * Ra, y = Math.max(s.sill, s.R + Math.sin(t) * Ra), v = w(x, y); return [[x, y, z * (v + 0.005)], [x, y, z * (v - 0.95)]]; }), dark, MATT, z < 0);
    // the arch's rolled lip; on a crossover a broad black one
    if (!far) { const rr = Ra + (clad ? 0.2 : 0.07); b.skin(ring.map(t => { const c = -Math.cos(t), n = Math.sin(t), x = a + c * Ra, y = Math.max(s.sill, s.R + n * Ra), X = a + c * rr, Y = Math.max(s.sill, s.R + n * rr); return [[X, Y, z * (w(X, Y) + 0.004)], [lerpN(x, X, 0.6), lerpN(y, Y, 0.6), z * (w(x, y) + 0.05)], [x, y, z * (w(x, y) + 0.045)], [x, y, z * (w(x, y) - 0.12)]]; }), clad ? black : W, clad ? MATT : PAINT, z < 0); }
  }
  /** A sheet laid on the shell from u0 to u1 between two heights. */
  const lay = (u0: number, u1: number, lo: (u: number) => number, hi: (u: number) => number, o: number, k: THREE.Color, m: number, nu = 6, nv = 2, sides = [1, -1]) => { if (lo2) { nu = Math.min(nu, 2); nv = 1; } for (const z of sides) b.skin(steps(u0, u1, nu).map(u => steps(0, 1, nv).map(t => at(u, lerpN(lo(u), hi(u), t), z, o))), k, m, z < 0, steps(u0, u1, nu).map(u => steps(0, 1, nv).map(t => facing(u, lerpN(lo(u), hi(u), t), z)))); };
  // ---- the cabin: glass all round, with the pillars, rails and roof standing just proud of it
  const [A, B, D, E] = s.cabin, wb = hw - 0.20, wr = hw * s.lean, foot = (x: number) => top(x) - 0.03, head = (v: number) => s.roof - 0.13 - 0.34 * Math.pow(Math.abs(v - 0.42) / 0.58, 3) * (late ? 1 : 0.6);
  const cab = (v: number, t: number, o = 0): number[] => { const x0 = lerpN(A, E, v), x1 = lerpN(B, D, v), y = lerpN(foot(x0), head(v), t), z = (lerpN(wb, wr, t) + 0.10 * Math.sin(Math.PI * t)) * (1 - 0.05 * Math.pow(Math.abs(2 * v - 1), 8)) + o; return [lerpN(x0, x1, t), y, z]; };
  const vx = (x: number, t: number) => (x - lerpN(A, B, t)) / (lerpN(E, D, t) - lerpN(A, B, t));
  const face = (front: boolean, q: number, t: number, o = 0): number[] => { const e = cab(front ? 0 : 1, t), bow = (front ? 0.62 : 0.42) * (late ? 1 : 0.7), sg = front ? -1 : 1, k = 1 - Math.pow(Math.abs(q), 2.6); return [e[0] + sg * (bow * k * (1 - 0.35 * t) + o), e[1] + (1 - t) * 0.10 * k + t * 0.10 * k + o * 0.4, e[2] * q]; };
  const nv = lo2 ? 1 : far ? 2 : 4, side = (v0: (t: number) => number, v1: (t: number) => number, t0: number, t1: number, o: number, k: THREE.Color, m: number, n = 1, nt = nv) => { for (const z of [1, -1]) b.skin(steps(0, 1, n).map(q => steps(t0, t1, nt).map(t => { const p = cab(lerpN(v0(t), v1(t), q), t, o); return [p[0], p[1], p[2] * z]; })), k, m, z < 0); };
  const post0 = s.posts[0]; side(() => 0, t => vx(post0, t), 0.02, 0.96, 0, glassK, GLASS, far ? 1 : 3); side(t => vx(post0, t), () => 1, 0.02, 0.96, 0, smoke, GLASS, far ? 1 : 4);
  const Q = lo2 ? [1, 0, -1] : far ? [1, 0.5, -0.5, -1] : [1, 0.85, 0.5, 0, -0.5, -0.85, -1];
  for (const front of [true, false]) b.skin(steps(0.0, 0.97, far ? 1 : 3).map(t => Q.map(q => face(front, q, t))), front ? glassK : smoke, GLASS, !front);
  const edge = (t: number, v: number, f: number) => { const l = lerpN(E, D, t) - lerpN(A, B, t); return v < 0.5 ? f / l : 1 - f / l; };
  const trim = bright ? chr : black, trimM = bright ? CHROME : MATT, rail = late ? 0.86 : 0.84;
  if (!far) { side(() => 0, () => 1, rail - 0.05, rail, 0.02, trim, trimM, 8, 1); side(() => 0, () => 1, 0.05, 0.115, 0.024, trim, trimM, 8, 1); }
  side(() => 0, () => 1, rail, 1, 0.035, W, PAINT, far ? 2 : 8, lo2 ? 1 : 2); if (!lo2) side(() => 0, () => 1, -0.05, 0.065, 0.035, W, PAINT, far ? 2 : 8, 1);
  side(() => 0, t => edge(t, 0, late ? 0.30 : 0.22), 0, 1, 0.036, W, PAINT); side(t => vx(lerpN(s.end[0], s.end[1], t), t), () => 1, 0, 1, 0.036, W, PAINT, lo2 ? 1 : 2);
  for (const p of s.posts) { const h = style === 'fifties' || style === 'sixties' || style === 'pickup' ? 0.11 : 0.14, blk = late && style !== 'pickup'; side(t => vx(p - h, t), t => vx(p + h, t), 0, 0.98, 0.022, blk ? black : W, blk ? MATT : PAINT); }
  for (const front of [true, false]) {
    const strip = (t0: number, t1: number, o: number, k: THREE.Color, m: number) => b.skin([t0, t1].map(t => Q.map(q => face(front, q, t, o))), k, m, !front), jamb = front ? 0.045 : late ? 0.12 : 0.07;
    strip(0.88, 1.0, 0.03, W, PAINT); if (!far) strip(-0.02, 0.07, 0.02, black, MATT);
    if (!lo2) for (const z of [1, -1]) b.skin([1.0, 1 - jamb].map(q => steps(0, 1, nv).map(t => { const p = face(front, q * z, t, 0.03); return [p[0], p[1], p[2]]; })), W, PAINT, front === (z > 0));
  }
  const RQ = lo2 ? [1, 0, -1] : far ? [1, 0.6, -0.6, -1] : [1, 0.95, 0.8, 0.4, 0, -0.4, -0.8, -0.95, -1];
  b.skin(steps(0, 1, lo2 ? 2 : far ? 3 : 8).map(v => RQ.map(q => { const e = cab(v, 1, 0.035), k = 1 - Math.pow(Math.abs(q), 2.6), fr = Math.pow(1 - v, 5), re = Math.pow(v, 5), f = late ? 1 : 0.7; return [e[0] - (0.62 * 0.65 * f * k + 0.03) * fr + (0.42 * 0.65 * f * k + 0.03) * re, e[1] + 0.10 * k + 0.05 * (1 - Math.pow(Math.abs(q), 12)), e[2] * q]; })), W, PAINT);
  // ---- fittings
  if (!far) {
    // doors, bonnet and boot: the gaps round them
    const gap = (x: (t: number) => number, y0: number, y1: (x: number) => number) => { for (const z of [1, -1]) b.skin([-0.022, 0.022].map(d => steps(0, 1, 6).map(t => { const X = x(t) + d, lo = Math.max(y0, arch(uAt(X)) + 0.02), y = lerpN(lo, y1(X), t); return at(uAt(X), y, z, 0.02); })), dark, MATT, z < 0); };
    const doors = [A + 0.55, ...s.posts]; if (s.posts.length === 1) doors.push(style === 'pickup' ? 10.5 : Math.min(s.end[0] - 0.1, s.axles[1] - 0.15)); for (const x of doors) gap(() => x, s.sill + 0.12, X => top(X) - 0.03);
    for (const z of [1, -1]) b.skin(steps(uAt(doors[0]), uAt(Math.min(doors[doors.length - 1], s.axles[1] - Ra)), 4).map(u => [s.sill + 0.12, s.sill + 0.155].map(y => at(u, y, z, 0.02))), dark, MATT, z < 0);
    if (style !== 'pickup') for (const [x0, x1] of [[0.9, A - 0.35], [E + 0.25, s.L - 0.35]] as const) if (x1 > x0 + 0.6) for (const z of [1, -1]) b.skin(steps(x0, x1, 4).map(x => { const e = at(uAt(Math.max(xa, Math.min(xb, x))), top(x), 1); return [0.86, 0.87].map(q => [x, top(x) + s.crown * (1 - q * q) + 0.022, z * e[2] * q]); }), dark, MATT, z > 0);
    const hy = (x: number) => top(x) - (late ? 0.55 : 0.42); for (const x of doors.slice(1, late ? 3 : 2)) for (const z of [1, -1]) { const p = at(uAt(x - 0.42), hy(x), z, 0.045); b.box(p[0], p[1], p[2], 0.52, 0.09, 0.08, late ? W : chr, late ? PAINT : CHROME); }
    for (const z of [1, -1]) { const m = new THREE.SphereGeometry(1, 9, 6); m.scale(late ? 0.22 : 0.12, late ? 0.24 : 0.2, late ? 0.38 : 0.24); m.translate(A + (late ? 1.35 : 1.0), top(A + 1) + 0.33, z * (hw + (late ? 0.12 : 0.05))); b.geo(m, late ? W : chr, late ? PAINT : CHROME); b.box(A + (late ? 1.4 : 1.05), top(A + 1) + 0.12, z * (hw - 0.12), 0.14, 0.12, 0.34, black, MATT); }
    // wipers at rest
    for (const z of [0.3, 1.35]) { const p = face(true, z / wb, 0.10, 0.05), q = face(true, (z - 1.3) / wb, 0.14, 0.06), g = new THREE.BoxGeometry(0.05, 0.05, Math.hypot(p[2] - q[2], p[1] - q[1])); g.rotateX(Math.atan2(p[1] - q[1], -(p[2] - q[2]))); g.translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); b.geo(g, dark, MATT); }
    if (clad) lay(uAt(s.axles[0] + Ra), uAt(s.axles[1] - Ra), () => s.sill - 0.02, () => s.sill + 0.34, 0.03, black, MATT, 6, 2);
    if (style === 'suv' || clad) for (const z of [1, -1]) b.skin(steps(0.16, 0.9, 8).map((v, i) => { const p = cab(v, 1), y = p[1] + (i % 8 ? 0.17 : 0.02), w = z * (p[2] - 0.16); return [[p[0], y - 0.06, w - 0.05], [p[0], y, w - 0.05], [p[0], y, w + 0.05], [p[0], y - 0.06, w + 0.05]]; }), black, MATT);
    if (style === 'eighties') lay(uAt(s.axles[0] + Ra + 0.1), uAt(s.axles[1] - Ra - 0.1), () => 1.75, () => 1.9, 0.035, black, MATT, 4, 1);
    if (bright) lay(uAt(1.6), uAt(s.L - 1.2), () => style === 'fifties' ? 2.62 : 2.52, () => style === 'fifties' ? 2.70 : 2.58, 0.035, chr, CHROME, 8, 1);
  }
  const ft = (u: number) => top(plan(u)[0]), lens = K3(0.85, 0.86, 0.88);
  if (late) {
    // the face: grille, lower intake, lamps drawn back round the corners
    const tall = style === 'suv' || style === 'pickup' || clad, gt = (u: number) => ft(u) - (tall ? 0.42 : 0.34), gh = tall ? 0.72 : style === 'saloon' ? 0.62 : 0.34;
    lay(0, uz(0.46), u => gt(u) - gh, gt, 0.02, dark, MATT, 5, 2); lay(0, uz(0.60), u => base(u) + 0.16, u => base(u) + (clad ? 0.62 : 0.46), 0.02, black, MATT, 5, 1);
    if (!far) { for (const t of style === 'sedan' ? [0.5] : [0.2, 0.5, 0.8]) lay(0, uz(0.44), u => gt(u) - gh * t - 0.03, u => gt(u) - gh * t + 0.03, 0.05, style === 'crossover' ? black : chr, style === 'crossover' ? MATT : CHROME, 5, 1); lay(uz(0.74), uz(0.93), u => base(u) + 0.22, u => base(u) + 0.5, 0.018, black, MATT, 3, 1); if (clad) lay(0, uAt(s.axles[0] - Ra) - 0.005, u => base(u) - 0.02, u => base(u) + 0.24, 0.035, black, MATT, 12, 2); }
    const l0 = uz(0.52), l1 = uAt(xa + (style === 'suv' || style === 'pickup' ? 0.15 : 0.75)), hi = (u: number) => gt(u) + 0.10 + 0.05 * (u - l0) / (l1 - l0), lo = (u: number) => hi(u) - lerpN(tall && !clad ? 0.62 : 0.30, tall && !clad ? 0.55 : 0.24, (u - l0) / (l1 - l0));
    lay(l0, l1, lo, hi, 0.02, far ? lens : K3(0.10, 0.105, 0.11), LENS, 7, 2);
    if (!far) { lay(l0 + 0.02, l1 - 0.03, u => hi(u) - 0.075, u => hi(u) - 0.025, 0.032, K3(1, 1, 1), LENS, 6, 1); for (const q of style === 'sedan' ? [0.35] : [0.22, 0.45]) { const u = lerpN(l0, l1, q); lay(u - 0.045, u + 0.045, v => lerpN(lo(v), hi(v), 0.18), v => lerpN(lo(v), hi(v), 0.66), 0.03, chr, CHROME, 3, 1); } }
    // the tail: lamps wrapped round the corner, a dark lower bumper
    const tallR = style === 'suv' || style === 'pickup', r0 = uAt(xb - (tallR ? 0.05 : 0.55)), r1 = uz(tallR ? 0.86 : style === 'sedan' ? 0.58 : 0.48, true), rh = (u: number) => ft(u) - (tallR ? 0.45 : 0.32) - (clad ? 0.1 : 0), rl = (u: number) => rh(u) - lerpN(tallR ? 1.15 : 0.42, tallR ? 1.15 : 0.26, (u - r0) / (r1 - r0));
    lay(r0, r1, rl, rh, 0.02, red, LENS, 7, 2); if (!far && !tallR) lay(lerpN(r0, r1, 0.62), lerpN(r0, r1, 0.92), u => lerpN(rl(u), rh(u), 0.2), u => lerpN(rl(u), rh(u), 0.55), 0.03, K3(0.55, 0.52, 0.5), LENS, 3, 1);
    if (clad) lay(uAt(s.axles[1] + Ra) + 0.005, 3, u => base(u) - 0.02, u => base(u) + lerpN(0.34, 0.6, Math.max(0, u - 2)), 0.035, black, MATT, 14, 3); else lay(uz(0.8, true), 3, u => base(u) + 0.02, u => base(u) + 0.3, 0.03, black, MATT, 7, 2);
    if (!far && !tallR) for (const y of [style === 'crossover' ? 0.36 : 0.52]) lay(uz(0.8, true), 3, u => base(u) + (ft(u) - base(u)) * y, u => base(u) + (ft(u) - base(u)) * y + 0.035, 0.006, dark, MATT, 5, 1);
  } else {
    // grille and lamps of the older cars, and bumpers that stand off the body
    const y1 = (u: number) => ft(u) - (style === 'eighties' ? 0.22 : 0.42), gh = style === 'fifties' ? 0.75 : style === 'sixties' ? 0.62 : 0.52, gw = uz(style === 'fifties' ? 0.66 : 0.92);
    lay(0, gw, u => y1(u) - gh, y1, 0.012, dark, MATT, 6, 2);
    if (!far) { for (const t of style === 'eighties' ? [0.3, 0.55, 0.8] : [0.12, 0.38, 0.64, 0.9]) lay(0, style === 'eighties' ? uz(0.5) : gw, u => y1(u) - gh * t - 0.025, u => y1(u) - gh * t + 0.025, 0.045, chr, CHROME, 6, 1); }
    for (const z of [1, -1]) for (const q of style === 'sixties' ? [0.62, 0.83] : [0.80]) {
      const u = uz(q), y = y1(0.3) - (style === 'fifties' ? 0.05 : gh / 2), p = at(u, y, z, 0.03);
      if (style === 'eighties') lay(uz(0.58), uz(0.95), v => y1(v) - 0.46, v => y1(v) - 0.05, 0.035, lens, LENS, 3, 1, [z]);
      else { const r = style === 'fifties' ? 0.36 : 0.27, g = new THREE.SphereGeometry(r, lo2 ? 6 : far ? 8 : 14, lo2 ? 2 : far ? 3 : 5, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, 0.32, 1); g.rotateZ(Math.PI / 2); g.translate(p[0] - 0.02, y, p[2]); b.geo(g, lens, LENS); if (!far) { const t = new THREE.TorusGeometry(r, 0.05, 5, 16); t.rotateY(Math.PI / 2); t.translate(p[0] - 0.03, y, p[2]); b.geo(t, chr, CHROME); } }
    }
    if (style === 'eighties') { for (const z of [1, -1]) lay(uz(0.52, true), uz(0.97, true), v => ft(v) - 0.95, v => ft(v) - 0.42, 0.025, red, LENS, 3, 1, [z]); }
    else for (const z of [1, -1]) { if (style === 'fifties') { const p = at(uz(0.86, true), 2.75, z, 0.02), g = new THREE.SphereGeometry(1, 8, 6); g.scale(0.16, 0.34, 0.17); g.translate(p[0], p[1], p[2]); b.geo(g, red, LENS); } else lay(uz(0.50, true), uz(0.94, true), v => ft(v) - 0.82, v => ft(v) - 0.42, 0.03, red, LENS, 4, 1, [z]); }
    const sec: P2[] = style === 'eighties' ? [[0, 1.2], [0.26, 1.22], [0.30, 1.42], [0.27, 1.66], [0, 1.7]] : [[0.10, 1.12], [0.28, 1.2], [0.33, 1.4], [0.27, 1.62], [0.10, 1.7]], bk = style === 'eighties' ? K3(0.09, 0.09, 0.095) : chr;
    for (const z of [1, -1]) for (const [u0, u1] of [[0, uAt(xa + 0.7)], [uAt(xb - 0.7), 3]]) b.skin(steps(u0, u1, lo2 ? 3 : far ? 4 : 9).map(u => (lo2 ? [sec[0], sec[2], sec[4]] : sec).map(([o, y]) => { const f = Math.min(1, Math.abs(u < 1.5 ? uAt(xa + 0.7) - u : u - uAt(xb - 0.7)) / 0.06); return at(u, y, z, o * Math.max(0.05, f)); })), bk, style === 'eighties' ? MATT : CHROME, z < 0);
  }
  if (!far) for (const [u, y] of [[0, s.sill + (late ? 0.62 : 0.55)], [3, late ? s.sill + (style === 'sedan' || style === 'saloon' ? 1.05 : 1.75) : style === 'eighties' ? 2.25 : 1.95]]) { const p = at(u, y, 1, late ? 0.05 : u ? 0.05 : 0.38); b.box(p[0], y, 0, 0.04, 0.45, 0.98, K3(0.62, 0.64, 0.66), MATT); b.box(p[0] + (u ? 0.022 : -0.022), y - 0.02, 0, 0.012, 0.16, 0.72, K3(0.10, 0.14, 0.30), MATT); }
  // ---- wheels, flush with the body: tyre, rim and the brake in the dark behind it
  const NW = lo2 ? 7 : far ? 10 : 22, rim = s.R * (late ? 0.74 : 0.62);
  for (const a of s.axles) for (const z of [1, -1]) {
    const zo = z * (wide(a) - 0.05), prof: P2[] = lo2 ? [[0, -0.04], [s.R, -0.04], [s.R, -0.6]] : far ? [[rim, -0.02], [s.R, -0.08], [s.R, -0.6]] : [[rim, -0.05], [rim * 1.04, 0], [s.R * 0.90, 0.02], [s.R * 0.97, -0.05], [s.R, -0.14], [s.R, -0.55], [s.R * 0.95, -0.66]];
    b.skin(steps(0, Math.PI * 2, NW).map(t => prof.map(([q, d]) => [a + Math.cos(t) * q, s.R + Math.sin(t) * q, zo + z * d])), K3(0.028, 0.028, 0.03), MATT, z < 0);
    const disc = (q: number, d: number, k: THREE.Color, m: number, n = 18) => { const g = new THREE.CircleGeometry(q, n); if (z < 0) g.rotateY(Math.PI); g.translate(a, s.R, zo + z * d); b.geo(g, k, m); }, alloy = K3(0.55, 0.56, 0.58);
    if (far) { if (!lo2) disc(rim, -0.06, K3(0.42, 0.42, 0.43), CHROME, 8); continue; }
    if (late) {
      disc(rim, -0.34, dark, MATT); disc(rim * 0.62, -0.30, K3(0.22, 0.22, 0.23), CHROME);
      b.skin(steps(0, Math.PI * 2, NW).map(t => ([[rim * 1.01, 0.0], [rim * 0.93, -0.03], [rim * 0.9, -0.3]] as P2[]).map(([q, d]) => [a + Math.cos(t) * q, s.R + Math.sin(t) * q, zo + z * d])), alloy, CHROME, z > 0);
      const n = style === 'saloon' || clad ? 5 : style === 'sedan' ? 7 : 6; for (let i = 0; i < n; i++) for (const f of n === 5 ? [-0.17, 0.17] : [0]) { const w = n === 5 ? 0.075 : 0.13, th = i / n * Math.PI * 2 + 0.3, p = (r: number, ph: number, h: number, d: number) => [a + Math.cos(th + ph) * r + -Math.sin(th + ph) * h, s.R + Math.sin(th + ph) * r + Math.cos(th + ph) * h, zo + z * d]; b.skin([[-w, -0.10], [-w * 0.6, -0.01], [w * 0.6, -0.01], [w, -0.10]].map(([h, d]) => [p(rim * 0.12, f * 0.2, h * 1.3, d - 0.02), p(rim * 0.55, f * 0.8, h, d - 0.03), p(rim * 0.95, f, h * 0.9, d)]), clad ? K3(0.30, 0.30, 0.32) : alloy, CHROME, z > 0); }
      disc(rim * 0.2, 0.0, alloy, CHROME, 10);
    } else {
      disc(rim, -0.08, style === 'eighties' ? K3(0.35, 0.35, 0.36) : W, style === 'eighties' ? CHROME : PAINT); const h = new THREE.SphereGeometry(rim * (style === 'sixties' ? 0.9 : 0.7), 18, 4, 0, Math.PI * 2, 0, Math.PI / 2); h.scale(1, 0.2, 1); h.rotateX(z * Math.PI / 2); h.translate(a, s.R, zo - z * 0.07); b.geo(h, style === 'eighties' ? K3(0.5, 0.5, 0.51) : chr, CHROME);
      if (style !== 'eighties') { const ww = new THREE.RingGeometry(s.R * (style === 'fifties' ? 0.66 : 0.74), s.R * (style === 'fifties' ? 0.84 : 0.79), NW, 1); if (z < 0) ww.rotateY(Math.PI); ww.translate(a, s.R, zo + z * 0.028); b.geo(ww, K3(0.72, 0.71, 0.66), MATT); }
    }
  }
  const g = b.build([A + 0.4, E - 0.3, foot((A + E) / 2), s.roof - 0.12]); g.translate(-s.L / 2, 0, 0); shift(g, s.L); return g;
}
/** The cabin's box goes with the car when the car is centred (carMaterial looks through the glass into it). */
function shift(g: THREE.BufferGeometry, L: number) { const c = g.attributes.cab; for (let i = 0; i < c.count; i++) { c.setX(i, c.getX(i) - L / 2); c.setY(i, c.getY(i) - L / 2); } }

/** How simply a car is drawn: 0 in full, 1 with a quarter of the triangles, 2 (streets away) with a twentieth. */
type Far = 0 | 1 | 2;
/** A car centred on the origin, its front toward -x. */
export function carGeo(style: CarStyle, far: Far = 0): THREE.BufferGeometry { return proto('car4' + style + far, () => style === 't' || style === 'open' || style === 'coach' ? touring(style, far) : style === 'thirties' ? rounded(far) : pressed(style, far)); }

/** Where a line of points (z, y) running up and over a car's half-section passes height y, or width z. */
const across = (r: P2[], y: number) => { for (let i = 0; i < r.length - 1; i++) if (y <= r[i + 1][1]) return lerpN(r[i][0], r[i + 1][0], Math.max(0, (y - r[i][1]) / Math.max(1e-4, r[i + 1][1] - r[i][1]))); return 0; };
const over = (r: P2[], z: number) => { for (let i = r.length - 1; i > 0; i--) if (z <= r[i - 1][0]) return lerpN(r[i][1], r[i - 1][1], Math.max(0, (z - r[i][0]) / Math.max(1e-4, r[i - 1][0] - r[i][0]))); return r[0][1]; };

/** A car of the 1910s and '20s on high spoked wheels. The open tourers, most with the canvas top up and some with it folded,
 *  the flat wings running down into the running boards and the wooden wheels are those standing on Addison in the 1914 game-day
 *  photograph (rwf/1914-addison-weeghman-park-wrigley-field-450x450.jpg). `coach` is the closed car of the 1920s. */
function touring(kind: 'open' | 't' | 'coach', far: Far): THREE.BufferGeometry {
  const b = new CarB(), W = K3(1, 1, 1), black = K3(0.014, 0.014, 0.015), hide = K3(0.035, 0.026, 0.02), canvas = K3(0.065, 0.056, 0.044), brass = kind === 'coach' ? K3(0.6, 0.6, 0.6) : K3(0.62, 0.46, 0.17), wood = K3(0.17, 0.10, 0.05), rubber = K3(0.10, 0.10, 0.098), L = 11.8, R = 1.27, ax = [1.95, 10.2], shut = kind === 'coach';
  // bonnet and tub: half-width, top and bottom along the car
  const wd: P2[] = [[1.75, 0.82], [4.1, 1.18], [4.9, 1.72], [8, 1.88], [9.9, 1.72], [10.55, 1.42]], tp: P2[] = [[1.75, 3.45], [4.1, 3.62], [4.5, 3.78], [5.2, 3.62], [8.5, 3.62], [9.6, 3.82], [10.55, 3.78]], sect = (x: number, o = 0): P2[] => { const w = curve(wd, x) + o, y = curve(tp, x) + o, k = x < 4.6 ? 1 : 0; return [[w * 0.95, 1.75], [w, 2.4], [w, y - 0.35], [w * lerpN(0.985, 0.9, k), y - 0.12], [w * lerpN(0.95, 0.62, k), y - lerpN(0.01, 0.0, k)], [0, y + 0.09 * k]]; };
  const both = (r: P2[], x: number) => [...r.map(([z, y]) => [x, y, z]), ...r.slice(0, -1).reverse().map(([z, y]) => [x, y, -z])];
  const X = far ? [1.75, 4.1, 4.9, 8, 10.55] : [1.75, 2.5, 3.3, 4.1, 4.3, 4.5, 4.7, 4.95, 6, 7.2, 8.4, 9.4, 10, 10.35, 10.55], n0 = X.findIndex(x => x >= 4.5);
  b.skin(X.slice(0, n0 + 1).map(x => both(sect(x), x)), W, PAINT);
  for (const z of [1, -1]) { const rows = X.slice(n0).map(x => sect(x).slice(0, 5).map(([w, y]) => [x, y, z * w])); b.skin(rows, W, PAINT, z < 0); if (!shut) b.skin(rows.map(r => r.map(p => [p[0], p[1], p[2] - z * 0.09])), hide, MATT, z > 0); }
  { const e = sect(10.55).slice(0, 5); b.skin([1, 0.5, 0, -0.5, -1].map(q => e.map(([w, y]) => [10.55 + 0.22 * (1 - q * q), y, w * q])), W, PAINT); if (!shut) b.skin([1, 0.5, 0, -0.5, -1].map(q => e.map(([w, y]) => [10.46 + 0.22 * (1 - q * q), y, w * q])), hide, MATT, true); }
  b.box(7.5, 1.9, 0, 6, 0.1, 3.2, black, MATT); b.box(6, 1.55, 0, 9.4, 0.28, 1.9, black, MATT);
  // the radiator in its brass (later nickel) shell
  b.box(1.72, 2.62, 0, 0.16, 1.75, 1.52, brass, CHROME); b.box(1.63, 2.58, 0, 0.03, 1.36, 1.24, K3(0.05, 0.045, 0.035), MATT); if (!far) { const c = new THREE.CylinderGeometry(0.09, 0.11, 0.2, 8); c.translate(1.72, 3.6, 0); b.geo(c, brass, CHROME); for (let i = 0; i < 7; i++) for (const z of [1, -1]) b.box(2.35 + i * 0.2, 2.75, z * (curve(wd, 2.35 + i * 0.2) + 0.005), 0.05, 0.62, 0.03, black, MATT); }
  // wings, running boards and the apron behind them
  const wing: P2[] = [[0.62, 2.05], [0.72, 2.45], [1.05, 2.8], [1.6, 2.98], [2.2, 2.96], [2.8, 2.7], [3.4, 2.1], [3.85, 1.45], [4.2, 1.2], [6, 1.17], [7.9, 1.17], [8.3, 1.3], [8.6, 1.9], [9.0, 2.5], [9.6, 2.88], [10.3, 2.98], [11.0, 2.82], [11.45, 2.4], [11.65, 1.95]];
  for (const z of [1, -1]) { const w = (far ? wing.filter((_, i) => i % 2 === 0 || i === 9) : wing).map(([x, y]) => [[-0.42, -0.07], [-0.40, 0], [0, 0.05], [0.44, 0], [0.47, -0.09]].map(([d, h]) => [x, y + h, z * (2.32 + d)])); b.skin(w, black, PAINT_BLACK, z > 0); b.skin(w.map(r => r.map(p => [p[0], p[1] - 0.05, p[2]])), black, MATT, z < 0); b.box(6.1, 1.5, z * 1.87, 4.2, 0.62, 0.05, black, MATT); }
  // seats, wheel, screen
  if (!shut) {
    for (const [x, w, y] of [[6.75, 1.62, 3.98], [9.85, 1.55, 4.02]]) { const g = new THREE.CapsuleGeometry(0.2, 1.15, 3, 8); g.rotateZ(0.16); g.scale(1, 1, 1); for (const q of far ? [0] : [-0.75, -0.25, 0.25, 0.75]) { const c = g.clone(); c.scale(1, 1, far ? w * 4.4 : w * 1.28); c.translate(x, y - 0.62, q * w * 1.0); b.geo(c, hide, SHEEN); } b.box(x - 0.8, 2.75, 0, 1.5, 0.42, w * 2, hide, SHEEN); }
    if (!far) { const g = new THREE.TorusGeometry(0.62, 0.045, 5, 18); g.rotateY(Math.PI / 2); g.rotateZ(-0.75); g.translate(5.55, 3.95, 0.82); b.geo(g, wood, SHEEN); const c = new THREE.CylinderGeometry(0.04, 0.04, 1.4, 5); c.rotateZ(0.82); c.translate(5.05, 3.45, 0.82); b.geo(c, brass, CHROME); }
    for (const z of [1.42, -1.42]) b.box(4.72, 4.55, z, 0.07, 1.9, 0.07, brass, CHROME); for (const y of [3.68, 4.6, 5.5]) b.box(4.72, y, 0, 0.06, 0.07, 2.84, brass, CHROME);
    if (kind === 't') { // the canvas top on its bows, open at the sides, with a curtain behind
      const xs = far ? [4.45, 7.4, 10.4] : [4.45, 5.4, 6.4, 7.4, 8.4, 9.4, 10.2, 10.45], ty = (x: number) => 6.05 + 0.30 * Math.sin(Math.PI * Math.min(1, Math.max(0, (x - 3.4) / 8.6))) - (Math.abs((x - 4.4) % 2) > 0.5 && Math.abs((x - 4.4) % 2) < 1.5 ? 0.04 : 0), hem = (r: number[][][], f: boolean) => { b.skin(r, canvas, MATT, f); b.skin(r.map(q => q.map(p => [p[0], p[1] - 0.03, p[2] * 0.99])), canvas, MATT, !f); };
      hem(xs.map(x => [[1.86, -0.34], [1.84, -0.1], [1.6, 0.02], [0.8, 0.10], [0, 0.12], [-0.8, 0.10], [-1.6, 0.02], [-1.84, -0.1], [-1.86, -0.34]].map(([z, d]) => [x, ty(x) + d, z])), false);
      hem([0, 0.35, 0.7, 1].map(q => [1.8, 0.9, 0, -0.9, -1.8].map(z => [lerpN(10.42, 10.62, q), lerpN(ty(10.4) - 0.05, 3.8, q), z * lerpN(1, 0.8, q)])), true);
      if (!far) { b.box(10.56, 5.3, 0, 0.03, 0.5, 1.3, K3(0.4, 0.4, 0.36), LENS); for (const x of [6.6, 8.6, 10.2]) for (const z of [1.82, -1.82]) { const g = new THREE.BoxGeometry(0.07, 2.45, 0.07); g.rotateZ((x - 8.9) * 0.10); g.translate(lerpN(x, 9.1, 0.3), 4.9, z); b.geo(g, wood, MATT); } }
    } else { const g = new THREE.CapsuleGeometry(0.34, 2.7, 4, 9); g.rotateX(Math.PI / 2); g.scale(1.3, 1, 1); g.translate(10.75, 4.0, 0); b.geo(g, canvas, MATT); }
  } else { // the closed car: an upright box of glass with a dark fabric roof
    const xa = 4.62, xb = 10.45, wt = 1.8, y0 = 3.55, y1 = 6.0, z0 = (x: number) => Math.min(wt, curve(wd, x)), pane = (p: number[][], z: number, k = W, m = GLASS) => b.skin([[p[0], p[1]], [p[3], p[2]]], k, m, z < 0);
    for (const z of [1, -1]) { b.skin([xa, 5.2, 7.5, 9.7, 10.25, xb].map(x => [y0 - 0.05, y1 - 0.2, y1].map(y => [x, y, z * (z0(Math.min(x, 9.9)) - (x > 10.3 ? 0.25 : 0) - (y > y1 - 0.1 ? 0.06 : 0))])), W, PAINT, z < 0);
      for (const [p, q] of [[5.05, 6.75], [7.05, 8.6], [8.9, 9.95]]) { const zz = (x: number) => z * (Math.max(z0(p), z0(q)) + 0.03), at = (x: number, y: number) => [x, y, zz(x)]; pane([at(p, 3.98), at(p, 5.62), at(q, 5.62), at(q, 3.98)], z, K3(0.8, 0.8, 0.8)); if (!far) { b.box((p + q) / 2, 3.96, zz(p), q - p + 0.1, 0.06, 0.05, black, MATT); b.box((p + q) / 2, 5.64, zz(p), q - p + 0.1, 0.06, 0.05, black, MATT); b.box(q - 0.22, 3.42, z * (z0(q) + 0.06), 0.36, 0.07, 0.07, brass, CHROME); } } }
    b.skin([[xb, y0 - 0.05], [xb + 0.06, 4.6], [xb, y1]].map(([x, y]) => [1.55, 0.8, 0, -0.8, -1.55].map(z => [x + 0.10 * (1 - (z / 1.55) ** 2), y, z])), W, PAINT, true); b.box(xb + 0.16, 5.0, 0, 0.03, 0.72, 1.7, K3(0.10, 0.11, 0.12), LENS);
    b.skin([[xa, y0 - 0.1], [xa + 0.12, 3.82], [xa + 0.14, 5.55], [xa, y1]].map(([x, y]) => [1.62, 0, -1.62].map(z => [x, y, z])), W, PAINT); b.skin([[xa + 0.09, 3.9], [xa + 0.11, 5.5]].map(([x, y]) => [1.45, 0, -1.45].map(z => [x - 0.03, y, z])), W, GLASS);
    b.skin([xa - 0.35, xa - 0.05, 6, 8, 10, xb + 0.1].map((x, i) => [[1.84, 0], [1.72, 0.12], [0.9, 0.22], [0, 0.25], [-0.9, 0.22], [-1.72, 0.12], [-1.84, 0]].map(([z, d]) => [x, y1 - 0.10 + d * (i ? 1 : 0.4) + 0.08 * Math.sin(Math.PI * i / 5), z])), K3(0.03, 0.03, 0.03), MATT);
    
  }
  if (!far) for (const x of [4.95, 6.7, 8.5]) for (const z of [1, -1]) b.box(x, 2.75, z * (curve(wd, x) + 0.008), 0.03, 1.55, 0.02, black, MATT);
  // lamps: two big drums in front, two small ones by the screen, one red behind
  const drum = (x: number, y: number, z: number, r: number, l: number, k: THREE.Color) => { const g = new THREE.SphereGeometry(r, far ? 6 : 12, far ? 3 : 6, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, l / r, 1); g.rotateZ(-Math.PI / 2); g.translate(x, y, z); b.geo(g, brass, CHROME); const c = new THREE.CircleGeometry(r * 0.88, far ? 6 : 12); c.rotateY(-Math.PI / 2); c.translate(x - 0.015, y, z); b.geo(c, k, LENS); const t = new THREE.RingGeometry(r * 0.86, r * 1.02, far ? 6 : 12, 1); t.rotateY(-Math.PI / 2); t.translate(x - 0.02, y, z); b.geo(t, brass, CHROME); };
  for (const z of [1.02, -1.02]) { drum(1.25, 3.05, z, 0.36, 0.42, K3(0.75, 0.74, 0.68)); b.box(1.45, 2.35, z, 0.08, 1.1, 0.08, black, MATT); if (!far && !shut) drum(4.42, 3.95, z * 1.42, 0.14, 0.2, K3(0.7, 0.66, 0.5)); }
  b.box(11.0, 2.6, 1.3, 0.12, 0.2, 0.2, K3(0.30, 0.01, 0.01), LENS); b.box(11.02, 2.25, 0.8, 0.03, 0.4, 0.95, K3(0.5, 0.5, 0.46), MATT); for (const a of ax) b.box(a, R, 0, 0.16, 0.16, 4.5, black, MATT);
  // wheels: tyre, felloe, twelve wooden spokes and a hub, open between
  const NW = far ? 10 : 26; for (const a of ax) for (const z of [1, -1]) {
    const zc = z * 2.36, g = new THREE.TorusGeometry(R - 0.14, 0.14, far ? 4 : 8, NW); g.translate(a, R, zc); b.geo(g, rubber, MATT); if (!far) { const f = new THREE.TorusGeometry(R - 0.30, 0.075, 4, NW); f.translate(a, R, zc); b.geo(f, wood, SHEEN); }
    for (let i = 0; i < (far ? 3 : 6); i++) { const s = new THREE.BoxGeometry((R - 0.3) * 2, 0.11, 0.09); s.rotateZ(i / (far ? 3 : 6) * Math.PI); s.translate(a, R, zc); b.geo(s, wood, SHEEN); } const h = new THREE.CylinderGeometry(0.17, 0.2, 0.36, far ? 5 : 10); h.rotateX(Math.PI / 2); h.translate(a, R, zc); b.geo(h, brass, CHROME);
  }
  const g = b.build([4.7, 10.35, 3.75, 6.0]); g.translate(-L / 2, 0, 0); shift(g, L); return g;
}

/** A sedan of the later 1930s and '40s: a rounded body with a long narrow bonnet, separate pontoon wings, running boards. */
function rounded(far: Far): THREE.BufferGeometry {
  const b = new CarB(), W = K3(1, 1, 1), dark = K3(0.016, 0.016, 0.018), chr = K3(0.78, 0.78, 0.77), L = 16.2, R = 1.17, ax = [3.0, 12.7];
  const wd: P2[] = [[1.3, 0.10], [1.42, 0.36], [1.75, 0.62], [2.6, 0.86], [4.4, 1.32], [5.5, 1.95], [6.3, 2.24], [8.8, 2.40], [11.2, 2.32], [13.2, 1.95], [14.8, 1.35], [15.45, 0.9], [15.6, 0.55]];
  const tp: P2[] = [[1.3, 3.15], [1.55, 3.42], [2.2, 3.66], [4, 3.88], [5.55, 3.98], [6.75, 5.30], [7.3, 5.54], [8.6, 5.68], [10.4, 5.60], [11.8, 5.2], [13.1, 4.5], [14.5, 3.6], [15.3, 2.8], [15.6, 2.3]], belt = 3.86;
  const sect = (x: number, o = 0): P2[] => { const w = curve(wd, x) + o, y = curve(tp, x) + o, cab = Math.max(0, Math.min(1, (y - belt) / 1.4)), lo = 1.62 + 0.35 * Math.max(0, 1 - (x - 1.3) / 0.6) + 0.25 * Math.max(0, (x - 14.6)), sh = Math.min(belt, y - 0.55); return cab > 0.02 && x > 5.5 ? [[w * 0.96, lo], [w, lo + (sh - lo) * 0.45], [w * 0.985, sh], [w * lerpN(0.90, 0.90, cab), lerpN(sh, y, 0.42)], [w * lerpN(0.80, 0.80, cab), lerpN(sh, y, 0.80)], [w * 0.62, lerpN(sh, y, 0.95)], [w * 0.32, lerpN(sh, y, 0.99)], [0, y]] : [[w * 0.96, lo], [w, lo + (sh - lo) * 0.45], [w * 0.985, sh], [w * 0.93, lerpN(sh, y, 0.45)], [w * 0.80, lerpN(sh, y, 0.78)], [w * 0.58, lerpN(sh, y, 0.93)], [w * 0.3, lerpN(sh, y, 0.985)], [0, y]]; };
  const X = far === 2 ? [1.3, 2.8, 5.5, 6.75, 8.6, 11.2, 13.1, 14.8, 15.6] : far ? [1.3, 1.75, 2.8, 5.5, 6.1, 6.75, 7.4, 8.6, 9.8, 11.2, 12.2, 13.1, 14.8, 15.6] : [1.3, 1.36, 1.45, 1.6, 1.85, 2.3, 3, 4, 5, 5.5, 5.8, 6.2, 6.5, 6.8, 7.1, 7.5, 8.2, 9, 9.8, 10.6, 11.3, 12, 12.7, 13.4, 14.1, 14.7, 15.1, 15.4, 15.6];
  const nb = b.skin(X.map(x => { const r = sect(x); return [...r.map(([z, y]) => [x, y, z]), ...r.slice(0, -1).reverse().map(([z, y]) => [x, y, -z])]; }), W, PAINT); b.cap(nb + (X.length - 1) * 15, 15, [15.62, 2.0, 0], W, PAINT, false);
  b.box(8.4, 1.5, 0, 13, 0.3, 3.0, dark, MATT);
  // side windows, the split windscreen and the small window behind, laid on the body
  const pane = (x0: number, x1: number, y0: number, y1: number, k: THREE.Color, o: number, m: number, slopeA = 0, slopeB = 0) => { for (const z of [1, -1]) { const N = far ? 1 : 3; b.skin([0, 0.5, 1].map(q => Array.from({ length: N + 1 }, (_, i) => { const y = lerpN(y0, y1, i / N), x = lerpN(x0 + slopeA * i / N, x1 + slopeB * i / N, q); return [x, y, z * (across(sect(x), y) + o + (far ? 0.05 : 0))]; })), k, m, z < 0); } };
  const smoke = K3(0.8, 0.8, 0.8), panes: [number, number, number, number][] = [[6.35, 8.35, 0.72, 0.05], [8.65, 10.45, 0, -0.1], [10.75, 11.6, 0, -0.62]];
  for (const [p, q, sa, sb] of panes) { if (!far) pane(p - 0.07, q + 0.07, belt + 0.10, 5.12, chr, 0.022, CHROME, sa, sb); pane(p, q, belt + 0.16, 5.06, smoke, 0.036, GLASS, sa, sb); }
  for (const [z0, z1] of [[0.06, 1.62], [-1.62, -0.06]]) for (const [o, k, m, e] of far ? [[0.04, W, GLASS, 0] as const] : [[0.02, dark, MATT, 0.06] as const, [0.04, W, GLASS, 0] as const]) b.skin([5.72 - e, 6.05, 6.35, 6.62 + e].map(x => steps(z1 + e * 0.6, z0 - e * 0.6, 4).map(z => { const zz = z * Math.min(1, curve(wd, x) * 0.80 / 1.62); return [x - o, over(sect(x), Math.abs(zz)) + o, zz]; })), k, m);
  b.skin([11.9, 12.4, 12.95].map(x => [0.95, 0.5, 0, -0.5, -0.95].map(z => [x + 0.03, over(sect(x), Math.abs(z)) + 0.035, z])), K3(0.6, 0.6, 0.6), GLASS);
  // pontoon wings, cut away round the wheels
  const wing = (top: P2[], a: number, zc: number, half: number) => { const x0 = top[0][0], x1 = top[top.length - 1][0], N = far === 2 ? 4 : far ? 6 : 16, Ra = R + 0.15; for (const z of [1, -1]) {
    const rows = Array.from({ length: N + 1 }, (_, i) => { const x = lerpN(x0, x1, (1 - Math.cos(Math.PI * i / N)) / 2), y = curve(top, x), e = Math.sqrt(Math.max(0.02, 1 - Math.pow(Math.abs(2 * (x - x0) / (x1 - x0) - 1), 3))), h = half * (0.55 + 0.45 * e), d = Math.abs(x - a), low = Math.min(y - 0.12, Math.max(1.28, d < Ra ? R + Math.sqrt(Ra * Ra - d * d) : 0)); return [[-1, 0.62], [-0.8, 0.22], [-0.4, 0.03], [0, 0], [0.42, 0.05], [0.8, 0.26], [0.97, 0.6], [1, 1]].filter((_, i) => !far || i % 3 !== 1).map(([q, f]) => [x, f === 1 ? low : Math.max(low, y - f * 0.72 * Math.min(1, (y - 1.0) / 1.4)), z * (zc + q * h)]); });
    b.skin(rows, W, PAINT, z > 0); if (!far) b.skin(rows.map(r => r.map(p => [p[0], p[1] - 0.06, p[2] - z * 0.05])), dark, MATT, z < 0); } };
  wing([[0.55, 1.75], [0.7, 2.3], [1.15, 2.85], [1.9, 3.12], [2.9, 3.10], [4.0, 2.75], [5.0, 2.1], [5.9, 1.4]], ax[0], 2.18, 0.76); wing([[10.7, 1.5], [11.2, 2.3], [11.9, 2.82], [12.8, 3.0], [13.8, 2.8], [14.8, 2.25], [15.6, 1.6]], ax[1], 2.22, 0.72);
  for (const z of [1, -1]) { b.box(8.3, 1.18, z * 2.55, 5.3, 0.14, 0.72, dark, MATT); b.box(8.3, 1.18, z * 2.92, 5.3, 0.12, 0.05, chr, CHROME); }
  if (!far) {
    for (const x of [6.45, 8.5, 10.6]) for (const z of [1, -1]) b.skin([-0.018, 0.018].map(d => [1.7, 2.6, 3.4, belt + 0.05].map(y => [x + d, y, z * (across(sect(x), y) + 0.008)])), dark, MATT, z < 0);
    for (const x of [8.2, 8.85]) for (const z of [1, -1]) b.box(x, 3.6, z * (across(sect(x), 3.6) + 0.05), 0.4, 0.08, 0.09, chr, CHROME);
    for (const z of [1, -1]) b.skin(steps(2.4, 13.4, 14).map(x => [3.72, 3.76].map(y => { const w = Math.min(y, curve(tp, x) - 0.5); return [x, w, z * (across(sect(x), w) + 0.03)]; })), chr, CHROME, z < 0);
    // the grille on the prow: chrome bars over dark
    for (const z of [1, -1]) { const gx = [1.33, 1.42, 1.6, 1.85, 2.15]; b.skin(gx.map(x => [2.0, 2.5, 3.0].map(y => [x, y, z * (across(sect(x), y) + 0.015)])), dark, MATT, z < 0); for (let i = 0; i < 9; i++) { const y = 2.04 + i * 0.12; b.skin(gx.map(x => [y - 0.022, y + 0.022].map(h => [x - 0.01, h, z * (across(sect(x), h) + 0.04)])), chr, CHROME, z < 0); } }
    b.skin(steps(1.4, 5.5, 8).map(x => [[-0.035, 0], [0, 0.03], [0.035, 0]].map(([z, d]) => [x, curve(tp, x) + 0.005 + d, z])), chr, CHROME, true);
  } else b.box(1.5, 2.5, 0, 0.3, 1.0, 0.7, chr, CHROME);
  // lamps, bumpers, plate
  for (const z of [1, -1]) { const h = new THREE.SphereGeometry(0.36, far ? 6 : 14, far ? 4 : 8); h.scale(1.9, 1, 1); h.translate(2.05, 3.08, z * 1.32); b.geo(h, W, PAINT); const l = new THREE.SphereGeometry(0.33, far ? 6 : 14, far ? 2 : 4, 0, Math.PI * 2, 0, Math.PI / 2); l.scale(1, 0.4, 1); l.rotateZ(Math.PI / 2); l.translate(1.52, 3.08, z * 1.32); b.geo(l, K3(0.8, 0.8, 0.76), LENS); if (!far) { const t = new THREE.TorusGeometry(0.325, 0.04, 5, 16); t.rotateY(Math.PI / 2); t.translate(1.53, 3.08, z * 1.32); b.geo(t, chr, CHROME); }
    const r = new THREE.SphereGeometry(0.13, far ? 4 : 8, far ? 3 : 6); r.scale(1.6, 1.3, 1); r.translate(15.0, 2.45, z * 2.25); b.geo(r, K3(0.34, 0.012, 0.012), LENS); }
  for (const [x, s] of [[0.28, -1], [15.95, 1]] as const) b.skin([1.26, 1.32, 1.5, 1.68, 1.74].map((y, j) => steps(-1, 1, far ? 4 : 12).map(q => [x - s * 0.75 * Math.pow(Math.abs(q), 4) + s * [0, 0.07, 0.1, 0.07, 0][j], y, q * 2.75])), chr, CHROME, s < 0);
  b.box(15.72, 2.2, 0, 0.04, 0.42, 1.0, K3(0.10, 0.12, 0.2), MATT); for (const z of [0.7, -0.7]) { b.box(0.8, 1.5, z, 1.1, 0.14, 0.12, dark, MATT); b.box(15.6, 1.5, z, 0.7, 0.14, 0.12, dark, MATT); }
  // wheels: black tyre, pressed steel painted like the car, chrome cap
  const NW = far === 2 ? 7 : far ? 10 : 22, rim = R * 0.62; for (const a of ax) for (const z of [1, -1]) { const zo = z * 2.72; b.skin(steps(0, Math.PI * 2, NW).map(t => ((far === 2 ? [[0, 0], [R, -0.05], [R, -0.5]] : [[rim, -0.05], [rim * 1.05, 0], [R * 0.9, 0.02], [R * 0.97, -0.05], [R, -0.14], [R, -0.46], [R * 0.95, -0.56]]) as P2[]).map(([q, d]) => [a + Math.cos(t) * q, R + Math.sin(t) * q, zo + z * d])), K3(0.028, 0.028, 0.03), MATT, z < 0); const d = new THREE.CircleGeometry(rim, far ? 8 : 18); if (z < 0) d.rotateY(Math.PI); d.translate(a, R, zo - z * 0.10); b.geo(d, W, PAINT); const h = new THREE.SphereGeometry(rim * 0.62, far ? 6 : 16, far ? 2 : 4, 0, Math.PI * 2, 0, Math.PI / 2); h.scale(1, 0.3, 1); h.rotateX(z * Math.PI / 2); h.translate(a, R, zo - z * 0.10); b.geo(h, chr, CHROME); }
  const g = b.build([6.3, 12.6, belt, 5.5]); g.translate(-L / 2, 0, 0); shift(g, L); return g;
}
let carMatV: THREE.MeshStandardMaterial | null = null;
/** Car paint, glass, chrome, lenses and rubber in one material: `pw` says which, and only paint takes the instance's colour.
 *  - Glass: the look goes on through it into the cabin, a box with a floor, a lining, two rows of seats and the windows on the
 *    far side, so that one sees seats, and daylight through the car, instead of a grey panel.
 *  - What shines mirrors the sky above and the dark street below, with the horizon as a line along the flanks. The scene's sky
 *    light is turned down where it lights things (envI), so what is mirrored is brought back up. */
export function carMaterial(): THREE.MeshStandardMaterial {
  if (carMatV) return carMatV;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0 });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float pw;\nattribute vec4 cab;\nvarying float vPart;\nvarying vec4 vCab;\nvarying vec3 vIn, vLook;')
      .replace('#include <color_vertex>', 'vPart = pw; vCab = cab; vIn = position;\nvColor = vec4(1.0);\n#ifdef USE_COLOR\n\tvColor.rgb *= color;\n#endif\n#ifdef USE_INSTANCING_COLOR\n\tvColor.rgb *= mix(vec3(1.0), instanceColor.rgb * 0.72, step(0.5, pw) * step(pw, 1.5));\n#endif')
      .replace('#include <project_vertex>', `#include <project_vertex>
        { mat4 mc = modelMatrix;
        #ifdef USE_INSTANCING
          mc = mc * instanceMatrix;
        #endif
        vLook = transpose(mat3(mc)) * ((mc * vec4(position, 1.0)).xyz - cameraPosition); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying float vPart; varying vec4 vCab; varying vec3 vIn, vLook;
      /** What is seen through the glass, looking from p along d. */
      vec3 cabin(vec3 p, vec3 d) {
        const float HW = 2.45; float x0 = vCab.x, x1 = vCab.y, belt = vCab.z, top = vCab.w, fl = belt - 1.7; d += vec3(1e-5);
        float tx = ((d.x > 0.0 ? x1 : x0) - p.x) / d.x, ty = ((d.y > 0.0 ? top : fl) - p.y) / d.y, tz = ((d.z > 0.0 ? HW : -HW) - p.z) / d.z, t = max(0.0, min(tx, min(ty, tz)));
        vec3 q = p + d * t, c; float day = 0.0;
        if (ty <= t + 1e-4) c = d.y > 0.0 ? vec3(0.10) : vec3(0.012);
        else { day = smoothstep(belt + 0.10, belt + 0.16, q.y) * (1.0 - smoothstep(top - 0.30, top - 0.24, q.y)); float mid = (x0 + x1) * 0.5;
          if (tz <= tx) day *= smoothstep(0.12, 0.17, abs(q.x - mid)) * smoothstep(0.15, 0.3, q.x - x0) * smoothstep(0.5, 0.65, x1 - q.x); c = mix(vec3(0.03), mix(vec3(0.16, 0.16, 0.155), vec3(0.34, 0.37, 0.40), smoothstep(-0.05, 0.12, d.y / length(d))), day); }
        // the seats: two backs and their headrests to a row
        for (int i = 0; i < 2; i++) { float s = mix(x0, x1, i == 0 ? 0.42 : 0.80), r = (s - p.x) / d.x; if (r > 0.0 && r < t) { vec3 h = p + d * r; float z = abs(abs(h.z) - 1.2);
          float back = step(z, 0.82) * step(h.y, belt + 0.42 - 0.25 * z * z), rest = step(pow(z / 0.42, 4.0) + pow((h.y - belt - 0.62) / 0.24, 4.0), 1.0); if (max(back, rest) > 0.5) { c = vec3(0.045, 0.043, 0.042) * (0.7 + 0.5 * rest); t = r; } } }
        return c;
      }`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
        if (vPart < 0.5) { roughnessFactor = 0.85; } else if (vPart < 1.5) { // street paint, generic: lacquer a little dulled, with road film rising from the sills and thin on the tops
          float film = (1.0 - smoothstep(0.9, 2.7, vIn.y)) * 0.75 + 0.12 * fract(sin(dot(floor(vIn.xz * 3.0), vec2(12.9, 78.2))) * 437.5) * smoothstep(0.5, 1.0, vIn.y / 5.0) + 0.06;
          roughnessFactor = 0.27 + 0.4 * film; metalnessFactor = 0.0; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.17, 0.155, 0.135), film * 0.42); } else if (vPart < 2.5) { roughnessFactor = 0.03; metalnessFactor = 0.0; diffuseColor.rgb = cabin(vIn, vLook) * vColor.rgb * 0.75; } else if (vPart < 3.5) { roughnessFactor = 0.14; metalnessFactor = 0.95; } else { roughnessFactor = vPart < 4.5 ? 0.08 : vPart < 5.5 ? 0.5 : 0.2; metalnessFactor = 0.0; }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        if (vPart > 0.5) { vec3 rw = inverseTransformDirection(reflect(-geometryViewDir, normal), viewMatrix); reflectedLight.indirectSpecular *= mix(0.55, vPart < 1.5 ? 1.45 : vPart > 2.5 && vPart < 3.5 ? 1.8 : 2.5, smoothstep(-0.02, 0.22, rw.y)); }`);
  };
  m.customProgramCacheKey = () => 'car-v5';
  carMatV = m; return m;
}
export const CAR_LEN: Record<CarStyle, number> = { open: 11.8, t: 11.8, coach: 11.8, thirties: 16.2, ...Object.fromEntries(Object.entries(SHAPES).map(([k, s]) => [k, s.L])) } as Record<CarStyle, number>;

/** Which car shapes are on the street in a given year, with their share. Older cars linger for a decade or so. */
export function fleet(year: number): [CarStyle, number][] {
  if (year < 1923) return [['t', 0.68], ['open', 0.32]];
  if (year < 1932) return [['coach', 0.62], ['t', 0.30], ['open', 0.08]];
  if (year < 1940) return [['thirties', 0.75], ['coach', 0.25]];
  if (year < 1950) return [['thirties', 1]];
  if (year < 1958) return [['fifties', 0.6], ['thirties', 0.4]];
  if (year < 1964) return [['fifties', 0.7], ['sixties', 0.3]];
  if (year < 1972) return [['sixties', 0.85], ['fifties', 0.15]];
  if (year < 1980) return [['sixties', 0.88], ['eighties', 0.12]]; // the fifties cars are gone from the street by now (assumption: a car lasts some fifteen years)
  if (year < 1988) return [['eighties', 0.5], ['sixties', 0.5]];
  if (year < 2000) return [['eighties', 0.6], ['sedan', 0.32], ['pickup', 0.08]];
  if (year < 2005) return [['sedan', 0.58], ['suv', 0.24], ['pickup', 0.08], ['eighties', 0.1]];
  if (year < 2010) return [['sedan', 0.46], ['suv', 0.27], ['saloon', 0.17], ['pickup', 0.08], ['eighties', 0.02]]; // the newer shapes come in through the decade (assumption)
  if (year < 2017) return [['sedan', 0.34], ['saloon', 0.22], ['crossover', 0.24], ['suv', 0.12], ['pickup', 0.08]];
  return [['crossover', 0.48], ['saloon', 0.32], ['sedan', 0.08], ['suv', 0.05], ['pickup', 0.07]];
}
export function carColors(year: number): number[] {
  if (year < 1932) return [0x121212, 0x121212, 0x121212, 0x16241c, 0x2a1512, 0x1a1a1a];
  if (year < 1950) return [0x111111, 0x151515, 0x1a2436, 0x3a1716, 0x1c2e24, 0x55585a, 0x2b2b2e, 0x4a3c2c];
  if (year < 1955) return [0x121212, 0x1a2436, 0x24382e, 0x3a1716, 0x4a4d50, 0x2b2b2e, 0x8f8d84, 0x1c1c1e, 0xc9c5b6, 0x5a6a62, 0x33383c]; // mostly dark, a few pale, in the lots of the 1951 aerial
  if (year < 1964) return [0x7fb5b0, 0xe6dfc8, 0xc9705a, 0x9cc0a0, 0x151515, 0x2c4a70, 0xd8d8d2, 0x8a2a26, 0x6a8fb0, 0xe9d38a, 0x33383c];
  if (year < 1988) return [0xdcdad0, 0x8ba3b4, 0xa08a50, 0x646c40, 0x5e4434, 0x8c2c26, 0xc6ba9c, 0x34496a, 0x1c1c1c, 0x9a6434, 0x8a8f92, 0x46604e];
  if (year < 2004) return [0xb9bcc0, 0x6a1f24, 0x1f2f55, 0xe8e8e4, 0xc9bfa6, 0xa82a22, 0x86a6c0, 0x1c1c1c, 0x2f5a48, 0x8a8f92, 0x4a4f55];
  return [0xb8bbbe, 0xe6e6e3, 0x1a1a1d, 0x7d8286, 0x2a3a56, 0x7e2522, 0xe6e6e3, 0x55595e, 0xa9acae, 0x3a5670, 0x232427, 0x43474b];
}

/** The detailed car is drawn only within this distance of the viewer, and no more than this many of them at once. */
export const NEAR_CAR = (lite: boolean) => (lite ? { d: 70, n: 6, away: 170 } : { d: 170, n: 22, away: 360 });
/** One kind of car in three meshes, filled afresh each time: detailed ones for the few nearest, simpler ones, and the simplest for
 *  those farther than `away` ft. */
export class CarKind {
  private readonly fine: THREE.InstancedMesh; private readonly mid: THREE.InstancedMesh; private readonly far: THREE.InstancedMesh; private readonly all: THREE.InstancedMesh[]; private K = new THREE.Color();
  constructor(parent: THREE.Object3D, style: CarStyle, count: number, near: number, private away: number, parked = false) {
    const make = (g: THREE.BufferGeometry, n: number) => { const m = new THREE.InstancedMesh(g, carMaterial(), Math.max(1, n)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.feature = 'streets'; if (!parked) moves(m); /* a parked car's shadow is the same whichever figure draws it */ m.raycast = () => {}; m.setColorAt(0, this.K.setHex(0xffffff)); parent.add(m); return m; };
    this.fine = make(carGeo(style), near); this.mid = make(carGeo(style, 1), count); this.far = make(carGeo(style, 2), count); this.all = [this.fine, this.mid, this.far]; this.begin(); this.end();
  }
  begin() { for (const m of this.all) m.count = 0; }
  /** Put a car at M, `d` ft from the viewer: detailed if `near` and there is room. */
  put(M: THREE.Matrix4, color: number, d: number, near: boolean) {
    const m = near && this.fine.count < this.fine.instanceMatrix.count ? this.fine : d < this.away ? this.mid : this.far; if (m.count >= m.instanceMatrix.count) return;
    m.setMatrixAt(m.count, M); m.setColorAt(m.count, this.K.setHex(color)); m.count++;
  }
  end() { for (const m of this.all) { m.visible = m.count > 0; if (m.visible) { m.instanceMatrix.needsUpdate = true; m.instanceColor!.needsUpdate = true; } } }
}
/** The cars at the kerb and in the lots. The returned function is told where the viewer is, and does something only once they
 *  have moved. */
export function parkedCars(parent: THREE.Object3D, places: Map<string, Place[]>, lite: boolean): (eye: THREE.Vector3) => void {
  const { d, n, away } = NEAR_CAR(lite), all: { k: CarKind; M: THREE.Matrix4; p: Place; d: number }[] = [], kinds: CarKind[] = [], Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), S = new THREE.Vector3(1, 1, 1), at = new THREE.Vector3(1e9, 0, 0);
  for (const [style, l] of places) { const k = new CarKind(parent, style as CarStyle, l.length, n, away, true); kinds.push(k); for (const p of l) all.push({ k, M: new THREE.Matrix4().compose(new THREE.Vector3(p.u, p.y ?? 0, -p.v), Q.setFromAxisAngle(UP, p.ang), S), p, d: 0 }); }
  return eye => {
    if (at.distanceToSquared(eye) < 100) return; at.copy(eye);
    for (const c of all) c.d = Math.hypot(c.p.u - eye.x, (c.p.y ?? 0) - eye.y, -c.p.v - eye.z); all.sort((a, b) => a.d - b.d);
    for (const k of kinds) k.begin(); all.forEach((c, j) => c.k.put(c.M, c.p.color ?? 0xffffff, c.d, j < n && c.d < d)); for (const k of kinds) k.end(); still.changed = true;
  };
}
