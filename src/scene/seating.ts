import * as THREE from 'three';
import { P2, Station, dist, hash, lerp } from './geom';
import * as T from './textures';

// ---------------------------------------------------------------------------------------------
// Stepped seating and the people in it.
//
// A seating band is described per station as a sloped span (distance from the station's field-side
// point and height at the front and the back). The builder cuts it into rows of real depth, builds
// treads, seat backs or bench planks with unshared (flat-shaded) quads, leaves radial aisles at the
// chosen stations, and seats instanced low-poly spectators on the rows.
// ---------------------------------------------------------------------------------------------

export interface Span { d0: number; y0: number; d1: number; y1: number }
type AddFn = (feature: string, geo: THREE.BufferGeometry, material: THREE.Material, opts?: { cast?: boolean; receive?: boolean }) => THREE.Mesh;

export interface SeatSpec {
  feature: string;
  stations: Station[];
  /** Sloped band at a station, or null where there are no seats. */
  span: (D: number, s: Station, i: number) => Span | null;
  kind: 'chair' | 'bench';
  color: string;
  tread?: string;
  pitch?: number;
  seatW?: number;
  /** Stations that carry an aisle. Default: every third. */
  aisle?: (i: number, s: Station) => boolean;
  aisleW?: number;
  year: number;
  /** Share of seats taken, 0..1 (0 = empty). May vary by station. */
  fill?: number | ((s: Station, i: number) => number);
  seed?: number;
}

const matCache = new Map<string, THREE.Material>();
function seatMaterial(kind: 'chair' | 'bench', color: string, tread: string): THREE.Material {
  const k = kind + color + tread; let m = matCache.get(k);
  if (!m) { m = new THREE.MeshStandardMaterial({ map: T.seatAtlas(kind, color, tread), roughness: 0.82, metalness: 0 }); matCache.set(k, m); }
  return m;
}
function aisleMaterial(tread: string): THREE.Material {
  const k = 'aisle' + tread; let m = matCache.get(k);
  if (!m) { m = new THREE.MeshStandardMaterial({ map: T.concreteDetail(tread, 'aisle'), roughness: 0.95 }); matCache.set(k, m); }
  return m;
}

class Quads {
  pos: number[] = []; uv: number[] = []; idx: number[] = [];
  /** a-b is the lower edge (left to right seen from the field), d-c the upper edge. */
  quad(a: number[], b: number[], c: number[], d: number[], u0: number, u1: number, v0: number, v1: number) {
    const n = this.pos.length / 3;
    this.pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2]);
    this.uv.push(u0, v0, u1, v0, u1, v1, u0, v1);
    this.idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  build(): THREE.BufferGeometry | null {
    if (!this.idx.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.idx); g.computeVertexNormals();
    return g;
  }
}

