import * as THREE from 'three';
import { P2, dist } from './geom';
import { moves } from './sunmap';

// ---------------------------------------------------------------------------------------------
// The moving city: trains on the 'L', and (traffic.ts) streetcars, buses, cars and people on foot.
// Everything here runs on the city clock (engine.ts `cityT`, seconds), separate from the game loop.
// ---------------------------------------------------------------------------------------------

/** A polyline in field coordinates, measured along its length. */
export class Path {
  readonly cum: number[] = [0]; readonly len: number;
  constructor(readonly pts: P2[]) {
    for (let i = 1; i < pts.length; i++) this.cum.push(this.cum[i - 1] + dist(pts[i - 1], pts[i]));
    this.len = this.cum[this.cum.length - 1];
  }
  /** Point and heading (radians in the field plane) at arc length s, clamped to the ends. */
  at(s: number): { p: P2; ang: number } {
    const c = this.cum, n = c.length;
    s = Math.max(0, Math.min(this.len, s));
    let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= s) lo = m; else hi = m; }
    const a = this.pts[lo], b = this.pts[hi], L = c[hi] - c[lo] || 1, k = (s - c[lo]) / L;
    return { p: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  }
  /** Arc length of the point on the path nearest q. */
  project(q: P2): number {
    let best = 1e18, bs = 0;
    for (let i = 0; i < this.pts.length - 1; i++) {
      const a = this.pts[i], b = this.pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / L2)), x = a[0] + dx * t, y = a[1] + dy * t;
      const d = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (d < best) { best = d; bs = this.cum[i] + Math.sqrt(L2) * t; }
    }
    return bs;
  }
}

/** Distance run, as a function of time, by a vehicle that enters at full speed `v`, brakes to a stand at `stop`, waits `dwell`
 *  seconds and pulls away again (ft, ft/s, ft/s², s). */
export function stopProfile(stop: number, v: number, acc: number, dec: number, dwell: number): (tau: number) => number {
  const sb = Math.max(0, stop - v * v / (2 * dec)), t1 = sb / v, td = v / dec, t2 = t1 + td + dwell, ta = v / acc, da = v * v / (2 * acc);
  return tau => tau < t1 ? v * tau
    : tau < t1 + td ? sb + v * (tau - t1) - dec * (tau - t1) ** 2 / 2
    : tau < t2 ? stop
    : tau < t2 + ta ? stop + acc * (tau - t2) ** 2 / 2
    : stop + da + v * (tau - t2 - ta);
}

/** Join railway ways that meet end to end into continuous tracks (short crossovers left out), each running south to north. */
export function joinTracks(ways: P2[][], toN: (q: P2) => number, minLen = 300): P2[][] {
  const len = (w: P2[]) => w.slice(1).reduce((s, q, i) => s + dist(w[i], q), 0);
  let pool = ways.filter(w => w.length > 1 && len(w) >= minLen).map(w => (toN(w[0]) <= toN(w[w.length - 1]) ? w.slice() : w.slice().reverse()));
  const out: P2[][] = [];
  while (pool.length) {
    pool.sort((a, b) => toN(a[0]) - toN(b[0]));
    let cur = pool.shift()!;
    for (let grew = true; grew;) {
      grew = false;
      const i = pool.findIndex(w => dist(w[0], cur[cur.length - 1]) < 2);
      if (i >= 0) { cur = cur.concat(pool[i].slice(1)); pool.splice(i, 1); grew = true; }
    }
    out.push(cur);
  }
  return out;
}

export interface TrainSpec {
  /** The track, in field coordinates, in the direction of travel. */
  path: Path;
  /** Arc length at which the front of the train stops at the platform. */
  stop: number;
  /** Seconds between trains, and the first train's start. */
  headway: number; offset: number;
  cars: number; pitch: number;
  /** One car, its long axis along +x, centred on the origin, rail height at y = 0. */
  car: () => THREE.Object3D;
  /** Height of the rails above the street. */
  y: number;
}

/** Trains running on a fixed timetable: each one's place is a function of the clock alone, so the same moment always looks
 *  the same (renders) and nothing needs stepping. */
