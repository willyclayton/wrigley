import { seat as arrivalSeat, walkFor } from './arrival';
import { fanKit, dressFans } from './fanKit';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as THREE from 'three';
import { P2, Station, dist, hash, lerp } from './geom';
import * as T from './textures';
import { Head, POSES, Pose, personGeometry, speckGeometry } from './people';
import { registerCache } from './cache';
import { Humans, Person, SONG_UP, holdsFlag, humansReady, person, personSeed, posesFor, viewer } from './humans';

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
  /** Leave out the rows of the segment from station i to i+1 that start nearer the field than this (a vomitory). */
  hole?: (i: number) => number;
  seed?: number;
}

const matCache = registerCache(new Map<string, THREE.Material>());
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
    g.setIndex(this.idx); g.computeVertexNormals(); g.userData.sheet = true; // steps with no underside: see twoFaced (park.ts)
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
  const chairs: THREE.BufferGeometry[] = [];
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
  // Where stations fan out (the centre-field bend of the bleachers) the front rows run in pieces well under a seat long; they are
  // still drawn, and the part-seats are carried along the row so the people come out evenly spaced instead of the rows vanishing.
  const carry: number[] = [];

  for (let i = 0; i < st.length - 1; i++) {
    const A = spans[i], Bs = spans[i + 1]; if (!A || !Bs) { carry.length = 0; continue; }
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
      if (spec.hole && dA < spec.hole(i)) continue;
      // row line (front edge) between the two stations, trimmed for the aisles
      const len = Math.hypot(P(i, dA, 0)[0] - P(i + 1, dB, 0)[0], P(i, dA, 0)[2] - P(i + 1, dB, 0)[2]);
      if (len < 0.3) continue;
      const t0 = aisA ? Math.min(0.45, aisleW / 2 / len) : 0, t1 = 1 - (aisB ? Math.min(0.45, aisleW / 2 / len) : 0);
      const at = (d: number, yOff: number, t: number, base = 1) => mix(P(i, dA + d, (base ? yA : yA0) + yOff), P(i + 1, dB + d, (base ? yB : yB0) + yOff), t);
      if (aisA) carry[r] = 0;
      // full-length pieces keep a whole number of seats, each with its person; only the short pieces share out part-seats
      const L = len * (t1 - t0), short = len < 2.5, exact = L / seatW + (short ? carry[r] ?? 0 : 0);
      const nSeats = short ? Math.floor(exact) : Math.max(1, Math.floor(L / seatW)), u1 = short ? Math.max(0.25, L / seatW) / 4 : nSeats / 4;
      carry[r] = aisB || !short ? 0 : exact - nSeats;
      const q = (lo0: number[], lo1: number[], hi1: number[], hi0: number[], v0: number, v1: number, into = seats, uu = u1) => flip ? into.quad(lo1, lo0, hi0, hi1, uu, 0, v0, v1) : into.quad(lo0, lo1, hi1, hi0, 0, uu, v0, v1);
      // Individual molded chair shells on the approach to home plate. Color from
      // the 2012 and 2024 seats (park.ts), profile and hardware are approximate.
      const nearSeat = spec.year === 2025 && spec.feature === 'lowerDeck' && i >= 42 && i <= 51 &&
        ((seed === 11 && r >= n-5) || (seed === 13 && r < 6));
      if (nearSeat && nSeats > 0) {
        q(at(0,0,t0,0),at(0,0,t1,0),at(0,0,t1),at(0,0,t0),0,0.25,aisles);
        q(at(0,0,t0),at(0,0,t1),at(pitch,0,t1),at(pitch,0,t0),0.25,1,aisles);
        const width = Math.min(1.87,L/nSeats - 0.13);
        for (let k=0; k<nSeats; k++) {
          const [x,y,z] = at(pitch - 1.02,0,t0+(t1-t0)*(k+0.5)/nSeats);
          const part = (g: THREE.BufferGeometry) => chairs.push(g.rotateY(face).translate(x,y,z));
          const back = new RoundedBoxGeometry(width,1.25,0.115,2,0.055);
          const pos = back.attributes.position;
          for (let j=0;j<pos.count;j++) {
            const u=pos.getX(j)/width;
            pos.setZ(j,pos.getZ(j)+0.48*u*u);
            pos.setY(j,pos.getY(j)-0.38*u*u);
          }
          back.computeVertexNormals();
          part(back.rotateX(-0.15).translate(0,1.92,-0.62));
          part(new RoundedBoxGeometry(width,0.15,1.38,1,0.07).translate(0,1.20,0.04));
          for (const side of [-1,1]) {
            const a=side*width/2;
            part(new THREE.BoxGeometry(.08,1.8,.16).toNonIndexed().translate(a,.9,-.26));
            part(new RoundedBoxGeometry(.115,.11,1.08,1,.045).translate(a,1.8,-.08));
          }
        }
      } else if (kind === 'chair') {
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
      if (crowd && r === 0) { const near = (j: number) => crowd.aisles.find(x => x.spec === spec && x.i === j); // the aisles, for the vendors (vendors.ts)
        for (const [on, j, S, rake] of [[aisA, i, A, rakeA], [aisB, i + 1, Bs, rakeB]] as [boolean, number, Span, number][]) { if (!on) continue; const was = near(j), first = spec.hole ? Math.ceil(Math.max(0, spec.hole(i) - S.d0) / pitch) : 0; if (was) { was.rows = Math.min(was.rows, n); was.first = Math.max(was.first, first); } else crowd.aisles.push({ spec, i: j, at: P(j, S.d0, S.y0), dir: dirs[j], pitch, rise: pitch * rake, rows: n, first, feature: spec.feature, fill: fillAt(j) }); } }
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
          // nobody on a bench sits squarely behind the person in front: each row is shifted along, and each person a little more; in a
          // chair they only lean (crowds of 1995 and 2025, outfield-from-home-1995.jpg, center-field-scoreboard-2025.jpg)
          const off = kind === 'chair' ? (hash(i * 7.7 + r * 3.1 + k * 11.3 + seed) - 0.5) * 0.24 : (hash(r * 5.9 + seed * 2.3) - 0.5) * 0.7 + (hash(i * 7.7 + r * 3.1 + k * 11.3 + seed) - 0.5) * 0.4;
          const t = t0 + (t1 - t0) * (k + 0.5 + off) / nSeats;
          const hsh = hash(i * 131.3 + r * 17.7 + k * 3.9 + seed * 7.1);
          // people come in groups, and some sections sell better than others
          const group = hash(i * 13.1 + r * 5.3 + Math.floor(k / 3) * 9.7 + seed);
          const p = lerp(fA, fB, t) * (0.82 + 0.3 * sect) + (group - 0.5) * 0.3;
          const c = at(dSeat, ySeat, t);
          if (crowd.seat(c[0], c[1], c[2], face + (hash(hsh * 91.7) - 0.5) * 0.5, hsh, p)) placed++;
        }
      }
    }
  }
  if (chairs.length) {
    const m = new THREE.MeshStandardMaterial({color:spec.color,roughness:0.48});
    add(spec.feature,mergeGeometries(chairs)!,m);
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
 *  From the 1970s: colour, and more and more blue. Measured against the stands in colour photographs (research/LEARNINGS.md,
 *  S7): strong colours are about 1% of a crowd's pixels in cubs-reds-1970.jpg and sandberg-at-bat-1988.jpg and 0-2% in
 *  first-base-grandstand-2012.jpg, upper-deck-panorama-2018.jpg and grandstand-after-game-2025.jpg, against 6-11% in the
 *  model. The 1966-89 crowd is mostly white and pale shirts with muted colours; from 1966 every colour is toned down
 *  (`mute`), as fabric reads in the shade of the stands and at a distance. */
const mute = (list: [string, number][], k: number): [string, number][] => list.map(([c, w]) => { const hsl = { h: 0, s: 0, l: 0 }; new THREE.Color(c).getHSL(hsl); return ['#' + new THREE.Color().setHSL(hsl.h, hsl.s * (1 - k), hsl.l).getHexString(), w]; });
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
    cloth: mute([['#ece9e0', 30], ['#d9d4c6', 10], ['#a9bdd2', 9], ['#b5b2aa', 7], ['#b39a78', 8], ['#7d6450', 6], ['#3a465e', 7], ['#2f5aa0', 5], ['#b8403c', 4], ['#d6be5e', 3], ['#c98a58', 2], ['#5f8a68', 3], ['#d0a6b2', 2], ['#2a2a2e', 4]], 0.3),
    hat: mute([['#1d3f8f', 40], ['#f0ede4', 22], ['#c2202a', 10], ['#d8c79a', 16], ['#8a8a86', 12]], 0.3), hatShare: 0.22, brim: false,
  };
  // 1990-2007: still mostly white and pale shirts, with red and a little blue (outfield-from-home-1995.jpg: strong blue under 1% of the
  // bleachers' pixels, red 12%; grandstand-from-right-1997.jpg: white 64%; junipers-2005.jpg: white 24%, blue 4%). The years between are assumed.
  if (year < 2008) return {
    cloth: mute([['#f3f0e8', 35], ['#cf9f80', 9] /* bare backs and shoulders in July: skin fills far more of the 1995 stand than shirts alone gave */, ['#dcd6c8', 9], ['#b9bdc2', 8], ['#c0392f', 9], ['#a9bfd8', 7], ['#2a4c94', 6], ['#26282d', 5], ['#c7a98a', 6], ['#33415c', 3], ['#d8bf66', 2], ['#5a8a63', 2], ['#8a6b9a', 1]], 0.25),
    hat: mute([['#1d3f8f', 38], ['#f1eee6', 34], ['#c2302f', 12], ['#cdb890', 8], ['#26282d', 8]], 0.3), hatShare: 0.32, brim: false,
  };
  return {
    // black, navy and grey sized to center-field-scoreboard-2025.jpg, where half the stand is dark; red few and strong, not salmon
    cloth: mute([['#0e3386', 24], ['#f1eee6', 20], ['#c02427', 6], ['#9aa3ad', 11], ['#1e2126', 16], ['#7fa8d6', 8], ['#1b2a4e', 9], ['#3f7a4d', 2], ['#e3c24a', 2], ['#d98a3a', 2], ['#b58aa8', 2], ['#7a5a40', 3]], 0.25),
    hat: mute([['#0e3386', 62], ['#f1eee6', 14], ['#cc3433', 10], ['#1b1d22', 14]], 0.45), hatShare: 0.4, brim: false,
  };
}
const HAIR = ['#2a2018', '#3c2c1c', '#151312', '#5a4630', '#8a6a3e', '#b9a98a', '#9a9a98', '#70401e'];
const SKIN = ['#e6b99a', '#dca887', '#c98f6c', '#f0c8ac', '#a8714e', '#7a5238', '#e2b08e', '#d49a78'];
function pick(list: [string, number][], h: number): string { let tot = 0; for (const [, w] of list) tot += w; let x = h * tot; for (const [c, w] of list) { x -= w; if (x <= 0) return c; } return list[0][0]; }

