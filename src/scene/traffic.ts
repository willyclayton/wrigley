import * as THREE from 'three';
import { P2, dist } from './geom';
import { Path } from './city';
import { CarKind, CarStyle, NEAR_CAR } from './cars';
import { CLOCKS, Crowd, walkerDetail, walkerMaterial } from './seating';
import { Humans, Person, humansReady, person, viewer } from './humans';
import { Head, personGeometry } from './people';

// ---------------------------------------------------------------------------------------------
// Traffic and people on foot round the park, stepped on the city clock.
//
// The rules it keeps (checked by scripts/simcheck.cjs):
//  - vehicles drive on the right, keep a safe gap (the Intelligent Driver Model), stop at red lights and stop signs, do not
//    enter a crossing they cannot leave, and stop for anyone on a crosswalk in their way;
//  - people walk only on the sidewalks and cross only at the corners: with the light where there is one, and elsewhere only
//    when every vehicle coming is far enough away to stop or to pass first; nobody steps into the street anywhere else
//    (riders leaving a streetcar walk to the kerb while it stands, the traffic beside it held);
//  - vehicles go straight through: no turns, so a car never meets a walker crossing with the light.
// ---------------------------------------------------------------------------------------------

export interface StreetIn { name: string; p: P2[]; hw: number; w0: number; w1: number; main: boolean;
  /** The middle of the roadway where it does not follow `p` (a curb moved out on one side). */ lane?: P2[];
  /** The walk line's distance from `p` near a place, where it is not the street's own. */ walk?: (q: P2) => number | null;
  /** The curb's distance from `p` near a place, where it is not `hw` (scripts/simcheck.cjs reads it). */ curb?: (q: P2) => number | null }
export interface VehicleKind { style: CarStyle; len: number; wid: number; weight: number }
export interface TransitSpec { street: RegExp; stopsAt: RegExp; offset: number; headway: number; first: number; len: number; wid: number; dwell: number; make: () => THREE.Object3D; tram: boolean }
export interface TrafficOpts {
  year: number; lite: boolean; seed: number;
  streets: StreetIn[];
  /** Streets with moving traffic and how much, vehicles per second each way at an ordinary hour; 0 for none. */
  rate: (s: StreetIn) => number;
  /** Signal-controlled crossings. */
  signal: (a: StreetIn, b: StreetIn) => boolean;
  carLane: (s: StreetIn) => number; speed: (s: StreetIn) => number;
  cars: VehicleKind[]; colors: number[];
  transit: TransitSpec[];
  gates: P2[]; station: P2 | null;
  /** People besides the walkers, drawn out of the same pools: called each time the streets are, with the eye and the city's time. */
  also?: (to: Humans, eye: THREE.Vector3, t: number) => void;
  /** For each gate, the path from its place on the sidewalk through it; nothing where people are let go at the wall. */
  inside?: P2[][];
  /** How high the ground stands under someone on such a path, where it leaves the sidewalk (context.ts yardY). */
  ground?: (p: P2) => number;
  /** The share of the crowd on the move at a time of day (context.ts walkShare), and whether it is arriving. */
  flow: (minute: number) => { k: number; arriving: boolean };
  share: number;
  /** Arrivals of trains at Addison between two times on the city clock. */
  trainsIn: (t0: number, t1: number) => number;
  people: number;
}

type Light = 'G' | 'Y' | 'R';
interface Street extends StreetIn { path: Path; i: number }
interface Ix { id: number; a: Street; b: Street; sa: number; sb: number; c: P2; sig: boolean; legs: Map<Street, [boolean, boolean]>; off: number; ga: number; gb: number; major: Street | null }
interface Node { id: number; p: P2; out: Edge[] }
interface Edge { id: number; a: Node; b: Node; len: number; cross: { ix: Ix; street: Street; s: number } | null; half: number; on: number }
interface Approach { ix: Ix; sStop: number; near: Edge[]; far: Edge[]; farLo: number; boxEnd: number; stopSign: boolean; cross: Street }
interface Lane { street: Street; dir: 1 | -1; path: Path; off: number; tram: boolean; veh: Veh[]; app: Approach[]; rate: number; v0: number; stops: { s: number; ix: Ix }[]; spec?: TransitSpec; hold: number; holdAt: number; cw: Map<number, [number, number]> }
interface Veh { stuck: number; lane: Lane; s: number; v: number; len: number; wid: number; kind: number; slot: number; color: number; stopped: number; cleared: number; dwell: number; served: number; transit: boolean; obj?: THREE.Object3D; door?: number; rel?: number }
interface Walker { slot: number; on: boolean; node: Node; edge: Edge | null; u: number; lat: number; speed: number; dest: number; p: P2; wait: number; free: P2[] | null; freeLane: Lane | null; /** on his way between the sidewalk and a gate, off the streets */ yard?: 'in' | 'out'; head: number; gait: number }

const rng = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const sub = (a: P2, b: P2): P2 => [a[0] - b[0], a[1] - b[1]];
const add = (a: P2, b: P2, k = 1): P2 => [a[0] + b[0] * k, a[1] + b[1] * k];
const dot = (a: P2, b: P2) => a[0] * b[0] + a[1] * b[1];
const lerp = (a: P2, b: P2, k: number): P2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
/** Solve a·x + b·y = r for (x, y), a and b 2-vectors. */
const solve = (a: P2, b: P2, r: P2): [number, number] | null => { const d = a[0] * b[1] - a[1] * b[0]; if (Math.abs(d) < 0.2) return null; return [(r[0] * b[1] - r[1] * b[0]) / d, (a[0] * r[1] - a[1] * r[0]) / d]; };
/** A polyline moved sideways: positive to the left of travel. */
function offsetLine(p: P2[], o: number): P2[] {
  return p.map((q, i) => {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], L = dist(a, b) || 1, n: P2 = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
    return add(q, n, o);
  });
}

// IDM: free speed v0, comfortable acceleration A and braking B, time gap T, standstill gap S0
const A = 4.5, B = 7, T = 1.4, S0 = 6;
const idm = (v: number, v0: number, gap: number, dv: number) => {
  const ss = S0 + Math.max(0, v * T + (v * dv) / (2 * Math.sqrt(A * B)));
  return A * (1 - Math.pow(v / v0, 4) - Math.pow(ss / Math.max(gap, 0.05), 2));
};

