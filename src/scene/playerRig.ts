// How the figures on the field move: recorded human movement on a skeleton, driven by the game's clock.
//
// The movements are real ones, from the CMU motion capture database (README.md), fitted to the players' skeleton by
// scripts/people/moves.py: two men's pitches, a swing, throws, a ground ball fielded, runs, walks, and people standing about. What was not
// recorded (the catcher's crouch, a lead off first, an umpire's stance) is a still pose from playerPoses.ts, put on the same
// skeleton here and kept alive with breath and shifting weight.
//
// Three things keep a figure from looking like a puppet, and all three are in Motion: a change from one movement to another
// is eased, by carrying the difference between them over and letting it die away; a foot that is on the ground stays where
// it is until it steps; and hands go where the ball or the bat is. Nothing here draws or knows about three.js.
import type { AuthoredPose, V3 } from './playerPoses';

type Arr = Float64Array;
export interface Clip { n: number; fps: number; /** the moment that matters, seconds in: the release, the meeting of bat and ball, the catch */ at: number; /** a stride's length, for the ones that repeat */ far: number; r: Float32Array; q: Float32Array; len: number }
interface Palm { across: V3; finger: V3; palm: V3; grip: V3 }
interface Head { bones: string[]; parents: number[]; sole: number; palm: { L: Palm; R: Palm }; clips: Record<string, { n: number; fps: number; at: number; far?: number; o: number }> }
/** The skeleton's own bones; one more is drawn, the bat's (BAT). */
export const NB = 21, BAT = 21;
let H: Head | null = null, CL: Record<string, Clip> = {}, I: Record<string, number> = {}, PAR: number[] = [], ORDER: number[] = [], SWAP: number[] = [];
export const rigReady = () => !!H;
export const boneId = (b: string) => I[b];
export const sole = () => H!.sole;
export const palmOf = (left: boolean) => H!.palm[left ? 'L' : 'R'];
export const clip = (k: string) => CL[k];

/** Take in moves.bin (already unpacked). */
/** How far off the ground two of the recordings have the left and the right shoe when it is down (the marks on the shoes sat high). */
export const RAISED: Record<string, [number, number]> = { swing: [0.17, 0.35], hips0: [0, 0.14] };
export function readMoves(raw: ArrayBuffer) {
  const n = new DataView(raw).getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 8, n))) as Head, base = 8 + n;
  I = Object.fromEntries(h.bones.map((b, i) => [b, i])); PAR = h.parents; ORDER = [];
  while (ORDER.length < NB) for (let i = 0; i < NB; i++) if (!ORDER.includes(i) && (PAR[i] < 0 || ORDER.includes(PAR[i]))) ORDER.push(i);
  SWAP = h.bones.map(b => I[b.endsWith('L') ? b.slice(0, -1) + 'R' : b.endsWith('R') ? b.slice(0, -1) + 'L' : b]);
  CL = {};
  for (const [k, c] of Object.entries(h.clips)) {
    const Q = new Uint32Array(raw, base + c.o, c.n * NB), P = new Uint16Array(raw, base + c.o + c.n * NB * 4, c.n * 3), q = new Float32Array(c.n * NB * 4), r = new Float32Array(c.n * 3);
    for (let i = 0; i < r.length; i++) r[i] = P[i] / 65535 * 16 - 8;
    for (let i = 0; i < Q.length; i++) {   // three of a turn's four numbers in ten bits each, and which one was left out
      const v = Q[i], big = v >>> 30; let s = 1, j = 2; for (let a = 0; a < 4; a++) if (a !== big) { const x = (((v >>> (j-- * 10)) & 1023) / 1023 - 0.5) * Math.SQRT2; q[i * 4 + a] = x; s -= x * x; } q[i * 4 + big] = Math.sqrt(Math.max(0, s));
    }
    CL[k] = { n: c.n, fps: c.fps, at: c.at, far: c.far ?? 0, r, q, len: (c.far ? c.n : c.n - 1) / c.fps };
  }
  H = h;
}

// ---- turns (x, y, z, w) and places, in flat arrays ------------------------------------------------
function mul(o: Arr, i: number, a: ArrayLike<number>, j: number, b: ArrayLike<number>, k: number) {
  const ax = a[j], ay = a[j + 1], az = a[j + 2], aw = a[j + 3], bx = b[k], by = b[k + 1], bz = b[k + 2], bw = b[k + 3];
  o[i] = aw * bx + ax * bw + ay * bz - az * by; o[i + 1] = aw * by - ax * bz + ay * bw + az * bx; o[i + 2] = aw * bz + ax * by - ay * bx + az * bw; o[i + 3] = aw * bw - ax * bx - ay * by - az * bz;
}
/** conj(a) times b. */
function rel(o: Arr, i: number, a: ArrayLike<number>, j: number, b: ArrayLike<number>, k: number) { tc[0] = -a[j]; tc[1] = -a[j + 1]; tc[2] = -a[j + 2]; tc[3] = a[j + 3]; mul(o, i, tc, 0, b, k); }
const tc = new Float64Array(4), t0 = new Float64Array(4), t1 = new Float64Array(4), t2 = new Float64Array(4), ONE = new Float64Array([0, 0, 0, 1]);
/** From a to b, k of the way, the shorter way round. */
function mix(o: Arr, i: number, a: ArrayLike<number>, j: number, b: ArrayLike<number>, m: number, k: number) {
  const s = a[j] * b[m] + a[j + 1] * b[m + 1] + a[j + 2] * b[m + 2] + a[j + 3] * b[m + 3] < 0 ? -k : k, c = 1 - k;
  const x = a[j] * c + b[m] * s, y = a[j + 1] * c + b[m + 1] * s, z = a[j + 2] * c + b[m + 2] * s, w = a[j + 3] * c + b[m + 3] * s, l = 1 / (Math.hypot(x, y, z, w) || 1);
  o[i] = x * l; o[i + 1] = y * l; o[i + 2] = z * l; o[i + 3] = w * l;
}
function turnV(o: V3, q: ArrayLike<number>, j: number, x: number, y: number, z: number): V3 {
  const a = q[j], b = q[j + 1], c = q[j + 2], w = q[j + 3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x);
  o[0] = x + w * tx + b * tz - c * ty; o[1] = y + w * ty + c * tx - a * tz; o[2] = z + w * tz + a * ty - b * tx; return o;
}
const set = (q: Arr, i: number, x: number, y: number, z: number, w: number) => { q[i] = x; q[i + 1] = y; q[i + 2] = z; q[i + 3] = w; };
/** Turned about up, then nodded, then tipped: the order the still poses are written in. */
function euler(o: Arr, i: number, x: number, y: number, z: number) {
  const a = Math.cos(x / 2), b = Math.cos(y / 2), c = Math.cos(z / 2), d = Math.sin(x / 2), e = Math.sin(y / 2), f = Math.sin(z / 2);
  set(o, i, d * b * c + a * e * f, a * e * c - d * b * f, a * b * f - d * e * c, a * b * c + d * e * f);
}
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a: V3): V3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const along = (a: V3, d: V3, k: number): V3 => [a[0] + d[0] * k, a[1] + d[1] * k, a[2] + d[2] * k];
const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x), ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
/** Three directions square to each other: d, then as near h as can be. */
function frame(d: V3, h: V3): [V3, V3, V3] { const a = unit(d); let b = along(h, a, -dot(h, a)); if (len(b) < 1e-5) b = Math.abs(a[1]) < 0.9 ? along([0, 1, 0], a, -a[1]) : along([0, 0, 1], a, -a[2]); b = unit(b); return [a, b, cross(a, b)]; }
/** The turn that takes direction d0 to d1, and h0 as near h1 as it can. */
function aim(o: Arr, i: number, d0: V3, h0: V3, d1: V3, h1: V3) {
  const A = frame(d0, h0), B = frame(d1, h1), m = (r: number, c: number) => B[0][r] * A[0][c] + B[1][r] * A[1][c] + B[2][r] * A[2][c];
  const a = m(0, 0), b = m(1, 1), c = m(2, 2), t = a + b + c;
  if (t > 0) { const s = Math.sqrt(t + 1) * 2; set(o, i, (m(2, 1) - m(1, 2)) / s, (m(0, 2) - m(2, 0)) / s, (m(1, 0) - m(0, 1)) / s, s / 4); }
  else if (a > b && a > c) { const s = Math.sqrt(1 + a - b - c) * 2; set(o, i, s / 4, (m(0, 1) + m(1, 0)) / s, (m(0, 2) + m(2, 0)) / s, (m(2, 1) - m(1, 2)) / s); }
  else if (b > c) { const s = Math.sqrt(1 + b - a - c) * 2; set(o, i, (m(0, 1) + m(1, 0)) / s, s / 4, (m(1, 2) + m(2, 1)) / s, (m(0, 2) - m(2, 0)) / s); }
  else { const s = Math.sqrt(1 + c - a - b) * 2; set(o, i, (m(0, 2) + m(2, 0)) / s, (m(1, 2) + m(2, 1)) / s, s / 4, (m(1, 0) - m(0, 1)) / s); }
}