/** The mean colour of a year's crowd as seen from far off (shirts, trousers, faces, heads), linear. A figure a few pixels high is
 *  sampled at one or two points, so a far stand sparkled with full-strength shirts where the photographs show an even, muted
 *  grain (upper-deck-panorama-2018.jpg, cubs-reds-1970.jpg). The far figures' colours are drawn toward this mean as they get
 *  small on the screen; the average of the stand stays the same. How far is set by eye. */
const crowdMean = { value: new THREE.Color(0.3, 0.3, 0.3) };
function setCrowdMean(pal: Palette, trousers: [string, number][]) {
  const c = new THREE.Color(), mean = (l: [string, number][]) => { const o = [0, 0, 0]; let t = 0; for (const [h, w] of l) { c.set(h); o[0] += c.r * w; o[1] += c.g * w; o[2] += c.b * w; t += w; } return o.map(x => x / t); };
  const flat = (l: string[]) => mean(l.map(h => [h, 1] as [string, number])), a = mean(pal.cloth), b = mean(trousers), s = flat(SKIN), hair = flat(HAIR), hat = mean(pal.hat), k = pal.hatShare;
  const m = [0, 1, 2].map(i => 0.5 * a[i] + 0.2 * b[i] + 0.14 * s[i] + 0.16 * (k * hat[i] + (1 - k) * hair[i])); crowdMean.value.setRGB(m[0], m[1], m[2], THREE.LinearSRGBColorSpace);
}

/** Phones get a lighter figure (100 to 116 triangles for 180 to 216, counted in the 2025 crowd). */
/** The exponent g for a share of seats taken (see Crowd.seat). Solved against the seats of the model's park: their
 *  likelihoods p (the fills in park.ts, varied by section and group) are much the same in every year from 1950 to 2024. With g = 1
 *  the park is about 70% full, the crowd every year had before the featured game set it. Below 3% the share is about 0.9 / g. */
const GAMMA: [number, number][] = [[1, 0], [0.99, 0.026], [0.95, 0.132], [0.9, 0.275], [0.8, 0.596], [0.7, 0.979], [0.6, 1.449], [0.5, 2.048], [0.4, 2.853],
  [0.3, 4.029], [0.2, 6.029], [0.15, 7.774], [0.1, 10.905], [0.06, 16.607], [0.03, 29.89]];
function gammaFor(share: number): number {
  if (share >= 1) return 0; if (share <= 0) return Infinity; if (share < 0.03) return 0.9 / share;
  for (let i = 1; i < GAMMA.length; i++) if (share >= GAMMA[i][0]) { const [s0, g0] = GAMMA[i - 1], [s1, g1] = GAMMA[i]; return g1 + (g0 - g1) * (share - s1) / (s0 - s1); }
  return GAMMA[GAMMA.length - 1][1];
}
const LITE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
/** Trousers by era: suit greys and browns before the war, then khaki and grey, then denim. */
function pants(year: number): [string, number][] {
  if (year < 1946) return [['#2a2b2f', 30], ['#3a3631', 20], ['#4d4b47', 20], ['#5c5446', 12], ['#6e6a60', 10], ['#c9c2ae', 8]];
  if (year < 1970) return [['#3c3d40', 26], ['#5a564c', 18], ['#8a7d62', 18], ['#2b2d33', 16], ['#6c6f73', 12], ['#b8ab8a', 10]];
  if (year >= 1990 && year < 2008) return [['#3f5b80', 22], ['#2f4a6e', 10], ['#c4b596', 18], ['#e4dfd2', 10], ['#cf9f80', 20], ['#6d7075', 8], ['#24262b', 6], ['#8f8064', 6]]; // summer games: shorts and bare legs among the denim (junipers-2005.jpg); the shares are assumed
  return [['#2f4a6e', 34], ['#3b5679', 14], ['#1f2a3c', 12], ['#24262b', 12], ['#8f8064', 10], ['#5d6066', 8], ['#b9ad90', 6], ['#6f7d8e', 4]];
}