/** Builds the rows, aisles and crowd of one seating band. Returns the number of spectators placed. */
export function buildSeating(add: AddFn, spec: SeatSpec, crowd?: Crowd): number {
  const { stations: st, kind } = spec;
  const pitch = spec.pitch ?? (kind === 'chair' ? 2.75 : 2.5), seatW = spec.seatW ?? (kind === 'chair' ? 1.75 : 1.6);
  const tread = spec.tread ?? '#9d988c', aisleW = spec.aisleW ?? 3.4, seed = spec.seed ?? 1;
  const isAisle = spec.aisle ?? ((i: number) => i % 3 === 0);
  const spans = st.map((s, i) => spec.span(dist(s.a, s.b), s, i));
  const dirs = st.map(s => { const D = dist(s.a, s.b) || 1; return [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D] as P2; });
  const seats = new Quads(), aisles = new Quads();
  // which way is "left to right seen from the field" decides winding; test once
  let flip = false;
  { const m = Math.max(1, Math.floor(st.length / 2)), a = st[m - 1], b = st[m]; flip = (b.a[0] - a.a[0]) * dirs[m][1] - (b.a[1] - a.a[1]) * dirs[m][0] < 0; }
  const B = 0.25, e = 0.012; // atlas band height and inset
  const band = (k: number): [number, number] => [1 - (k + 1) * B + e, 1 - k * B - e];
  const [tv0, tv1] = band(0), [fv0, fv1] = band(1), [rv0, rv1] = band(2), [sv0, sv1] = band(3);
  const BACK = 2.45, BT = 0.3, BENCH_H = 1.35, BENCH_D = 0.9;
  const P = (i: number, d: number, y: number) => [st[i].a[0] + dirs[i][0] * d, y, -(st[i].a[1] + dirs[i][1] * d)];
  const mix = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const fillAt = (i: number) => typeof spec.fill === 'function' ? spec.fill(st[i], i) : (spec.fill ?? 0);
  let placed = 0;

  for (let i = 0; i < st.length - 1; i++) {
    const A = spans[i], Bs = spans[i + 1]; if (!A || !Bs) continue;
    const nA = Math.floor((A.d1 - A.d0) / pitch + 0.15), nB = Math.floor((Bs.d1 - Bs.d0) / pitch + 0.15), n = Math.min(nA, nB);
    if (n < 1) continue;
    const rakeA = (A.y1 - A.y0) / Math.max(1, A.d1 - A.d0), rakeB = (Bs.y1 - Bs.y0) / Math.max(1, Bs.d1 - Bs.d0);
    const aisA = isAisle(i, st[i]), aisB = isAisle(i + 1, st[i + 1]);
    const fA = fillAt(i), fB = fillAt(i + 1);
    const face = Math.atan2(-(dirs[i][0] + dirs[i + 1][0]), dirs[i][1] + dirs[i + 1][1]); // people look toward the field
    const sect = hash(i * 0.37 + seed * 3.1);
    for (let r = 0; r < n; r++) {
      const yA0 = A.y0 + r * pitch * rakeA, yA = yA0 + pitch * rakeA, yB0 = Bs.y0 + r * pitch * rakeB, yB = yB0 + pitch * rakeB;
      const dA = A.d0 + r * pitch, dB = Bs.d0 + r * pitch;
      // row line (front edge) between the two stations, trimmed for the aisles
      const len = Math.hypot(P(i, dA, 0)[0] - P(i + 1, dB, 0)[0], P(i, dA, 0)[2] - P(i + 1, dB, 0)[2]);
      if (len < 2.5) continue;
      const t0 = aisA ? Math.min(0.45, aisleW / 2 / len) : 0, t1 = 1 - (aisB ? Math.min(0.45, aisleW / 2 / len) : 0);
      const at = (d: number, yOff: number, t: number, base = 1) => mix(P(i, dA + d, (base ? yA : yA0) + yOff), P(i + 1, dB + d, (base ? yB : yB0) + yOff), t);
      const L = len * (t1 - t0), nSeats = Math.max(1, Math.floor(L / seatW)), u1 = nSeats / 4;
      const q = (lo0: number[], lo1: number[], hi1: number[], hi0: number[], v0: number, v1: number, into = seats, uu = u1) => flip ? into.quad(lo1, lo0, hi0, hi1, uu, 0, v0, v1) : into.quad(lo0, lo1, hi1, hi0, 0, uu, v0, v1);
      if (kind === 'chair') {
        if (r === 0) q(at(0, 0, t0, 0), at(0, 0, t1, 0), at(0, 0, t1), at(0, 0, t0), sv0, sv1);
        q(at(0, 0, t0), at(0, 0, t1), at(pitch - BT, 0, t1), at(pitch - BT, 0, t0), tv0, tv1);
        q(at(pitch - BT, 0, t0), at(pitch - BT, 0, t1), at(pitch - BT, BACK, t1), at(pitch - BT, BACK, t0), fv0, fv1);
        // rear of the seat back, seen from the rows behind: runs up from the next tread
        const rise = pitch * (rakeA + rakeB) / 2;
        q(at(pitch, rise, t1), at(pitch, rise, t0), at(pitch - BT, BACK, t0), at(pitch - BT, BACK, t1), rv0, rv1);
      } else {
        q(at(0, 0, t0, 0), at(0, 0, t1, 0), at(0, 0, t1), at(0, 0, t0), sv0, sv1);
        q(at(0, 0, t0), at(0, 0, t1), at(pitch, 0, t1), at(pitch, 0, t0), tv0, tv1);
        const f = pitch - BENCH_D - 0.35;
        q(at(f, 0, t0), at(f, 0, t1), at(f, BENCH_H, t1), at(f, BENCH_H, t0), rv0, rv1);
        q(at(f, BENCH_H, t0), at(f, BENCH_H, t1), at(f + BENCH_D, BENCH_H, t1), at(f + BENCH_D, BENCH_H, t0), fv0, fv1);
        q(at(f + BENCH_D, BENCH_H, t1), at(f + BENCH_D, BENCH_H, t0), at(f + BENCH_D, 0, t0), at(f + BENCH_D, 0, t1), rv0, rv1);
      }
      // aisle steps: half an aisle on each side of an aisle station
      for (const [on, ta, tb] of [[aisA, 0, t0], [aisB, t1, 1]] as [boolean, number, number][]) {
        if (!on || tb - ta < 1e-4) continue;
        q(at(0, 0, ta, 0), at(0, 0, tb, 0), at(0, 0, tb), at(0, 0, ta), 0.02, 0.1, aisles, 0.2);
        q(at(0, 0, ta), at(0, 0, tb), at(pitch, 0, tb), at(pitch, 0, ta), 0.1, 0.36, aisles, 0.2);
      }
      // spectators
      if (crowd && (fA > 0 || fB > 0)) {
        const dSeat = kind === 'chair' ? pitch - BT - 0.72 : pitch - 0.35 - BENCH_D * 0.5, ySeat = kind === 'chair' ? 1.3 : BENCH_H;
        for (let k = 0; k < nSeats; k++) {
          const t = t0 + (t1 - t0) * (k + 0.5) / nSeats;
          const hsh = hash(i * 131.3 + r * 17.7 + k * 3.9 + seed * 7.1);
          // people come in groups, and some sections sell better than others
          const group = hash(i * 13.1 + r * 5.3 + Math.floor(k / 3) * 9.7 + seed);
          const p = lerp(fA, fB, t) * (0.82 + 0.3 * sect) + (group - 0.5) * 0.3;
          if (hsh > p) continue;
          const c = at(dSeat, ySeat, t);
          crowd.add(c[0], c[1], c[2], face + (hash(hsh * 91.7) - 0.5) * 0.5, hsh);
          placed++;
        }
      }
    }
  }
  const sg = seats.build(); if (sg) add(spec.feature, sg, seatMaterial(kind, spec.color, tread), { cast: false });
  const ag = aisles.build(); if (ag) add(spec.feature, ag, aisleMaterial(tread), { cast: false });
  return placed;
}