export function buildTraffic(parent: THREE.Object3D, o: TrafficOpts) {
  const R = rng(o.seed);
  const streets: Street[] = o.streets.filter(s => s.p.length > 1).map((s, i) => ({ ...s, path: new Path(s.p), i }));
  const oW = (s: Street, q?: P2) => (q && s.walk?.(q)) ?? (s.w0 + s.w1) / 2, halfW = (s: Street) => Math.max(0.5, (s.w1 - s.w0) / 2);

  // ---- crossings ------------------------------------------------------------------------------
  const ixs: Ix[] = [];
  const dirAt = (s: Street, at: number): P2 => { const a = s.path.at(Math.max(0, at - 2)).p, b = s.path.at(Math.min(s.path.len, at + 2)).p, L = dist(a, b) || 1; return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
  for (let i = 0; i < streets.length; i++) for (let j = i + 1; j < streets.length; j++) {
    const a = streets[i], b = streets[j]; if (a.name === b.name) continue;
    const hits: { c: P2; sa: number; sb: number }[] = [];
    for (let m = 0; m < a.p.length - 1; m++) for (let n = 0; n < b.p.length - 1; n++) {
      const p = a.p[m], r = sub(a.p[m + 1], p), q = b.p[n], sv = sub(b.p[n + 1], q), den = r[0] * sv[1] - r[1] * sv[0]; if (Math.abs(den) < 1e-6) continue;
      const qp = sub(q, p), t = (qp[0] * sv[1] - qp[1] * sv[0]) / den, u = (qp[0] * r[1] - qp[1] * r[0]) / den, la = Math.hypot(...r), lb = Math.hypot(...sv);
      // a crossing, or a street ending on the other (a T): allow a little past either end
      if (t < -6 / la || t > 1 + 6 / la || u < -6 / lb || u > 1 + 6 / lb) continue;
      const c = add(p, r, t); hits.push({ c, sa: a.path.project(c), sb: b.path.project(c) });
    }
    for (const h of hits) {
      if (ixs.some(x => ((x.a === a && x.b === b) || (x.a === b && x.b === a)) && dist(x.c, h.c) < 30)) continue;
      const ta = dirAt(a, h.sa), tb = dirAt(b, h.sb); if (Math.abs(ta[0] * tb[1] - ta[1] * tb[0]) < 0.3) continue;
      const legs = new Map<Street, [boolean, boolean]>([[a, [h.sa > 12, h.sa < a.path.len - 12]], [b, [h.sb > 12, h.sb < b.path.len - 12]]]);
      const sig = o.signal(a, b), major = a.main && !b.main ? a : b.main && !a.main ? b : null;
      ixs.push({ id: ixs.length, a, b, sa: h.sa, sb: h.sb, c: h.c, sig, legs, off: R() * 80, ga: a.main ? 30 : 18, gb: b.main ? 30 : 18, major });
    }
  }
  const sOf = (ix: Ix, s: Street) => (ix.a === s ? ix.sa : ix.sb), other = (ix: Ix, s: Street) => (ix.a === s ? ix.b : ix.a);
  /** The light facing a street at a signal, and how long it stays so. Cycle: a green, amber 3.5, all red 2; b likewise. */
  const light = (ix: Ix, s: Street, t: number): [Light, number] => {
    const Y = 3.5, AR = 2, C = ix.ga + ix.gb + 2 * (Y + AR), k = (((t + ix.off) % C) + C) % C;
    const mine = ix.a === s, g0 = mine ? 0 : ix.ga + Y + AR, g = mine ? ix.ga : ix.gb;
    const d = (((k - g0) % C) + C) % C;
    return d < g ? ['G', g - d] : d < g + Y ? ['Y', g + Y - d] : ['R', C - d];
  };

  // ---- the walking network: corners, sidewalks and crosswalks -----------------------------
  const nodes: Node[] = [], edges: Edge[] = [];
  const node = (p: P2): Node => { const n: Node = { id: nodes.length, p, out: [] }; nodes.push(n); return n; };
  const edge = (a: Node, b: Node, half: number, cross: Edge['cross']) => {
    if (a === b || dist(a.p, b.p) < 0.5) return;
    for (const [x, y] of [[a, b], [b, a]] as [Node, Node][]) { const e: Edge = { id: edges.length, a: x, b: y, len: dist(x.p, y.p), cross, half, on: 0 }; edges.push(e); x.out.push(e); }
  };
  // corner K(ix, side of a, side of b): where the two walk lines meet
  const corners = new Map<string, Node>();
  const nl = (s: Street, at: number): P2 => { const t = dirAt(s, at); return [-t[1], t[0]]; };
  for (const ix of ixs) {
    const ta = dirAt(ix.a, ix.sa), tb = dirAt(ix.b, ix.sb), na = nl(ix.a, ix.sa), nb = nl(ix.b, ix.sb);
    for (const sa of [1, -1]) for (const sb of [1, -1]) {
      const meet = (wa: number, wb: number): P2 | null => { const r = sub([nb[0] * sb * wb, nb[1] * sb * wb], [na[0] * sa * wa, na[1] * sa * wa]), xy = solve(ta, [-tb[0], -tb[1]], r); return xy && add(add(ix.c, ta, xy[0]), na, sa * wa); };
      const q = meet(oW(ix.a), oW(ix.b)), k = q && meet(oW(ix.a, q), oW(ix.b, q)); if (!k) continue;
      corners.set(ix.id + ',' + sa + ',' + sb, node(k));
    }
  }
  const K = (ix: Ix, s: Street, ss: number, os: number) => corners.get(ix.id + ',' + (ix.a === s ? ss : os) + ',' + (ix.a === s ? os : ss));
  /** Does street `s` run out on side `side` of street `of` at this crossing (has a leg there)? */
  const legOn = (ix: Ix, s: Street, of: Street, side: number) => {
    const n = nl(of, sOf(ix, of)), [neg, pos] = ix.legs.get(s)!, t = dirAt(s, sOf(ix, s));
    return (pos && Math.sign(dot(t, n)) === side) || (neg && Math.sign(-dot(t, n)) === side);
  };
  const ends: Node[] = [];
  for (const s of streets) for (const side of [1, -1]) {
    const list: { n: Node; at: number; ix: Ix | null }[] = [];
    for (const ix of ixs) { if (ix.a !== s && ix.b !== s) continue; for (const os of [1, -1]) { const n = K(ix, s, side, os); if (n) list.push({ n, at: s.path.project(n.p), ix }); } }
    // the street's two ends, where people come from and go to
    for (const at of [1, s.path.len - 1]) {
      const q = s.path.at(at), n = nl(s, at), p = add(q.p, n, side * oW(s, add(q.p, n, side * oW(s))));
      if (list.some(x => Math.abs(x.at - at) < 25)) continue;
      const e = node(p); ends.push(e); list.push({ n: e, at, ix: null });
    }
    // where the street bends, the sidewalk bends with it (a straight chord would cut across the roadway)
    for (let i = 1; i < s.p.length - 1; i++) {
      const d0 = sub(s.p[i], s.p[i - 1]), d1 = sub(s.p[i + 1], s.p[i]), L0 = Math.hypot(...d0) || 1, L1 = Math.hypot(...d1) || 1;
      if (dot(d0, d1) / (L0 * L1) > Math.cos((2.5 * Math.PI) / 180)) continue;
      const at = s.path.cum[i], n0: P2 = [-d0[1] / L0, d0[0] / L0], n1: P2 = [-d1[1] / L1, d1[0] / L1], nm = add(n0, n1), nl2 = Math.hypot(...nm) || 1;
      // the walk line's corner: along the mean normal, far enough that both offset segments meet there
      const k = oW(s, add(s.p[i], n0, side * oW(s))) / Math.max(0.5, dot(nm, n0) / nl2), p = add(s.p[i], nm, (side * k) / nl2);
      if (list.some(x => Math.abs(x.at - at) < 8)) continue;
      // not inside a crossing (between its two corners on this side) nor in another street's roadway
      const ixs2 = list.filter(x => x.ix), inBox = ixs2.some(x => ixs2.some(y => y !== x && y.ix === x.ix && (x.at - at) * (y.at - at) < 0));
      if (inBox || streets.some(o2 => o2 !== s && o2.path.project(p) >= 0 && dist(o2.path.at(o2.path.project(p)).p, p) < o2.hw + 1)) continue;
      list.push({ n: node(p), at, ix: null });
    }
    list.sort((x, y) => x.at - y.at);
    for (let k = 0; k < list.length - 1; k++) {
      const x = list[k], y = list[k + 1];
      if (x.ix && x.ix === y.ix) {
        const os = other(x.ix, s);
        // between the two corners of one crossing on this side: a crosswalk over the other street, if it runs out this side
        if (legOn(x.ix, os, s, side)) edge(x.n, y.n, 3.5, { ix: x.ix, street: os, s: os.path.project(lerp(x.n.p, y.n.p, 0.5)) });
        else edge(x.n, y.n, halfW(s), null);
      } else edge(x.n, y.n, halfW(s), null);
    }
  }
  // the crosswalks over this street at each crossing lie on the other street's walk lines: added from that street's side above
  // gates and the station join the nearest node
  const attach = (p: P2) => { let best: Node | null = null, bd = 1e9; for (const n of nodes) { if (!n.out.length) continue; const d = dist(n.p, p); if (d < bd) { bd = d; best = n; } } return best; };
  /** A place on the walks: the nearest corner if one is close, else a new node splitting the nearest sidewalk. */
  const place = (p: P2): Node | null => {
    const n0 = attach(p); if (n0 && dist(n0.p, p) < 25) return n0;
    let best: Edge | null = null, bd = 1e9, bk = 0;
    for (const e of edges) {
      if (e.cross || e.a.id > e.b.id) continue;
      const d = sub(e.b.p, e.a.p), L2 = dot(d, d) || 1, k = Math.max(0.05, Math.min(0.95, dot(sub(p, e.a.p), d) / L2)), q = lerp(e.a.p, e.b.p, k), dd = dist(q, p);
      if (dd < bd) { bd = dd; best = e; bk = k; }
    }
    if (!best) return n0;
    const a = best.a, b = best.b, m = node(lerp(a.p, b.p, bk)), half = best.half;
    for (const [x, y] of [[a, b], [b, a]] as [Node, Node][]) { const i = x.out.findIndex(e => e.b === y); if (i >= 0) x.out.splice(i, 1); }
    for (const e of edges) if ((e.a === a && e.b === b) || (e.a === b && e.b === a)) e.len = -1; // retired
    edge(a, m, half, null); edge(m, b, half, null);
    return m;
  };
  const gateN = o.gates.map(place).filter((n): n is Node => !!n), stationN = o.station ? place(o.station) : null;
  const dests: Node[] = [...gateN, ...(stationN ? [stationN] : []), ...ends.filter(e => e.out.length)];
  // next hop toward each destination (Dijkstra backwards; a crosswalk costs a little more than its length)
  const next = new Map<number, Int32Array>();
  for (const d of dests) {
    const D = new Float64Array(nodes.length).fill(Infinity), hop = new Int32Array(nodes.length).fill(-1), done = new Uint8Array(nodes.length);
    D[d.id] = 0;
    for (;;) {
      let u = -1, bd = Infinity; for (let i = 0; i < nodes.length; i++) if (!done[i] && D[i] < bd) { bd = D[i]; u = i; }
      if (u < 0) break; done[u] = 1;
      for (const e of nodes[u].out) { const w = e.len + (e.cross ? 25 : 0), v = e.b.id; if (D[u] + w < D[v]) { D[v] = D[u] + w; hop[v] = e.id; } }
    }
    // hop[v] is the edge u->v found from u; walkers need v->u: its twin
    const fwd = new Int32Array(nodes.length).fill(-1);
    for (let v = 0; v < nodes.length; v++) if (hop[v] >= 0) { const e = edges[hop[v]]; fwd[v] = e.b.out.find(x => x.b === e.a)!.id; }
    next.set(d.id, fwd);
  }

  // ---- lanes ---------------------------------------------------------------------------------
  const lanes: Lane[] = [];
  const cwAcross = (ix: Ix, s: Street) => edges.filter(e => e.cross && e.cross.ix === ix && e.cross.street === s && e.a.id < e.b.id);
  const makeLane = (s: Street, dir: 1 | -1, off: number, tram: boolean, rate: number, v0: number, spec?: TransitSpec) => {
    const mid = s.lane ?? s.p, base = dir === 1 ? mid : mid.slice().reverse(), path = new Path(offsetLine(base, -off));
    // the stretch of this lane each crosswalk over it covers, for the widest vehicle on it, from samples across the band
    const vhw = (tram && spec ? spec.wid : Math.max(...o.cars.map(k => k.wid))) / 2 + 1.5, cw = new Map<number, [number, number]>();
    const span = (e: Edge): [number, number] | null => {
      const d = sub(e.b.p, e.a.p), L = Math.hypot(...d) || 1, n: P2 = [-d[1] / L, d[0] / L]; let lo = Infinity, hi = -Infinity;
      for (let i = 0; i <= 48; i++) for (const k of [-1, 0, 1]) {
        const q = add(lerp(e.a.p, e.b.p, i / 48), n, k * e.half), sl = path.project(q);
        if (dist(path.at(sl).p, q) < vhw) { lo = Math.min(lo, sl); hi = Math.max(hi, sl); }
      }
      return lo <= hi ? [lo - 0.5, hi + 0.5] : null;
    };
    /** The stretch of this lane inside the other street's roadway. */
    const box = (os: Street, at: number): [number, number] => {
      let lo = Infinity, hi = -Infinity;
      for (let x = at - 120; x <= at + 120; x += 1) { const q = path.at(x).p; if (dist(os.path.at(os.path.project(q)).p, q) < os.hw + vhw - 1.5) { lo = Math.min(lo, x); hi = Math.max(hi, x); } }
      return lo <= hi ? [lo, hi] : [at - 15, at + 15];
    };
    const app: Approach[] = [];
    for (const ix of ixs) {
      if (ix.a !== s && ix.b !== s) continue;
      const os = other(ix, s), at = path.project(ix.c), [b0, b1] = box(os, at), mid = (b0 + b1) / 2;
      const near: Edge[] = [], far: Edge[] = []; let nearLo = b0, farLo = Infinity, farHi = b1;
      for (const e of cwAcross(ix, s)) {
        const r = span(e); if (!r) continue;
        for (const t of [e, edges[e.b.out.find(x => x.b === e.a)!.id]]) cw.set(t.id, r);
        if ((r[0] + r[1]) / 2 < mid) { near.push(e); nearLo = Math.min(nearLo, r[0]); } else { far.push(e); farLo = Math.min(farLo, r[0]); farHi = Math.max(farHi, r[1]); }
      }
      const stopSign = !ix.sig && (ix.major ? ix.major !== s : true);
      app.push({ ix, sStop: nearLo - 1.5, near, far, farLo: Math.min(farLo, farHi) - 1.5, boxEnd: farHi + 1.5, stopSign, cross: os });
    }
    app.sort((x, y) => x.sStop - y.sStop);
    const stops = spec ? app.filter(a => spec.stopsAt.test(a.cross.name)).map(a => ({ s: a.sStop - 1, ix: a.ix })) : [];
    const L: Lane = { street: s, dir, path, off, tram, veh: [], app, rate, v0, stops, spec, hold: 0, holdAt: 0, cw };
    lanes.push(L); return L;
  };
  for (const s of streets) {
    const r = o.rate(s); if (r <= 0) continue;
    for (const dir of [1, -1] as const) makeLane(s, dir, o.carLane(s), false, r, o.speed(s));
  }
  for (const sp of o.transit) for (const s of streets.filter(x => sp.street.test(x.name)))
    for (const dir of [1, -1] as const) {
      const ex = sp.tram ? null : lanes.find(l => l.street === s && l.dir === dir && !l.tram);
      if (ex) { ex.spec = sp; ex.stops = ex.app.filter(a => sp.stopsAt.test(a.cross.name)).map(a => ({ s: a.sStop - 1, ix: a.ix })); }
      else makeLane(s, dir, sp.offset, true, 0, o.speed(s) * 0.85, sp);
    }
  const sideLane = (l: Lane) => lanes.find(x => x !== l && x.street === l.street && x.dir === l.dir && !x.tram);

  // ---- vehicles and their meshes --------------------------------------------------------------
  const CAP = o.lite ? 24 : 60;
  const { d: NEAR, n: NEAR_N } = NEAR_CAR(o.lite), kinds = o.cars.map(k => new CarKind(parent, k.style, CAP, NEAR_N));
  const carFree = o.cars.map(() => Array.from({ length: CAP }, (_, i) => CAP - 1 - i));
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  const pickKind = () => { let x = R() * o.cars.reduce((s, k) => s + k.weight, 0); for (let i = 0; i < o.cars.length; i++) { x -= o.cars[i].weight; if (x <= 0) return i; } return 0; };
  const spawn = (l: Lane, transit: boolean): boolean => {
    // where a vehicle comes on: where the model clips the street, or past the first crossing if that is too near to stop
    // for, so nothing appears in a crossing or on a crosswalk; at a speed it can stop from before the next stop line
    const len = transit && l.spec ? l.spec.len : Math.max(...o.cars.map(k => k.len));
    let front = len; for (const a of l.app) if (a.sStop < front + 14) front = Math.max(front, a.boxEnd + 1 + len);
    const last = l.veh[l.veh.length - 1]; if (last && last.s - last.len < front + 15) return false;
    const nx = l.app.find(a => a.sStop > front), v0 = Math.min(l.v0 * 0.8, nx ? Math.sqrt(2 * 5 * Math.max(0, nx.sStop - front - 6)) : 1e9);
    if (transit && l.spec) {
      const obj = l.spec.make(); obj.visible = false; parent.add(obj);
      l.veh.push({ stuck: 0, lane: l, s: front, v: Math.min(v0, l.v0 * 0.7), len: l.spec.len, wid: l.spec.wid, kind: -1, slot: -1, color: 0, stopped: 0, cleared: -1, dwell: 0, served: 0, transit: true, obj });
      return true;
    }
    const kind = pickKind(), slot = carFree[kind].pop(); if (slot === undefined) return false;
    const color = o.colors[Math.floor(R() * o.colors.length)];
    kinds[kind].color(slot, color);
    l.veh.push({ stuck: 0, lane: l, s: front, v: v0, len: o.cars[kind].len, wid: o.cars[kind].wid, kind, slot, color, stopped: 0, cleared: -1, dwell: 0, served: 0, transit: false });
    return true;
  };
  const retire = (v: Veh) => {
    if (v.obj) parent.remove(v.obj);
    else { kinds[v.kind].hide(v.slot); carFree[v.kind].push(v.slot); }
  };

  // ---- walkers --------------------------------------------------------------------------------
  const crowd = new Crowd(o.year), heads: Head[] = ['hair', 'long', 'cap', 'brim'];
  const N = o.people, walkers: Walker[] = [], byHead = heads.map(() => [] as number[]);
  for (let i = 0; i < N; i++) { const h = o.seed * 0.37 + i * 1.618; const d = crowd.dress(h); const hi = heads.indexOf(d.head); byHead[hi].push(i); walkers.push({ slot: byHead[hi].length - 1, on: false, node: nodes[0], edge: null, u: 0, lat: 0, speed: 4.2, dest: -1, p: [0, 0], wait: 0, free: null, freeLane: null, head: hi, gait: R() * 6.28 }); }
  const wMeshes = heads.map((hd, hi) => {
    const n = byHead[hi].length; if (!n) return null;
    const g = personGeometry('walk', hd, o.year < 1950, o.lite).clone();
    // the hair weight and the limb tags in one attribute, for the walker shader (seating.ts walkerMaterial)
    const c2 = g.getAttribute('cw2'), lb = g.getAttribute('limb'), cwl = new Float32Array(c2.count * 3);
    for (let i = 0; i < c2.count; i++) { cwl[i * 3] = c2.getX(i); cwl[i * 3 + 1] = lb.getX(i); cwl[i * 3 + 2] = lb.getY(i); }
    g.setAttribute('cwl', new THREE.BufferAttribute(cwl, 3)); g.deleteAttribute('cw2'); g.deleteAttribute('limb');
    const cols = ['cloth', 'skin', 'hat', 'pants', 'hair'] as const, arr = cols.map(() => new Float32Array(n * 3)), gait = new Float32Array(n * 3);
    byHead[hi].forEach((wi, k) => { const d = crowd.dress(o.seed * 0.37 + wi * 1.618); cols.forEach((c, j) => arr[j].set(d[c], k * 3)); gait[k * 3] = walkers[wi].gait; gait[k * 3 + 1] = 2 * Math.PI * 0.95; });
    g.setAttribute('iCloth', new THREE.InstancedBufferAttribute(arr[0], 3)); g.setAttribute('iSkin', new THREE.InstancedBufferAttribute(arr[1], 3));
    g.setAttribute('iHat', new THREE.InstancedBufferAttribute(arr[2], 3)); g.setAttribute('iPants', new THREE.InstancedBufferAttribute(arr[3], 3));
    g.setAttribute('iHair', new THREE.InstancedBufferAttribute(arr[4], 3));
    const ga = new THREE.InstancedBufferAttribute(gait, 3); ga.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iGait', ga);
    const m = new THREE.InstancedMesh(g, walkerMaterial(), n); m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true; m.userData.feature = 'streets'; m.name = 'walkers'; m.raycast = () => {};
    for (let i = 0; i < n; i++) m.setMatrixAt(i, hidden);
    parent.add(m); return m;
  });
  let real: Humans | null = null; const whos: (Person | undefined)[] = [], EYE = new THREE.Vector3(), GAIT = [0, 0, 0];
  const scale = walkers.map((_, i) => { const d = crowd.dress(o.seed * 0.37 + i * 1.618); return [d.s, d.sy]; });

  const startWalker = (at: Node, dest: Node, free: P2[] | null = null, freeLane: Lane | null = null, yard?: 'in' | 'out') => {
    const w = walkers.find(x => !x.on); if (!w || !next.has(dest.id)) return;
    if (at === dest) return;
    w.on = true; w.node = at; w.edge = null; w.u = 0; w.dest = dest.id; w.lat = (R() * 2 - 1); w.speed = 3.9 + R() * 1.1; w.wait = 0; w.free = free; w.freeLane = freeLane; w.yard = free ? yard : undefined;
    w.p = free ? free[0] : [at.p[0], at.p[1]];
  };
  const randomEnd = () => ends.filter(e => e.out.length)[Math.floor(R() * ends.filter(e => e.out.length).length)];

  // ---- rules ----------------------------------------------------------------------------------
  /** May someone start across street `s` at crossing `ix` now, taking `need` seconds? */
  const mayCross = (e: Edge, need: number, t: number, waited = 0): boolean => {
    const { ix, street: s } = e.cross!;
    if (ix.sig) { const [st, left] = light(ix, s, t); if (st !== 'R' || left < need + 1.5) return false; }
    for (const l of lanes) {
      if (l.street !== s) continue;
      const r = l.cw.get(e.id); if (!r) continue;
      const ap = l.app.find(a => a.ix === ix);
      for (const v of l.veh) {
        if (v.s - v.len < r[1] + 1.5 && v.s > r[0] - 1.5) return false; // on or over the crosswalk
        // in the crossing and making for this crosswalk: it goes first
        if (ap && r[0] > ap.sStop + 1 && v.s > ap.sStop - 0.5 && v.s - v.len < ap.boxEnd) return false;
        const gap = r[0] - 1.5 - v.s; if (gap < 0) continue;
        // where there is no light, a vehicle that has stood at the line a few seconds, and longer than this person, goes first
        if (!ix.sig && ap && v.stuck > 3 && v.stuck > waited && ap.sStop - v.s < 3) return false;
        // coming: it must be able to stop short comfortably, or be well clear for the whole crossing
        if (v.v * v.v / (2 * B) + 4 > gap && gap / Math.max(v.v, 0.1) < need + 2) return false;
      }
    }
    return true;
  };

  // ---- the step -------------------------------------------------------------------------------
  let simT = 0, spawnAcc = 0, lastTrainT = 0;
  const stats = { stuck: 0, gaveUp: 0, where: [] as (string | number)[][] };
  const transitNext = new Map<Lane, number>();
  for (const l of lanes) if (l.spec) transitNext.set(l, l.spec.first + (l.dir === 1 ? 0 : l.spec.headway / 2));
  let minute = 800;
  const step = (dt: number) => {
    simT += dt; const t = simT;
    // vehicles
    for (const l of lanes) {
      if (l.rate > 0 && R() < l.rate * dt * (1 + 1.4 * o.flow(minute).k)) spawn(l, false);
      const tn = transitNext.get(l); if (tn !== undefined && t >= tn) { if (spawn(l, true)) transitNext.set(l, tn + l.spec!.headway); }
      l.veh.sort((a, b) => b.s - a.s);
      for (let i = 0; i < l.veh.length; i++) {
        const v = l.veh[i], lead = i > 0 ? l.veh[i - 1] : null;
        let acc = idm(v.v, l.v0, lead ? lead.s - lead.len - v.s : 1e4, lead ? v.v - lead.v : 0);
        const stopAt = (x: number) => { acc = Math.min(acc, idm(v.v, l.v0, x - v.s, v.v)); };
        /** Stop with the front at a line (the model keeps S0 back from an obstacle). */
        const stopLine = (x: number) => stopAt(x + S0 - 1);
        // a streetcar standing beside this lane with its doors open, or its riders still crossing to the kerb: wait behind it
        if (l.hold > 0 && v.s < l.holdAt + 2) stopAt(l.holdAt - 2);
        for (const a of l.app) {
          if (a.sStop < v.s - 0.5) { // past the line: keep going unless the far crosswalk is taken and we have not reached it
            if (a.far.some(e => e.on > 0) && v.s < a.farLo + 0.5) stopLine(a.farLo);
            continue;
          }
          if (a.sStop - v.s > 260) break;
          let hold = false;
          if (a.ix.sig) {
            const [st] = light(a.ix, l.street, t);
            if (st === 'R') hold = true; else if (st === 'Y' && (a.sStop - v.s) > v.v * v.v / (2 * 11) + 1) hold = true;
            else if (!boxClear(a, l, t, true)) hold = true; // green, but something still in the crossing
          } else if (a.stopSign && v.cleared !== a.ix.id) {
            hold = true;
            if (v.v < 0.4 && a.sStop - v.s < 4) { v.stopped += dt; if (v.stopped > 1.2 && boxClear(a, l, t)) { v.cleared = a.ix.id; v.stopped = 0; hold = false; } }
          } else if (!boxClear(a, l, t, true)) hold = true;
          if (a.near.some(e => e.on > 0) || a.far.some(e => e.on > 0)) hold = true;
          // room after the crossing, so as not to stop in it
          if (lead && lead.s - lead.len < a.boxEnd + v.len + 4 && lead.v < 3) hold = true;
          if (hold) { stopLine(a.sStop); break; }
        }
        // transit stops
        if (l.spec && v.transit) {
          const st = l.stops[v.served];
          if (st) {
            if (v.dwell > 0) {
              v.dwell -= dt; acc = Math.min(acc, -B); if (v.dwell <= 0) { v.served++; v.door = 0; }
              // riders get down a few a second; from a streetcar only once the lane beside it is clear, the cars there held back
              if (v.door) {
                const side = l.tram ? sideLane(l) : undefined; if (side) { side.hold = Math.max(side.hold, 0.5); side.holdAt = v.s - v.len; }
                if (!side || sideClear(side, v)) { v.rel = (v.rel ?? 0) + dt * 3; while (v.rel >= 1 && v.door > 0) { v.rel--; v.door--; alight(l, v, v.door); } }
              }
            }
            else { stopLine(st.s); if (Math.abs(st.s - v.s) < 2 && v.v < 0.3) { v.dwell = l.spec.dwell; onDwell(l, v, minute); } }
          }
        }
        v.v = Math.max(0, v.v + acc * dt); if (v.dwell > 0) v.v = 0;
        v.stuck = v.v < 0.2 && v.dwell <= 0 ? v.stuck + dt : 0;
        let ds = v.v * dt; if (lead) ds = Math.min(ds, Math.max(0, lead.s - lead.len - 1 - v.s));
        v.s += ds;
      }
      // off the end of the street
      while (l.veh.length && l.veh[0].s - l.veh[0].len > l.path.len) retire(l.veh.shift()!);
      // anything standing for two minutes (a knot no rule undoes) is taken off
      for (let i = l.veh.length - 1; i >= 0; i--) if (l.veh[i].stuck > 120) { stats.stuck++; if (stats.where.length < 6) stats.where.push([l.street.name, l.dir, l.tram ? 1 : 0, Math.round(l.veh[i].s), i]); retire(l.veh.splice(i, 1)[0]); }
      if (l.hold > 0) l.hold -= dt;
    }
    // walkers
    const f0 = o.flow(minute); for (const e of edges) e.on = 0;
    for (const w of walkers) if (w.on && w.edge && w.edge.cross) { w.edge.on++; edges[w.edge.b.out.find(x => x.b === w.edge!.a)!.id].on++; }
    for (const w of walkers) if (w.on && w.free && w.freeLane) w.freeLane.hold = Math.max(w.freeLane.hold, 0.5);
    for (const w of walkers) {
      if (!w.on) continue;
      if (w.free) { // off a streetcar, straight to the kerb and the corner; or between the sidewalk and the inside of a gate
        const tgt = w.free[1], d = sub(tgt, w.p), L = Math.hypot(...d);
        if (L < 0.6) { w.free.shift(); if (w.free.length < 2) { w.free = null; w.freeLane = null; if (w.yard === 'in') w.on = false; w.yard = undefined; } }
        else w.p = add(w.p, d, Math.min(1, (w.speed * dt) / L));
        continue;
      }
      if (!w.edge) {
        if (w.node.id === w.dest) {
          const into = f0.arriving ? o.inside?.[gateN.indexOf(w.node)] : undefined; if (!into?.length) { w.on = false; continue; }
          w.yard = 'in'; w.free = [w.p, ...into.map((q): P2 => [q[0] + w.lat * 1.6, q[1] - w.lat * 1.6])]; continue;
        }
        const e = edges[next.get(w.dest)![w.node.id]]; if (!e) { w.on = false; continue; }
        if (e.cross) {
          const need = e.len / w.speed;
          if (!mayCross(e, need, t, w.wait)) { w.wait += dt; if (w.wait > 150) { stats.gaveUp++; w.on = false; } continue; }
          e.on++; edges[e.b.out.find(x => x.b === e.a)!.id].on++;
        }
        w.edge = e; w.u = 0; w.wait = 0;
      }
      const e = w.edge; w.u += w.speed * dt;
      if (w.u >= e.len) { w.node = e.b; w.edge = null; w.u = 0; }
      const k = Math.min(1, w.u / e.len), d = sub(e.b.p, e.a.p), L = Math.hypot(...d) || 1, nrm: P2 = [-d[1] / L, d[0] / L];
      const tgt = add(lerp(e.a.p, e.b.p, k), nrm, w.lat * e.half * 0.8);
      const m = sub(tgt, w.p), ml = Math.hypot(...m), mx = w.speed * dt * 1.6;
      w.p = ml > mx ? add(w.p, m, mx / ml) : tgt;
    }
    // people setting out
    const f = o.flow(minute), busy = f.k * o.share;
    spawnAcc += dt;
    if (spawnAcc >= 0.25) {
      const h = spawnAcc; spawnAcc = 0;
      const live = walkers.reduce((n, w) => n + (w.on ? 1 : 0), 0);
      const room = N - live;
      if (room > 0) {
        // about the neighbourhood all day
        if (minute >= 420 && minute <= 1410 && R() < 0.35 * h) startWalker(randomEnd(), randomEnd());
        if (busy > 0.01 && gateN.length) {
          if (f.arriving) { const n = rateCount(3.2 * busy * h); for (let i = 0; i < n; i++) startWalker(randomEnd(), gateN[Math.floor(R() * gateN.length)]); }
          else { const n = rateCount(5 * busy * h); for (let i = 0; i < n; i++) { const r = R(), gi = Math.floor(R() * gateN.length), from = o.inside?.[gi]; startWalker(gateN[gi], r < 0.35 && stationN ? stationN : randomEnd(), from?.length ? [...from].reverse().concat([gateN[gi].p]) : null, null, 'out'); } }
        }
        // off a train at Addison: a crowd for the game
        const tr = o.trainsIn(lastTrainT, t); lastTrainT = t;
        if (tr > 0 && stationN && f.arriving && busy > 0.01) for (let i = 0; i < Math.round(tr * 70 * busy); i++) startWalker(stationN, gateN[Math.floor(R() * gateN.length)] ?? randomEnd());
      }
    }
  };
  const rateCount = (x: number) => Math.floor(x) + (R() < x % 1 ? 1 : 0);
  /** May a vehicle on lane `l` enter the crossing: nobody on the other street in it or about to be. */
  function boxClear(a: Approach, l: Lane, _t: number, mainRoad = false): boolean {
    for (const x of lanes) {
      if (x.street !== a.cross) continue;
      const ap = x.app.find(y => y.ix === a.ix); if (!ap) continue;
      for (const v of x.veh) {
        if (v.s > ap.sStop + 0.5 && v.s - v.len < ap.boxEnd) return false; // in the crossing
        if (v.cleared === a.ix.id && v.s - v.len < ap.boxEnd) return false; // just given the go
        // coming on a through road (one standing there, behind a streetcar or for people crossing, checks the crossing itself)
        if (!mainRoad && !ap.stopSign && v.v > 1.5 && v.s < ap.sStop && ap.sStop - v.s < Math.max(45, v.v * 7)) return false;
      }
    }
    void l; return true;
  }
  /** A streetcar or bus stands at a stop: riders for the game get off and make for the kerb and the gates. */
  function onDwell(l: Lane, v: Veh, min: number) {
    const f = o.flow(min); v.door = 0; v.rel = 0;
    if (!f.arriving || f.k * o.share < 0.02 || !gateN.length) return;
    v.door = Math.round((l.tram ? 22 : 12) * f.k * o.share);
  }
  /** Nothing in the lane beside a standing streetcar alongside it, nor coming too fast to stop behind it. */
  const sideClear = (side: Lane, q: Veh) => {
    for (const c of side.veh) {
      if (c.s > q.s - q.len - 3 && c.s - c.len < q.s + 3) return false;
      const gap = q.s - q.len - 3 - c.s; if (gap > 0 && (c.v * c.v) / (2 * B) > gap - 2) return false;
    }
    return true;
  };
  /** One rider steps down and makes for the kerb, then the corner. */
  function alight(l: Lane, v: Veh, i: number) {
    const door = l.path.at(v.s - 4 - (i % 3) * (v.len / 3)), nr: P2 = [Math.sin(door.ang), -Math.cos(door.ang)]; // to the right of travel
    const kerb = add(door.p, nr, l.street.hw - l.off + 1.5), corner = attach(kerb); if (!corner) return;
    startWalker(corner, gateN[Math.floor(R() * gateN.length)], [add(door.p, nr, (v.wid / 2) + 1.4), kerb, corner.p], l.tram ? sideLane(l) ?? null : null);
  }

  // ---- drawing --------------------------------------------------------------------------------
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), S = new THREE.Vector3();
  const lastP: P2[] = walkers.map(() => [0, 0]), steps: { a: number; g: number; ph: number }[] = []; let drawnAt = 0;
  // Nobody walks or stands through anybody: someone coming up on another steps to the side to pass (to the right when they meet
  // head on), and those waiting at a kerb stand apart. It moves only where they are drawn; the flow above goes by `p` as before.
  // (Before this about 16 pairs in 330 stood nearer than 0.9 ft at any moment in 2025: tester's count, 24 Dec 2026.)
  const shove: P2[] = walkers.map(() => [0, 0]), heading: P2[] = walkers.map(() => [0, 0]), wasAt: P2[] = walkers.map(() => [0, 0]), cells = new Map<number, number[]>(), CELL = 6, APART = 1.7;
  const part = (dt: number) => {
    if (!dt) return; cells.clear();
    walkers.forEach((w, i) => {
      if (!w.on) { shove[i][0] = shove[i][1] = 0; return; }
      const dx = w.p[0] - wasAt[i][0], dy = w.p[1] - wasAt[i][1], L = Math.hypot(dx, dy), h = heading[i]; if (L > 0.01 && L < 12) { h[0] = dx / L; h[1] = dy / L; } else h[0] = h[1] = 0;
      if (L >= 12) shove[i][0] = shove[i][1] = 0; wasAt[i][0] = w.p[0]; wasAt[i][1] = w.p[1];
      const k = Math.floor(w.p[0] / CELL) * 8192 + Math.floor(w.p[1] / CELL); let l = cells.get(k); if (!l) cells.set(k, l = []); l.push(i);
    });
    walkers.forEach((w, i) => {
      if (!w.on) return; const s = shove[i], h = heading[i], moving = h[0] !== 0 || h[1] !== 0, px = w.p[0] + s[0], py = w.p[1] + s[1], cx = Math.floor(w.p[0] / CELL), cy = Math.floor(w.p[1] / CELL); let wx = 0, wy = 0;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const j of cells.get((cx + a) * 8192 + cy + b) ?? []) {
        if (j === i) continue; const o2 = walkers[j], rx = o2.p[0] + shove[j][0] - px, ry = o2.p[1] + shove[j][1] - py, d = Math.hypot(rx, ry); if (d > 5.6) continue;
        if (moving) {
          const ahead = rx * h[0] + ry * h[1], side = ry * h[0] - rx * h[1]; if (ahead < -0.4 || ahead > 5 || Math.abs(side) > APART) continue; // side > 0: he is on my left
          const sg = side > 0.05 ? 1 : side < -0.05 ? -1 : 1, k = (APART - Math.abs(side)) * (1 - Math.max(0, ahead) / 5.6); wx += h[1] * sg * k; wy -= h[0] * sg * k;
        } else if (d < APART) { const k = APART - d; if (d > 0.05) { wx -= rx / d * k; wy -= ry / d * k; } else { wx += Math.cos(i * 2.4) * k; wy += Math.sin(i * 2.4) * k; } }
      }
      const W = Math.hypot(wx, wy), lim = W > 1.5 ? 1.5 / W : 1, fade = Math.exp(-dt / 1.5);
      s[0] = s[0] * fade + wx * lim * 2.2 * dt; s[1] = s[1] * fade + wy * lim * 2.2 * dt; const S = Math.hypot(s[0], s[1]); if (S > 2) { s[0] *= 2 / S; s[1] *= 2 / S; }
    });
  };
  const draw = () => {
    const eye = parent.worldToLocal(EYE.copy(viewer)); kinds.forEach(k => k.begin());
    for (const l of lanes) for (const v of l.veh) {
      const c = l.path.at(v.s - v.len / 2); if (v.s - v.len > l.path.len || v.s < 0) { if (v.obj) v.obj.visible = false; else kinds[v.kind].hide(v.slot); continue; }
      if (v.obj) { v.obj.visible = true; v.obj.position.set(c.p[0], -0.5, -c.p[1]); v.obj.rotation.y = c.ang; }
      else { Q.setFromAxisAngle(UP, c.ang + Math.PI); M.compose( // the car model's front is its -x end (props.ts carGeo)
        P.set(c.p[0], -0.5, -c.p[1]), Q, S.set(1, 1, 1)); kinds[v.kind].put(v.slot, M, v.color, P.distanceTo(eye) < NEAR); }
    }
    kinds.forEach(k => k.end());
    // those near the viewer are drawn with the detailed figure (humans.ts), once it is in
    if (!real && humansReady()) real = new Humans(parent, 'streets', 'walkers', 'walk', CLOCKS);
    const [fine, far] = walkerDetail(); real?.begin();
    const gaitArr = wMeshes.map(m => m?.geometry.getAttribute('iGait') as THREE.InstancedBufferAttribute | undefined);
    part(Math.min(0.5, Math.max(0, simT - drawnAt)));
    walkers.forEach((w, i) => {
      const m = wMeshes[w.head]; if (!m) return;
      if (!w.on) { m.setMatrixAt(w.slot, hidden); return; }
      const at: P2 = [w.p[0] + shove[i][0], w.p[1] + shove[i][1]], lp = lastP[i], d = sub(at, lp), moving = Math.hypot(...d) > 0.01;
      const way = moving ? Math.atan2(d[0], -d[1]) : undefined, far0 = Math.hypot(...d);
      // he turns into a new way over a step or so, gets going and stops over one, and his feet go by the ground he covers
      const s = steps[i] ??= { a: way ?? 0, g: 0, ph: w.gait }, dt = Math.min(0.5, Math.max(0, simT - drawnAt)); if (far0 > 12 || !dt) { if (way !== undefined && far0 > 12) s.a = way; } else { if (way !== undefined) s.a += (((way - s.a) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI) * (1 - Math.exp(-dt / 0.22)); s.g += ((moving ? 0.42 : 0) - s.g) * (1 - Math.exp(-dt / 0.2)); s.ph += far0 * 1.53 / scale[i][1]; }
      const ang = s.a;
      const e = w.edge, kf = e?.cross ? Math.max(0.02, (e.len / 2 - e.cross.street.hw) / e.len) : 0, kk = e ? w.u / e.len : 0;
      const inRoad = (w.free !== null && !w.yard) || (!!e?.cross && kk > kf && kk < 1 - kf);
      Q.setFromAxisAngle(UP, ang); M.compose(P.set(at[0], (inRoad ? -0.5 : w.yard && o.ground ? o.ground(at) : 0) + 2.93 * scale[i][1], -at[1]), Q, S.set(scale[i][0], scale[i][1], scale[i][0]));
      const away = real ? P.distanceTo(eye) : 1e9;
      if (real && away < far) { const h = o.seed * 0.37 + i * 1.618; GAIT[0] = s.ph; GAIT[1] = 0; GAIT[2] = s.g; real.add(whos[i] ??= person({ year: o.year, ...crowd.dress(h), h }), M.elements, 0, away < fine ? 0 : 1, i % 3 ? 'stand' : 'pockets', undefined, GAIT); m.setMatrixAt(w.slot, hidden); }
      else m.setMatrixAt(w.slot, M);
      const ga = gaitArr[w.head]; if (ga) ga.setZ(w.slot, moving ? 0.42 : 0);
      lastP[i] = at;
    });
    drawnAt = simT; if (real) o.also?.(real, eye, simT); real?.end();
    wMeshes.forEach((m, hi) => { if (m) { m.instanceMatrix.needsUpdate = true; const ga = gaitArr[hi]; if (ga) ga.needsUpdate = true; } });
  };

  // ---- run --------------------------------------------------------------------------------------
  let started = false;
  const WARM = 480;
  return {
    /** Bring the simulation to city time t (seconds), at clock minute `min`. It starts eight minutes early, so the
     *  streets are already busy, and never replays more than a quarter of an hour. */
    tick(t: number, min: number) {
      minute = min;
      if (!started) { simT = t - WARM; lastTrainT = simT; started = true; }
      if (t - simT > 900) { simT = t - 900; lastTrainT = simT; }
      let n = 0; while (simT < t - 1e-6 && n < 12000) { step(Math.min(0.1, t - simT)); n++; }
      draw();
    },
    sim: { stats, streets, lanes, walkers, edges, nodes, ixs, light, step: (dt: number) => { step(dt); }, get t() { return simT; }, setMinute: (m: number) => { minute = m; } },
  };
}
export type Traffic = ReturnType<typeof buildTraffic>;