/** Seconds into the ten-second game loop (engine.ts sets it each frame); the crowd moves on it. */
export const crowdClock = { value: 0 };
/** The pitch the crowd watches: seconds on the same scale, 4.6 at the release (engine.ts, from the game in plays.ts). */
export const crowdPitch = { value: 0 };
/** How loud the crowd is, 0 to 1: a share of it on its feet after a big hit or a run (plays.ts Frame.cheer). */
export const crowdCheer = { value: 0 };
/** The crowd singing after a win (win.ts): x how far it has got up, 0 to 1; y the beat of the song. */
export const crowdSong = { value: new THREE.Vector2() };
/** While the camera sweeps the stands (shots.ts): where it looks (x, z) and which way it goes. Most people are on their feet
 *  already, cheering (crowdCheer); the W flags and the sway of the song just ahead of the picture wait, and come as the camera
 *  reaches them. The rest of the park has them already. A direction of 0 is no sweep: everybody has. */
export const crowdWave = { value: new THREE.Vector4() };
/** Each spectator, told apart by instance number, sways and shifts on whole-number multiples of the loop's 0.1 Hz so the
 *  loop closes without a jump; everyone leans in as the pitch comes, and about one in seven rises a little after the catch.
 *  Hips are at the origin of the figure, so the upper body moves and the feet stay put. */
const CROWD_MOTION = `
  float cPh = fract(sin(float(gl_InstanceID) * 12.9898 + 4.1) * 43758.5453), cPh2 = fract(cPh * 7.31 + 0.27);
  float cK = clamp(transformed.y / 2.7, 0.0, 1.0), cW = 0.62831853;
  transformed.x += cK * 0.08 * sin(cW * (1.0 + floor(cPh * 4.0)) * uT + cPh * 6.2831853);
  transformed.z += cK * 0.06 * sin(cW * (2.0 + floor(cPh2 * 4.0)) * uT + cPh2 * 6.2831853);
  transformed.z += cK * 0.14 * smoothstep(3.6, 4.6, uP) * (1.0 - smoothstep(5.3, 6.6, uP));
  transformed.y += iSit * step(0.86, cPh2) * 0.4 * smoothstep(-0.3, 0.4, transformed.y) * smoothstep(5.1, 5.6, uP) * (1.0 - smoothstep(6.4, 7.6, uP));
  float cSong = step(cPh, 0.96) * smoothstep(cPh * 0.7, cPh * 0.7 + 0.3, songUp()), cUp = max(step(1.0 - 0.85 * cheerUp(uCheer), cPh) * cheerUp(uCheer), cSong);
  // getting up: the hips rise 1.6 ft, the thighs come upright under them, the shins stay on the floor (iSit: 1 for a seated figure)
  cUp *= iSit; vec3 cOn = transformed + vec3(0.0, 1.6 + 0.12 * sin(uT * 8.0 + cPh * 40.0) * (1.0 - cSong), 0.0);
  if (cw.w > 0.5 && position.z > 0.05) { cOn = position.y < 0.0 ? vec3(transformed.x, transformed.y, position.z - 1.42) : vec3(transformed.x, 1.75 - 1.058 * (position.z - 0.05), position.y - 0.26); }
  transformed = mix(transformed, cOn, cUp);
  // singing: everyone sways together, a step to each beat
  transformed.x += cSong * (0.16 + 0.34 * cK) * sin(3.14159265 * uSong.y + 0.9 * (cPh2 - 0.5)); transformed.y += cSong * 0.13 * abs(sin(3.14159265 * uSong.y + 0.9 * (cPh2 - 0.5)));
`;
/** The city clock in seconds (engine.ts cityT); people on foot step to it. */
export const walkClock = { value: 0 };
/** People on foot. Each instance carries iGait = [phase, angular rate, swing]: legs swing about the hip and arms, the other way
 *  and less, about the shoulder; the body rises a little at each step. A swing of 0 stands still. */
const WALK_MOTION = `
  float wA = iGait.x + uWalk * iGait.y, wS = iGait.z * sin(wA);
  if (abs(limb.x) > 0.5) {
    float side = sign(limb.x), arm = step(1.5, abs(limb.x)), ang = wS * side * mix(1.0, -0.75, arm);
    float ry = transformed.y - limb.y, rz = transformed.z, c = cos(ang), s = sin(ang);
    transformed.y = limb.y + ry * c - rz * s; transformed.z = ry * s + rz * c;
  }
  transformed.y += iGait.z * 0.11 * abs(cos(wA));
`;
/** What the detailed figures (humans.ts) move by. */
export const CLOCKS = { t: crowdClock, pitch: crowdPitch, cheer: crowdCheer, walk: walkClock, song: crowdSong, wave: crowdWave };
/** Set while frames come late (crowdDetail): fewer of the detailed figures, and the lighter cut of them. */
let liteStep = false;
/** How near a walker must be to be drawn with the detailed figure, and with its finer cut, ft. */
export const walkerDetail = () => LITE ? [0, 45] : liteStep ? [0, 70] : [20, 150];
let walkMat: THREE.MeshStandardMaterial | null = null;
export function walkerMaterial(): THREE.MeshStandardMaterial {
  if (walkMat) return walkMat;
  const m = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, vertexColors: true });
  // 16 vertex attributes at most on many GPUs: the leg and arm tags ride with the hair weight in one attribute (cwl: cw2, limb),
  // and the colour is computed whole, so three.js's own vertex colour attribute is not read
  m.onBeforeCompile = sh => {
    sh.uniforms.uWalk = walkClock;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uWalk;\nattribute vec4 cw;\nattribute vec3 cwl;\nattribute vec3 iGait;\nattribute vec3 iCloth;\nattribute vec3 iSkin;\nattribute vec3 iHat;\nattribute vec3 iPants;\nattribute vec3 iHair;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vec2 limb = cwl.yz;' + WALK_MOTION)
      .replace('#include <color_vertex>', '\tvColor = vec4(cw.x * iCloth + cw.y * iSkin + cw.z * iHat + cw.w * iPants + cwl.x * iHair, 1.0);');
  };
  m.customProgramCacheKey = () => 'walker-v2';
  walkMat = m; return m;
}
// Avoid spending the close-up geometry budget on hundreds of spectators
// hidden behind the stairs. Cover the reveal, the cross aisle and the seat.
const aisle = walkFor(2025).point(0.88);
/** 'far': the plain figure. 'close': the detailed figure, the head turning on its own. 'fans': the same in 2025's fan jerseys. */
type CrowdKind = 'far' | 'close' | 'fans';
const fanMaterials = registerCache(new Map<CrowdKind, THREE.MeshStandardMaterial>());
function crowdMaterial(kind: CrowdKind): THREE.MeshStandardMaterial {
  const hit = fanMaterials.get(kind); if (hit) return hit;
  const close = kind !== 'far';
  const m = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, vertexColors: true });
  if (kind === 'fans') m.map = fanKit();
  m.onBeforeCompile = sh => {
    sh.uniforms.uT = crowdClock; sh.uniforms.uP = crowdPitch; sh.uniforms.uCheer = crowdCheer; sh.uniforms.uSong = crowdSong; sh.uniforms.uWave = crowdWave; sh.uniforms.uViewer = { value: viewer }; sh.uniforms.uMean = crowdMean;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uT;\nuniform float uP;\nuniform float uCheer;\nuniform vec3 uMean;\n' + SONG_UP + '\nattribute vec4 cw;\nattribute float cw2;\nattribute float iSit;\nattribute vec3 iCloth;\nattribute vec3 iSkin;\nattribute vec3 iHat;\nattribute vec3 iPants;\nattribute vec3 iHair;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + CROWD_MOTION)
      .replace('#include <color_vertex>', '#include <color_vertex>\n\tvColor.rgb = cw.x * iCloth + cw.y * iSkin + cw.z * iHat + cw.w * iPants + cw2 * iHair;'
        + (close ? '' : '\n\t{ float far = 3.0 * projectionMatrix[1][1] / max(distance((modelMatrix * instanceMatrix[3]).xyz, cameraPosition), 1.0); vColor.rgb = mix(vColor.rgb, uMean, 0.55 * (1.0 - smoothstep(0.006, 0.022, far))); }'));
    if (close) dressFans(sh, kind === 'fans');
  };
  m.customProgramCacheKey = () => kind === 'fans' ? 'fans-v4' : close ? 'close-v4' : 'crowd-v8';
  fanMaterials.set(kind, m); return m;
}