export function trains(parent: THREE.Object3D, specs: TrainSpec[]): { tick: (t: number) => void; arrivals: (t0: number, t1: number) => number } {
  const V = 55, ACC = 3.3, DEC = 4, DWELL = 30; // about 37 mph between stations; 2.2 mph/s up, 2.7 down; half a minute at Addison
  const lines = specs.map(sp => {
    const prof = stopProfile(sp.stop, V, ACC, DEC, DWELL), len = sp.cars * sp.pitch;
    // how long one train is on the track, end to end
    let span = 0; while (prof(span) - len < sp.path.len && span < 3600) span += 1;
    const pool: THREE.Object3D[][] = [];
    for (let k = 0; k < Math.ceil(span / sp.headway) + 1; k++) {
      const set: THREE.Object3D[] = [];
      for (let c = 0; c < sp.cars; c++) { const o = sp.car(); o.visible = false; parent.add(moves(o)); set.push(o); }
      pool.push(set);
    }
    const sb = Math.max(0, sp.stop - V * V / (2 * DEC)), arrive = sb / V + V / DEC; // when the train comes to a stand
    return { sp, prof, span, pool, len, arrive };
  });
  /** How many trains come to a stand at the platform between two times. */
  const arrivals = (t0: number, t1: number) => {
    let n = 0; for (const L of lines) { const k0 = Math.ceil((t0 - L.sp.offset - L.arrive) / L.sp.headway), k1 = Math.ceil((t1 - L.sp.offset - L.arrive) / L.sp.headway); n += Math.max(0, k1 - k0); }
    return n;
  };
  const tick = (t: number) => {
    for (const L of lines) {
      const { sp, prof, span, pool } = L;
      const first = Math.floor((t - sp.offset - span) / sp.headway) + 1;
      pool.forEach(set => set.forEach(o => { o.visible = false; }));
      for (let k = first, used = 0; used < pool.length; k++, used++) {
        const t0 = sp.offset + k * sp.headway, tau = t - t0; if (tau < 0) break;
        const front = prof(tau), set = pool[((k % pool.length) + pool.length) % pool.length];
        set.forEach((o, c) => {
          const s = front - sp.pitch * (c + 0.5); if (s < 0 || s > sp.path.len) return;
          const { p, ang } = sp.path.at(s);
          o.position.set(p[0], sp.y, -p[1]); o.rotation.y = ang; o.visible = true;
        });
      }
    }
  };
  return { tick, arrivals };
}

/** Cut a polyline to the parts inside a test region, given in some 2-D frame `f` with bounds [x0, y0, x1, y1]. */
export function clipLine(p: P2[], f: (q: P2) => P2, box: [number, number, number, number]): P2[][] {
  const out: P2[][] = []; let cur: P2[] = [];
  const inside = (q: P2) => { const g = f(q); return g[0] >= box[0] && g[0] <= box[2] && g[1] >= box[1] && g[1] <= box[3]; };
  for (let i = 0; i < p.length; i++) {
    const q = p[i];
    if (i > 0) {
      const a = p[i - 1], ina = inside(a), inb = inside(q);
      if (ina !== inb) { // find the crossing by halving
        let lo = 0, hi = 1; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2, x: P2 = [a[0] + (q[0] - a[0]) * m, a[1] + (q[1] - a[1]) * m]; if (inside(x) === ina) lo = m; else hi = m; }
        const x: P2 = [a[0] + (q[0] - a[0]) * lo, a[1] + (q[1] - a[1]) * lo];
        if (ina) { cur.push(x); out.push(cur); cur = []; } else cur.push(x);
      }
    }
    if (inside(q)) cur.push(q);
  }
  if (cur.length) out.push(cur);
  return out.filter(c => c.length > 1);
}

/** Join polylines that meet end to end (either way round). */
export function joinLines(ways: P2[][], tol = 2): P2[][] {
  const pool = ways.filter(w => w.length > 1).map(w => w.slice()), out: P2[][] = [];
  while (pool.length) {
    let cur = pool.shift()!;
    for (let grew = true; grew;) {
      grew = false;
      for (let i = 0; i < pool.length; i++) {
        const w = pool[i], a = cur[0], b = cur[cur.length - 1];
        if (dist(b, w[0]) < tol) cur = cur.concat(w.slice(1));
        else if (dist(b, w[w.length - 1]) < tol) cur = cur.concat(w.slice(0, -1).reverse());
        else if (dist(a, w[w.length - 1]) < tol) cur = w.slice(0, -1).concat(cur);
        else if (dist(a, w[0]) < tol) cur = w.slice(1).reverse().concat(cur);
        else continue;
        pool.splice(i, 1); grew = true; break;
      }
    }
    out.push(cur);
  }
  return out;
}
