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
  strike: boolean; ground: (x: number, z: number) => number;
}
const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x), ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
/** Bat meets ball this long after the ball leaves the pitcher's hand (plays.ts). */
const MEET = 0.45;
const PLATE: V3 = [0.7, 2.4, -0.7], HAND: V3 = [41, 6.2, -41];
const STANDING = ['easy0', 'easy1', 'easy2', 'hips0', 'hips1'];
const kept = new WeakMap<object, Map<string, Pose>>();

export class Acting {
  /** feet he is off the place the script gives him: carried on from a movement that travelled, or creeping in on the pitch */
  private off: [number, number] = [0, 0]; private px = 0; private pz = 0; private v = 0; private last = NaN; private was = ''; private root: [number, number] = [0, 0];
  private caught = -9; private spot: V3 | null = null; private way: V3 = [0, 0, -1];
  /** where he is drawn, and the ground's height there */ at: V3 = [0, 0, 0]; private face = 0;
  constructor(public fig: Figure, public id: string) {}
  reset() { this.last = NaN; this.v = 0; this.off = [0, 0]; this.was = ''; this.spot = null; this.caught = -9; this.fig.motion.reset(); }
  private still(name: string, s: Scene): (o: Pose) => void {
    const R = this.fig.motion.rest; let m = kept.get(this.fig); if (!m) kept.set(this.fig, m = new Map());
    let p = m.get(name); if (!p) m.set(name, p = authored(stillPose(name, s.year, this.fig.look.seed, s.gear) as AuthoredPose, R)); const q = p; return o => { o.copy(q); };
  }
  /** Standing about: one of the recorded men at ease, or a stance of the job's own, changing now and then. */
  private about(s: Scene, own: string | null, share = 0.5): [string, (o: Pose) => void, number] {
    const seed = this.fig.look.seed, T = 9 + 7 * rnd(seed, 71), n = Math.floor(s.t / T + rnd(seed, 72)), r = rnd(seed + n * 1.7, 73);
    if (own && r < share) return [own, this.still(own, s), 1];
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
    switch (a.pose) {
      case 'pitch': {
        const k = 'pitch' + Math.floor(rnd(L.seed, 62) * 3), c = clip(k), set = a.how === 'set';
        if (rel > 1.35 && rel < 3.9) { stand(null); look = s.ball ?? PLATE; break; }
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
        f.bat = true; const c = clip('swing'), q = isNaN(rel) ? -9 : rel - MEET, take = a.how !== 'swing', held = -0.22; look = HAND; if (s.ball && rel > -0.1 && rel < 1.2) look = s.ball;
        if (a.how !== 'wait' && q > -c.at && q < (take ? 0.55 : 0.95)) { run('swing', c.at - 0.012 + (take ? Math.min(q, held) : q), 0.3); by = 0.6; } else { const d = clip('stance'); w.key = 'stance'; w.pose = o => sample(d, s.t + rnd(L.seed, 63) * 9, o, true); w.ease = 0.5; w.alive = 0.3; by = 0.85; }
        w.grip = true; break;
      }
      case 'ondeck': {   // loosening up: the stance, and an easy swing now and then
        f.bat = true; const T = 7 + 3 * rnd(L.seed, 64), x = (s.t + rnd(L.seed, 65) * 30) % T, c = clip('swing'), d = clip('stance'); look = s.ball ?? HAND; by = 0.6;
        if (x < c.len / 0.72) run('swing', x * 0.72, 0.4); else { w.key = 'stance'; w.pose = o => sample(d, s.t + rnd(L.seed, 63) * 9, o, true); w.ease = 0.5; w.alive = 0.6; }
        w.grip = true; break;
      }
      case 'run': case 'walk':
        if (this.v < 0.7) { stand(null); break; }
        w.key = 'go'; w.speed = this.v; w.feet = 'move'; w.ease = 0.28; w.alive = 0; by = field && s.ball && s.to ? 0.7 : 0.2; if (!(field && s.ball)) look = null; break;
      case 'slide': hold('slide', 0.22, 0); w.feet = 'move'; look = null; break;
      case 'lead': hold('lead', 0.4); look = s.ball ?? HAND; by = 0.9; break;
      case 'catcher': hold('catcher', 0.4, 0.6); look = s.ball ?? HAND; by = 0.9; break;
      case 'umpire': hold('umpire', 0.4, 0.4); look = s.ball ?? HAND; by = 0.9; break;
      case 'umpStrike': hold('umpStrike', 0.22, 0.4); by = 0.4; break;
      case 'readySet': {
        hold('readySet', 0.45); by = 0.95; const d = Math.hypot(u, z) || 1, k = isNaN(s.rel) ? 0 : (d > 180 ? 3 : 1.8) * (ease((s.rel + 0.35) / 0.55) - ease((s.rel - 1.5) / 1.5)); aimOff = [-u / d * k, -z / d * k]; break;   // a step or two in with the pitch
      }
      case 'ready': stand('ready', 0.75); break;
      case 'outfield': stand('outfield', 0.6); break;
      case 'umpStand': stand('umpStand', 0.65); break;
      case 'coach': case 'hands': stand(a.pose, 0.5); break;
      default: stand(null);
    }
    // what a movement travelled is kept when it ends, and walked off
    if (this.was && w.key !== this.was && !first && !(play && this.was === 'go')) { this.off[0] += this.root[0]; this.off[1] += this.root[1]; }
    this.was = w.key; this.root = [0, 0];
    if (play && w.feet === 'move') { const [k, t] = play as [string, number], c = clip(k), i = Math.min(c.n - 1, Math.round(t * c.fps)) * 3, x = c.r[i] * (L.lefty ? -1 : 1) * L.size, zz = c.r[i + 2] * L.size, cs = Math.cos(a.face), sn = Math.sin(a.face); this.root = [cs * x + sn * zz, cs * zz - sn * x]; }
    if (Math.hypot(...this.off) > 9) this.off = [0, 0];
    { const dx = aimOff[0] - this.off[0], dz = aimOff[1] - this.off[1], d = Math.hypot(dx, dz), k = first || d < 1e-3 ? 1 : Math.min(1, (w.key === 'go' ? 7 : 3.4) * dt / d); if (!(play && w.feet === 'move')) { this.off[0] += dx * k; this.off[1] += dz * k; } }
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
