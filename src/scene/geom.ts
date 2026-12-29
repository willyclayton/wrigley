import * as THREE from 'three';

/** Field coordinates: origin at home plate, +u along the right-field line, +v along the left-field line, feet. */
export type P2 = [number, number];
export const V = (u: number, v: number, y = 0) => new THREE.Vector3(u, y, -v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp2 = (a: P2, b: P2, t: number): P2 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
export const dist = (a: P2, b: P2) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Catmull-Rom resampling of an open polyline; `per` points per input segment. */
export function smooth(pts: P2[], per: number): P2[] {
  const out: P2[] = [];
  const g = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    for (let k = 0; k < per; k++) {
      const t = k / per, t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/** Insert points so no segment is longer than `max` feet. */
export function densify(pts: P2[], max: number): P2[] {
  const out: P2[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const n = Math.max(1, Math.ceil(dist(pts[i], pts[i + 1]) / max));
    for (let k = 0; k < n; k++) out.push(lerp2(pts[i], pts[i + 1], k / n));
  }
  out.push(pts[pts.length - 1]);
  return out;
}

export interface Station { a: P2; b: P2; t: number }

/**
 * Sweeps a cross-section along a row of stations. Each station runs from `a` (field side) to `b` (street side);
 * the profile is a list of [distance from a, height] points. Every profile segment gets its own vertices so
 * faces stay crisp across the section but shade smoothly along the sweep.
 */
/** A sweep that carries words, which would read backwards from behind: it keeps one face. */
export const lettered = (g: THREE.BufferGeometry) => { g.userData.sheet = false; return g; };
export function ribbon(st: Station[], profile: (D: number, s: Station, i: number) => P2[], uvScale: P2 = [1, 1], flip = false): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  // which way the sweep runs relative to its field-to-street axis decides the winding
  const m = Math.floor(st.length / 2), n0 = st[Math.max(0, m - 1)], n1 = st[Math.min(st.length - 1, m + 1)];
  const cross = (n1.a[0] - n0.a[0]) * (st[m].b[1] - st[m].a[1]) - (n1.a[1] - n0.a[1]) * (st[m].b[0] - st[m].a[0]);
  if (cross < 0) flip = !flip;
  const profs = st.map((s, i) => profile(dist(s.a, s.b), s, i));
  const n = profs[0].length;
  const along: number[] = [0];
  for (let i = 1; i < st.length; i++) {
    const m0 = lerp2(st[i - 1].a, st[i - 1].b, 0.4), m1 = lerp2(st[i].a, st[i].b, 0.4);
    along.push(along[i - 1] + dist(m0, m1));
  }
  for (let k = 0; k < n - 1; k++) {
    const base = pos.length / 3;
    for (let i = 0; i < st.length; i++) {
      const s = st[i], D = dist(s.a, s.b) || 1;
      const dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
      const p = profs[i];
      let acc = 0; for (let j = 0; j < k; j++) acc += Math.hypot(p[j + 1][0] - p[j][0], p[j + 1][1] - p[j][1]);
      const seg = Math.hypot(p[k + 1][0] - p[k][0], p[k + 1][1] - p[k][1]);
      for (const [q, vv] of [[p[k], acc], [p[k + 1], acc + seg]] as [P2, number][]) {
        pos.push(s.a[0] + dir[0] * q[0], q[1], -(s.a[1] + dir[1] * q[0]));
        uv.push(along[i] / uvScale[0], vv / uvScale[1]);
      }
    }
    for (let i = 0; i < st.length - 1; i++) {
      const a = base + i * 2, b = a + 1, c = a + 2, d = a + 3;
      if (flip) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.userData.sheet = true; // one skin with no back: see twoFaced (park.ts)
  return g;
}

/** Flat polygon at height y with planar UVs (1 unit = `uvFt` feet). */
export function flatPoly(pts: P2[], y: number, uvFt = 1, uvOrigin: P2 = [0, 0]): THREE.BufferGeometry {
  const contour = pts.map(p => new THREE.Vector2(p[0], p[1]));
  const tris = THREE.ShapeUtils.triangulateShape(contour, []);
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (const p of pts) { pos.push(p[0], y, -p[1]); uv.push((p[0] - uvOrigin[0]) / uvFt, (p[1] - uvOrigin[1]) / uvFt); }
  // earcut returns a fixed winding whatever the input order; in our (u, -v) mapping that faces up as-is
  for (const t of tris) idx.push(t[0], t[1], t[2]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Vertical walls around a footprint from y0 to y1; UVs in feet / tile. */
export function wallsOf(pts: P2[], y0: number, y1: number, tile: P2 = [12, 11]): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const cw = THREE.ShapeUtils.isClockWise(pts.map(p => new THREE.Vector2(p[0], p[1])));
  let run = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length]; const L = dist(a, b); if (L < 0.01) continue;
    const base = pos.length / 3;
    const n = Math.max(1, Math.round(L / tile[0])); // whole number of bays per wall
    pos.push(a[0], y0, -a[1], b[0], y0, -b[1], a[0], y1, -a[1], b[0], y1, -b[1]);
    const vt = Math.max(1, Math.round((y1 - y0) / tile[1]));
    uv.push(run, 0, run + n, 0, run, vt, run + n, vt);
    cw ? idx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3) : idx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    run += n;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function pointInPoly(p: P2, poly: P2[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}

export function hash(n: number): number { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

/** Old home plate (1914-22) in today's field coordinates, and the rotation of the old diamond (street grid) about it. */
export const EARLY_FRAME = { o: [42.08, -1.98] as P2, rot: -Math.asin(0.0842) };
/** A point or a direction of the early park's own frame, in today's. Both are changed in place. */
export const fromEarly = (p: THREE.Vector3) => { p.applyAxisAngle(UP, EARLY_FRAME.rot); p.x += EARLY_FRAME.o[0]; p.z -= EARLY_FRAME.o[1]; return p; };
const UP = new THREE.Vector3(0, 1, 0);