// ---- the skeleton ---------------------------------------------------------------------------------
/** Where a body's joints are as it was modelled. */
export interface Rest { j: Arr }
export function restOf(joints: Record<string, number[]>[], heavy: number): Rest {
  const j = new Float64Array(NB * 3); H!.bones.forEach((b, i) => { for (let k = 0; k < 3; k++) j[i * 3 + k] = joints[0][b][k] * (1 - heavy) + joints[1][b][k] * heavy; }); return { j };
}
export class Pose {
  /** the hips' place, their height off the ground, and every bone's turn from its parent's */
  r = new Float64Array(3); q = new Float64Array(NB * 4);
  constructor() { for (let i = 0; i < NB; i++) this.q[i * 4 + 3] = 1; }
  copy(p: Pose) { this.r.set(p.r); this.q.set(p.q); return this; }
}
/** Every bone's place and turn, from the pose. */
function forward(R: Rest, P: Pose, W: Arr, G: Arr) {
  const j = R.j; W[0] = P.r[0]; W[1] = P.r[1]; W[2] = P.r[2]; for (let k = 0; k < 4; k++) G[k] = P.q[k];
  for (let n = 1; n < NB; n++) {
    const i = ORDER[n], p = PAR[i]; mul(G, i * 4, G, p * 4, P.q, i * 4); turnV(tv, G, p * 4, j[i * 3] - j[p * 3], j[i * 3 + 1] - j[p * 3 + 1], j[i * 3 + 2] - j[p * 3 + 2]);
    W[i * 3] = W[p * 3] + tv[0]; W[i * 3 + 1] = W[p * 3 + 1] + tv[1]; W[i * 3 + 2] = W[p * 3 + 2] + tv[2];
  }
}
const tv: V3 = [0, 0, 0];
const at = (A: Arr, i: number): V3 => [A[i * 3], A[i * 3 + 1], A[i * 3 + 2]];
/** A bone's own turn from what it and its parent have come to. */
const own = (P: Pose, G: Arr, i: number) => rel(P.q, i * 4, G, PAR[i] * 4, G, i * 4);
/** The two bones of a limb, from `a` toward `t`, the joint between them toward `pole`. */
function reach(a: V3, t: V3, l1: number, l2: number, pole: V3): [V3, V3, V3] {
  let d = sub(t, a); const D = clamp(len(d), Math.abs(l1 - l2) + 0.05, (l1 + l2) * 0.9985); d = unit(d); const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D);
  let p = along(pole, d, -dot(pole, d)); if (len(p) < 1e-4) p = along([0, 0, 1], d, -d[2]); p = unit(p);
  return [along(along(a, d, x), p, Math.sqrt(Math.max(0, l1 * l1 - x * x))), along(a, d, D), cross(p, d)];
}
/** Puts an ankle at `t`, the knee staying on the side it is bent to (or toward `pole`), and the foot turned as `fq`. */
function leg(R: Rest, P: Pose, W: Arr, G: Arr, s: 0 | 1, t: V3, fq: ArrayLike<number>, fo: number, pole?: V3) {
  const a = I['thigh' + 'LR'[s]], b = I['shin' + 'LR'[s]], f = I['foot' + 'LR'[s]], ra = at(R.j, a), rb = at(R.j, b), rf = at(R.j, f), hip = at(W, a);
  if (!pole) { const u = turnV([0, 0, 0], G, a * 4, 0, 0, 1), v = turnV([0, 0, 0], G, b * 4, 0, 0, 1); pole = [u[0] + v[0], u[1] + v[1], u[2] + v[2]]; }
  const [kn, an] = reach(hip, t, len(sub(rb, ra)), len(sub(rf, rb)), pole), hx = cross(pole, unit(sub(an, hip)));
  aim(G, a * 4, sub(rb, ra), [1, 0, 0], sub(kn, hip), hx); aim(G, b * 4, sub(rf, rb), [1, 0, 0], sub(an, kn), hx);
  for (let k = 0; k < 4; k++) G[f * 4 + k] = fq[fo + k];
  own(P, G, a); own(P, G, b); own(P, G, f);
}
/** Puts a wrist at `t` with the hand turned as `hq`, `w` of the way there; the elbow keeps its side (or goes toward `pole`). */
function arm(R: Rest, P: Pose, W: Arr, G: Arr, s: 0 | 1, t: V3, hq: ArrayLike<number>, w: number, pole?: V3) {
  const c = 'LR'[s], a = I['uarm' + c], f = I['farm' + c], h = I['hand' + c], ra = at(R.j, a), rf = at(R.j, f), rh = at(R.j, h), sh = at(W, a), el0 = at(W, f), wr0 = at(W, h), u0 = sub(rf, ra), f0 = sub(rh, rf), n0 = cross(u0, f0);
  if (w < 1) { t = [wr0[0] + (t[0] - wr0[0]) * w, wr0[1] + (t[1] - wr0[1]) * w, wr0[2] + (t[2] - wr0[2]) * w]; mix(t2, 0, G, h * 4, hq, 0, w); } else t2.set(hq as Arr);
  const [el, wr, n1] = reach(sh, t, len(u0), len(f0), pole ?? sub(el0, [(sh[0] + wr0[0]) / 2, (sh[1] + wr0[1]) / 2, (sh[2] + wr0[2]) / 2]));
  aim(G, a * 4, u0, n0, sub(el, sh), n1); aim(t0, 0, f0, n0, sub(wr, el), n1);
  // half of what the wrist would twist is the forearm's
  set(t1, 0, -t0[0], -t0[1], -t0[2], t0[3]); mul(t1, 0, t2, 0, t1, 0); if (t1[3] < 0) set(t1, 0, -t1[0], -t1[1], -t1[2], -t1[3]);
  const ax = unit(sub(wr, el)), tw = clamp(2 * Math.atan2(t1[0] * ax[0] + t1[1] * ax[1] + t1[2] * ax[2], t1[3]), -1.6, 1.6) * 0.55, sn = Math.sin(tw / 2); set(t1, 0, ax[0] * sn, ax[1] * sn, ax[2] * sn, Math.cos(tw / 2));
  mul(G, f * 4, t1, 0, t0, 0); for (let k = 0; k < 4; k++) G[h * 4 + k] = t2[k];
  own(P, G, a); own(P, G, f); own(P, G, h);
}
/** The turn of a hand whose fingers point along `finger` and whose palm faces `palm`. */
function handQ(o: Arr, s: 0 | 1, finger: V3, palm: V3) { const p = H!.palm[s ? 'R' : 'L']; aim(o, 0, p.finger, p.palm, finger, palm); }

