// What each figure on the field does from moment to moment: the game's script (plays.ts) says who is where, what he is at and
// how many seconds it is to the moment that matters; here that becomes a recorded movement at the right instant of it, or a
// still pose kept alive (playerPoses.ts), for playerRig.ts to carry out. The glove goes to the ball and eyes follow it.
import type { ActorState } from './plays';
import type { Figure } from './playerFigure';
import { Pose, RAISED, Want, authored, clip, handAt, sample } from './playerRig';
import { AuthoredPose, V3, rnd, stillPose } from './playerPoses';
import type { GearEra } from './uniforms';

/** What is going on round the figures. Places are the world's: x along the first-base line, y up, z = -v. */
export interface Scene {
  t: number; year: number; gear: GearEra; /** seconds from the release of the pitch, or NaN */ rel: number;
  ball: V3 | null; /** where the ball in the air is going, in how long, and who threw it */ to: { at: V3; left: number; by?: string } | null;
  /** between pitches: seconds since the last one and to the next, and a number for this stretch (plays.ts) */ wait?: { since: number; next: number; n: number };
  strike: boolean; ground: (x: number, z: number) => number;
}
const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x), ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
/** Bat meets ball this long after the ball leaves the pitcher's hand (plays.ts). */
const MEET = 0.45;
const PLATE: V3 = [0.7, 2.4, -0.7], HAND: V3 = [41, 6.2, -41];
const STANDING = ['easy0', 'easy1', 'easy2', 'easy3', 'easy4', 'easy5', 'hips0'], ONCE = ['cap0', 'cap1'];
/** A man's time between pitches: off for a few steps and back, by ways of his own. How far he goes (feet), the way he turns
 *  first (radians), and how long after a pitch he leaves and before the next he is back. Ball players do not stand still
 *  for the twenty seconds; how far and when each goes is made up. */
interface Stroll { far: number; way: number; leave: number; back: number }
interface Step { x: number; z: number; vx: number; vz: number; go: number }
function stroll(o: Stroll, seed: number, w: { since: number; next: number; n: number }, from: number): Step | null {
  const r = (k: number) => rnd(seed + (w.n % 977) * 0.37, 80 + k), pace = 3.1 + 1.3 * r(1), t0 = Math.max(o.leave, from), t1 = w.since + w.next - o.back, T = t1 - t0; if (T < 2.6 || !isFinite(T) || r(2) < 0.07) return null;
  const secs = (d: number) => d / pace + 1, far = Math.min(o.far * (0.45 + 0.55 * r(3)), (T / 2.2 - 1) * pace), a = o.way + (r(4) - 0.5) * 2.4, A: [number, number] = [Math.sin(a) * far, Math.cos(a) * far]; if (far < 1.2) return null;
  const legs: [number, [number, number], [number, number]][] = [[t0, [0, 0], A]]; let at = A, tb = t0 + secs(far);
  // on to a second place when there is time
  if (T > 9) { const b = a + (r(5) < 0.5 ? 1.2 : -1.2), f = far * (0.4 + 0.5 * r(6)), B: [number, number] = [Math.sin(b) * f, Math.cos(b) * f]; const go = tb + 0.8 + (T - 9) * 0.35 * r(7), there = go + secs(Math.hypot(B[0] - A[0], B[1] - A[1])); if (there + 0.4 + secs(f) < t1) { legs.push([go, A, B]); tb = there; at = B; } }
  legs.push([Math.max(tb + 0.4, t1 - secs(Math.hypot(...at))), at, [0, 0]]);
  let s: Step = { x: 0, z: 0, vx: 0, vz: 0, go: 0 };
  for (const [t, p, q] of legs) {
    if (w.since < t) break; const d = Math.hypot(q[0] - p[0], q[1] - p[1]), S = secs(d), k = Math.min(1, (w.since - t) / S), f = Math.min(0.45, 1 / S), v = 1 / (1 - f), e = k < f ? v * k * k / (2 * f) : k > 1 - f ? 1 - v * (1 - k) ** 2 / (2 * f) : v * (k - f / 2), g = k >= 1 ? 0 : (k < f ? k / f : k > 1 - f ? (1 - k) / f : 1) * v * d / S;
    const l = d || 1; s = { x: p[0] + (q[0] - p[0]) * e, z: p[1] + (q[1] - p[1]) * e, vx: (q[0] - p[0]) / l * g, vz: (q[1] - p[1]) / l * g, go: g };
  }
  return s;
}
const kept = new WeakMap<object, Map<string, Pose>>();