interface Group { m: number[]; cloth: number[]; skin: number[]; hat: number[]; pants: number[]; hair: number[] }
/**
 * People walking along a path under cover: the concourse (park.ts). Each keeps to a line beside the path, to the right of
 * those coming the other way, and turns back at the path's end. Where everyone is at a time is worked out from that time
 * alone, so a frozen clock gives the same picture every time. Close to, they are the detailed figure (people.ts); the legs and
 * arms swing in the walker shader, as on the streets.
 *   path: points along the middle of the walk with the level direction across it; bands: how far to the side of the path
 *   those going out and those coming back walk, ft; floor: its height; shade: the material of the soft dark patch that
 *   follows each of them on the floor, as under the people standing about (without it they seem to float); reach: how far
 *   to the side of the path the floor is clear, ft (`across` points to the street side).
 */
export interface Strollers { group: THREE.Group; /** place everyone for a time, s */ tick: (t: number) => void; /** show them only from where the walk can be seen */ see: (cam: THREE.Vector3) => void }
export function strollers(year: number, count: number, path: { p: THREE.Vector3; across: THREE.Vector3 }[], bands: [[number, number], [number, number]], floor: number, feature: string, shade?: THREE.Material, reach = 28): Strollers {
  const group = new THREE.Group(); group.name = 'strollers'; group.userData.onWalk = false; // whether the viewer stands on the walk (nearCrowd)
  const cum = [0]; for (let k = 1; k < path.length; k++) cum.push(cum[k - 1] + path[k].p.distanceTo(path[k - 1].p));
  const total = cum[cum.length - 1], crowd = new Crowd(year), heads: Head[] = ['hair', 'long', 'cap', 'brim'];
  if (count < 1 || total < 40) return { group, tick: () => {}, see: () => {} };
  const who = Array.from({ length: count }, (_, i) => { const h = year * 0.137 + i * 1.618, d = crowd.dress(h); // spaced out round the circuit, at nearly one pace, neighbours on different lines: so two seldom walk through each other
    return { d, h, i, who: null as Person | null, gait: [hash(h * 9.9) * 6.28, 2 * Math.PI * 0.95 * (3.55 + hash(h * 5.1) * 0.5) / 3.9, 0.42], head: heads.indexOf(d.head), slot: 0, s0: (i + 0.15 + 0.7 * hash(h * 3.3)) / count * 2 * total, v: 3.55 + hash(h * 5.1) * 0.5, lat: (i % 2 ? 0.6 : 0) + hash(h * 7.7) * 0.4, phase: hash(h * 9.9) * 6.28 }; });
  const meshes = heads.map((hd, hi) => {
    const mine = who.filter(w => w.head === hi), n = mine.length; if (!n) return null;
    mine.forEach((w, k) => { w.slot = k; });
    const g = personGeometry('walk', hd, year < 1950, LITE, !LITE).clone();
    // the hair weight and the limb tags in one attribute, for the walker shader (walkerMaterial), as traffic.ts packs them
    const c2 = g.getAttribute('cw2'), lb = g.getAttribute('limb'), cwl = new Float32Array(c2.count * 3);
    for (let i = 0; i < c2.count; i++) { cwl[i * 3] = c2.getX(i); cwl[i * 3 + 1] = lb.getX(i); cwl[i * 3 + 2] = lb.getY(i); }
    g.setAttribute('cwl', new THREE.BufferAttribute(cwl, 3)); g.deleteAttribute('cw2'); g.deleteAttribute('limb'); if (g.getAttribute('uv')) g.deleteAttribute('uv');
    const cols = ['cloth', 'skin', 'hat', 'pants', 'hair'] as const, arr = cols.map(() => new Float32Array(n * 3)), gait = new Float32Array(n * 3);
    mine.forEach((w, k) => { cols.forEach((c, j) => arr[j].set(w.d[c], k * 3)); gait[k * 3] = w.phase; gait[k * 3 + 1] = 2 * Math.PI * 0.95 * w.v / 3.9; gait[k * 3 + 2] = 0.42; });
    I_COLS.forEach((k, j) => g.setAttribute(k, new THREE.InstancedBufferAttribute(arr[j], 3)));
    g.setAttribute('iGait', new THREE.InstancedBufferAttribute(gait, 3));
    const m = new THREE.InstancedMesh(g, walkerMaterial(), n); m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true; m.userData.feature = feature; m.name = 'strollers'; m.raycast = () => {};
    group.add(m); return m;
  });
  let ground: THREE.InstancedMesh | undefined;
  if (shade) {
    const g = new THREE.PlaneGeometry(3.8, 2.7); g.rotateX(-Math.PI / 2);
    ground = new THREE.InstancedMesh(g, shade, count); ground.frustumCulled = false; ground.castShadow = false; ground.receiveShadow = false; ground.renderOrder = 2; ground.userData.feature = feature; ground.name = 'strollers'; ground.raycast = () => {};
    group.add(ground);
  }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), B = new THREE.Vector3(), eye = new THREE.Vector3(0, 1e9, 0);
  const at = (s: number, off: number, out: THREE.Vector3) => {
    let k = 1; while (k < cum.length - 1 && cum[k] < s) k++;
    const f = (s - cum[k - 1]) / Math.max(1e-6, cum[k] - cum[k - 1]);
    A.copy(path[k - 1].p).addScaledVector(path[k - 1].across, off); B.copy(path[k].p).addScaledVector(path[k].across, off); return out.lerpVectors(A, B, f);
  };
  const ahead = new THREE.Vector3();
  // Someone standing on the walk is given room: within 20 ft along the walk a walker's line bends to pass 9 ft to the street
  // side of them, where there is room, and never along the columns down the middle of the path. The street side, because the
  // guided walk stops facing the stairs on the field side: passing in front, walkers crossed every composed view (5 ft away
  // one filled the frame). `eyeS`, `eyeOff`: where the viewer stands in the walk's own terms (NaN: not on it), found in `see`.
  let eyeS = NaN, eyeOff = 0;
  // `more`: a little extra for this walker, so the two streams do not all bend onto one line and meet on it.
  const aside = (s: number, off: number, more: number) => {
    if (eyeS !== eyeS) return off;
    const ds = Math.abs(s - eyeS), dl = off - eyeOff; if (ds >= 20 || Math.abs(dl) >= 9) return off;
    const street = eyeOff + 13 <= reach, k = 1 - ds / 20; let to = eyeOff + (street ? 9 + more : -9 - more); if (Math.abs(to) < 2.5) to = street ? 2.5 + more : -2.5 - more;
    return off + (to - off) * k * k * (3 - 2 * k);
  };
  let last = 0, real: Humans | null = null; // the detailed figures (humans.ts), once they are in
  const NONE = new THREE.Matrix4().makeScale(0, 0, 0);
  const tick = (t: number) => {
    last = t; if (!group.visible) return;
    if (!real && humansReady()) real = new Humans(group, feature, 'strollers', 'walk', CLOCKS);
    const [fine, far] = walkerDetail(); real?.begin();
    for (const w of who) {
      const m = meshes[w.head]; if (!m) continue;
      const u = ((w.s0 + w.v * t) % (2 * total) + 2 * total) % (2 * total), out = u < total, s = Math.min(total - 0.5, Math.max(0.5, out ? u : 2 * total - u));
      const band = bands[out ? 0 : 1], off = band[0] + w.lat * (band[1] - band[0]), s2 = s + (out ? 0.4 : -0.4);
      const more = (out ? 0 : 2.4) + w.lat * 1.6;
      at(s, aside(s, off, more), P); at(s2, aside(s2, off, more), ahead);
      Q.setFromAxisAngle(UP, Math.atan2(ahead.x - P.x, ahead.z - P.z));
      P.y = floor + 2.93 * w.d.sy; M.compose(P, Q, S.set(w.d.s, w.d.sy, w.d.s));
      const away = real ? P.distanceTo(eye) : 1e9;
      if (real && away < far) { real.add(w.who ??= person({ year, ...w.d, h: w.h }), M.elements, 0, away < fine ? 0 : 1, 'stand', 'stand', w.gait); m.setMatrixAt(w.slot, NONE); }
      else m.setMatrixAt(w.slot, M);
      if (ground) { P.y = floor + 0.02; M.compose(P, Q, S.set(1, 1, 1)); ground.setMatrixAt(w.i, M); }
    }
    real?.end();
    for (const m of meshes) if (m) m.instanceMatrix.needsUpdate = true;
    if (ground) ground.instanceMatrix.needsUpdate = true;
  };
  // They are under the seats: seen only from the level of the walk and near it (from the walk itself, a tunnel's stair, a gate
  // on the street). From anywhere else they are not drawn, which matters: there are a hundred or more detailed figures.
  const placed = new THREE.Vector3(1e9, 0, 0);
  const see = (cam: THREE.Vector3) => {
    group.worldToLocal(eye.copy(cam));
    let near = false;
    if (eye.y < floor + 24) for (let k = 0; k < path.length && !near; k += 2) { const dx = path[k].p.x - eye.x, dz = path[k].p.z - eye.z; near = dx * dx + dz * dz < 200 * 200; }
    if (!near) { group.visible = group.userData.onWalk = false; return; }
    // where the viewer stands on the walk, if they do: the nearest point of its middle line
    eyeS = NaN;
    if (eye.y > floor && eye.y < floor + 11) {
      let best = 34 * 34;
      for (let k = 1; k < path.length; k++) {
        const a = path[k - 1].p, b = path[k].p, vx = b.x - a.x, vz = b.z - a.z, f = Math.min(1, Math.max(0, ((eye.x - a.x) * vx + (eye.z - a.z) * vz) / (vx * vx + vz * vz || 1)));
        const dx = eye.x - (a.x + vx * f), dz = eye.z - (a.z + vz * f), d2 = dx * dx + dz * dz;
        if (d2 < best) { best = d2; eyeS = cum[k - 1] + f * (cum[k] - cum[k - 1]); eyeOff = dx * path[k - 1].across.x + dz * path[k - 1].across.z; }
      }
    }
    group.userData.onWalk = eyeS === eyeS;
    // placed again when first seen and whenever the viewer has moved, so the bend follows them even with the clock held
    if (!group.visible || placed.distanceToSquared(eye) > 0.25) { group.visible = true; placed.copy(eye); tick(last); }
  };
  group.visible = false;
  return { group, tick, see };
}
/** What a crowd mesh holds (userData.crowd), so the people nearest the camera can be drawn again in detail (nearCrowd). */
export interface CrowdInfo { pose: Pose; head: Head; sleeves: boolean; year: number; /** drawn in detail as it is: the plain detailed figure beside the 2025 walk */ close?: boolean }
/** The detail reaches this far from the camera, ft, and covers at most this many people; it is worked out again when the
 *  camera has moved NEAR_STEP ft. A phone gets less. */