// ---- the still poses, on this skeleton --------------------------------------------------------------
const W = new Float64Array(NB * 3), G = new Float64Array(NB * 4), hq = new Float64Array(4), gq = new Float64Array(4);
const ANK = 0.27;
/** A pose of playerPoses.ts, written for an earlier figure with longer arms and trunk, on the players' own bones. */
export function authored(p: AuthoredPose, R: Rest): Pose {
  const P = new Pose(), e = (i: number, v: V3 | undefined, k: number) => euler(P.q, i * 4, (v?.[0] ?? 0) * k, (v?.[1] ?? 0) * k, (v?.[2] ?? 0) * k), up = R.j[I.footL * 3 + 1] - H!.sole;
  P.r[0] = p.pel[0]; P.r[1] = p.pel[1] - ANK + up; P.r[2] = p.pel[2]; e(0, p.pelRot, 1); e(I.spine, p.spine, 0.5); e(I.chest, p.spine, 0.5); e(I.neck, p.head, 0.4); e(I.head, p.head, 0.6);
  forward(R, P, W, G);
  const knee: V3[] = [];
  ([[0, p.fL, p.kL], [1, p.fR, p.kR]] as const).forEach(([s, f, k]) => {
    const yaw = f[2] ?? 0, lift = f[3] ?? 0; euler(hq, 0, Math.asin(Math.min(0.9, lift / 0.62)), yaw, 0); leg(R, P, W, G, s, [f[0], up + lift, f[1]], hq, 0, k ?? [Math.sin(yaw), 0, Math.cos(yaw)]);
  });
  forward(R, P, W, G); for (const c of 'LR') knee.push(at(W, I['shin' + c]));
  // the earlier figure's shoulder, to scale a hand's reach from
  const pr = new Float64Array(4), cr = new Float64Array(4); euler(pr, 0, ...(p.pelRot ?? [0, 0, 0]) as V3); euler(cr, 0, ...(p.spine ?? [0, 0, 0]) as V3); mul(cr, 0, pr, 0, cr, 0);
  const waist = turnV([0, 0, 0], pr, 0, 0, 0.45, 0);
  ([[0, p.hL, p.eL, p.palmL], [1, p.hR, p.eR, p.palmR]] as const).forEach(([s, h, pole, palm]) => {
    const sg = s ? -1 : 1, sh = at(W, I['uarm' + 'LR'[s]]), glove = p.glove && sg === (p.gloveSide ?? 1); let t: V3, fing: V3, pm: V3;
    if (h === 'knee') { const k = knee[s]; t = [k[0] + sg * 0.03, k[1] + 0.34, k[2] + 0.13]; fing = [sg * 0.25, -0.75, 0.5]; pm = [0, -0.45, -0.9]; }
    else { const o = turnV([0, 0, 0], cr, 0, 0.63 * sg, 1.33, 0), old: V3 = [p.pel[0] + waist[0] + o[0], p.pel[1] + waist[1] + o[1], p.pel[2] + waist[2] + o[2]], k = 0.91; t = [sh[0] + (h[0] - old[0]) * k, sh[1] + (h[1] - old[1]) * k, sh[2] + (h[2] - old[2]) * k]; fing = [0, 0, 0]; pm = palm ?? [-sg, 0, 0.2]; }
    const po: V3 = pole ?? [0.6 * sg, -0.4, -0.8];
    if (h !== 'knee') { const [el, wr] = reach(sh, t, 0.83, 0.85, po); fing = sub(wr, el); }
    if (glove && h !== 'knee') { fing = p.gloveDir ?? fing; pm = p.gloveFace ?? [0, 0, 1]; }
    handQ(gq, s as 0 | 1, fing, pm); arm(R, P, W, G, s as 0 | 1, t, gq, 1, po);
  });
  return P;
}