export class Acting {
  /** feet he is off the place the script gives him: carried on from a movement that travelled, or creeping in on the pitch */
  private off: [number, number] = [0, 0]; private px = 0; private pz = 0; private v = 0; private last = NaN; private was = ''; private root: [number, number] = [0, 0];
  private caught = -9; private spot: V3 | null = null; private way: V3 = [0, 0, -1];
  /** where he is drawn, and the ground's height there */ at: V3 = [0, 0, 0]; private face = 0;
  constructor(public fig: Figure, public id: string) {}
  private idle = NaN; private way0 = 0;
  reset() { this.idle = NaN; this.last = NaN; this.v = 0; this.off = [0, 0]; this.was = ''; this.spot = null; this.caught = -9; this.fig.motion.reset(); }
  private still(name: string, s: Scene): (o: Pose) => void {
    const R = this.fig.motion.rest; let m = kept.get(this.fig); if (!m) kept.set(this.fig, m = new Map());
    let p = m.get(name); if (!p) m.set(name, p = authored(stillPose(name, s.year, this.fig.look.seed, s.gear) as AuthoredPose, R)); const q = p; return o => { o.copy(q); };
  }
  /** Standing about: one of the recorded men at ease, or a stance of the job's own, changing now and then. */
  private about(s: Scene, own: string | null, share = 0.5): [string, (o: Pose) => void, number] {
    const seed = this.fig.look.seed, T = 4.5 + 4 * rnd(seed, 71), n = Math.floor(s.t / T + rnd(seed, 72)), r = rnd(seed + n * 1.7, 73);
    if (own && r < share) return [own, this.still(own, s), 1];
    const g = s.t / T + rnd(seed, 72) - n; if (rnd(seed + n * 1.7, 76) < 0.25) { const k = ONCE[n & 1], c = clip(k); if (g * T < c.len) return [k, o => sample(c, g * T, o), 0.35]; }
    const k = STANDING[Math.floor(rnd(seed + n * 1.7, 74) * STANDING.length)], c = clip(k), L = c.len, x = (((s.t * 0.9 + rnd(seed, 75) * 20) % (2 * L)) + 2 * L) % (2 * L);
    return [k, o => sample(c, x < L ? x : 2 * L - x, o), 0.35];
  }
  step(a: ActorState, s: Scene) {
    const f = this.fig, L = f.look, m = f.motion, u = a.u, z = -a.v, first = isNaN(this.last), dt = first ? 0 : clamp(s.t - this.last, 0, 0.1); this.last = s.t;
    if (!first && dt > 0) { const v = Math.hypot(u - this.px, z - this.pz) / dt; this.v = Math.min(30, v); } this.px = u; this.pz = z;
    const rel = a.rel ?? NaN, field = L.role === 'field' || L.role === 'catcher', w: Want = { key: '', ease: 0.3, x: 0, z: 0, face: a.face, lefty: L.lefty, feet: 'stay', alive: 0.8, ground: s.ground };
    let look: V3 | null = s.ball ?? PLATE, by = s.rel > -2.5 && s.rel < 4 || s.to ? 0.85 : 0.3, aimOff: [number, number] = [0, 0], play: [string, number] | null = null;
    const stand = (own: string | null, share?: number) => { const [k, p, al] = this.about(s, own, share); w.key = k; w.pose = p; w.alive = al; w.ease = 0.7; w.up = RAISED[k]; };
    const run = (name: string, at: number, easeIn: number, alive = 0) => { const c = clip(name), t = clamp(at, 0, c.len); play = [name, t]; w.key = name; w.pose = o => sample(c, t, o); w.ease = easeIn; w.feet = 'move'; w.alive = alive; w.up = RAISED[name]; };
    const hold = (name: string, easeIn = 0.35, alive = 0.8) => { w.key = name; w.pose = this.still(name, s); w.ease = easeIn; w.alive = alive; };
    f.bat = false;
    // ---- between pitches: a few steps off and back, in his own time
    const Q = a.how === 'wait' || a.pose === 'pitch' || a.pose === 'umpStand' && L.role === 'ump' || a.pose === 'coach' || a.how === 'out' ? s.wait : undefined, r = (k: number) => rnd(L.seed + ((Q?.n ?? 0) % 977) * 0.61, k), out = Math.atan2(u, z), deep = Math.hypot(u, z) > 180; let stay = true;
    if (!Q) this.idle = NaN; else {
      if (first || Q.since < 1) this.idle = 0; else if (isNaN(this.idle)) this.idle = Q.since + 0.8;
      const o: Stroll | null = a.pose === 'pitch' || a.pos === 1 ? { far: 7, way: Math.atan2(1, -1), leave: 4.6 + r(1), back: 5.6 } : a.pos === 2 ? { far: 2.6, way: Math.atan2(1, -1), leave: 4.4 + r(1), back: 5 }
        : a.how === 'out' ? { far: 4.5, way: a.face + Math.PI, leave: 4.2 + r(1), back: 7 }
        : a.pose === 'coach' ? { far: 5, way: u > z ? Math.PI / 2 : Math.PI, leave: 1.5 + 2 * r(1), back: 3 } : a.pose === 'umpStand' ? { far: 6, way: out, leave: 2 + 3 * r(1), back: 3 + r(2) }
        : { far: deep ? 15 : 9, way: out, leave: 1.7 + 1.9 * r(1), back: deep ? 3 + 1.6 * r(2) : 3.4 + 1.8 * r(2) };
      const p = stroll(o, L.seed, Q, this.idle); if (p) {
        aimOff = [p.x, p.z];
        if (p.go > 0.75) { w.key = 'go'; w.speed = p.go; w.feet = 'move'; w.ease = 0.45; w.alive = 0; if (a.how === 'out') { f.bat = true; w.hang = 0.9; } w.face = this.way0 = Math.atan2(p.vx, p.vz); look = null; stay = false; }
        else if (Math.hypot(p.x, p.z) > 1) { stand(null); if (a.how === 'out') { f.bat = true; w.hang = 0.9; } w.face = r(9) < 0.4 ? this.way0 : a.face + (r(10) - 0.5) * 2.2; look = r(11) < 0.55 ? s.ball ?? HAND : null; by = 0.6; stay = false; }
      }
    }
    const near = Q ? Q.next : Infinity;
    // a fist into the pocket of the glove a few times, standing or walking
    if (Q && a.pos && a.pos > 2 && r(12) < 0.6) { const g = Q.since - 2.2 - 5 * r(13), D = 1.5 + 1.2 * r(14); if (g > 0 && g < D && near > 4) w.hands = { at: [0.12, 3.75, 0.85], w: ease(g / 0.4) * ease((D - g) / 0.4) * (0.8 + 0.2 * Math.cos(g * 14)) }; }
    if (stay) switch (a.pose) {
      case 'pitch': {
        const k = 'pitch' + Math.floor(rnd(L.seed, 62) * 3), c = clip(k), set = a.how === 'set';
        if (rel > 1.35 && rel < 3.9 || near > 5.8 && rel > 1.35) { stand(null); look = s.ball ?? PLATE; break; }
        // on the rubber, leaning in for the catcher's sign, and up again to start
        if (near < 5.8 && near > (set ? 1.25 : c.at) + 0.75 + 0.5 * r(3)) { hold('sign', 0.55, 0.7); w.face = Math.atan2(-u, -z); look = PLATE; by = 0.9; break; }
        const q = rel > 3.9 || isNaN(rel) ? -9 : rel, lo = set ? -1.25 : -c.at;
        run(k, c.at + Math.max(q, lo), 0.6, q < lo ? 0.6 : 0); if (q < lo) w.feet = 'stay';
        look = PLATE; by = q > -0.5 ? 0.3 : 0.8;
        // Wound up with the hands over the head: how nearly every pitcher worked with the bases empty before the compact
        // deliveries of the 1980s (the film and photographs of the time); how high they went is an assumption.
        if (!set && s.year < 1980) { const up = s.year < 1960 ? 6.0 : 5.6, r = ease((q + 2.15) / 0.55), d = ease((q + 1.3) / 0.45); w.hands = { at: [0.02, 3.6 + (up - 3.6) * r - 1.5 * d, 0.62 - 0.35 * r + 0.3 * d], w: r * (1 - ease((q + 1.15) / 0.3)) }; }
        break;
      }
      case 'throw': {
        if (rel > 0.75) { stand(null); break; }
        if (a.how === 'long') { const c = clip('pitch0'); run('pitch0', c.at + Math.max(rel, -0.62), 0.22); } else { const c = clip('throw'); run('throw', c.at + rel, rel < -0.5 ? 0.3 : 0.18); }
        by = 0.4; break;
      }
      case 'scoop': { const c = clip('pick'); if (rel > 0.36) { hold('await', 0.25); break; } run('pick', c.at + Math.max(rel, -0.4), 0.2); by = 0.2; break; }
      case 'catchUp': { const c = clip('high'); if (rel < -0.75) { hold('await', 0.4); break; } if (rel > 0.5) { stand(null); break; } run('high', c.at + clamp(rel, -0.36, 0.14), 0.35); w.feet = 'stay'; w.alive = 0.3; by = 1; break; }
      case 'await': hold('await', 0.3); by = 1; break;
      case 'bat': {
        // in the box again, a slow half swing or two toward the pitcher before the bat goes up
        const S = s.wait, z0 = clip('swing'); if (S && S.next < 7.2 && S.next > 3 && isFinite(S.next) && !(rel < 2) && rnd(L.seed + (S.n % 977) * 0.61, 90) < 0.75) {
          const g = 7 - S.next, T = 1.5 + 0.5 * rnd(L.seed, 91), k = Math.floor(g / T), x = g / T - k; if (g > 0.4 && (k + 1) * T < 4) { f.bat = true; run('swing', z0.at * (0.62 + 0.4 * Math.sin(Math.PI * x) ** 2), 0.5, 0.5); w.feet = 'stay'; w.grip = true; look = HAND; by = 0.8; break; }
        }
        f.bat = true; const c = clip('swing'), q = isNaN(rel) ? -9 : rel - MEET, take = a.how !== 'swing', held = -0.22; look = HAND; if (s.ball && rel > -0.1 && rel < 1.2) look = s.ball;
        if (a.how !== 'wait' && q > -c.at && q < (take ? 0.55 : 0.95)) { run('swing', c.at - 0.012 + (take ? Math.min(q, held) : q), 0.3); by = 0.6; } else { const d = clip('stance'); w.key = 'stance'; w.pose = o => sample(d, s.t + rnd(L.seed, 63) * 9, o, true); w.ease = 0.5; w.alive = 0.3; by = 0.85; }
        w.grip = true; if (isNaN(rel) || rel < -0.5 || rel > 2) { w.waggle = 1; w.sway = 0.1; } break;
      }
      case 'ondeck': {   // loosening up: the stance, and an easy swing now and then
        f.bat = true; if (a.how === 'out') { stand(null); w.hang = 0.9; look = [-20, 5, -70]; by = 0.5; break; }   // out of the box, a look at the coach at third
        const T = 7 + 3 * rnd(L.seed, 64), x = (s.t + rnd(L.seed, 65) * 30) % T, c = clip('swing'), d = clip('stance'); look = s.ball ?? HAND; by = 0.6;
        if (x < c.len / 0.72) run('swing', x * 0.72, 0.4); else { w.key = 'stance'; w.pose = o => sample(d, s.t + rnd(L.seed, 63) * 9, o, true); w.ease = 0.5; w.alive = 0.6; }
        w.grip = true; break;
      }
      case 'run': case 'walk':
        if (this.v < 0.7) { stand(null); break; }
        w.key = 'go'; w.speed = this.v; w.feet = 'move'; w.ease = 0.28; w.alive = 0; by = field && s.ball && s.to ? 0.7 : 0.2; if (!(field && s.ball)) look = null; break;
      case 'slide': hold('slide', 0.22, 0); w.feet = 'move'; look = null; break;
      case 'lead': hold('lead', 0.4); w.sway = 0.13; look = s.ball ?? HAND; by = 0.9; break;
      case 'catcher': hold('catcher', 0.4, 0.6); look = s.ball ?? HAND; by = 0.9; break;
      case 'umpire': hold('umpire', 0.4, 0.4); look = s.ball ?? HAND; by = 0.9; break;
      case 'umpStrike': hold('umpStrike', 0.22, 0.4); by = 0.4; break;
      case 'readySet': {
        hold(deep ? 'readyDeep' : 'readySet', 0.5); by = 0.95; const d = Math.hypot(u, z) || 1, k = isNaN(s.rel) ? 0 : (d > 180 ? 3 : 1.8) * (ease((s.rel + 0.35) / 0.55) - ease((s.rel - 1.5) / 1.5)); aimOff = [-u / d * k, -z / d * k];   // a step or two in with the pitch
        // rocking until the ball is on its way, then a little hop, to be off the ground as it reaches the plate and land going
        const q = (s.rel - 0.12 - 0.08 * rnd(L.seed, 77)) / 0.42; if (!(s.rel > 0)) w.sway = deep ? 0.08 : 0.15; else if (q > 0 && q < 1.7 && !deep) { const up = q < 1 ? Math.sin(Math.PI * q) : 0; w.hop = 0.13 * up; w.dip = q < 1 ? 0.2 * up - 0.05 : -0.16 * Math.sin(Math.PI * (q - 1) / 0.7); }
        break;
      }
      case 'ready': case 'outfield':
        // down with his hands on his knees as the pitcher takes the sign, and up on his toes before the pitch, each a little sooner or later
        if (Q && near < 1.9 + 0.8 * r(4)) { hold(deep ? 'readyDeep' : 'readySet', 0.55); w.sway = deep ? 0.08 : 0.15; look = HAND; by = 0.9; }
        else if (Q && Q.since < 1.7 + 1.9 * r(1)) stand(null); else if (Q && near > 3.8 + 1.4 * r(2)) stand(null); else { hold(a.pose, 0.7); w.sway = 0.07; } break;
      case 'umpStand': if (Q && s.year >= 1950 && L.role === 'ump' && (near < 2.6 + r(5) || s.rel < 1.1 + r(6))) { hold('umpSet', 0.5); look = s.ball ?? HAND; by = 0.9; } else stand('umpStand', 0.65); break;
      case 'coach': {
        // the third-base coach gives his signs while the pitcher walks about: cap, chest, arm, belt, in no real order
        const g = Q ? Q.since - 4.5 - 2 * r(7) : -1; if (u < z && g > 0 && g < 4.6 && near > 3) { hold('sign' + (1 + Math.floor(rnd(L.seed + Math.floor(g / 0.55) * 3.1 + Q!.n % 977, 78) * 5)), 0.24, 0.5); look = PLATE; by = 0.9; } else stand('coach', 0.5); break;
      }
      case 'hands': stand(a.pose, 0.5); break;
      default: stand(null);
    }
    // what a movement travelled is kept when it ends, and walked off
    if (this.was && w.key !== this.was && !first && !(play && this.was === 'go')) { this.off[0] += this.root[0]; this.off[1] += this.root[1]; }
    this.was = w.key; this.root = [0, 0];
    if (play && w.feet === 'move') { const [k, t] = play as [string, number], c = clip(k), i = Math.min(c.n - 1, Math.round(t * c.fps)) * 3, x = c.r[i] * (L.lefty ? -1 : 1) * L.size, zz = c.r[i + 2] * L.size, cs = Math.cos(a.face), sn = Math.sin(a.face); this.root = [cs * x + sn * zz, cs * zz - sn * x]; }
    if (Math.hypot(this.off[0] - aimOff[0], this.off[1] - aimOff[1]) > 9) this.off = [...aimOff];
    { const dx = aimOff[0] - this.off[0], dz = aimOff[1] - this.off[1], d = Math.hypot(dx, dz), k = first || d < 1e-3 ? 1 : Math.min(1, (w.key === 'go' ? 9 : 3.4) * dt / d); if (!(play && w.feet === 'move')) { this.off[0] += dx * k; this.off[1] += dz * k; } }
    w.x = u + this.off[0]; w.z = z + this.off[1]; w.look = look; w.lookBy = look ? by : 0;
    // the glove goes to where the ball is coming, and stays on it a moment after
    if (field) {
      const T = s.to, near = T && T.by !== this.id && T.left < 0.85 && Math.hypot(T.at[0] - w.x, T.at[2] - w.z) < 5;
      if (near && s.ball) { const b = s.ball, d: V3 = [T!.at[0] - b[0], T!.at[1] - b[1], T!.at[2] - b[2]], l = Math.hypot(...d); if (l > 1) this.way = [d[0] / l, d[1] / l, d[2] / l]; this.spot = T!.at; this.caught = s.t + T!.left; }
      if (this.spot && s.t < this.caught + 0.4) { w.ball = this.spot; w.way = this.way; } else this.spot = null;
    }
    m.step(w, s.t); this.face = a.face; this.at = [w.x, s.ground(w.x, w.z), w.z]; f.pose(...this.at);
  }
  /** Where the ball leaves his hand, for a throw or a pitch. */
  release(a: ActorState): V3 | null {
    const L = this.fig.look, k = a.pose === 'pitch' ? 'pitch' + Math.floor(rnd(L.seed, 62) * 3) : a.pose === 'throw' ? a.how === 'long' ? 'pitch0' : 'throw' : ''; if (!k) return null;
    const p = handAt(k, clip(k).at, this.fig.motion.rest, L.size, this.at[0], this.at[2], this.face, L.lefty); return [p[0], p[1] + this.at[1], p[2]];
  }
  holds(glove: boolean): V3 { const L = this.fig.look; return this.fig.motion.held(glove ? !L.lefty : L.lefty, this.at[1], glove); }
}