// ---------------------------------------------------------------------------------------------
// Crowd
// ---------------------------------------------------------------------------------------------

interface Palette { cloth: [string, number][]; hat: [string, number][]; hatShare: number; brim: boolean }
/** Clothing by era. Before the war: dark suits, white shirts, straw boaters and felt hats. 1950s-60s: shirt sleeves.
 *  From the 1970s: colour, and more and more blue. */
function palette(year: number): Palette {
  if (year < 1946) return {
    cloth: [['#26272b', 20], ['#1f2531', 12], ['#3a3029', 10], ['#4b4c50', 12], ['#5f5a50', 8], ['#e8e4d8', 22], ['#d2cbb6', 8], ['#7a7466', 5], ['#8a2f2a', 1], ['#c9c2b0', 2]],
    hat: [['#d8c79a', 34], ['#e6dcc0', 10], ['#3a3632', 22], ['#56524a', 16], ['#8a8274', 10], ['#ece8dc', 8]], hatShare: year < 1930 ? 0.9 : 0.8, brim: true,
  };
  if (year < 1966) return {
    cloth: [['#efece2', 46], ['#dfe4ea', 8], ['#c8d4e2', 6], ['#e6d9a8', 4], ['#2a2c31', 10], ['#3f4650', 6], ['#6a6258', 5], ['#a33a34', 4], ['#3f6a8c', 4], ['#d9a9a0', 3], ['#55705a', 4]],
    hat: [['#d8c79a', 30], ['#55524a', 26], ['#ece8dc', 24], ['#2c2a28', 20]], hatShare: year < 1956 ? 0.45 : 0.25, brim: true,
  };
  if (year < 1990) return {
    cloth: [['#efece4', 26], ['#1f4fa0', 12], ['#c62a2f', 9], ['#e6c341', 7], ['#e0813a', 4], ['#4a8a55', 5], ['#7fb2dc', 8], ['#3a4c6e', 8], ['#b99872', 6], ['#8a5a3c', 4], ['#d9a3b4', 3], ['#2a2a2e', 5], ['#a8a8a8', 3]],
    hat: [['#1d3f8f', 50], ['#f0ede4', 22], ['#c2202a', 12], ['#d8c79a', 16]], hatShare: 0.22, brim: false,
  };
  return {
    cloth: [['#0e3386', 30], ['#f1eee6', 20], ['#cc3433', 9], ['#9aa3ad', 9], ['#23262c', 8], ['#6fa0d8', 7], ['#1b2a4e', 6], ['#3f7a4d', 2], ['#e3c24a', 2], ['#d98a3a', 2], ['#b58aa8', 2], ['#7a5a40', 3]],
    hat: [['#0e3386', 62], ['#f1eee6', 14], ['#cc3433', 10], ['#1b1d22', 14]], hatShare: 0.4, brim: false,
  };
}
const HAIR = ['#2a2018', '#3c2c1c', '#151312', '#5a4630', '#8a6a3e', '#b9a98a', '#9a9a98', '#70401e'];
const SKIN = ['#e6b99a', '#dca887', '#c98f6c', '#f0c8ac', '#a8714e', '#7a5238', '#e2b08e', '#d49a78'];
function pick(list: [string, number][], h: number): string { let tot = 0; for (const [, w] of list) tot += w; let x = h * tot; for (const [c, w] of list) { x -= w; if (x <= 0) return c; } return list[0][0]; }