// ---- the recorded ones --------------------------------------------------------------------------------
/** A clip at a time (seconds in); `loop`: it repeats, else it holds at its ends. */
export function sample(c: Clip, t: number, o: Pose, loop = false) {
  let x = t * c.fps; if (loop) x = ((x % c.n) + c.n) % c.n; else x = clamp(x, 0, c.n - 1);
  const a = Math.min(c.n - 1, Math.floor(x)), b = loop ? (a + 1) % c.n : Math.min(c.n - 1, a + 1), f = x - a;
  for (let k = 0; k < 3; k++) o.r[k] = c.r[a * 3 + k] * (1 - f) + c.r[b * 3 + k] * f;
  for (let i = 0; i < NB; i++) mix(o.q, i * 4, c.q, (a * NB + i) * 4, c.q, (b * NB + i) * 4, f);
}
/** The same pose the other way about: a left-hander's. */
export function mirror(P: Pose) {
  P.r[0] = -P.r[0];
  for (let i = 0; i < NB; i++) { const m = SWAP[i]; if (m < i) continue; const a = i * 4, b = m * 4, x = P.q[a], y = P.q[a + 1], z = P.q[a + 2], w = P.q[a + 3]; set(P.q, a, P.q[b], -P.q[b + 1], -P.q[b + 2], P.q[b + 3]); if (m !== i) set(P.q, b, x, -y, -z, w); }
}
const GAITS = ['stroll', 'jog', 'run', 'sprint'], other = new Pose();
/** How long a stride is at a speed (body lengths aside: feet and seconds of the drawn figure). */
const stride = (v: number) => (v < 7 ? 3.6 + 0.33 * v : v < 14 ? 5.91 + 0.52 * (v - 7) : 9.55 + 0.46 * (v - 14));
const SPEED = [4.8, 10.4, 13, 18];
/** Walking, jogging or running at speed v, `ph` of the way through a stride (0: the left foot comes down). */
function gait(v: number, ph: number, o: Pose) {
  let i = 0; while (i < 2 && v > SPEED[i + 1]) i++; const k = clamp((v - SPEED[i]) / (SPEED[i + 1] - SPEED[i]), 0, 1), A = CL[GAITS[i]], B = CL[GAITS[i + 1]];
  sample(A, ph * A.n / A.fps, o, true); if (k > 0) { sample(B, ph * B.n / B.fps, other, true); for (let j = 0; j < 3; j++) o.r[j] += (other.r[j] - o.r[j]) * k; for (let j = 0; j < NB; j++) mix(o.q, j * 4, o.q, j * 4, other.q, j * 4, k); }
  return (A.far * (1 - k) + B.far * k);
}