const NEAR_R = LITE ? 30 : 46, NEAR_N = LITE ? 70 : 200, NEAR_STEP = 4;
/** The same for the real figures (humans.ts), and how near the finer cut of them is used: [reach, most, fine]. */
const nearHuman = () => LITE ? [30, 48, 0] : liteStep ? [40, 110, 0] : filming ? [84, 480, 24] : [62, 300, 15];
/** The camera is among the crowd (shots.ts): the rest of the park is out of the picture, so more of them are drawn in detail. */
let filming = false; export const filmCrowd = (on: boolean) => { filming = on; };
/** A number of a spectator's own, from where they sit (their matrix, from `o`). */
export const personNumber = (a: ArrayLike<number>, o: number) => hash(a[o + 12] * 0.713 + a[o + 14] * 1.171 + a[o + 13] * 0.37) * 97;
export interface Near {
  at: THREE.Vector3 | null; /** the walks under the seats (strollers), and whether the viewer stood on one */ walks: THREE.Object3D[]; inside: boolean; zoom?: number; blocks: Block[]; far: THREE.InstancedMesh[];
  /** Who is drawn in detail now: far mesh number * 65536 + instance, with the 3 x 3 part of the matrix taken from the far mesh. */
  taken: Map<number, Float32Array>; pools: Map<string, THREE.InstancedMesh>;
  /** The real figures by parent, and whether they are the ones in use. */
  real: Map<string, Humans>; human: boolean; lite: boolean;
  /** Those of them who hold a W flag up after a win, and a count that goes up whenever who is near changes (win.ts). */
  hold: Map<number, { sex: 'm' | 'f'; seed: number }>; rev: number;
}
const nearTmp = new THREE.Vector3(), humanM = new Float32Array(16), I_COLS = ['iCloth', 'iSkin', 'iHat', 'iPants', 'iHair'];
/**
 * Draws the spectators nearest the camera with the detailed figure (a face, ears, hands, a modelled cap; the head turns on its
 * own), wherever the camera stands and in every year. The figure is the one made for the seats beside the 2025 walk
 * (people.ts, `close`); the clothes, hats and hair stay each person's own, from the era's palette. Only in 2025 do some wear
 * the fan jerseys (fanKit.ts), as beside the walk.
 *
 * Each person nearer than NEAR_R, up to NEAR_N of them, is hidden in its far mesh (the matrix's 3 x 3 part set to zero, its
 * place kept) and drawn from a small pool of detailed meshes, one per pose and headwear. Returns true if anything changed.
 *
 * Once the real figures have been fetched (humans.ts) they take over from the modelled one, further out and for more people.
 */
