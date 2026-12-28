import * as THREE from 'three';
import { P2, dist, hash } from './geom';

/** The restoration's green paint, set by its brightness against sunlit stucco in the same light: 78, 97, 86 beside 209, 205, 184 in November
 *  2025 and 54, 68, 55 beside 169, 168, 149 in the June 2022 aerial (public/photos/aerial-clark-addison-2022.jpg). Glancing views read paler:
 *  about #6e8375 in 2024 (research/img/p2/facade-new/2024_west-elevation-tickets-grilles_8506.jpg), #4a7b7f in 2018 (42488180875). */
export const STEEL16 = 0x4a6156;

/** Share of the light a rolled member keeps on each side. The columns and beams are flanged, so from the street one looks past the lit
 *  front into the shade between the flanges: in 2017 a column's front reads 176 and its side 32 (2017_west-tickets-grilles_185032.jpg),
 *  in 2024 159 and 33 (8506). A plain box has no hollow, so the shade is painted on. */
const FACING = { front: 1, top: 0.9, side: 0.2, under: 0.24, back: 0.3 };
/** Vertex colours by facing for a piece whose front is turned by `yaw`; plain white where its front is not known. */
function shadeByFacing(g: THREE.BufferGeometry, yaw?: number) {
  const n = g.attributes.normal, c = new Float32Array(n.count * 3).fill(1);
  if (yaw !== undefined) for (let i = 0; i < n.count; i++) {
    const f = n.getX(i) * Math.sin(yaw) + n.getZ(i) * Math.cos(yaw), y = n.getY(i), ff = f * f, yy = y * y;
    c.fill(ff * (f > 0 ? FACING.front : FACING.back) + yy * (y > 0 ? FACING.top : FACING.under) + Math.max(0, 1 - ff - yy) * FACING.side, i * 3, i * 3 + 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
}

/** A wall line in plan, with distance measured along it and a known outside. */
export class Path {
  cum: number[] = [0];
  readonly len: number;
  private sign: number;
  /** `outside` is any point on the street side of the line. */
  constructor(public pts: P2[], outside: P2) {
    for (let i = 1; i < pts.length; i++) this.cum.push(this.cum[i - 1] + dist(pts[i - 1], pts[i]));
    this.len = this.cum[this.cum.length - 1];
    const m = Math.floor((pts.length - 1) / 2), a = pts[m], b = pts[Math.min(pts.length - 1, m + 1)];
    const n: P2 = [-(b[1] - a[1]), b[0] - a[0]];
    this.sign = n[0] * (outside[0] - a[0]) + n[1] * (outside[1] - a[1]) >= 0 ? 1 : -1;
  }
  /** Point, unit tangent and unit outward normal at distance s. */
  at(s: number): { p: P2; t: P2; n: P2 } {
    s = Math.max(0, Math.min(this.len, s));
    let i = 0; while (i < this.pts.length - 2 && this.cum[i + 1] < s) i++;
    const a = this.pts[i], b = this.pts[i + 1], L = this.cum[i + 1] - this.cum[i] || 1, k = (s - this.cum[i]) / L;
    const t: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    return { p: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], t, n: [-t[1] * this.sign, t[0] * this.sign] };
  }
  /** Distance along the line of the point nearest to q. */
  nearest(q: P2): number {
    let best = 0, bd = Infinity;
    for (let i = 0; i < this.pts.length - 1; i++) {
      const a = this.pts[i], b = this.pts[i + 1], L2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1;
      const k = Math.max(0, Math.min(1, ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / L2));
      const d = Math.hypot(a[0] + (b[0] - a[0]) * k - q[0], a[1] + (b[1] - a[1]) * k - q[1]);
      if (d < bd) { bd = d; best = this.cum[i] + Math.sqrt(L2) * k; }
    }
    return best;
  }
  /** Rotation about the vertical that turns a mesh's +z to the outward normal at s. */
  yaw(s: number): number { const { n } = this.at(s); return Math.atan2(n[0], -n[1]); }
  /** World position `out` feet outside the line at s, `side` feet along it, y feet up. */
  pos(s: number, out: number, y: number, side = 0): THREE.Vector3 { const { p, n, t } = this.at(s); return new THREE.Vector3(p[0] + n[0] * out + t[0] * side, y, -(p[1] + n[1] * out + t[1] * side)); }
  /** Which way +x of a mesh placed with yaw() runs along the line: +1 with increasing s, -1 against. */
  get handed(): number { return -this.sign; }
}

/** Collects boxes and flat panels standing on wall lines, merged by material when built. */
export class Kit {
  private byMat = new Map<THREE.Material, THREE.BufferGeometry[]>();
  private push(m: THREE.Material, g: THREE.BufferGeometry, yaw?: number) { if (m.vertexColors && !g.attributes.color) shadeByFacing(g, yaw); let l = this.byMat.get(m); if (!l) this.byMat.set(m, l = []); l.push(g); }
  /** A box w (along) x h (up) x d (out), its back face `out` feet outside the line, its foot at y0. */
  box(path: Path, s: number, w: number, h: number, d: number, y0: number, m: THREE.Material, out = 0, uvFt = 0): this {
    const g = new THREE.BoxGeometry(w, h, d);
    if (uvFt) { const uv = g.attributes.uv as THREE.BufferAttribute, pos = g.attributes.position as THREE.BufferAttribute, nor = g.attributes.normal as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) { const nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i)); const a = nx > 0.5 ? pos.getZ(i) : pos.getX(i), b = ny > 0.5 ? pos.getZ(i) : pos.getY(i) + y0 + h / 2; uv.setXY(i, (a + s) / uvFt, b / uvFt); } }
    g.rotateY(path.yaw(s)); const p = path.pos(s, out + d / 2, y0 + h / 2); g.translate(p.x, p.y, p.z); this.push(m, g, path.yaw(s)); return this;
  }
  /** A flat panel facing the street, w x h, centred on s, `out` feet outside the line. UVs run 0..1 unless given. */
  panel(path: Path, s: number, w: number, h: number, y0: number, m: THREE.Material, out = 0.1, uv?: [number, number, number, number]): this {
    const g = new THREE.PlaneGeometry(w, h);
    if (uv) { const a = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < a.count; i++) a.setXY(i, uv[0] + a.getX(i) * (uv[2] - uv[0]), uv[1] + a.getY(i) * (uv[3] - uv[1])); }
    g.rotateY(path.yaw(s)); const p = path.pos(s, out, y0 + h / 2); g.translate(p.x, p.y, p.z); this.push(m, g, path.yaw(s)); return this;
  }
  /** Any geometry modelled with +z toward the street and y up, origin on the line at s. */
  put(path: Path, s: number, g: THREE.BufferGeometry, m: THREE.Material, out = 0, y = 0): this {
    g.rotateY(path.yaw(s)); const p = path.pos(s, out, y); g.translate(p.x, p.y, p.z); this.push(m, g, path.yaw(s)); return this;
  }
  /** A vertical face between two distances along the line, `out` feet outside it. UVs default to 0..1 across and up. */
  wall(path: Path, s0: number, s1: number, y0: number, y1: number, m: THREE.Material, out = 0, uv: [number, number, number, number] = [0, 0, 1, 1]): this {
    const a = path.pos(s0, out, 0), b = path.pos(s1, out, 0), g = new THREE.BufferGeometry();
    // seen from the street the line runs left-to-right when handed > 0
    const L = path.handed > 0 ? a : b, R = path.handed > 0 ? b : a;
    g.setAttribute('position', new THREE.Float32BufferAttribute([L.x, y0, L.z, R.x, y0, R.z, L.x, y1, L.z, R.x, y1, R.z], 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([uv[0], uv[1], uv[2], uv[1], uv[0], uv[3], uv[2], uv[3]], 2));
    g.setIndex([0, 1, 2, 2, 1, 3]); g.computeVertexNormals(); this.push(m, g, path.yaw((s0 + s1) / 2)); return this;
  }
  /** A horizontal face at height y between two distances along the line, from `o0` to `o1` feet outside it (negative: inside). */
  slab(path: Path, s0: number, s1: number, y: number, o0: number, o1: number, m: THREE.Material, up = true): this {
    const p = [path.pos(s0, o0, y), path.pos(s1, o0, y), path.pos(s0, o1, y), path.pos(s1, o1, y)], g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p.flatMap(q => [q.x, q.y, q.z]), 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, (s1 - s0) / 10, 0, 0, (o1 - o0) / 10, (s1 - s0) / 10, (o1 - o0) / 10], 2));
    const flip = (path.handed > 0) === (o1 > o0) ? up : !up;
    g.setIndex(flip ? [0, 2, 1, 1, 2, 3] : [0, 1, 2, 2, 1, 3]); g.computeVertexNormals(); this.push(m, g, path.yaw((s0 + s1) / 2)); return this;
  }
  raw(g: THREE.BufferGeometry, m: THREE.Material, yaw?: number): this { this.push(m, g, yaw); return this; }
  build(add: (g: THREE.BufferGeometry, m: THREE.Material) => void, merge: (g: THREE.BufferGeometry[]) => THREE.BufferGeometry | null) {
    for (const [m, list] of this.byMat) { const norm = list.map(g => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv' && !(k === 'color' && m.vertexColors)) n.deleteAttribute(k); return n; }); const g = merge(norm); if (g) add(g, m); }
  }
}

export const jitter = (i: number, amt: number) => (hash(i * 9.17) - 0.5) * 2 * amt;