// ---- one figure's movement -----------------------------------------------------------------------------
/** What a figure is to be doing now. Places are the world's (x, y up, z). */
export interface Want {
  /** what to take off the height of each foot (RAISED) */ up?: [number, number];
  /** changes when he does something else; the change is eased over `ease` seconds */ key: string; ease: number;
  /** the pose, facing +z, as a right-hander; not needed for `speed` */ pose?: (o: Pose) => void;
  /** walking or running: feet a second */ speed?: number;
  x: number; z: number; face: number; lefty: boolean;
  /** the feet: 'stay' where they are until they step, or 'move' as the pose has them */ feet: 'stay' | 'move';
  ground?: (x: number, z: number) => number;
  /** how much he breathes and shifts his weight */ alive: number;
  look?: V3 | null; lookBy?: number;
  /** the ball coming to his glove, and which way it is going */ ball?: V3 | null; way?: V3;
  /** hands together at a place in his own frame (facing +z), and how much */ hands?: { at: V3; w: number };
  /** both hands on the bat */ grip?: boolean;
  /** rocking from foot to foot, how far (feet) */ sway?: number;
  /** the body this much lower (or higher), and the feet this much off the ground (a hop) */ dip?: number; hop?: number;
  /** the bat kept moving while he waits, how much */ waggle?: number;
  /** the bat let hang from the one hand, how much */ hang?: number;
}
/** How late a part of the body comes along when he changes what he does: the hips and legs go first, the hands last. */
const LAG: Record<string, number> = { spine: 0.12, chest: 0.22, clav: 0.28, uarm: 0.34, farm: 0.5, hand: 0.65, neck: 0.1, head: 0.05 };
/** What is left of a difference q of the way through a change, and what a speed he had at its start adds (a quintic: no jerk at either end). */
const fade = (q: number) => (q >= 1 ? 0 : (1 - q) ** 3 * (1 + 3 * q + 6 * q * q)), drift = (q: number) => (q >= 1 ? 0 : q * (1 - q) ** 3 * (1 + 3 * q));
const N = new Pose(), Gn = new Float64Array(NB * 4), Wn = new Float64Array(NB * 3), qf = new Float64Array(4), qt = new Float64Array(4);
interface Foot { x: number; z: number; y: number; q: Arr; /** a step under way */ on: number; fx: number; fz: number; fy: number; fq: Arr; dur: number }
const foot = (): Foot => ({ x: 0, z: 0, y: 0, q: new Float64Array(4), on: NaN, fx: 0, fz: 0, fy: 0, fq: new Float64Array(4), dur: 0.26 });
export class Motion {
  P = new Pose(); W = new Float64Array(NB * 3); G = new Float64Array(NB * 4);
  /** the bones as they are drawn, and the bat (4 by 4 each, about the figure's own place) */ M = new Float32Array((NB + 1) * 16);
  private key = ''; private t0 = 0; private dur = 0; private off = new Float64Array(NB * 4); private offR: V3 = [0, 0, 0];
  private x = 0; private z = 0; private vx = 0; private vz = 0; private face = 0; private feet = [foot(), foot()]; private ph = 0; private v = 0; private last = NaN;
  private before = new Float64Array(NB * 4); private beforeR: V3 = [0, 0, 0]; private dt1 = 0; private spin = new Float64Array(NB * 3); private offV: V3 = [0, 0, 0]; private lag: number[] = [];
  private slow: [number, number] = [0, 0]; private lean: [number, number] = [0, 0]; private bow: [number, number, number, number] = [0, 0, 0, 0]; private hip: [number, number, number, number, number] = [0, 0, 0, 0, 0]; private rock = 0; private wag = 0;
  /** the pose without what his weight adds (weight), which is carried over in a change of its own accord */ private bare = new Float64Array(NB * 4); private bareR: V3 = [0, 0, 0];
  private look: V3 = [0, 0, 1]; private lookW = 0; private ballW = 0; private ballAt: V3 = [0, 0, 0]; private way: V3 = [0, 0, -1];
  constructor(public rest: Rest, private size: number, private seed: number) {}
  /** Forget where he was: the next step starts afresh. */
  reset() { this.last = NaN; }
  get fresh() { return isNaN(this.last); }
  step(w: Want, t: number) {
    const s = this.size, R = this.rest, P = this.P, first = isNaN(this.last), dt = first ? 0 : clamp(t - this.last, 0, 0.1); this.last = t;
    let mx = (this.x - w.x) / s, mz = (this.z - w.z) / s; const moved = first ? 0 : Math.hypot(mx, mz), changed = first || w.key !== this.key, going = w.speed !== undefined;
    if (changed) { mx += this.vx * dt / s; mz += this.vz * dt / s; if (first) this.vx = this.vz = 0; } else if (dt > 0) { this.vx = (w.x - this.x) / dt; this.vz = (w.z - this.z) / dt; }   // (he was moving: only what is over that is a jump)
    // which way he faces: eased while he does one thing; a change of what he does carries the rest over below
    if (changed) this.face = w.face; else { const d = ((w.face - this.face) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI; this.face += d * (1 - Math.pow(0.1, dt / (going ? 0.16 : 0.28))); }
    // what the pose asks for
    if (going) {
      this.v = first || this.v < 1 ? w.speed! : this.v + (w.speed! - this.v) * (1 - Math.pow(0.1, dt / 0.25)); const far = stride(this.v * 1); this.ph = first ? this.seed % 1 : (this.ph + moved * s / far) % 1;
      const f = gait(this.v, this.ph, N), k = clamp(far / s / f, 0.8, 1.3); this.long = k;
    } else { w.pose!(N); this.v = 0; this.long = 1; }
    if (w.lefty && !going) mirror(N);
    if (w.alive > 0) {   // breath, and weight going from one foot to the other
      const a = w.alive, b = Math.sin(t * 1.55 + this.seed * 6.28), c = Math.sin(t * (0.42 + 0.2 * (this.seed * 7 % 1)) + this.seed * 40), d = Math.sin(t * 0.9 + this.seed * 23);
      const nudge = (i: number, x: number, y: number, z: number) => { euler(t0, 0, x, y, z); mul(N.q, i * 4, N.q, i * 4, t0, 0); };
      N.r[0] += 0.05 * c * a; N.r[1] += 0.008 * b * a; N.r[2] += 0.02 * d * a; nudge(0, 0, 0.02 * d * a, -0.012 * c * a); nudge(I.spine, 0.008 * b * a, 0, 0.010 * c * a); nudge(I.chest, -0.014 * b * a, 0.025 * c * a, 0.006 * c * a); nudge(I.clavL, 0, 0, 0.014 * b * a); nudge(I.clavR, 0, 0, -0.014 * b * a);
      nudge(I.head, 0.03 * d * a, 0.07 * Math.sin(t * 0.33 + this.seed * 11) * a, 0);
    }
    // turned to face his way
    set(qf, 0, 0, Math.sin(this.face / 2), 0, Math.cos(this.face / 2)); mul(N.q, 0, qf, 0, N.q, 0); const c = Math.cos(this.face), n = Math.sin(this.face), x0 = N.r[0], z0 = N.r[2]; N.r[0] = c * x0 + n * z0; N.r[2] = c * z0 - n * x0;
    forward(R, N, Wn, Gn);
    // a change: what is left of the last thing he did is carried over, and dies away
    if (changed && !first) {
      if (Math.hypot(P.r[0] + mx - N.r[0], P.r[2] + mz - N.r[2]) > 9) { this.dur = 0; for (const f of this.feet) f.on = NaN; this.offR = [0, 0, 0]; }
      else {
        // ... with the speed each part of him was going at, so that an arm still swinging swings on
        const h = this.dt1 > 0.004 ? 1 / this.dt1 : 0;
        for (let i = 0; i < NB; i++) {
          set(t0, 0, -N.q[i * 4], -N.q[i * 4 + 1], -N.q[i * 4 + 2], N.q[i * 4 + 3]); mul(this.off, i * 4, this.bare, i * 4, t0, 0);
          set(t0, 0, -this.before[i * 4], -this.before[i * 4 + 1], -this.before[i * 4 + 2], this.before[i * 4 + 3]); mul(t1, 0, this.bare, i * 4, t0, 0); const g = (t1[3] < 0 ? -2 : 2) * h, l = Math.hypot(t1[0], t1[1], t1[2]) * Math.abs(g), k = 0.8 * Math.min(1, 5 / Math.max(5, l)) * g;
          for (let j = 0; j < 3; j++) this.spin[i * 3 + j] = t1[j] * k;
        }
        { const r = this.bareR; this.offR = [r[0] + mx - N.r[0], r[1] - N.r[1], r[2] + mz - N.r[2]]; for (let j = 0; j < 3; j++) this.offV[j] = clamp((r[j] - this.beforeR[j]) * h, -4, 4); } this.dur = w.ease;
        for (const f of this.feet) { f.on = w.feet === 'move' ? t : NaN; f.fx = f.x; f.fz = f.z; f.fy = f.y; f.fq.set(f.q); f.dur = w.ease; }
      }
      this.t0 = t;
    } else if (first) this.dur = 0;
    this.key = w.key;
    this.before.set(this.bare); this.beforeR = [...this.bareR]; this.dt1 = dt;
    const on = this.dur > 0 && t - this.t0 < this.dur * 1.7, q0 = on ? (t - this.t0) / this.dur : 1, left = fade(q0), go = drift(q0) * this.dur;
    for (let j = 0; j < 3; j++) P.r[j] = N.r[j] + this.offR[j] * left + this.offV[j] * go;
    if (on) {
      if (!this.lag.length) for (const b of H!.bones) this.lag.push(1 + (LAG[b.replace(/[LR]$/, '')] ?? 0));
      for (let i = 0; i < NB; i++) {
        const T = this.dur * this.lag[i], q = (t - this.t0) / T, v = drift(q) * T / 2; mix(t0, 0, ONE, 0, this.off, i * 4, fade(q));
        if (v > 0) { set(t1, 0, this.spin[i * 3] * v, this.spin[i * 3 + 1] * v, this.spin[i * 3 + 2] * v, 1); const l = 1 / Math.hypot(t1[0], t1[1], t1[2], 1); for (let j = 0; j < 4; j++) t1[j] *= l; mul(t0, 0, t1, 0, t0, 0); }
        mul(P.q, i * 4, t0, 0, N.q, i * 4);
      }
    } else P.q.set(N.q);
    const mid = [I.hips, I.spine, I.chest].map(i => [i, ...P.q.subarray(i * 4, i * 4 + 4)]); this.bareR = [P.r[0], P.r[1], P.r[2]];
    this.weight(w, t, dt, first || (changed && this.dur === 0));
    // the feet, in the world: where the pose wants them, against where they are
    const gnd = w.ground, g0 = gnd ? gnd(w.x, w.z) : 0, want: V3[] = []; let drop = 0;
    for (let k = 0; k < 2; k++) {
      const i = I['foot' + 'LR'[k]], f = this.feet[k], o = this.feet[1 - k]; let tx = Wn[i * 3], ty = Wn[i * 3 + 1], tz = Wn[i * 3 + 2];
      if (w.up) ty -= w.up[w.lefty ? 1 - k : k];
      if (this.long !== 1) { const fx = Math.sin(this.face), fz = Math.cos(this.face), a = (tx - N.r[0]) * fx + (tz - N.r[2]) * fz; tx += fx * a * (this.long - 1); tz += fz * a * (this.long - 1); }
      if (w.hop) ty += w.hop;
      if (going) { const k = ease((ty - 0.35) / 0.5) * P.r[1] * 0.9; tx += this.lean[0] * k; tz += this.lean[1] * k; }   // a foot in the air goes with the leaning body
      const wx = w.x + tx * s, wz = w.z + tz * s; if (gnd) ty += (gnd(wx, wz) - g0) / s;
      if (first) { f.x = wx; f.z = wz; f.y = ty; for (let j = 0; j < 4; j++) f.q[j] = Gn[i * 4 + j]; f.on = NaN; }
      else if (w.feet === 'move') {
        const q = f.on === f.on ? (t - f.on) / f.dur : 1;
        if (q >= 1) { f.on = NaN; f.x = wx; f.z = wz; f.y = ty; for (let j = 0; j < 4; j++) f.q[j] = Gn[i * 4 + j]; }
        else { const e = ease(q), d = Math.hypot(f.fx - wx, f.fz - wz); f.x = f.fx + (wx - f.fx) * e; f.z = f.fz + (wz - f.fz) * e; f.y = f.fy + (ty - f.fy) * e + (d > 0.15 ? Math.min(0.3, 0.1 + d * 0.12) * Math.sin(Math.PI * e) : 0); mix(f.q, 0, f.fq, 0, Gn, i * 4, e); }
      } else {
        const spd = dt > 0 ? moved * s / dt : 0, busy = o.on === o.on && (t - o.on) / o.dur < 0.62;
        if (f.on !== f.on) {
          const d = Math.hypot(wx - f.x, wz - f.z), od = Math.hypot(w.x + Wn[I['foot' + 'LR'[1 - k]] * 3] * s - o.x, w.z + Wn[I['foot' + 'LR'[1 - k]] * 3 + 2] * s - o.z), tw = 1 - Math.abs(f.q[0] * Gn[i * 4] + f.q[1] * Gn[i * 4 + 1] + f.q[2] * Gn[i * 4 + 2] + f.q[3] * Gn[i * 4 + 3]);
          if (!busy && (d > 0.16 || tw > 0.03 || Math.abs(f.y - ty) > 0.05) && (d >= od - 0.05 || o.on === o.on || od < 0.16)) { f.on = t; f.fx = f.x; f.fz = f.z; f.fy = f.y; f.fq.set(f.q); f.dur = clamp(0.24 + 0.05 * d - 0.012 * spd, 0.15, 0.36); }
        }
        if (f.on === f.on) {   // a step: up, over, and down where the pose wants it (a little past, if he is moving)
          const q = (t - f.on) / f.dur, e = ease(q), lead = spd > 1 ? 0.16 : 0, ax = wx - mx * s / (dt || 1) * lead, az = wz - mz * s / (dt || 1) * lead, d = Math.hypot(f.fx - ax, f.fz - az);
          f.x = f.fx + (ax - f.fx) * e; f.z = f.fz + (az - f.fz) * e; f.y = f.fy + (ty - f.fy) * e + Math.min(0.3, 0.06 + 0.13 * d) * Math.sin(Math.PI * clamp(q, 0, 1)); mix(f.q, 0, f.fq, 0, Gn, i * 4, e); if (q >= 1) f.on = NaN;
        }
      }
      // neither heel nor ball of the shoe goes under the ground
      let low = 9; for (const z of [-0.2, 0.35]) low = Math.min(low, turnV([0, 0, 0], f.q, 0, 0, H!.sole - R.j[i * 3 + 1], z)[1]); const gy = gnd ? (gnd(f.x, f.z) - g0) / s : 0;
      want.push([(f.x - w.x) / s, Math.max(f.y, gy - low), (f.z - w.z) / s]);
    }
    this.x = w.x; this.z = w.z;
    forward(R, P, W, G);
    // no leg longer than it is: the hips come down to what the feet can reach
    for (let k = 0; k < 2; k++) {
      const a = I['thigh' + 'LR'[k]], b = I['shin' + 'LR'[k]], f = I['foot' + 'LR'[k]], L = (len(sub(at(R.j, b), at(R.j, a))) + len(sub(at(R.j, f), at(R.j, b)))) * 0.996, h = at(W, a), d2 = L * L - (h[0] - want[k][0]) ** 2 - (h[2] - want[k][2]) ** 2; drop = Math.max(drop, h[1] - want[k][1] - Math.sqrt(Math.max(0.2, d2)));
    }
    if (drop > 0) { drop = Math.min(drop, going ? 0.4 : 0.9); P.r[1] -= drop; for (let i = 0; i < NB; i++) W[i * 3 + 1] -= drop; }
    for (let k = 0; k < 2; k++) leg(R, P, W, G, k as 0 | 1, want[k], this.feet[k].q, 0);
    // the head toward what he watches, as far as a neck goes
    const lw = w.look ? w.lookBy ?? 1 : 0; this.lookW = first ? lw : this.lookW + (lw - this.lookW) * (1 - Math.pow(0.1, dt / 0.3));
    if (w.look) {
      const h = at(W, I.head), d = unit([(w.look[0] - w.x) / s - h[0], (w.look[1] - g0) / s - h[1] - 0.25, (w.look[2] - w.z) / s - h[2]]), k = first ? 1 : 1 - Math.pow(0.1, dt / 0.22);
      this.look = unit([this.look[0] + (d[0] - this.look[0]) * k, this.look[1] + (d[1] - this.look[1]) * k, this.look[2] + (d[2] - this.look[2]) * k]);
    }
    if (this.lookW > 0.01) {
      const ci = I.chest * 4; set(t0, 0, -G[ci], -G[ci + 1], -G[ci + 2], G[ci + 3]); const d = turnV([0, 0, 0], t0, 0, ...this.look), y = clamp(Math.atan2(d[0], d[2]), -1.25, 1.25), p = clamp(-Math.asin(clamp(d[1], -1, 1)), -0.85, 0.75);
      euler(t1, 0, p * 0.4, y * 0.4, 0); mix(P.q, I.neck * 4, P.q, I.neck * 4, t1, 0, this.lookW); euler(t1, 0, p * 0.6, y * 0.6, 0); mix(P.q, I.head * 4, P.q, I.head * 4, t1, 0, this.lookW);
    }
    forward(R, P, W, G);
    // hands brought together at a place (a wind-up)
    if (w.hands && w.hands.w > 0) {
      const a = w.hands.at, m: V3 = [a[0] * (w.lefty ? -1 : 1), a[1], a[2]], q = turnV([0, 0, 0], qf, 0, m[0], m[1], m[2]);
      for (let k = 0; k < 2; k++) { const sg = k ? -1 : 1, pl = H!.palm[k ? 'R' : 'L'], up = a[1] > 4.6 ? 1 : 0.75; handQ(hq, k as 0 | 1, turnV([0, 0, 0], qf, 0, -0.35 * sg, up, 0.4), turnV([0, 0, 0], qf, 0, -sg, 0, -0.3)); const g = turnV([0, 0, 0], hq, 0, ...pl.grip), o = turnV([0, 0, 0], qf, 0, sg * 0.06, 0, 0); arm(R, P, W, G, k as 0 | 1, [q[0] - g[0] + o[0], q[1] - g[1], q[2] - g[2] + o[2]], hq, w.hands.w, turnV([0, 0, 0], qf, 0, sg, a[1] > 4.6 ? 0 : -0.8, 0.35)); }
      forward(R, P, W, G);
    }
    // the glove to the ball
    const gs = w.lefty ? 1 : 0, sh = at(W, I['uarm' + 'LR'[gs]]); let bw = 0;
    if (w.ball) { const b: V3 = [(w.ball[0] - w.x) / s, (w.ball[1] - g0) / s, (w.ball[2] - w.z) / s], d = len(sub(b, sh)); bw = 1 - ease((d - 2.6) / 4.5); if (this.ballW < 0.02) this.ballAt = b; const k = first ? 1 : 1 - Math.pow(0.1, dt / 0.08); this.ballAt = [this.ballAt[0] + (b[0] - this.ballAt[0]) * k, this.ballAt[1] + (b[1] - this.ballAt[1]) * k, this.ballAt[2] + (b[2] - this.ballAt[2]) * k]; if (w.way) this.way = w.way; }
    this.ballW = first ? bw : this.ballW + (bw - this.ballW) * (1 - Math.pow(0.1, dt / (bw > this.ballW ? 0.1 : 0.35)));
    if (this.ballW > 0.01) {
      const b = this.ballAt, h = b[1] - sh[1], hi = ease((h + 0.9) / 1.0), lo = 1 - hi, out = unit(sub(b, sh)), palm: V3 = [-this.way[0], -this.way[1], -this.way[2]];
      const fing = unit([out[0] * 0.5, hi * 0.95 - lo * 0.9 + out[1] * 0.3, out[2] * 0.5]); handQ(hq, gs as 0 | 1, fing, palm);
      const pl = H!.palm[gs ? 'R' : 'L'], g = turnV([0, 0, 0], hq, 0, pl.finger[0] * 0.5 + pl.palm[0] * 0.14, pl.finger[1] * 0.5 + pl.palm[1] * 0.14, pl.finger[2] * 0.5 + pl.palm[2] * 0.14); arm(R, P, W, G, gs as 0 | 1, sub(b, g), hq, this.ballW); forward(R, P, W, G);
    }
    if (w.hang) {   // the wrist let go, so that the barrel drops: turned toward straight down, a little ahead of him
      const l = w.lefty ? 1 : 0, i = I['hand' + 'LR'[l]], d = turnV([0, 0, 0], G, i * 4, ...H!.palm[l ? 'R' : 'L'].across), f = turnV([0, 0, 0], qf, 0, l ? -0.18 : 0.18, -1, 0.42), to = unit([d[0] + (f[0] - d[0]) * w.hang, d[1] + (f[1] - d[1]) * w.hang, d[2] + (f[2] - d[2]) * w.hang]), g = turnV([0, 0, 0], G, i * 4, ...H!.palm[l ? 'R' : 'L'].finger);
      aim(hq, 0, H!.palm[l ? 'R' : 'L'].across, H!.palm[l ? 'R' : 'L'].finger, to, g); arm(R, P, W, G, l as 0 | 1, at(W, i), hq, w.hang); forward(R, P, W, G);
    }
    // the upper hand back on the bat, wherever the lower one has it
    if (w.grip) {
      const l = w.lefty ? 1 : 0, r = 1 - l, a = H!.palm[l ? 'R' : 'L'], b = H!.palm[r ? 'R' : 'L'], hl = I['hand' + 'LR'[l]], hr = I['hand' + 'LR'[r]], d = turnV([0, 0, 0], G, hl * 4, ...a.across), g = turnV([0, 0, 0], G, hl * 4, ...a.grip), p = at(W, hl), top: V3 = [p[0] + g[0] + d[0] * 0.33, p[1] + g[1] + d[1] * 0.33, p[2] + g[2] + d[2] * 0.33];
      aim(hq, 0, b.across, b.finger, d, turnV([0, 0, 0], G, hr * 4, ...b.finger)); const q = turnV([0, 0, 0], hq, 0, ...b.grip); arm(R, P, W, G, r as 0 | 1, sub(top, q), hq, 1); forward(R, P, W, G);
    }
    this.bare.set(P.q); for (const [i, ...q] of mid) this.bare.set(q, i * 4);
    this.W.set(W); this.G.set(G); this.matrices(w.lefty);
  }
  /** What his weight does to him: he leans into getting going, back against pulling up and into a turn, his trunk swinging a
   *  little after his hips; and standing ready he rocks from foot to foot. The feet stay where the movement has them. */
  private weight(w: Want, t: number, dt: number, fresh: boolean) {
    const P = this.P, s = this.size, G = 32.2, L = this.lean, B = this.bow, h = this.hip; if (fresh) { this.slow = [this.vx, this.vz]; L[0] = L[1] = B[0] = B[1] = B[2] = B[3] = 0; h[4] = 0; }
    if (dt > 0) {
      // (setting off at a walk is a step, not a fall: the full lean is a run's)
      const T = 0.16, g = 0.3 + 0.5 * clamp((Math.hypot(this.vx, this.vz) - 4) / 8, 0, 1), k = 1 - Math.exp(-dt / T), kl = 1 - Math.exp(-dt / 0.12);
      for (let j = 0; j < 2; j++) { const v = j ? this.vz : this.vx, a = (v - this.slow[j]) / T; this.slow[j] += (v - this.slow[j]) * k; L[j] += (clamp(a / G, -0.36, 0.36) * g - L[j]) * kl; }
      // the trunk on its spring, pushed by what the hips do (steps, stops, the movement itself)
      const x = w.x + P.r[0] * s, z = w.z + P.r[2] * s; if (h[4] > 1) { const n = Math.ceil(dt / 0.02), u = dt / n, vx = clamp((x - h[0]) / dt, -30, 30), vz = clamp((z - h[1]) / dt, -30, 30), ax = clamp((vx - h[2]) / dt, -45, 45), az = clamp((vz - h[3]) / dt, -45, 45); for (let i = 0; i < n; i++) { B[2] += (-110 * B[0] - 9 * B[2] - 0.45 * ax) * u; B[3] += (-110 * B[1] - 9 * B[3] - 0.45 * az) * u; B[0] = clamp(B[0] + B[2] * u, -0.1, 0.1); B[1] = clamp(B[1] + B[3] * u, -0.1, 0.1); } h[2] = vx; h[3] = vz; } h[0] = x; h[1] = z; h[4]++;
    }
    const tip = (i: number, dx: number, dz: number) => { const a = Math.hypot(dx, dz); if (a < 1e-4) return; const n = Math.sin(a / 2) / a; set(t0, 0, dz * n, 0, -dx * n, Math.cos(a / 2)); mul(P.q, i * 4, t0, 0, P.q, i * 4); };
    let mx = L[0], mz = L[1]; P.r[0] += mx * P.r[1] * 0.9; P.r[2] += mz * P.r[1] * 0.9; tip(0, mx, mz);
    // (the trunk's swing is the world's; the spine's turn is told in the hips' own frame)
    const c = Math.cos(this.face), n = Math.sin(this.face), bx = c * B[0] - n * B[1], bz = c * B[1] + n * B[0]; tip(I.spine, bx * 0.5, bz * 0.5); tip(I.chest, bx * 0.5, bz * 0.5); tip(I.head, -bx * 0.6, -bz * 0.6);
    { const k = fresh ? 1 : 1 - Math.exp(-dt / 0.35); this.rock += ((w.sway ?? 0) - this.rock) * k; this.wag += ((w.waggle ?? 0) - this.wag) * k; }
    if (this.rock > 0.004) { const far = this.rock, hz = 0.45 + 0.3 * (this.seed * 3.7 % 1), a = far * (0.62 + 0.38 * Math.sin(t * 0.61 + this.seed * 17)), p = t * hz * 6.283 + this.seed * 31, x = a * Math.sin(p), y = -0.35 * a * Math.cos(2 * p); mx = c * x; mz = -n * x; P.r[0] += mx; P.r[2] += mz; P.r[1] += y; tip(0, mx * 0.12, mz * 0.12); tip(I.chest, -x * 0.1, 0); }
    if (this.wag > 0.01) { const a = this.wag * (0.6 + 0.4 * Math.sin(t * 0.8 + this.seed * 13)), p = t * 6.9 + this.seed * 5; for (const b of ['farmL', 'farmR']) { euler(t0, 0, 0.07 * a * Math.sin(p), 0, 0.09 * a * Math.cos(p)); mul(P.q, I[b] * 4, P.q, I[b] * 4, t0, 0); } }
    if (w.dip) P.r[1] += w.dip;
  }
  private long = 1;
  private matrices(lefty: boolean) {
    const M = this.M, j = this.rest.j;
    for (let i = 0; i <= NB; i++) {
      const b = i < NB ? i : I[lefty ? 'handR' : 'handL'], x = G[b * 4], y = G[b * 4 + 1], z = G[b * 4 + 2], w = G[b * 4 + 3], o = i * 16;
      M[o] = 1 - 2 * (y * y + z * z); M[o + 1] = 2 * (x * y + z * w); M[o + 2] = 2 * (x * z - y * w); M[o + 4] = 2 * (x * y - z * w); M[o + 5] = 1 - 2 * (x * x + z * z); M[o + 6] = 2 * (y * z + x * w); M[o + 8] = 2 * (x * z + y * w); M[o + 9] = 2 * (y * z - x * w); M[o + 10] = 1 - 2 * (x * x + y * y); M[o + 15] = 1;
      for (let k = 0; k < 3; k++) M[o + 12 + k] = W[b * 3 + k] - (M[o + k] * j[b * 3] + M[o + 4 + k] * j[b * 3 + 1] + M[o + 8 + k] * j[b * 3 + 2]);
    }
  }
  /** A point given in the figure as it was modelled, carried by a bone: where it is in the world. */
  carry(bone: number, p: V3, y = 0): V3 { const M = this.M, o = bone * 16, s = this.size, f = (k: number) => M[o + k] * p[0] + M[o + 4 + k] * p[1] + M[o + 8 + k] * p[2] + M[o + 12 + k]; return [this.x + f(0) * s, y + f(1) * s, this.z + f(2) * s]; }
  /** The middle of what a hand holds, in the world; `deep`: the pocket of a glove. */
  held(left: boolean, y = 0, deep = false): V3 { const i = I[left ? 'handL' : 'handR'], j = this.rest.j, p = H!.palm[left ? 'L' : 'R'], g: V3 = deep ? along(along([0, 0, 0], p.finger, 0.5), p.palm, 0.12) : p.grip; return this.carry(i, [j[i * 3] + g[0], j[i * 3 + 1] + g[1], j[i * 3 + 2] + g[2]], y); }
}
/** Where a clip has the throwing hand at a time, for a figure standing at (x, z) and facing `face`: where the ball leaves from. */
export function handAt(k: string, t: number, R: Rest, size: number, x: number, z: number, face: number, lefty: boolean, from?: number): V3 {
  const P = new Pose(), w = new Float64Array(NB * 3), g = new Float64Array(NB * 4); sample(CL[k], t, P); let r0: V3 = [0, 0, 0]; if (from !== undefined) { const Q = new Pose(); sample(CL[k], from, Q); r0 = [Q.r[0], 0, Q.r[2]]; }
  P.r[0] -= r0[0]; P.r[2] -= r0[2]; if (lefty) mirror(P); forward(R, P, w, g); const c = lefty ? 'L' : 'R', i = I['hand' + c], p = turnV([0, 0, 0], g, i * 4, ...H!.palm[c].grip), hx = w[i * 3] + p[0], hz = w[i * 3 + 2] + p[2], cs = Math.cos(face), sn = Math.sin(face);
  return [x + (cs * hx + sn * hz) * size, (w[i * 3 + 1] + p[1]) * size, z + (cs * hz - sn * hx) * size];
}