export function nearCrowd(root: THREE.Object3D, cam: THREE.Vector3, zoom = 1): boolean {
  let st = root.userData.near as Near | undefined;
  if (!st) {
    st = { at: null, walks: [], inside: false, blocks: [], far: [], taken: new Map(), pools: new Map(), real: new Map(), human: false, lite: liteStep, hold: new Map(), rev: 0 };
    root.traverse(o => { if (o.userData.crowd) st!.far.push(o as THREE.InstancedMesh); if (o.userData.block) st!.blocks.push(o.userData.block as Block); if (o.userData.onWalk !== undefined) st!.walks.push(o); });
    root.userData.near = st;
  }
  viewer.copy(cam);
  const inside = st.walks.some(w => w.visible && w.userData.onWalk), human = humansReady(), fresh = human !== st.human || inside !== st.inside || (human && st.lite !== liteStep);
  if (!st.zoom || Math.abs(zoom / st.zoom - 1) > 0.12) { st.zoom = zoom; if (st.at) figures(st, cam); }
  if (!st.far.length || (!fresh && st.at && st.at.distanceToSquared(cam) < NEAR_STEP * NEAR_STEP)) return false;
  if (human && !st.human) { for (const p of st.pools.values()) { p.parent?.remove(p); p.geometry.dispose(); p.dispose(); } st.pools.clear(); }
  st.human = human; st.lite = liteStep; st.inside = inside; const [reach, most, fine] = human ? nearHuman() : [NEAR_R, NEAR_N, 0];
  (st.at ??= new THREE.Vector3()).copy(cam); figures(st, cam);
  // the street has few people and long sight lines (42488187655 looks 200 ft up the plaza), so there the detail goes farther out than in the
  // seats, and farther still through a long lens, as the walkers' does (walkerDetail)
  const street = human ? (LITE ? 45 : liteStep ? 90 : 150) * Math.min(1.6, Math.max(1, zoom)) : reach;
  // the nearest people: a far mesh's instances are in its own frame, which before 1923 is not the scene's
  const found: [number, number][] = [];
  st.far.forEach((f, fi) => {
    if (!f.parent!.visible || (!human && (f.userData.crowd as CrowdInfo).close)) return; // a street crowd that is not out at this hour; people already drawn close
    f.updateWorldMatrix(true, false); const c = f.worldToLocal(nearTmp.copy(cam)), a = f.instanceMatrix.array, n = f.count, here = inside && f.userData.feature === 'concourse', far = f.userData.feature === 'streets' || here ? street : reach;
    if (f.boundingSphere && f.boundingSphere.distanceToPoint(c) > far + 6) return;
    for (let i = 0; i < n; i++) {
      const o = i * 16, dx = a[o + 12] - c.x, dy = a[o + 13] - c.y, dz = a[o + 14] - c.z, d2 = dx * dx + dy * dy + dz * dz;
      // on the walk, those in the seats overhead are nearer than most of the people in sight and hidden by the concrete: they took nearly
      // all the places, and the people a few feet off stayed plain figures without faces until January 2027. They come last there.
      if (d2 < far * far) found.push([inside && !here ? d2 + 1e6 : d2, fi * 65536 + i]);
    }
  });
  if (!found.length && !st.taken.size) return false;
  found.sort((p, q) => p[0] - q[0]); if (found.length > most) found.length = most;
  const want = new Set(found.map(p => p[1]));
  const touch = (f: THREE.InstancedMesh, i: number) => { f.instanceMatrix.addUpdateRange(i * 16, 16); f.instanceMatrix.needsUpdate = true; };
  // back into the far mesh: whoever is no longer near
  for (const [id, m3] of st.taken) {
    if (want.has(id)) continue;
    const f = st.far[id >> 16], i = id & 65535, a = f.instanceMatrix.array, o = i * 16;
    for (let k = 0; k < 3; k++) for (let r = 0; r < 3; r++) a[o + k * 4 + r] = m3[k * 3 + r];
    touch(f, i); st.taken.delete(id);
  }
  for (const pool of st.pools.values()) pool.count = 0;
  for (const h of st.real.values()) h.begin(); st.hold.clear(); st.rev++;
  for (const [d2, id] of found) {
    const f = st.far[id >> 16], i = id & 65535, a = f.instanceMatrix.array, o = i * 16, info = f.userData.crowd as CrowdInfo;
    let m3 = st.taken.get(id);
    if (!m3) { // out of the far mesh
      m3 = new Float32Array(9);
      for (let k = 0; k < 3; k++) for (let r = 0; r < 3; r++) { m3[k * 3 + r] = a[o + k * 4 + r]; a[o + k * 4 + r] = 0; }
      touch(f, i); st.taken.set(id, m3);
    }
    if (human) {
      let set = st.real.get(f.parent!.uuid); if (!set) st.real.set(f.parent!.uuid, set = new Humans(f.parent!, f.userData.feature, 'crowd', 'seat', CLOCKS, true));
      for (let k = 0; k < 16; k++) humanM[k] = a[o + k]; for (let k = 0; k < 3; k++) for (let r = 0; r < 3; r++) humanM[k * 4 + r] = m3[k * 3 + r];
      const col = (k: string) => { const c = f.geometry.getAttribute(k).array; return [c[i * 3], c[i * 3 + 1], c[i * 3 + 2]]; }, h = personNumber(a, o);
      const who = person({ year: info.year, head: info.head, cloth: col('iCloth'), skin: col('iSkin'), hat: col('iHat'), pants: col('iPants'), hair: col('iHair'), h });
      if (f.userData.feature === 'streets' || f.userData.feature === 'gatesEarly') who.street = true;
      else if (holdsFlag(h, info.pose, info.year)) { who.hold = true; st.hold.set(id, { sex: who.sex, seed: personSeed(h) }); }
      set.add(who, humanM, 0, d2 < fine * fine ? 0 : 1, ...posesFor(info.pose, h));
      continue;
    }
    const key = f.parent!.uuid + '|' + info.pose + '|' + info.head;
    let pool = st.pools.get(key);
    if (!pool) {
      const g = personGeometry(info.pose, info.head, info.sleeves, false, true).clone();
      for (const k of I_COLS) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(NEAR_N * 3), 3));
      pool = new THREE.InstancedMesh(g, crowdMaterial(info.year === 2025 ? 'fans' : 'close'), NEAR_N);
      pool.name = 'crowd'; pool.userData.feature = f.userData.feature; pool.castShadow = false; pool.receiveShadow = true;
      pool.raycast = () => {}; pool.frustumCulled = false; // few, and near the camera by construction
      pool.count = 0; f.parent!.add(pool); st.pools.set(key, pool);
    }
    const j = pool.count++, pa = pool.instanceMatrix.array, po = j * 16;
    for (let k = 0; k < 16; k++) pa[po + k] = a[o + k];
    for (let k = 0; k < 3; k++) for (let r = 0; r < 3; r++) pa[po + k * 4 + r] = m3[k * 3 + r];
    for (const k of I_COLS) { const src = f.geometry.getAttribute(k).array, dst = pool.geometry.getAttribute(k).array; dst[j * 3] = src[i * 3]; dst[j * 3 + 1] = src[i * 3 + 1]; dst[j * 3 + 2] = src[i * 3 + 2]; }
  }
  for (const h of st.real.values()) h.end();
  for (const pool of st.pools.values()) {
    pool.visible = pool.count > 0; if (!pool.count) continue;
    pool.instanceMatrix.needsUpdate = true; for (const k of I_COLS) pool.geometry.getAttribute(k).needsUpdate = true;
  }
  return true;
}
/** A crowd mesh's two geometries (userData.figure): the full figure, and the lighter one once it has been wanted. `away`: it is
 *  far enough off for the lighter one. */