/** Phones get a lighter figure (12 triangles instead of 18). */
const LITE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const personCache = new Map<string, THREE.BufferGeometry>();
/** A seated figure, about 2.6 ft from seat to crown. Vertex colour picks which per-person colour a face takes:
 *  red = clothing, green = skin, blue = hat or hair. */
function personGeometry(brim: boolean): THREE.BufferGeometry {
  const key = brim ? 'brim' : 'plain'; const hit = personCache.get(key); if (hit) return hit;
  const pos: number[] = [], col: number[] = [];
  const tri = (a: number[], b: number[], c: number[], k: number[]) => { pos.push(...a, ...b, ...c); col.push(...k, ...k, ...k); };
  const quad = (a: number[], b: number[], c: number[], d: number[], k: number[]) => { tri(a, b, c, k); tri(a, c, d, k); };
  // torso: tapered box, no bottom. x = across the shoulders, z = toward the field
  const w0 = 0.5, w1 = 0.64, d0 = 0.4, d1 = 0.3, h = 1.62, C = [1, 0, 0];
  const b = [[-w0, 0, d0], [w0, 0, d0], [w0, 0, -d0], [-w0, 0, -d0]], t = [[-w1, h, d1], [w1, h, d1], [w1, h, -d1], [-w1, h, -d1]];
  for (let i = 0; i < 4; i++) quad(b[i], b[(i + 1) % 4], t[(i + 1) % 4], t[i], C);
  if (!LITE) quad(t[0], t[1], t[2], t[3], C);
  const r = 0.34, hy = h + 0.4, top = [0, hy + r * 0.95, 0], bot = [0, hy - r * 1.15, 0];
  if (LITE) { // head: a four-sided spike, skin at the base, hat or hair at the tip (colours blend down the faces)
    const eq = [[r, hy - r, 0], [0, hy - r, r], [-r, hy - r, 0], [0, hy - r, -r]];
    for (let i = 0; i < 4; i++) { const p = eq[i], q = eq[(i + 1) % 4]; pos.push(...q, ...p, ...top); col.push(0, 1, 0, 0, 1, 0, 0, 0, 1); }
  } else { // head: octahedron, skin below, hair or hat above
    const eq = [[r, hy, 0], [0, hy, r], [-r, hy, 0], [0, hy, -r]];
    for (let i = 0; i < 4; i++) { const p = eq[i], q = eq[(i + 1) % 4]; tri(q, p, top, [0, 0, 1]); tri(p, q, bot, p[2] + q[2] < 0 ? [0, 0.35, 0.65] : [0, 1, 0]); }
  }
  if (brim) { // hat brim, both faces
    const s = 0.56, y = hy + 0.08, k = [0, 0, 1];
    quad([-s, y, s], [s, y, s], [s, y, -s], [-s, y, -s], k);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  personCache.set(key, g); return g;
}

let crowdMat: THREE.MeshStandardMaterial | null = null;
function crowdMaterial(): THREE.MeshStandardMaterial {
  if (crowdMat) return crowdMat;
  const m = new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0, vertexColors: true });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 iCloth;\nattribute vec3 iSkin;\nattribute vec3 iHat;')
      .replace('#include <color_vertex>', '#include <color_vertex>\n\tvColor.rgb = color.r * iCloth + color.g * iSkin + color.b * iHat;');
  };
  m.customProgramCacheKey = () => 'crowd-v1';
  crowdMat = m; return m;
}

