import * as THREE from 'three';
import { P2, dist } from './geom';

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
export function trains(parent: THREE.Object3D, specs: TrainSpec[]): (t: number) => void {
  const V = 55, ACC = 3.3, DEC = 4, DWELL = 30; // about 37 mph between stations; 2.2 mph/s up, 2.7 down; half a minute at Addison
  const lines = specs.map(sp => {
    const prof = stopProfile(sp.stop, V, ACC, DEC, DWELL), len = sp.cars * sp.pitch;
    // how long one train is on the track, end to end
    let span = 0; while (prof(span) - len < sp.path.len && span < 3600) span += 1;
    const pool: THREE.Object3D[][] = [];
    for (let k = 0; k < Math.ceil(span / sp.headway) + 1; k++) {
      const set: THREE.Object3D[] = [];
      for (let c = 0; c < sp.cars; c++) { const o = sp.car(); o.visible = false; parent.add(o); set.push(o); }
      pool.push(set);
    }
    return { sp, prof, span, pool, len };
  });
  return (t: number) => {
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
}