export interface Figure { full: THREE.BufferGeometry; lite?: THREE.BufferGeometry; make: () => THREE.BufferGeometry; away: boolean }
/** Everybody in one block of the stands again, as the simplest figure (people.ts farGeometry), in one or two meshes instead of a
 *  dozen (one per pose and headwear): what is drawn when the block is far off. `near`: the meshes it stands in for. */
interface Block { far: THREE.InstancedMesh[]; near: THREE.InstancedMesh[]; ball: THREE.Sphere; out: boolean; speck: boolean }
/** From how far off (ft, past the nearest of the block) the lighter figure will do, and the far one: there a person is about 35 and
 *  18 px high on a 1080-line picture, 35 px on a phone's. Before, the crowd was drawn alike whatever the distance and whether or
 *  not it was in the picture: two thirds of all the triangles, most of them people an inch high across the field. */
const REACH = LITE ? [0, 110] : [130, 260], CELL = 150;
/** Where triangles are dear (a phone, or while frames come late), the plainest figure from here on: most of the 1.7 million triangles of
 *  crowd in a phone's picture of the stands were people farther off than this, some 8 px high. */
const SPECK = 300;
const fit = (m: THREE.InstancedMesh, f: Figure) => { m.geometry = !LITE && (f.away || liteStep) ? f.lite ??= f.make() : f.full; };
/** Give each block of the crowd the figure its distance asks for. */
function figures(st: Near, cam: THREE.Vector3) {
  // a step back only when clearly nearer again; sooner to the simple ones while frames come late
  const k = (st.zoom ?? 1) * (liteStep ? 0.7 : 1), past = (d: number, r: number, was: boolean) => d / k > r * (was ? 0.9 : 1);
  for (const b of st.blocks) {
    const m = b.far[0]; if (!m) continue; m.updateWorldMatrix(true, false); const d = b.ball.distanceToPoint(m.worldToLocal(nearTmp.copy(cam)));
    const out = past(d, REACH[1], b.out); if (out !== b.out) { b.out = out; for (const x of b.far) x.visible = out; for (const x of b.near) x.visible = !out; }
    const speck = out && (LITE || liteStep) && past(d, SPECK, b.speck); if (speck !== b.speck) { b.speck = speck; for (const x of b.far) x.geometry = (x.userData.spare as THREE.BufferGeometry[])[speck ? 1 : 0]; }
    if (!out) for (const x of b.near) { const f = x.userData.figure as Figure | undefined; if (!f) continue; const away = past(d, REACH[0], f.away); if (away !== f.away) { f.away = away; fit(x, f); } }
  }
}
/** Draw a year's crowd with the lighter figure (100 to 116 triangles a person) or the full one (180 to 216): a step of drawing
 *  quality (quality.ts). The engine frees both geometries with the year (engine.ts resourcesOf). */