/** Collects spectators and turns them into one instanced mesh per flush. */
export class Crowd {
  private m: number[] = []; private cloth: number[] = []; private skin: number[] = []; private hat: number[] = [];
  private pal: Palette; private tmp = new THREE.Color(); total = 0;
  /** Keep-clear points (three.js coordinates): nobody is seated within `clear` ft, so a preset camera is not inside a head. */
  avoid: THREE.Vector3[] = []; clear = 17;
  constructor(public year: number) { this.pal = palette(year); }
  add(x: number, y: number, z: number, rot: number, h: number) {
    for (const a of this.avoid) if ((a.x - x) ** 2 + (a.y - y) ** 2 + (a.z - z) ** 2 < this.clear * this.clear) return;
    const s = 0.9 + hash(h * 51.3) * 0.2, sy = s * (0.88 + hash(h * 77.7) * 0.22), c = Math.cos(rot) * s, sn = Math.sin(rot) * s;
    this.m.push(c, 0, -sn, 0, 0, sy, 0, 0, sn, 0, c, 0, x, y, z, 1);
    const push = (into: number[], hex: string, vary: number) => { this.tmp.set(hex); const k = 1 - vary / 2 + hash(h * 33.3 + into.length) * vary; into.push(this.tmp.r * k, this.tmp.g * k, this.tmp.b * k); };
    push(this.cloth, pick(this.pal.cloth, hash(h * 19.9)), 0.25);
    push(this.skin, SKIN[Math.floor(hash(h * 29.3) * SKIN.length)], 0.15);
    const hatted = hash(h * 43.1) < this.pal.hatShare;
    push(this.hat, hatted ? pick(this.pal.hat, hash(h * 61.7)) : HAIR[Math.floor(hash(h * 67.3) * HAIR.length)], 0.2);
  }
  flush(parent: THREE.Object3D, feature: string) {
    const n = this.m.length / 16; if (!n) return;
    const g = personGeometry(this.pal.brim).clone();
    g.setAttribute('iCloth', new THREE.InstancedBufferAttribute(new Float32Array(this.cloth), 3));
    g.setAttribute('iSkin', new THREE.InstancedBufferAttribute(new Float32Array(this.skin), 3));
    g.setAttribute('iHat', new THREE.InstancedBufferAttribute(new Float32Array(this.hat), 3));
    const mesh = new THREE.InstancedMesh(g, crowdMaterial(), n);
    mesh.instanceMatrix.array.set(this.m); mesh.instanceMatrix.needsUpdate = true;
    mesh.userData.feature = feature; mesh.name = 'crowd';
    mesh.castShadow = false; mesh.receiveShadow = true;
    mesh.raycast = () => {}; // the stand underneath answers clicks; testing 20,000 instances per tap is too slow for a phone
    mesh.computeBoundingSphere(); mesh.frustumCulled = true;
    parent.add(mesh);
    this.total += n; this.m = []; this.cloth = []; this.skin = []; this.hat = [];
  }
}