export function crowdDetail(root: THREE.Object3D, lite: boolean) {
  liteStep = lite;
  root.traverse(o => {
    const f = o.userData.figure as Figure | undefined; if (!f) return;
    fit(o as THREE.InstancedMesh, f);
  });
}
/** Collects spectators and turns them into instanced meshes (one per pose and headwear) per flush. */
/** An aisle's steps: `at` the front of the lowest, `dir` the way they climb (u, v), each `pitch` ft deep and `rise` ft up; people sit beside `rows` of them, from `first`. */
export interface Aisle { spec: SeatSpec; i: number; at: number[]; dir: P2; pitch: number; rise: number; rows: number; first: number; feature: string; fill: number }
export class Crowd {
  aisles: Aisle[] = [];
  private groups = new Map<string, Group>();
  private pal: Palette; private pantsPal: [string, number][]; private tmp = new THREE.Color(); private mtx = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(); total = 0;
  /** Keep-clear points (three.js coordinates): nobody is seated within `clear` ft, so a preset camera is not inside a head.
   *  Kept small: a wider ring left a visible block of empty benches round the bleacher viewpoint. */
  avoid: THREE.Vector3[] = []; clear = 6;
  constructor(public year: number) { this.pal = palette(year); this.pantsPal = pants(year); setCrowdMean(this.pal, this.pantsPal); }
  /** How full the park is: 0 empty, 1 every seat taken. The engine sets it from the featured game (crowdShare). */
  private gam = 1; private share = 0.7;
  setShare(share: number) { this.share = THREE.MathUtils.clamp(share, 0, 1); this.gam = gammaFor(this.share); }
  /** A seat in a section that sells with likelihood p. Taken when h < p^g, with g set so that the seats taken over the whole park
   *  come to the share: the sections and rows that sell best fill first and empty last. Returns whether someone sits there.
   *  People standing in the concourse thin out in proportion, all of them there at the 70% the model had before. */
  seat(x: number, y: number, z: number, rot: number, h: number, p: number, standing = false): boolean {
    if (standing ? h * 0.7 > this.share : p <= 0 || h > Math.pow(Math.min(p, 0.98), this.gam)) return false;
    this.add(x, y, z, rot, h, standing); return true;
  }
  /** One spectator. Seated by default, hips at (x, y, z); with a standing pose, y is the hips too, 2.95 ft over the floor.
   *  `drink` is the share of standing people holding a cup (in the park; few carry one on the street). */
  add(x: number, y: number, z: number, rot: number, h: number, standing = false, drink = 0.3, child = 1) {
    for (const a of this.avoid) if ((a.x - x) ** 2 + (a.y - y) ** 2 + (a.z - z) ** 2 < this.clear * this.clear) return;
    const d = this.dress(h); d.s *= child; d.sy *= child;
    const pose: Pose = standing ? (hash(h * 23.7) < drink ? 'standDrink' : 'stand') : POSES[Math.floor(hash(h * 23.7) * POSES.length)];
    // Only split the few groups right beside the 2025 route, including on phones.
    const near = this.year === 2025 && y < 22 && (standing
      ? x < -37 && x > -144 && z > 36 && z < 145
      : (x-arrivalSeat[0])**2 + (z+arrivalSeat[1])**2 < 22**2
        || (x-aisle.x)**2 + (z-aisle.z)**2 < 16**2);
    const key = pose + '|' + d.head + (near ? '|close' : '');
    let g = this.groups.get(key); if (!g) this.groups.set(key, g = { m: [], cloth: [], skin: [], hat: [], pants: [], hair: [] });
    this.e.set((hash(h * 13.9) - 0.4) * 0.12, rot, (hash(h * 15.1) - 0.5) * 0.08, 'YXZ'); this.q.setFromEuler(this.e);
    // Anchor the shoes at floor level regardless of the visitor's height.
    this.mtx.compose(this.tmpV.set(x, standing ? y + (d.sy-1)*2.95 : y, z), this.q, this.tmpS.set(d.s, d.sy, d.s)); g.m.push(...this.mtx.elements);
    g.cloth.push(...d.cloth); g.skin.push(...d.skin); g.hat.push(...d.hat); g.pants.push(...d.pants); g.hair.push(...d.hair);
  }
  /** One person's headwear, build and colours (shirt, skin, hat, trousers, hair as linear RGB), from their number h. */
  dress(h: number) {
    const hatted = hash(h * 43.1) < this.pal.hatShare, longHair = hash(h * 87.9) < (this.year < 1946 ? 0.08 : this.year < 1970 ? 0.2 : 0.36);
    const head: Head = hatted ? (this.pal.brim ? 'brim' : 'cap') : longHair ? 'long' : 'hair';
    const s = 0.88 + hash(h * 51.3) * 0.2, sy = s * (0.9 + hash(h * 77.7) * 0.18);
    const col = (hex: string, vary: number, salt: number): [number, number, number] => { this.tmp.set(hex); const k = 1 - vary / 2 + hash(h * 33.3 + salt) * vary; return [this.tmp.r * k, this.tmp.g * k, this.tmp.b * k]; };
    return {
      head, s, sy,
      cloth: col(pick(this.pal.cloth, hash(h * 19.9)), 0.25, 1),
      skin: col(SKIN[Math.floor(hash(h * 29.3) * SKIN.length)], 0.12, 2),
      hat: col(hatted ? pick(this.pal.hat, hash(h * 61.7)) : '#000000', 0.2, 3),
      pants: col(pick(this.pantsPal, hash(h * 71.3)), 0.2, 4),
      hair: col(HAIR[Math.floor(hash(h * 67.3) * HAIR.length)], 0.2, 5),
    };
  }
  private tmpV = new THREE.Vector3(); private tmpS = new THREE.Vector3();
  /** Turn the people gathered so far into meshes: cut up by where they are, in squares of the ground, so that a block behind the
   *  visitor is not drawn at all and one far off is drawn simply (figures). */
  flush(parent: THREE.Object3D, feature: string) {
    const cells = new Map<string, Map<string, Group>>();
    for (const [key, gr] of this.groups) for (let i = 0; i < gr.m.length / 16; i++) {
      const at = Math.floor(gr.m[i * 16 + 12] / CELL) + ',' + Math.floor(gr.m[i * 16 + 14] / CELL);
      let c = cells.get(at); if (!c) cells.set(at, c = new Map()); let o = c.get(key); if (!o) c.set(key, o = { m: [], cloth: [], skin: [], hat: [], pants: [], hair: [] });
      for (let k = 0; k < 16; k++) o.m.push(gr.m[i * 16 + k]); for (const n of ['cloth', 'skin', 'hat', 'pants', 'hair'] as const) for (let k = 0; k < 3; k++) o[n].push(gr[n][i * 3 + k]);
    }
    for (const groups of cells.values()) this.block(groups, parent, feature);
    this.groups.clear();
  }
  private block(groups: Map<string, Group>, parent: THREE.Object3D, feature: string) {
    const near: THREE.InstancedMesh[] = [], away = new Map<string, Group>();
    for (const [key, gr] of groups) {
      const n = gr.m.length / 16; if (!n) continue;
      const [pose, head] = key.split('|') as [Pose, Head];
      const close = key.endsWith('|close');
      const g = personGeometry(pose, head, this.year < 1950, LITE && !close, close).clone();
      g.setAttribute('iCloth', new THREE.InstancedBufferAttribute(new Float32Array(gr.cloth), 3));
      g.setAttribute('iSkin', new THREE.InstancedBufferAttribute(new Float32Array(gr.skin), 3));
      g.setAttribute('iHat', new THREE.InstancedBufferAttribute(new Float32Array(gr.hat), 3));
      g.setAttribute('iPants', new THREE.InstancedBufferAttribute(new Float32Array(gr.pants), 3));
      g.setAttribute('iHair', new THREE.InstancedBufferAttribute(new Float32Array(gr.hair), 3));
      const mesh = new THREE.InstancedMesh(g, crowdMaterial(close ? 'fans' : 'far'), n);
      mesh.instanceMatrix.array.set(gr.m); mesh.instanceMatrix.needsUpdate = true;
      mesh.userData.feature = feature; mesh.name = 'crowd';
      mesh.userData.crowd = { pose, head, sleeves: this.year < 1950, year: this.year, close } as CrowdInfo; // for nearCrowd
      // The lighter figure, for when frames come late (crowdDetail). Phones have it already, and the few people beside the
      // 2025 walk keep their detail. It is made when first wanted and shares this geometry's per-person buffers.
      if (!LITE && !close) {
        const sleeves = this.year < 1950;
        const figure: Figure = { full: g, away: false, make: () => { const l = personGeometry(pose, head, sleeves, true).clone(); for (const k of ['iCloth', 'iSkin', 'iHat', 'iPants', 'iHair']) l.setAttribute(k, g.getAttribute(k)); return l; } };
        mesh.userData.figure = figure;
      }
      mesh.castShadow = false; mesh.receiveShadow = true;
      mesh.raycast = () => {}; // the stand underneath answers clicks; testing 20,000 instances per tap is too slow for a phone
      mesh.computeBoundingSphere(); mesh.frustumCulled = true;
      parent.add(mesh); near.push(mesh);
      this.total += n;
      // the same people for the far figure, all poses and headwear together: a bare head's crown takes the colour of the hair
      const up = pose === 'stand' || pose === 'standDrink', k2 = (up ? 'stand' : 'lap') + (head === 'brim' ? '|brim' : '|cap'); let o = away.get(k2); if (!o) away.set(k2, o = { m: [], cloth: [], skin: [], hat: [], pants: [], hair: [] });
      for (const x of gr.m) o.m.push(x); for (const [k, from] of [['cloth', gr.cloth], ['skin', gr.skin], ['hat', head === 'cap' || head === 'brim' ? gr.hat : gr.hair], ['pants', gr.pants], ['hair', gr.hair]] as const) for (const x of from) o[k].push(x);
    }
    const far: THREE.InstancedMesh[] = [], ball = new THREE.Sphere(); ball.makeEmpty();
    for (const [k, gr] of away) {
      const [pose, head] = k.split('|') as [Pose, Head], g = personGeometry(pose, head, this.year < 1950, true, false, true).clone(), speck = speckGeometry(pose, head, this.year < 1950).clone();
      for (const [name, a] of [['iCloth', gr.cloth], ['iSkin', gr.skin], ['iHat', gr.hat], ['iPants', gr.pants], ['iHair', gr.hair]] as const) { const at = new THREE.InstancedBufferAttribute(new Float32Array(a), 3); g.setAttribute(name, at); speck.setAttribute(name, at); }
      const mesh = new THREE.InstancedMesh(g, crowdMaterial('far'), gr.m.length / 16); mesh.userData.spare = [g, speck]; mesh.instanceMatrix.array.set(gr.m); mesh.instanceMatrix.needsUpdate = true;
      mesh.userData.feature = feature; mesh.name = 'crowd'; mesh.castShadow = false; mesh.receiveShadow = true; mesh.raycast = () => {}; mesh.computeBoundingSphere(); mesh.visible = false; parent.add(mesh); far.push(mesh); ball.union(mesh.boundingSphere!);
    }
    if (far.length) far[0].userData.block = { far, near, ball, out: false, speck: false } as Block;
  }
}
