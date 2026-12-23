// The body and the clothes of the figures on the field: one continuous skin that bends at the joints, cut to the season.
//
// scripts/people/player.py makes the pieces (MakeHuman's body and a loose shirt and trousers, CC0; README.md): public/data/people/
// player.bin and folds.webp, the picture of the cloth's own folds. Here they are cut to the length of the season's sleeve and
// trouser leg, let out or taken in, gathered below the knee, and joined into two shapes a figure: the uniform, one picture
// over all of it (playerTextures.ts uniformTexture), and everything else (arms, hands, belt, shoes, glove, bat, helmet), each
// point with its own colour and shine. playerRig.ts moves them.
import * as THREE from 'three';
import { registerCache } from './cache';
import { BAT, boneId, palmOf, readMoves, restOf, rigReady, sole } from './playerRig';
import type { V3 } from './playerPoses';

interface Lod { v: number; t: number; pos: number; fat: number; nrm: number; uv: number; far: number; fold: number; bone: number; wgt: number; ao: number; idx: number; fist?: number }
let buf: ArrayBuffer | null = null, base = 0, joints: Record<string, number[]>[] = [], pieces: Record<string, Lod[]> = {}, folds: THREE.Texture | null = null, asked: Promise<boolean> | null = null;
export const LITE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
export const cutReady = () => !!buf && rigReady();
/** Fetch the players' body and movements, once. Resolves to whether they are in. */
export function loadPlayers(): Promise<boolean> {
  return asked ??= (async () => {
    const at = 'public/data/people/', get = async (f: string) => { const r = await fetch(at + f, { signal: AbortSignal.timeout?.(60000) }); if (!r.ok) throw new Error(f + ': ' + r.status); return r; };
    const open = async (f: string) => new Response((await get(f)).body!.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    for (let go = 0; go < 2; go++) try {
      const [body, moves, pic] = await Promise.all([open('player.bin'), open('moves.bin'), get('folds.webp').then(r => r.blob()).then(b => createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...(LITE ? { resizeWidth: 512, resizeHeight: 512, resizeQuality: 'high' as const } : {}) }))]);
      const n = new DataView(body).getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(body, 8, n))) as { joints: Record<string, number[]>[]; pieces: Record<string, Lod[]> };
      folds = new THREE.Texture(pic as unknown as HTMLImageElement); folds.flipY = false; folds.channel = 1; folds.anisotropy = 4; folds.needsUpdate = true;
      readMoves(moves); joints = h.joints; pieces = h.pieces; base = 8 + n; buf = body; return true;
    } catch (e) { console.info('the players are not loaded' + (go ? '; the field stays empty' : ', trying again'), e); }
    return false;
  })();
}
export const foldMap = () => folds!;
export const bodyRest = (heavy: number) => restOf(joints, heavy);

// ---- pieces -------------------------------------------------------------------------------------------
/** A stretch of surface, loose: what a cut leaves of a piece. Each point keeps the bones it follows. */
interface Bit { p: number[]; n: number[]; uv: number[]; far: number[]; fold: number[]; b: number[]; w: number[]; ao: number[]; idx: number[]; /** the edges a cut made */ rim: number[] }
const raw = new Map<string, Bit>();
/** A piece as it was made, for a build between lean (0) and heavy (1); `shut`: how far a hand is closed. */
function piece(name: string, lod: number, heavy: number, shut = 0): Bit {
  const key = `${name}|${lod}|${heavy}|${shut}`, hit = raw.get(key); if (hit) return hit;
  const L = pieces[name][lod], u16 = (o: number, k: number) => new Uint16Array(buf!, base + o, L.v * k), u8 = (o: number, k: number) => new Uint8Array(buf!, base + o, L.v * k);
  const A = u16(L.pos, 3), F = u16(L.fat, 3), S = L.fist !== undefined && shut ? u16(L.fist, 3) : null, NN = new Int8Array(buf!, base + L.nrm, L.v * 3), U = new Float32Array(buf!, base + L.uv, L.v * 2), O = u16(L.fold, 2), x: Bit = { p: [], n: [], uv: [...U], far: [...new Float32Array(buf!, base + L.far, L.v)], fold: [], b: [...u8(L.bone, 4)], w: [], ao: [], idx: [...new Uint16Array(buf!, base + L.idx, L.t * 3)], rim: [] };
  for (let i = 0; i < L.v * 3; i++) { const a = A[i] * (1 - heavy) + F[i] * heavy; x.p.push((a + (S ? (S[i] - A[i]) * shut : 0)) / 65535 * 8 - 4); x.n.push(NN[i] / 127); }
  for (const o of O) x.fold.push(o / 65535); for (const w of u8(L.wgt, 4)) x.w.push(w / 255); for (const a of u8(L.ao, 1)) x.ao.push(a / 255);
  if (raw.size > 200) raw.clear(); raw.set(key, x); return x;
}
const copy = (x: Bit): Bit => ({ p: [...x.p], n: [...x.n], uv: [...x.uv], far: [...x.far], fold: [...x.fold], b: [...x.b], w: [...x.w], ao: [...x.ao], idx: [...x.idx], rim: [...x.rim] });
/** The part of a surface where `val` is under `lim`, cut clean along the line. */
function cut(x: Bit, val: (i: number) => number, lim: number): Bit {
  const n = x.far.length, d = new Float64Array(n); let out = false; for (let i = 0; i < n; i++) { d[i] = lim - val(i); if (d[i] < 0) out = true; } if (!out) return x;
  const y = copy(x), mid = new Map<number, number>(); y.idx = []; y.rim = [];
  const cross = (a: number, b: number) => {
    const k = a < b ? a * 65536 + b : b * 65536 + a, hit = mid.get(k); if (hit !== undefined) return hit;
    const t = d[a] / (d[a] - d[b]), j = y.far.length, lerp = (A: number[], m: number) => { for (let c = 0; c < m; c++) A.push(A[a * m + c] + (A[b * m + c] - A[a * m + c]) * t); };
    lerp(y.p, 3); lerp(y.n, 3); lerp(y.uv, 2); lerp(y.far, 1); lerp(y.fold, 2); lerp(y.ao, 1);
    const sum = new Map<number, number>(); for (const [v, k2] of [[a, 1 - t], [b, t]]) for (let c = 0; c < 4; c++) sum.set(x.b[v * 4 + c], (sum.get(x.b[v * 4 + c]) ?? 0) + x.w[v * 4 + c] * k2);
    const top = [...sum].sort((p, q) => q[1] - p[1]).slice(0, 4), all = top.reduce((s, q) => s + q[1], 0); for (let c = 0; c < 4; c++) { y.b.push(top[c]?.[0] ?? 0); y.w.push((top[c]?.[1] ?? 0) / all); }
    mid.set(k, j); return j;
  };
  for (let t = 0; t < x.idx.length; t += 3) {
    const v = [x.idx[t], x.idx[t + 1], x.idx[t + 2]], poly: number[] = [], edge: number[] = [];
    for (let k = 0; k < 3; k++) { const a = v[k], b = v[(k + 1) % 3]; if (d[a] >= 0) poly.push(a); if ((d[a] >= 0) !== (d[b] >= 0)) { const m = cross(a, b); poly.push(m); edge.push(m); if (d[a] < 0) edge.reverse(); } }
    for (let k = 1; k + 1 < poly.length; k++) y.idx.push(poly[0], poly[k], poly[k + 1]);
    if (edge.length === 2) y.rim.push(edge[0], edge[1]);
  }
  return y;
}
/** Two pieces that share an edge, as one. */
function join(x: Bit, y: Bit): Bit { const z = copy(x), n = x.far.length; for (const k of ['p', 'n', 'uv', 'far', 'fold', 'b', 'w', 'ao'] as const) for (const v of y[k]) (z[k] as number[]).push(v); for (const i of y.idx) z.idx.push(i + n); z.rim = []; return z; }
/** How far each point is from the open edges that `test` picks out (by a point on them). */
function edgeDist(x: Bit, test: (px: number, py: number) => boolean): Float64Array {
  const n = x.far.length, id = new Map<string, number>(), weld: number[] = [], count = new Map<string, [number, number, number]>();
  for (let i = 0; i < n; i++) { const k = [0, 1, 2].map(c => x.p[i * 3 + c].toFixed(4)).join(); let j = id.get(k); if (j === undefined) id.set(k, j = i); weld.push(j); }
  for (let t = 0; t < x.idx.length; t += 3) for (let k = 0; k < 3; k++) { const a = weld[x.idx[t + k]], b = weld[x.idx[t + (k + 1) % 3]], key = a < b ? a + '|' + b : b + '|' + a, h = count.get(key); if (h) h[2]++; else count.set(key, [a, b, 1]); }
  const E = [...count.values()].filter(e => e[2] === 1 && test(x.p[e[0] * 3], x.p[e[0] * 3 + 1]) && test(x.p[e[1] * 3], x.p[e[1] * 3 + 1])), d = new Float64Array(n).fill(9);
  for (let i = 0; i < n; i++) for (const [a, b] of E) { let q = 0, l = 0; for (let c = 0; c < 3; c++) { const e = x.p[b * 3 + c] - x.p[a * 3 + c]; q += (x.p[i * 3 + c] - x.p[a * 3 + c]) * e; l += e * e; } q = Math.min(1, Math.max(0, q / (l || 1))); let s = 0; for (let c = 0; c < 3; c++) s += (x.p[i * 3 + c] - x.p[a * 3 + c] - (x.p[b * 3 + c] - x.p[a * 3 + c]) * q) ** 2; d[i] = Math.min(d[i], Math.sqrt(s)); }
  return d;
}
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const push = (x: Bit, by: (i: number) => number) => { for (let i = 0; i < x.far.length; i++) { const k = by(i); for (let c = 0; c < 3; c++) x.p[i * 3 + c] += x.n[i * 3 + c] * k; } return x; };

/** Runs a surface on past its open edge where `test` holds (by height), a little inside, so that what it meets leaves no crack. */
function skirted(x: Bit, test: (y: number) => boolean, by: number): Bit {
  const y = copy(x), count = new Map<string, [number, number, number]>(), id = new Map<string, number>(), weld = x.far.map((_, i) => { const k = [0, 1, 2].map(c => x.p[i * 3 + c].toFixed(4)).join(); let j = id.get(k); if (j === undefined) id.set(k, j = i); return j; }), more = new Map<number, number>();
  for (let t = 0; t < x.idx.length; t += 3) for (let k = 0; k < 3; k++) { const a = weld[x.idx[t + k]], b = weld[x.idx[t + (k + 1) % 3]], key = Math.min(a, b) + '|' + Math.max(a, b), h = count.get(key); if (h) h[2]++; else count.set(key, [a, b, 1]); }
  const up = (i: number) => { let j = more.get(i); if (j === undefined) { more.set(i, j = y.far.length); for (let c = 0; c < 3; c++) { y.p.push(x.p[i * 3 + c] - x.n[i * 3 + c] * 0.02 + (c === 1 ? by : 0)); y.n.push(x.n[i * 3 + c]); } y.uv.push(x.uv[i * 2], x.uv[i * 2 + 1]); y.far.push(x.far[i]); y.fold.push(x.fold[i * 2], x.fold[i * 2 + 1]); y.ao.push(x.ao[i]); for (let c = 0; c < 4; c++) { y.b.push(x.b[i * 4 + c]); y.w.push(x.w[i * 4 + c]); } } return j; };
  for (const [a, b, n] of count.values()) if (n === 1 && test(x.p[a * 3 + 1]) && test(x.p[b * 3 + 1])) { const c = up(a), d = up(b); y.idx.push(b, a, c, b, c, d); }
  return y;
}

// ---- sewing -------------------------------------------------------------------------------------------
type RGB = [number, number, number];
/** The mean corner of folds.webp has no slope of its own; anything that is not cloth points at one spot of it. */
class Sew {
  private p: number[] = []; private n: number[] = []; private uv: number[] = []; private fold: number[] = []; private b: number[] = []; private w: number[] = []; private c: number[] = []; private idx: number[] = [];
  constructor(private coloured: boolean) {}
  bit(x: Bit, uv: (i: number) => [number, number], col: RGB = [1, 1, 1], rough = 0.9) {
    const at = this.p.length / 3; for (const v of x.p) this.p.push(v); for (const v of x.n) this.n.push(v); for (const v of x.b) this.b.push(v); for (const v of x.w) this.w.push(v); for (const v of x.fold) this.fold.push(v);
    for (let i = 0; i < x.far.length; i++) { this.uv.push(...uv(i)); const a = x.ao[i]; this.c.push(col[0] * a, col[1] * a, col[2] * a, rough); }
    for (const i of x.idx) this.idx.push(i + at);
    // a cut edge is turned under: a narrow band inside it, in the shade
    if (x.rim.length) {
      const under = new Map<number, number>(), turn = (i: number) => { let j = under.get(i); if (j === undefined) { j = this.p.length / 3; under.set(i, j); for (let c = 0; c < 3; c++) { this.p.push(x.p[i * 3 + c] - x.n[i * 3 + c] * 0.05); this.n.push(x.n[i * 3 + c]); } this.uv.push(...uv(i)); this.fold.push(x.fold[i * 2], x.fold[i * 2 + 1]); for (let c = 0; c < 4; c++) { this.b.push(x.b[i * 4 + c]); this.w.push(x.w[i * 4 + c]); } this.c.push(col[0] * 0.3, col[1] * 0.3, col[2] * 0.3, rough); } return j; };
      for (let k = 0; k < x.rim.length; k += 2) { const a = x.rim[k], b = x.rim[k + 1], c = turn(a), d = turn(b); this.idx.push(b + at, a + at, d, d, a + at, c); }
    }
  }
  /** A shape carried by one bone (or by whichever `follow` says at a point), placed by `m`. */
  solid(g: THREE.BufferGeometry, m: THREE.Matrix4, bone: number | ((v: THREE.Vector3) => [number, number, number, number]), col: RGB, rough: number, uv?: (u: number, v: number) => [number, number]) {
    const P = g.getAttribute('position'), Q = g.getAttribute('normal'), U = g.getAttribute('uv'), S = g.getAttribute('color'), at = this.p.length / 3, v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(m), flip = m.determinant() < 0;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m); this.p.push(v.x, v.y, v.z); const f = typeof bone === 'number' ? [bone, bone, 1, 0] : bone(v); this.b.push(f[0], f[1], 0, 0); this.w.push(f[2], f[3], 0, 0);
      v.fromBufferAttribute(Q, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); this.uv.push(...(uv && U ? uv(U.getX(i), U.getY(i)) : [0, 0] as [number, number])); this.fold.push(0.5, 0.5); const a = S ? S.getX(i) : 1; this.c.push(col[0] * a, col[1] * a, col[2] * a, rough);
    }
    const I = g.index!; for (let t = 0; t < I.count; t += 3) { const a = I.getX(t) + at, b = I.getX(t + 1) + at, c = I.getX(t + 2) + at; if (flip) this.idx.push(a, c, b); else this.idx.push(a, b, c); }
  }
  get empty() { return !this.idx.length; }
  done(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry(), n = this.p.length / 3, i8 = new Int8Array(n * 4), u8 = (a: number[], k: number) => Uint8Array.from(a, v => Math.round(Math.min(1, Math.max(0, v)) * k));
    for (let i = 0; i < n; i++) { const x = this.n[i * 3], y = this.n[i * 3 + 1], z = this.n[i * 3 + 2], l = 127 / (Math.hypot(x, y, z) || 1); i8[i * 4] = x * l; i8[i * 4 + 1] = y * l; i8[i * 4 + 2] = z * l; }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(i8, 4, true));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(Uint8Array.from(this.b), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(u8(this.w, 255), 4, true)); g.setAttribute('color', new THREE.BufferAttribute(Uint16Array.from(this.c, v => Math.round(Math.min(1, Math.max(0, v)) * 65535)), 4, true));
    if (!this.coloured) { g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.uv), 2)); g.setAttribute('uv1', new THREE.BufferAttribute(Uint16Array.from(this.fold, v => v * 65535), 2, true)); }
    g.setIndex(n > 65535 ? this.idx : new THREE.BufferAttribute(Uint16Array.from(this.idx), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4); return g;
  }
}

// ---- the uniform ----------------------------------------------------------------------------------------
/** Where each garment lies in the uniform's picture (playerTextures.ts draws it), in thousand-and-twenty-fourths, y down:
 *  round the limb 1.3 turns to the width (a seam's far side runs past one turn), and so far along it to the height. */
export const CELL = {
  leg: { x: 0, y: 512, w: 512, h: 512, from: -0.4, to: 2.1 }, arm: { x: 512, y: 512, w: 256, h: 512, from: -0.1, to: 2.15 }, sock: { x: 768, y: 512, w: 256, h: 256, from: 0.9, to: 2.2 }, cap: { x: 768, y: 776, w: 256, h: 64, from: 0, to: 1 },
};
/** Rows of the picture above the shirt's own 0 to 1 of height: the shoulders, up to the neck. And a patch of the trim's colour. */
export const YOKE = 56, SWATCH = { x: 768, y: 848, w: 64, h: 32 };
const PX = 1 / 1024, round = (c: typeof CELL.leg, u: number, far: number): [number, number] => [(c.x + 3 + (Math.max(0, u) / 1.3) * (c.w - 6)) * PX, 1 - (c.y + 3 + Math.min(1, Math.max(0, (far - c.from) / (c.to - c.from))) * (c.h - 6)) * PX];
export interface CutOpts {
  /** 0 lean to 1 heavy */ heavy: number; /** let out (over 0) or taken in, ft */ loose: number;
  /** share of the upper arm, then of the forearm, in the sleeve */ sleeve: number; /** share of the shin in the trouser leg; 1: to the shoe */ hem: number;
  /** the shoe's top: 1 over the ankle, 0 below it */ shoe: number; collar: boolean; /** how far down in front the neck is open, ft, and how sharply: 2 round, near 1 a V */ open: number; v: number; /** the width of the trim round the neck, ft (0: none), and of the arm openings of a vest */ piping: number; vest: boolean; /** a coat: long, hanging open below the belt */ coat: boolean; /** cap crown shape, or none (a helmet) */ cap: number | null; capBack: boolean;
}
const geos = registerCache(new Map<string, THREE.BufferGeometry>());
const keep = (k: string, f: () => THREE.BufferGeometry) => { let g = geos.get(k); if (!g) geos.set(k, g = f()); return g; };
/** The stockinged shin's reach from its own middle line, by how far down it is and which way round: trousers gather to it. */
const calf = new Map<number, number[][]>();
function calfAt(heavy: number, far: number, u: number): number {
  let t = calf.get(heavy);
  if (!t) {
    const x = piece('shinL', 0, heavy), a = bodyRest(heavy).j, s = boneId('shinL') * 3, f = boneId('footL') * 3; t = Array.from({ length: 14 }, () => new Array(8).fill(0));
    x.far.forEach((q, i) => { const k = q - 1, r = Math.hypot(...[0, 1, 2].map(c => x.p[i * 3 + c] - (a[s + c] + (a[f + c] - a[s + c]) * k))); const m = t![Math.min(13, Math.max(0, Math.floor((q - 0.9) * 10)))], b = Math.floor((x.uv[i * 2] % 1) * 8); m[b] = Math.max(m[b], r); });
    for (const m of t) { const top = Math.max(...m); for (let i = 0; i < 8; i++) if (!m[i]) m[i] = top || 0.17; } calf.set(heavy, t);
  }
  const m = t[Math.min(13, Math.max(0, Math.floor((far - 0.9) * 10)))], b = (((u % 1) + 1) % 1) * 8, i = Math.floor(b) % 8; return m[i] + (m[(i + 1) % 8] - m[i]) * (b - Math.floor(b));
}
/** An opening round the neck: half as wide as `a`, and so far forward and back in a plane tipped forward; `v`: 2 round in front, near 1 a V. */
interface Hole { a: number; front: number; back: number; v: number }
const opening = (o: { open: number; v: number }): Hole => ({ a: 0.335, front: o.open, back: 0.235, v: o.v }), CREW: Hole = { a: 0.30, front: 0.215, back: 0.205, v: 1.9 };
/** How far out from the neck the cloth is laid anew: the pattern's own collar and lapels, folded there, are cut away. */
const YK = 0.24;
const reach = (H: Hole, x: number, s: number) => { const p = s > 0 ? H.v : 1.8; return (Math.abs(x / H.a) ** p + Math.abs(s / (s > 0 ? H.front : H.back)) ** p) ** (1 / p); };
/** A point of the chest or the shoulders as seen from inside the chest against the plane of the neck, which tips forward: where in that
 *  plane [x, forward], and how far out it is, 1 on the plane. All round the shoulders each direction meets the cloth once. */
const CO = [1.6, 0.03], CD = 0.877 * (2.15 - CO[0]) + 0.48 * (0.1 - CO[1]), CS = -0.48 * (CO[0] - 2.15) + 0.877 * (CO[1] - 0.1);
const tipped = (x: number, y: number, z: number): [number, number, number] => { const d = 0.877 * (y - CO[0]) + 0.48 * (z - CO[1]), k = CD / Math.max(d, 0.06); return [x * k, CS + (0.877 * (z - CO[1]) - 0.48 * (y - CO[0])) * k, d / CD]; };
/** How far outside such an opening a point is, about, ft. */
function neck(x: Bit, i: number, H: Hole): number { const [a, s, t] = tipped(x.p[i * 3], x.p[i * 3 + 1], x.p[i * 3 + 2]); return t < 0.13 ? 1 : (reach(H, a, s) - 1) * 0.36; }
/** Whether a spot of the neck lies under an undershirt. */
export const underTee = (x: number, y: number, z: number) => { const [a, s, t] = tipped(x, y, z); return t < 1.16 && (t < 0.13 || (reach(CREW, a, s) - 1) * 0.36 > 0.012); };
/** The line `w` outside an opening on a surface, evened out: at each of `n` turns, where in the plane and how far out. */
function rimAt(x: Bit, H: Hole, w: number, n: number, from: number, soft = 0.14): V3[] {
  const c = cut(x, i => -neck(x, i, H), -w), at: [number, number][] = []; for (const i of c.rim) { const [a, s, t] = tipped(c.p[i * 3], c.p[i * 3 + 1], c.p[i * 3 + 2]); at.push([Math.atan2(a, s), t]); }
  return Array.from({ length: n }, (_, k) => {
    const q = from + k / n * 2 * Math.PI, sn = Math.sin(q), cs = Math.cos(q), r = (1 + w / 0.36) / reach(H, sn, cs); let m = 0, t = 1e-30;
    for (const [e, h] of at) { const d = Math.atan2(Math.sin(e - q), Math.cos(e - q)), g = Math.exp(-((d / soft) ** 2)); m += g * h; t += g; } return [r * sn, r * cs, m / t];
  });
}
/** Back from the plane to the body, `lift` further out. */
const out = ([a, s, t]: V3, lift: number): V3 => { const v = [a, 2.15 - 0.48 * s - CO[0], 0.1 + 0.877 * s - CO[1]], l = t + lift / Math.hypot(...v); return [v[0] * l, CO[0] + v[1] * l, CO[1] + v[2] * l]; };
const hem = (x: Bit, H: Hole, w: number, lift: number, n: number): V3[] => rimAt(x, H, w, n, 0).map(p => out(p, lift));
/** The shoulders of a shirt, up to its opening: the line `w` outside it, from the edge of the pattern's cloth in to the skin, which it lies on. */
function lay(x: Bit, skin: Bit, H: Hole, w: number, lift: number, n: number, from = 0): V3[] {
  const a = rimAt(x, H, Math.max(YK, w), n, from); if (w >= YK) return a.map(p => out(p, lift));
  const v = Math.min(w, 0.1), b = rimAt(skin, H, v, n, from), wide = rimAt(skin, H, v, n, from, 0.5), k = smooth(YK, YK * 0.3, w);   // a neckband spans the hollows between the muscles
  return rimAt(skin, H, w, n, from).map((p, i) => out([p[0], p[1], a[i][2] + (Math.max(b[i][2], wide[i][2]) + 0.05 - a[i][2]) * k], lift));
}
/** Closed lines joined into a band, each point going with the bones of the nearest of `like`. `open`: the lines have two ends. */
function band(rows: V3[][], like: Bit[], ao: number[], open = false): Bit {
  const n = rows[0].length, turns = open ? n - 1 : n, on = (k: number) => open ? Math.min(n - 1, Math.max(0, k)) : (k + n) % n, out: Bit = { p: [], n: [], uv: [], far: [], fold: [], b: [], w: [], ao: [], idx: [], rim: [] };
  rows.forEach((row, r) => { for (let k = 0; k < n; k++) {
    const p = row[k]; out.p.push(...p); const a = row[on(k + 1)], b = row[on(k - 1)], u = rows[Math.min(rows.length - 1, r + 1)][k], d = rows[Math.max(0, r - 1)][k], e = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], f = [u[0] - d[0], u[1] - d[1], u[2] - d[2]], m = [f[1] * e[2] - f[2] * e[1], f[2] * e[0] - f[0] * e[2], f[0] * e[1] - f[1] * e[0]], l = Math.hypot(...m) || 1; out.n.push(m[0] / l, m[1] / l, m[2] / l);
    const x = like[r]; let j = 0, far = 1e9; for (let i = 0; i < x.far.length; i++) { const q = (x.p[i * 3] - p[0]) ** 2 + (x.p[i * 3 + 1] - p[1]) ** 2 + (x.p[i * 3 + 2] - p[2]) ** 2; if (q < far) { far = q; j = i; } }
    for (let c = 0; c < 4; c++) { out.b.push(x.b[j * 4 + c]); out.w.push(x.w[j * 4 + c]); } out.uv.push(k / n, 0); out.far.push(0); out.fold.push(0.5, 0.5); out.ao.push(ao[r]);
  } });
  for (let r = 0; r + 1 < rows.length; r++) for (let k = 0; k < turns; k++) { const a = r * n + k, b = r * n + (k + 1) % n, c = a + n, d = b + n; out.idx.push(a, c, b, b, c, d); }
  return out;
}
/** Padding strapped over a surface: a smooth shell round the line `a` to `b` (0 to 1), by the front half's angle, clear of what is under it.
 *  `edge` gives the half-angle at a height; `thick` how far it stands off. */
function padding(x: Bit, a: V3, b: V3, edge: (t: number) => number, thick: (q: number, t: number) => number, nu: number, nv: number, bone: number | null, dip: (q: number) => number = () => 0, dome = 9): Bit {
  const N = 24, M = 24, R = new Float64Array(N * M), up = b.map((v, i) => v - a[i]), L = up[0] ** 2 + up[1] ** 2 + up[2] ** 2, W = 2.2;
  const place = (p: ArrayLike<number>, i: number): [number, number, number] => { const t = ((p[i] - a[0]) * up[0] + (p[i + 1] - a[1]) * up[1] + (p[i + 2] - a[2]) * up[2]) / L, dx = p[i] - a[0] - up[0] * t, dz = p[i + 2] - a[2] - up[2] * t; return [Math.atan2(dx, dz), t, Math.hypot(dx, dz)]; };
  for (let i = 0; i < x.far.length; i++) { const [q, t, r] = place(x.p, i * 3); if (Math.abs(q) > W || t < -0.1 || t > 1.1) continue; const u = (q / W + 1) / 2 * (N - 1), v = (t + 0.1) / 1.2 * (M - 1); for (let j = Math.max(0, Math.floor(v - 1)); j <= Math.min(M - 1, Math.ceil(v + 1)); j++) for (let k = Math.max(0, Math.floor(u - 1)); k <= Math.min(N - 1, Math.ceil(u + 1)); k++) R[j * N + k] = Math.max(R[j * N + k], r); }
  for (let pass = 0; pass < 3; pass++) { const O = R.slice(); for (let j = 0; j < M; j++) for (let k = 0; k < N; k++) { let m = 0, c = 0; for (let e = -1; e <= 1; e++) for (let f = -1; f <= 1; f++) { const v = O[Math.min(M - 1, Math.max(0, j + e)) * N + Math.min(N - 1, Math.max(0, k + f))]; if (v) { m += v; c++; } } if (c) R[j * N + k] = pass ? Math.max(O[j * N + k] * 0.985, m / c) : O[j * N + k] || m / c; } }
  const rad = (q: number, t: number) => { const u = Math.min(N - 1.001, Math.max(0, (q / W + 1) / 2 * (N - 1))), v = Math.min(M - 1.001, Math.max(0, (t + 0.1) / 1.2 * (M - 1))), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j; return (R[j * N + i] * (1 - f) + R[j * N + i + 1] * f) * (1 - g) + (R[(j + 1) * N + i] * (1 - f) + R[(j + 1) * N + i + 1] * f) * g; };
  const out: Bit = { p: [], n: [], uv: [], far: [], fold: [], b: [], w: [], ao: [], idx: [], rim: [] }, cols = nu + 3, rowsN = nv + 3;
  for (let j = 0; j < rowsN; j++) for (let k = 0; k < cols; k++) {
    // the outermost line of points is the padding's own edge, turned in against him
    const lip = j === 0 || j === rowsN - 1 || k === 0 || k === cols - 1, qk = Math.min(1, Math.max(0, (k - 1) / nu)) * 2 - 1, t0 = Math.min(1, Math.max(0, (j - 1) / nv)), t = t0 * (1 - dip(qk)), q = qk * edge(t), r = (rad(q, Math.min(t, dome)) + (lip ? -0.03 : thick(qk, t0))) * (t > dome ? Math.sqrt(1 - 0.85 * ((t - dome) / (1 - dome)) ** 2) : 1), p: V3 = [a[0] + up[0] * t + Math.sin(q) * r, a[1] + up[1] * t, a[2] + up[2] * t + Math.cos(q) * r];
    out.p.push(...p); out.uv.push((qk + 1) / 2, t0); out.far.push(t); out.fold.push(0.5, 0.5); out.ao.push(lip ? 0.35 : 1); out.n.push(0, 0, 0);
    if (bone !== null) { out.b.push(bone, 0, 0, 0); out.w.push(1, 0, 0, 0); } else { let m = 0, far = 1e9; for (let i = 0; i < x.far.length; i++) { const d = (x.p[i * 3] - p[0]) ** 2 + (x.p[i * 3 + 1] - p[1]) ** 2 + (x.p[i * 3 + 2] - p[2]) ** 2; if (d < far) { far = d; m = i; } } for (let c = 0; c < 4; c++) { out.b.push(x.b[m * 4 + c]); out.w.push(x.w[m * 4 + c]); } }
  }
  for (let j = 0; j + 1 < rowsN; j++) for (let k = 0; k + 1 < cols; k++) { const c = j * cols + k; out.idx.push(c, c + 1, c + cols, c + 1, c + cols + 1, c + cols); }
  const P = out.p, Q = out.n; for (let t = 0; t < out.idx.length; t += 3) { const [i, j, k] = [0, 1, 2].map(c => out.idx[t + c] * 3), e = [0, 1, 2].map(c => P[j + c] - P[i + c]), f = [0, 1, 2].map(c => P[k + c] - P[i + c]), m = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; for (const v of [i, j, k]) for (let c = 0; c < 3; c++) Q[v + c] += m[c]; }
  for (let i = 0; i < Q.length; i += 3) { const l = Math.hypot(Q[i], Q[i + 1], Q[i + 2]) || 1; for (let c = 0; c < 3; c++) Q[i + c] /= l; }
  return out;
}
function shirt(o: CutOpts, lod: number, whole = false): Bit {
  const x = copy(piece('shirt', lod, o.heavy)), L = o.loose + (o.coat ? 0.05 : 0);
  // full over the belt, where a tucked shirt blouses; close at the neck and where it goes in
  push(x, i => { const v = x.uv[i * 2 + 1]; return L * smooth(-0.02, 0.1, v) * (1 - smooth(0.72, 1.0, v)) * (0.75 + 0.6 * (1 - smooth(0.12, 0.45, v))); });
  if (o.collar) return x;
  const NECK = opening(o);
  // the pattern's slit below the neck is closed, as far as the season's opening
  for (let i = 0; i < x.far.length; i++) { const y = x.p[i * 3 + 1] - 2.15, z = x.p[i * 3 + 2] - 0.1, s = 0.877 * z - 0.48 * y, h = 0.877 * y + 0.48 * z, a = Math.abs(x.p[i * 3]); if (h < -0.3 || s < 0.12 || a > 0.32) continue; const b = Math.min(0.13, Math.max(0, (0.4 - s) * 0.76)) * smooth(0.12, 0.2, s); x.p[i * 3] = Math.sign(x.p[i * 3]) * Math.max(0, a - b) * 0.32 / (0.32 - b); }
  return whole ? x : cut(x, i => -neck(x, i, NECK), -YK);
}
/** A trouser leg let out or taken in, and gathered under the knee where the season's was. */
function trouser(o: CutOpts, c: string, lod: number): Bit {
  const g = leg(o, c, lod), h = leg(o, c === 'L' ? 'R' : 'L', lod), A = piece('leg' + c, lod, o.heavy), B = piece('leg' + (c === 'L' ? 'R' : 'L'), lod, o.heavy), at = new Map<string, number>(), key = (x: Bit, i: number) => [0, 1, 2].map(k => Math.round(x.p[i * 3 + k] * 2000)).join();
  for (let i = 0; i < B.far.length; i++) if (Math.abs(B.p[i * 3]) < 0.2) at.set(key(B, i), i);
  // the two legs meet at the same points, moved alike and carried by the same bones, so that the seam never opens
  for (let i = 0; i < A.far.length; i++) { if (Math.abs(A.p[i * 3]) >= 0.2) continue; const j = at.get(key(A, i)); if (j === undefined) continue; for (let k = 0; k < 3; k++) { g.p[i * 3 + k] = (g.p[i * 3 + k] + h.p[j * 3 + k]) / 2; g.n[i * 3 + k] = (g.n[i * 3 + k] + h.n[j * 3 + k]) / 2; } if (c === 'R') for (let k = 0; k < 4; k++) { g.b[i * 4 + k] = h.b[j * 4 + k]; g.w[i * 4 + k] = h.w[j * 4 + k]; } }
  return g;
}
function leg(o: CutOpts, c: string, lod: number): Bit {
  const R = bodyRest(o.heavy).j, g = copy(piece('leg' + c, lod, o.heavy)), end = 1 + o.hem, gather = o.hem < 0.95, a = boneId('shin' + c) * 3, f = boneId('foot' + c) * 3, tl = boneId('thighL'), tr = boneId('thighR');
  // between the legs the cloth goes with the hips, and with both thighs alike; cut higher than the pattern had it
  for (let i = 0; i < g.far.length; i++) {
    const k = smooth(0.24, 0.04, Math.abs(g.p[i * 3])) * smooth(0.75, 0.35, g.p[i * 3 + 1]); if (k <= 0) continue; const sum = new Map<number, number>([[0, 0.7 * k], [tl, 0.15 * k], [tr, 0.15 * k]]);
    for (let q = 0; q < 4; q++) sum.set(g.b[i * 4 + q], (sum.get(g.b[i * 4 + q]) ?? 0) + g.w[i * 4 + q] * (1 - k)); const top = [...sum].sort((p, q) => q[1] - p[1]).slice(0, 4), all = top.reduce((v, q) => v + q[1], 0);
    for (let q = 0; q < 4; q++) { g.b[i * 4 + q] = top[q]?.[0] ?? 0; g.w[i * 4 + q] = (top[q]?.[1] ?? 0) / all; } g.p[i * 3 + 1] += 0.09 * k * smooth(0.45, 0, g.p[i * 3 + 1]);
  }
  push(g, i => { const q = g.far[i]; return (o.loose + 0.012) * smooth(-0.3, 0.25, q) * (gather ? 1 : 1 - 0.3 * smooth(1.2, 2, q)); });
  if (gather) for (let i = 0; i < g.far.length; i++) {
    const q = g.far[i]; if (q < 0.75) continue; const k = Math.max(0, q - 1), ax = [0, 1, 2].map(j => R[a + j] + (R[f + j] - R[a + j]) * k), v = ax.map((m, j) => g.p[i * 3 + j] - m), r = Math.hypot(...v), tight = calfAt(o.heavy, Math.max(0.9, q), g.uv[i * 2]) + 0.022;
    const pull = smooth(end - (o.hem < 0.3 ? 0.13 : 0.4), end - 0.01, q), full = (0.03 + Math.max(0, o.loose)) * smooth(end - 0.42, end - 0.16, q) * (1 - pull), to = (Math.max(r, tight + 0.01) + full) * (1 - pull) + tight * pull;
    for (let j = 0; j < 3; j++) g.p[i * 3 + j] = ax[j] + v[j] * to / r; g.p[i * 3 + 1] -= full * 0.9;   // the fullness hangs over the band
  }
  return g;
}
/** The whole uniform but the belt: shirt, sleeves, trousers, stockings and cap, as one shape. */
export function uniformGeo(o: CutOpts, lod: number): THREE.BufferGeometry {
  return keep(`uni${JSON.stringify(o)}${lod}`, () => {
    const S = new Sew(false), R = bodyRest(o.heavy).j;
    const sh = shirt(o, lod), row = (v: number) => 1 - (v > 1 ? Math.max(2, YOKE * (1 - (v - 1) / 0.15)) : YOKE + Math.min(1, 1 - v) * (510 - YOKE)) * PX; S.bit(sh, i => [sh.uv[i * 2], row(sh.uv[i * 2 + 1])]);
    const NECK = opening(o), n = lod ? 20 : 48, whole = o.collar ? sh : shirt(o, lod, true), skin = piece('throat', lod, o.heavy);
    if (!o.collar) { // the shoulders, laid anew; the picture runs on over them by the pattern's own measure of height
      const at = piece('shirt', lod, o.heavy); let a = 0, b = 0; at.far.forEach((_, i) => { if (at.p[i * 3 + 1] < at.p[a * 3 + 1]) a = i; if (at.p[i * 3 + 1] > at.p[b * 3 + 1]) b = i; }); const v = (y: number) => at.uv[a * 2 + 1] + (y - at.p[a * 3 + 1]) * (at.uv[b * 2 + 1] - at.uv[a * 2 + 1]) / (at.p[b * 3 + 1] - at.p[a * 3 + 1]);
      // two halves, joined along the shoulders; the stripes run straight up each from where they reach it
      const W = lod ? [YK + 0.16, 0.13, 0] : [YK + 0.18, YK + 0.09, YK + 0.02, 0.2, 0.155, 0.11, 0.07, 0.035, 0], rows = W.map((w, r) => lay(whole, skin, NECK, w, r === 0 ? 0.004 : 0.011, n, -Math.PI / 2)), h = n / 2;
      for (const side of [0, 1]) {
        const half = rows.map(q => Array.from({ length: h + 1 }, (_, k) => q[(k + side * h) % n])), y = band(half, W.map(w => w > 0.12 ? whole : skin), W.map(() => 1), true), edge = half[0], turn = (p: V3) => { const u = 0.25 + Math.atan2(p[0], p[2] - 0.03) / (2 * Math.PI); return side && u < 0.1 ? u + 1 : !side && u > 0.75 ? u - 1 : u; };
        S.bit(y, i => { const x = y.p[i * 3], up = side ? -1 : 1; let k = 0; while (k < h - 1 && (edge[k + 1][0] - x) * up < 0) k++; const a = edge[k], b = edge[k + 1], t = Math.min(1, Math.max(0, (x - a[0]) / ((b[0] - a[0]) || 1))); return [turn(a) + (turn(b) - turn(a)) * t, row(v(y.p[i * 3 + 1]))]; });
      }
    }
    const trim = (d: (i: number) => number, w: number) => { const t = push(copy(cut(sh, d, w)), () => 0.007); t.rim = []; S.bit(t, () => [(SWATCH.x + SWATCH.w / 2) * PX, 1 - (SWATCH.y + SWATCH.h / 2) * PX]); };
    if (o.piping) { // the band round the neck
      const w = o.piping, L = (d: number, up: number) => lay(whole, skin, NECK, d, up, n), t = band([L(w + 0.004, 0.002), L(w, 0.021), L(w * 0.5, 0.026), L(0, 0.02), L(-0.004, -0.02)], [skin, skin, skin, skin, skin], [0.8, 1, 1, 0.9, 0.4]); S.bit(t, () => [(SWATCH.x + SWATCH.w / 2) * PX, 1 - (SWATCH.y + SWATCH.h / 2) * PX]);
      if (o.vest) { const d = edgeDist(sh, (x, y) => Math.abs(x) >= 0.5 && y > 1.2); trim(i => d[i], 0.05); } }
    if (o.collar) { const c = piece('collar', lod, o.heavy); S.bit(c, i => round(CELL.arm, c.uv[i * 2], 0.4)); }
    for (const c of 'LR') {
      if (o.sleeve > 0) {
        const s = push(copy(piece('sleeve' + c, lod, o.heavy)), () => 0), end = o.sleeve, open = end < 1.05 ? 0.028 + Math.max(0, o.loose) * 0.5 : 0; // a short sleeve stands off the arm at its end
        push(s, i => o.loose * 0.8 * smooth(0, 0.3, s.far[i]) * (1 - smooth(1.7, 2, s.far[i])) + open * smooth(end - 0.5, end, s.far[i]));
        const k = end >= 1.98 ? s : cut(s, i => s.far[i], end); S.bit(k, i => round(CELL.arm, k.uv[i * 2], k.far[i]));
      }
      const g = trouser(o, c, lod), end = 1 + o.hem, gather = o.hem < 0.95;
      const l = gather ? cut(g, i => g.far[i], end) : g; S.bit(l, i => round(CELL.leg, l.uv[i * 2], l.far[i]));
      const w = push(copy(piece('shin' + c, lod, o.heavy)), () => 0.008), top = gather ? end - 0.1 : 1.55, shoe = sole() + 0.44 + 0.34 * o.shoe - 0.09, k0 = cut(w, i => -w.far[i], -top), k = cut(k0, i => -k0.p[i * 3 + 1], -shoe); k.rim = []; k.ao = k.far.map(q => 0.45 + 0.55 * smooth(top + 0.06, top + 0.3, q)); S.bit(k, i => round(CELL.sock, k.uv[i * 2], k.far[i]));
    }
    if (o.coat) S.solid(skirt(o.heavy), new THREE.Matrix4(), v => { const k = 0.42 * smooth(0.45, -0.2, v.y) * smooth(0.02, 0.3, Math.abs(v.x)); return [0, boneId(v.x > 0 ? 'thighL' : 'thighR'), 1 - k, k]; }, [1, 1, 1], 1, (u, v) => round(CELL.arm, u, 0.3 + v));
    if (o.cap !== null) { const m = headPlace(); if (o.capBack) m.multiply(new THREE.Matrix4().makeRotationY(Math.PI)); S.solid(crown(o.cap, lod), m, boneId('head'), [1, 1, 1], 1, (u, v) => [(CELL.cap.x + 2 + u * 252) * PX, 1 - (CELL.cap.y + 2 + (1 - v) * 60) * PX]); }
    return S.done();
  });
}
/** A patch lifted off the shirt's back for the number, with its own picture's corners. */
export function numberGeo(o: CutOpts, lod: number): THREE.BufferGeometry {
  return keep(`num${JSON.stringify(o)}${lod}`, () => { const x = strip(shirt(o, lod), [0.635, 0.865], [0.36, 0.86], 0.1); push(x, () => 0.012); const S = new Sew(false); S.bit(x, i => [(x.uv[i * 2] - 0.635) / 0.23, (x.uv[i * 2 + 1] - 0.36) / 0.5]); return S.done(); });
}
/** The triangles of a surface within a turn and a height, and `over` about them. */
function strip(x: Bit, [u0, u1]: number[], [v0, v1]: number[], over = 0, val = (i: number) => x.uv[i * 2 + 1]): Bit {
  const idx: number[] = []; for (let t = 0; t < x.idx.length; t += 3) if ([0, 1, 2].some(k => { const i = x.idx[t + k], u = x.uv[i * 2]; return u > u0 - over * 0 && u < u1 && val(i) > v0 && val(i) < v1; })) idx.push(x.idx[t], x.idx[t + 1], x.idx[t + 2]);
  return { ...x, idx, rim: [] };
}
/** A catcher's protector and shin guards: padding over the front of the shirt and the shins, ribbed (playerTextures.ts). */
export function padsGeo(o: CutOpts, long: boolean, lod: number, part: 'chest' | 'legs'): THREE.BufferGeometry {
  return keep(`pads${JSON.stringify(o)}${long}${lod}${part}`, () => {
    const S = new Sew(false);
    if (part === 'chest') {
      // from the belt to the collarbones, wide at the ribs, and hollowed for the neck
      const x = shirt(o, lod), e = padding(x, [0, 0.72, 0.02], [0, 2.12, 0.0], t => 1.3 - 0.62 * smooth(0.55, 0.92, t) - 0.25 * smooth(0.25, 0, t), (q, t) => 0.05 + 0.075 * (1 - q ** 4) * smooth(1.05, 0.8, t), lod ? 8 : 18, lod ? 6 : 16, null, q => 0.13 * smooth(0.55, 0.1, Math.abs(q)));
      S.bit(e, i => [e.uv[i * 2], e.uv[i * 2 + 1]]); if (long) S.solid(tail(o.heavy), new THREE.Matrix4(), 0, [1, 1, 1], 1, (u, v) => [u, v * 0.3]);
    } else for (const c of 'LR') {
      // strapped to the shin alone, with a cup over the knee and a flap toward the instep
      const g = trouser(o, c, lod), R = bodyRest(o.heavy).j, K = boneId('shin' + c), A = boneId('foot' + c), at = (k: number): V3 => [0, 1, 2].map(j => R[K * 3 + j] + (R[A * 3 + j] - R[K * 3 + j]) * k) as V3;
      const e = padding(g, at(0.95), at(-0.17), t => 1.15 + 0.2 * smooth(0.7, 0.85, t), (q, t) => 0.03 + 0.03 * (1 - q * q) + 0.05 * smooth(0.72, 0.84, t) * smooth(1.05, 0.9, t) * (1 - 0.6 * q * q), lod ? 6 : 14, lod ? 8 : 20, K, undefined, 0.86); S.bit(e, i => [e.uv[i * 2], e.uv[i * 2 + 1]]);
    }
    return S.done();
  });
}

// ---- turned shapes --------------------------------------------------------------------------------------
/** [y, half-width, half-depth, middle's z, middle's x] */
type Ring = [number, number, number, number?, number?];
/** A tube through rings up y; u runs round it with the front (+z) at .25 and the left (+x) at .5. `n` over 2 squares it off. */
export function loft(rings: Ring[], o: { segs?: number; n?: number; arc?: [number, number]; capTop?: boolean; capBot?: boolean; own?: boolean } = {}): THREE.BufferGeometry {
  const segs = o.segs ?? 12, n = o.n ?? 2, [u0, u1] = o.arc ?? [0, 1], Wd = segs + 1, pos: number[] = [], uv: number[] = [], idx: number[] = [], ys = rings.map(r => r[0]), lo = Math.min(...ys), span = Math.max(...ys) - lo || 1;
  for (const [y, rx, rz, cz = 0, cx = 0] of rings) for (let j = 0; j <= segs; j++) { const t = j / segs, u = u0 + (u1 - u0) * t, th = 2 * Math.PI * (u - 0.25); let s = Math.sin(th), c = Math.cos(th); if (n !== 2) { s = Math.sign(s) * Math.abs(s) ** (2 / n); c = Math.sign(c) * Math.abs(c) ** (2 / n); } pos.push(cx + rx * s, y, cz + rz * c); uv.push(o.own ? t : u, (y - lo) / span); }
  const asc = rings[rings.length - 1][0] > rings[0][0];
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < segs; j++) { const a = i * Wd + j, b = a + 1, c = a + Wd, d = c + 1; if (asc) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); }
  const cap = (i: number, up: boolean) => { const [y, , , cz = 0, cx = 0] = rings[i], ci = pos.length / 3; pos.push(cx, y, cz); uv.push(0.5, (y - lo) / span); for (let j = 0; j < segs; j++) { const a = i * Wd + j, b = a + 1; if (up) idx.push(ci, a, b); else idx.push(ci, b, a); } };
  if (o.capTop) cap(asc ? rings.length - 1 : 0, true); if (o.capBot) cap(asc ? 0 : rings.length - 1, false);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (!o.arc) { const nm = g.getAttribute('normal') as THREE.BufferAttribute, v = new THREE.Vector3(), w = new THREE.Vector3(); for (let i = 0; i < rings.length; i++) { const a = i * Wd, b = a + segs; v.fromBufferAttribute(nm, a).add(w.fromBufferAttribute(nm, b)).normalize(); nm.setXYZ(a, v.x, v.y, v.z); nm.setXYZ(b, v.x, v.y, v.z); } }
  return g;
}
/** Below a coat's belt. */
const skirt = (h: number) => loft([[1.05, 0.56 + 0.1 * h, 0.40 + 0.1 * h, 0.05], [0.72, 0.60 + 0.1 * h, 0.43 + 0.1 * h, 0.06], [0.3, 0.72 + 0.06 * h, 0.52 + 0.06 * h, 0.04], [-0.12, 0.76 + 0.05 * h, 0.55 + 0.05 * h, 0.03], [-0.36, 0.77 + 0.05 * h, 0.55 + 0.05 * h, 0.02]], { segs: 20, n: 2.2 });
const tail = (h: number) => loft([[0.8, 0.44 + 0.08 * h, 0.52 + 0.08 * h, 0.04], [0.3, 0.42, 0.56 + 0.06 * h, 0.03], [-0.05, 0.3, 0.55, 0.0]], { segs: 10, n: 2.2, arc: [0.06, 0.44], own: true });

/** The caps, helmets and masks were cut for a head about its middle, crown at .405: from there to the head as it was modelled.
 *  (The figure is drawn 5% over its size, so they are taken down by as much.) `TOP`: the crown of every head, ft. */
export const TOP = 3.04, HEADK = 1 / 1.05;
export const headPlace = () => new THREE.Matrix4().makeTranslation(0, TOP - 0.405 * HEADK, 0.18).multiply(new THREE.Matrix4().makeScale(HEADK, HEADK, HEADK));
const lift = (rings: Ring[], n: number): Ring[] => { if (n < 2) return rings; const out: Ring[] = []; const cr = (a: number, b: number, c: number, d: number, t: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < n; k++) { const q = (j: number) => rings[Math.min(rings.length - 1, Math.max(0, j))]; out.push([0, 1, 2, 3].map(c => cr(q(i - 1)[c] ?? 0, q(i)[c] ?? 0, q(i + 1)[c] ?? 0, q(i + 2)[c] ?? 0, k / n)) as unknown as Ring); } out.push(rings[rings.length - 1]); return out; };
/** The caps' crowns, close on the skulls that wear them (their widest is .26 by .32 at the band, .23 by .27 at .30, .18 by .22 at .37):
 *  the flat cap of the early years, the round one, the one with a stiffened front, and the batting helmet, a shell half an inch off the head. */
const CROWNS: Ring[][] = [
  [[0.15, 0.290, 0.340, 0], [0.23, 0.286, 0.336, 0], [0.31, 0.256, 0.300, -0.005], [0.375, 0.200, 0.232, -0.01], [0.417, 0.118, 0.136, -0.01], [0.428, 0.03, 0.03, -0.01]],
  [[0.15, 0.291, 0.342, 0], [0.23, 0.287, 0.338, 0.003], [0.31, 0.262, 0.308, 0.005], [0.385, 0.204, 0.238, 0.002], [0.434, 0.120, 0.138, 0], [0.448, 0.03, 0.03, 0]],
  [[0.15, 0.292, 0.345, 0], [0.24, 0.290, 0.344, 0.008], [0.325, 0.266, 0.314, 0.016], [0.405, 0.206, 0.242, 0.014], [0.455, 0.120, 0.138, 0.006], [0.468, 0.03, 0.03, 0.002]],
  [[0.08, 0.318, 0.366, 0], [0.21, 0.318, 0.366, 0], [0.31, 0.293, 0.338, 0], [0.395, 0.232, 0.268, 0], [0.458, 0.138, 0.158, 0], [0.474, 0.03, 0.03, 0]],
];
const crown = (shape: number, lod: number) => loft(lift(CROWNS[shape], lod ? 1 : 3), { segs: lod ? 14 : 24, capTop: true });
/** A cap's or a helmet's bill: a half ellipse reaching forward from the band, curved down at the sides, with thickness. */
function bill(L: number, lod: number): THREE.BufferGeometry {
  const n = lod ? 8 : 18, m = lod ? 1 : 3, pos: number[] = [], uv: number[] = [], idx: number[] = [], w = n + 1;
  for (const dy of [0, -0.02]) for (let r = 0; r <= m; r++) for (let i = 0; i <= n; i++) { const t = (i / n) * Math.PI, k = r / m, x = 0.271 * Math.cos(t), z = 0.125 + (L + 0.195) * Math.sin(t) ** 0.85 * k; pos.push(x * (0.94 + 0.06 * k), dy * (1 - 0.5 * k) - 0.62 * x * x - 0.10 * (z - 0.2), z); uv.push(i / n, k); }
  const at = (s: number, r: number, i: number) => (s * (m + 1) + r) * w + i;
  for (let r = 0; r < m; r++) for (let i = 0; i < n; i++) { idx.push(at(0, r, i), at(0, r + 1, i + 1), at(0, r + 1, i), at(0, r, i), at(0, r, i + 1), at(0, r + 1, i + 1)); idx.push(at(1, r, i), at(1, r + 1, i), at(1, r + 1, i + 1), at(1, r, i), at(1, r + 1, i + 1), at(1, r, i + 1)); }
  for (let i = 0; i < n; i++) idx.push(at(0, m, i), at(0, m, i + 1), at(1, m, i), at(1, m, i), at(0, m, i + 1), at(1, m, i + 1));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** What covers an ear: the helmet's side carried down over it to the jaw, its corners rounded; `a`: its middle and half its width, as a share of the way round. */
const flap = (side: number, a = -0.035, half = 0.12) => {
  const g = loft([0.14, 0.09, 0.04, -0.03, -0.1, -0.15, -0.19, -0.215, -0.225].map(y => [y, 0.3, 0.3] as Ring), { segs: 12, arc: [-1, 1], own: true }), P = g.getAttribute('position'), U = g.getAttribute('uv');
  const R = [[-0.225, 0.322, 0.335], [-0.12, 0.342, 0.358], [0.02, 0.346, 0.368], [0.075, 0.322, 0.367], [0.14, 0.306, 0.352]];   // it stands off the ear and comes in to the jaw
  for (let i = 0; i < P.count; i++) {
    const y = P.getY(i), k = Math.max(0, (0.0 - y) / 0.228), w = half * (y > 0.09 ? 1.25 : 1) * Math.sqrt(Math.max(0.1, 1 - k ** 3.2)), th = 2 * Math.PI * (a + (U.getX(i) * 2 - 1) * w); let j = 0; while (j < R.length - 2 && y > R[j + 1][0]) j++;
    const q = Math.min(1, Math.max(0, (y - R[j][0]) / (R[j + 1][0] - R[j][0]))); P.setXYZ(i, side * (R[j][1] + (R[j + 1][1] - R[j][1]) * q) * Math.cos(th), y, -(R[j][2] + (R[j + 1][2] - R[j][2]) * q) * Math.sin(th));
  }
  if (side < 0) { const I = g.index!; for (let t = 0; t < I.count; t += 3) { const x = I.getX(t); I.setX(t, I.getX(t + 1)); I.setX(t + 1, x); } } g.computeVertexNormals(); return g;
};
const shell = () => loft([[0.12, 0.319, 0.367, 0], [-0.12, 0.318, 0.36, 0], [-0.32, 0.29, 0.31, 0]], { segs: 14, arc: [0.4, 1.1] });
const balloon = () => loft([[1.3, 0.42, 0.06, 0.62], [1.15, 0.72, 0.17, 0.62], [0.3, 0.76, 0.2, 0.62], [-0.45, 0.64, 0.18, 0.62], [-0.62, 0.4, 0.06, 0.62]], { segs: 16, n: 3.2, capTop: true, capBot: true });
export const maskGeo = () => keep('mask', () => { const S = new Sew(false); S.solid(loft([[0.33, 0.24, 0.36, 0], [0.12, 0.3, 0.45, 0], [-0.2, 0.3, 0.45, 0], [-0.46, 0.2, 0.34, 0]], { segs: 10, arc: [0.07, 0.43], own: true }), headPlace(), boneId('head'), [1, 1, 1], 0.5, (u, v) => [u, v]); return S.done(); });
/** A bat up y from the knob at 0. */
const bat = (len: number, h: number, br: number, lod: number) => loft([[-0.005, 0.02, 0.02], [0.0, 0.058, 0.058], [0.035, 0.062, 0.062], [0.06, h * 1.15, h * 1.15], [0.12, h, h], [len * 0.4, h * 1.18, h * 1.18], [len * 0.56, h * 0.45 + br * 0.55, h * 0.45 + br * 0.55], [len * 0.72, br * 0.97, br * 0.97], [len * 0.95, br, br], [len * 0.985, br * 0.86, br * 0.86], [len, br * 0.4, br * 0.4]], { segs: lod ? 7 : 12, capTop: true, capBot: true });
/** A tube along points, wide `rx` along `side` and deep `rz` across it, closed at its end. `shade`: the colour's strength at each point. */
function tube(P: V3[], rx: number[], rz: number[], side: V3, segs: number, shade: number[]): THREE.BufferGeometry {
  const pos: number[] = [], col: number[] = [], idx: number[] = [], S = new THREE.Vector3(...side), t = new THREE.Vector3(), d = new THREE.Vector3(), x = new THREE.Vector3(), n = P.length;
  for (let r = 0; r < n; r++) { const a = P[Math.max(0, r - 1)], b = P[Math.min(n - 1, r + 1)]; t.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); x.copy(S).addScaledVector(t, -S.dot(t)).normalize(); d.crossVectors(x, t); for (let i = 0; i < segs; i++) { const q = i / segs * 2 * Math.PI, c = Math.cos(q) * rx[r], e = Math.sin(q) * rz[r]; pos.push(P[r][0] + x.x * c + d.x * e, P[r][1] + x.y * c + d.y * e, P[r][2] + x.z * c + d.z * e); const k = shade[r] * (1 - 0.35 * Math.abs(Math.cos(q)) ** 3); col.push(k, k, k); } }
  for (let r = 0; r < n - 1; r++) for (let i = 0; i < segs; i++) { const a = r * segs + i, b = r * segs + (i + 1) % segs, c = a + segs, e = b + segs; idx.push(a, c, b, b, c, e); }
  const ci = pos.length / 3; pos.push(...P[n - 1]); const k = shade[n - 1]; col.push(k, k, k); for (let i = 0; i < segs; i++) idx.push(ci, (n - 1) * segs + (i + 1) % segs, (n - 1) * segs + i);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** A hollow pad of leather in the palm's plane, open toward +z: a mitt, or the palm of a glove. Middle `cy` up, `rx` by `ry`. */
function pad(cy: number, rx: number, ry: number, t: number, bowl: number, rim: number, heel: number, lod: number): THREE.BufferGeometry {
  const A = lod ? 14 : 32, Rr = lod ? 3 : 7, pos: number[] = [], col: number[] = [], idx: number[] = [];
  for (const side of [0, 1]) for (let r = 0; r <= Rr; r++) for (let i = 0; i <= A; i++) {
    const a = (i / A) * 2 * Math.PI, k = r / Rr, low = smooth(-0.5, -1, Math.sin(a)) * heel, x = Math.cos(a) * rx * k * (1 - 0.35 * low), y = cy + Math.sin(a) * ry * k * (1 - 0.12 * low), curl = 0.3 * rx * (x / rx) ** 2 + 0.12 * ry * Math.max(0, (y - cy) / ry) ** 2;
    const z = side === 0 ? curl - bowl * (1 - k ** 2.4) + rim * Math.sin(Math.PI * Math.min(1, k)) * smooth(0.5, 0.85, k) : curl - t * 1.5 * Math.sqrt(Math.max(0, 1 - k * k)) - bowl * 0.55 * (1 - k * k), q = side ? 0.9 : (0.5 + 0.5 * smooth(0.25, 0.75, k)) * (1 - 0.35 * Math.exp(-(((k - 0.6) / 0.05) ** 2))) * (k > 0.7 && k < 0.95 && i % 2 ? 0.72 : 1);
    pos.push(x, y, z + 0.03); col.push(q, q, q);
  }
  const at = (s: number, r: number, i: number) => (s * (Rr + 1) + r) * (A + 1) + i;
  for (let r = 0; r < Rr; r++) for (let i = 0; i < A; i++) { idx.push(at(0, r, i), at(0, r + 1, i), at(0, r + 1, i + 1), at(0, r, i), at(0, r + 1, i + 1), at(0, r, i + 1)); idx.push(at(1, r, i), at(1, r + 1, i + 1), at(1, r + 1, i), at(1, r, i), at(1, r, i + 1), at(1, r + 1, i + 1)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** A glove, open toward +z, the fingers up +y and the thumb toward +x: a mitt is one pad; a fielder's glove four fingers, a
 *  thumb and the web between, which was a strap or nothing before the 1920s and a deep basket after the Second World War
 *  (uniforms.ts gearFor has the sizes). `split`: how far the fingers stand apart. */
function glove(L: number, w: number, t: number, split: number, mitt: boolean, lod: number): THREE.BufferGeometry[] {
  const n = lod ? 3 : 7, sg = lod ? 5 : 9, out: THREE.BufferGeometry[] = [], cuff = tube([[0, -0.17, -0.01], [0, -0.1, -0.01], [0, 0.02, 0], [0, 0.16, 0.01]], [0.13, 0.155, 0.19, 0.17], [0.115, 0.125, 0.13, 0.08], [1, 0, 0], sg + 1, [0.75, 1, 1, 0.9]);
  if (mitt) {
    // one thick roll of stuffing round the pocket, parted at the web
    const m = lod ? 14 : 40, P: V3[] = [], X: number[] = [], Z: number[] = [], C: number[] = [];
    for (let i = 0; i <= m; i++) { const a = 1.02 + (i / m) * (2 * Math.PI - 0.42), x = Math.cos(a) * w * 0.84, y = 0.5 * L + Math.sin(a) * 0.45 * L, end = smooth(0, 0.05, i / m) * smooth(1, 0.95, i / m), low = smooth(-0.4, -1, Math.sin(a)); P.push([x * (1 - 0.2 * low), y, 0.02 + 0.26 * w * (x / w) ** 2 + 0.1 * L * Math.max(0, Math.sin(a)) ** 2]); X.push(w * (0.17 + 0.05 * low) * (0.55 + 0.45 * end)); Z.push(t * (0.85 + 0.25 * low) * (0.55 + 0.45 * end)); C.push(i % 4 === 0 ? 0.78 : 1); }
    const web = tube([[0.42 * w, 0.72 * L, 0.05 * L], [0.56 * w, 0.9 * L, 0.1 * L], [0.62 * w, 0.97 * L, 0.13 * L]], [0.13 * w, 0.17 * w, 0.12 * w], [t * 0.25, t * 0.25, t * 0.2], [0.83, -0.55, 0], sg, [0.7, 0.85, 0.75]);
    return [tube(P, X, Z, [0, 0, 1], sg, C), pad(0.5 * L, 0.8 * w, 0.43 * L, t * 0.9, 0.55 * t, 0, 1, lod), web, cuff];
  }
  const curve = (a: V3, b: V3, up: number, wide: number, deep: number): [V3[], number[], number[], number[]] => { const P: V3[] = [], X: number[] = [], Z: number[] = [], C: number[] = []; for (let i = 0; i <= n; i++) { const k = i / n, end = Math.sqrt(Math.max(0.08, 1 - smooth(0.72, 1.02, k) ** 2)); P.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k + up * k * k]); X.push(wide * end); Z.push(deep * end * (1 - 0.25 * k)); C.push(0.72 + 0.28 * smooth(0, 0.35, k)); } return [P, X, Z, C]; };
  const top = [0.98, 1.0, 0.96, 0.86], wide = 0.235 * w * (1 - split);
  for (let f = 0; f < 4; f++) { const x0 = w * (0.36 - 0.31 * f), x1 = x0 * (1 + 0.35 + split) + 0.05 * w, [P, X, Z, C] = curve([x0, 0.36 * L, -0.02], [x1, top[f] * L, 0.02], 0.2 * L, wide, t * 0.62); out.push(tube(P, X, Z, [1, 0, 0], sg, C)); }
  { const [P, X, Z, C] = curve([0.5 * w, 0.12 * L, 0], [1.08 * w, 0.72 * L, 0.04], 0.17 * L, wide * 1.12, t * 0.66); out.push(tube(P, X, Z, [0.8, -0.5, 0.35], sg, C)); }
  out.push(pad(0.3 * L, 0.72 * w, 0.34 * L, t * 0.8, t * 0.35, t * 0.3, 1, lod), cuff);
  if (split < 0.24) {   // the web, from the thumb to the first finger
    const hi = split < 0.1 ? 0.93 : split < 0.15 ? 0.8 : 0.62, lo = 0.34, m = lod ? 2 : 6, pos: number[] = [], col: number[] = [], idx: number[] = [];
    for (const s of [0, 1]) for (let i = 0; i <= m; i++) for (let j = 0; j <= m; j++) { const k = i / m, q = j / m, y = lo + (hi - lo) * k, a: V3 = [w * (0.4 + 0.16 * k), y * L, 0.2 * L * k * k], b: V3 = [w * (0.72 + 0.32 * k), (y * 0.72 + 0.02) * L, 0.17 * L * k * k + 0.03], sag = -0.05 * L * Math.sin(Math.PI * q) * k; pos.push(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q + 0.05 * L * Math.sin(Math.PI * q) * k, a[2] + (b[2] - a[2]) * q + sag + (s ? -0.035 : 0.005)); const c = 0.8 * (i % 2 || !(j % 2) ? 1 : 0.6); col.push(c, c, c); }
    const at = (s: number, i: number, j: number) => s * (m + 1) ** 2 + i * (m + 1) + j; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { idx.push(at(0, i, j), at(0, i, j + 1), at(0, i + 1, j + 1), at(0, i, j), at(0, i + 1, j + 1), at(0, i + 1, j)); idx.push(at(1, i, j), at(1, i + 1, j + 1), at(1, i, j + 1), at(1, i, j), at(1, i + 1, j), at(1, i + 1, j + 1)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); out.push(g);
  }
  return out;
}

// ---- everything else he wears and carries --------------------------------------------------------------------
export interface GearOpts {
  heavy: number; skin: string; /** as in CutOpts */ open: number; v: number; /** an undershirt's long sleeves, or bare arms */ under: string | null; sleeve: number;
  /** an undershirt at the neck of his jersey, or the shirt in the opening of a coat */ tee: string | null; belt: string | null; shoe: string; /** the shoe's top: 1 over the ankle, 0 below it */ high: number; hands: string | null; /** how far each hand is closed */ shut: [number, number];
  bill: { color: string; len: number; back: boolean } | null; helmet: { color: string; flap: 0 | 1 | -1; shell: boolean; bill: number | null } | null;
  glove: { size: [number, number, number]; color: string; mitt: boolean; split: number; left: boolean } | null;
  bat: { len: number; handle: number; barrel: number; color: string; left: boolean } | null; balloon: boolean;
}
const rgb = (c: string): RGB => { const k = new THREE.Color(c); return [k.r, k.g, k.b]; };
/** Leather: its picked color, less rich and lighter where it is worn. */
const hide = (c: string): RGB => rgb(c).map((v, i) => v * 0.95 + [0.055, 0.036, 0.02][i]) as RGB;
export function gearGeo(o: GearOpts, lod: number): THREE.BufferGeometry {
  const S = new Sew(true), no = (): [number, number] => [0, 0], R = bodyRest(o.heavy).j, skin = rgb(o.skin), joint = (b: string): V3 => { const i = boneId(b) * 3; return [R[i], R[i + 1], R[i + 2]]; };
  const lit = (x: Bit, ao: (i: number) => number): Bit => ({ ...x, ao: x.far.map((_, i) => ao(i)) });   // the shade was worked out under whole sleeves and trousers; here it is by what covers him this season
  { const t0 = piece('throat', lod, o.heavy), NECK = opening(o), t = cut(t0, i => neck(t0, i, NECK), 0.05); t.rim = []; const up = skirted(lit(t, i => 0.5 + 0.5 * smooth(1.85, 2.1, t.p[i * 3 + 1])), y => y > 2.2, 0.07); S.bit(up, no, skin, 0.6);
    if (o.tee) { // an undershirt: one smooth piece from under the jersey's opening in to its own neckband (headGeo leaves the neck off beneath it)
      const n = lod ? 18 : 40, c = rgb(o.tee), at = (k: number): Hole => ({ a: NECK.a + (CREW.a - NECK.a) * k, front: NECK.front + (CREW.front - NECK.front) * k, back: NECK.back + (CREW.back - NECK.back) * k, v: NECK.v + (CREW.v - NECK.v) * k });
      const rows = [hem(t0, NECK, 0.03, 0.018, n), hem(t0, at(0.33), 0.03, 0.03, n), hem(t0, at(0.66), 0.035, 0.032, n), hem(t0, CREW, 0.062, 0.032, n), hem(t0, CREW, 0.052, 0.046, n), hem(t0, CREW, 0.024, 0.054, n), hem(t0, CREW, 0, 0.042, n), hem(t0, CREW, -0.012, -0.03, n)];
      S.bit(band(rows.reverse(), rows.map(() => t0), [0.4, 0.85, 1, 0.9, 0.8, 0.8, 0.7, 0.45]), no, c, 0.95);
    }
  }
  if (o.belt) S.bit(push(copy(piece('belt', lod, o.heavy)), () => -0.012), no, rgb(o.belt), 0.5);
  const low = sole() + 0.44 + 0.34 * o.high;
  for (const [k, c] of [[0, 'L'], [1, 'R']] as const) {
    const s = piece('shoe' + c, lod, o.heavy), t = cut(s, i => s.p[i * 3 + 1], low); S.bit(lit(t, i => Math.max(0.55, t.ao[i])), no, rgb(o.shoe), 0.42);
    // the arm and hand are one, and are cut where a sleeve, an undershirt or a batting glove ends
    const gloved = o.glove && o.glove.left === (c === 'L'), long = o.sleeve >= 1.95, from = long ? 1.8 : Math.max(-0.5, o.sleeve - 0.16), wrist = 1.9, clean = (x: Bit) => { x.rim = []; return x; };
    const h = piece('hand' + c, lod, o.heavy, o.shut[k]), whole = lit(join(piece('arm' + c, lod, o.heavy), h), i => 1);
    whole.ao = whole.far.map((f, i) => { const n = whole.far.length - h.far.length, hand = i >= n ? Math.max(0.45, h.ao[i - n]) : 1; return (0.35 + 0.65 * smooth(o.sleeve - 0.04, o.sleeve + 0.22, f)) * (1 - (1 - hand) * smooth(1.95, 2.2, f)); });
    const upTo = gloved ? cut(whole, i => whole.far[i], 2.08) : whole, part = (lo: number, hi: number) => { const x = clean(cut(upTo, i => -upTo.far[i], -lo)); return hi > 3 ? x : cut(x, i => x.far[i], hi); };
    if (o.under && !long) { const u0 = part(from, wrist), u = push(copy(u0), () => 0.014); u.rim = u0.rim; S.bit(u, no, rgb(o.under), 0.95); }
    const bareFrom = o.under && !long ? wrist - 0.06 : from;
    if (o.hands && !gloved) { const cuff = Math.max(1.86, bareFrom), g0 = part(cuff, 9), g = push(copy(g0), () => 0.006); if (bareFrom < cuff) S.bit(clean(part(bareFrom, cuff + 0.03)), no, skin, 0.6); S.bit(g, no, rgb(o.hands), 0.7); }
    else S.bit(clean(part(bareFrom, 9)), no, skin, 0.6);
  }
  const head = headPlace(), hb = boneId('head'), T = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
  if (o.bill) S.solid(bill(o.bill.len, lod), (o.bill.back ? head.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI)) : head.clone()).multiply(T(0, 0.172, 0.03)), hb, rgb(o.bill.color), 0.9);
  if (o.helmet) { const c = rgb(o.helmet.color); S.solid(crown(3, lod), head, hb, c, 0.24); if (o.helmet.shell) S.solid(shell(), head, hb, c, 0.24); if (o.helmet.flap) S.solid(flap(o.helmet.flap), head, hb, c, 0.24); if (o.helmet.bill !== null) S.solid(bill(o.helmet.bill, lod), head.clone().multiply(T(0, 0.14, 0.055)), hb, c, 0.24); }
  /** A hand's own directions: across the palm toward the thumb, along the fingers, and out of the palm. */
  const hand = (left: boolean) => { const p = palmOf(left), j = joint(left ? 'handL' : 'handR'), v = (a: V3) => new THREE.Vector3(...a); return { m: new THREE.Matrix4().makeBasis(v(p.across), v(p.finger), v(p.palm)).setPosition(v(j)), p, j }; };
  if (o.glove) { const [L, w, t] = o.glove.size, h = hand(o.glove.left); for (const p of glove(L, w, t, o.glove.split, o.glove.mitt, lod)) S.solid(p, h.m, boneId(o.glove.left ? 'handL' : 'handR'), hide(o.glove.color), 0.6); }
  if (o.bat) { const h = hand(o.bat.left), y = new THREE.Vector3(...h.p.across), z = new THREE.Vector3(...h.p.palm), x = new THREE.Vector3().crossVectors(y, z), at = new THREE.Vector3(...h.j).add(new THREE.Vector3(...h.p.grip)).addScaledVector(y, -0.24); S.solid(bat(o.bat.len, o.bat.handle, o.bat.barrel, lod), new THREE.Matrix4().makeBasis(x, y, z).setPosition(at), BAT, rgb(o.bat.color), 0.4); }
  if (o.balloon) S.solid(balloon(), T(0, 0.8, 0.05).multiply(new THREE.Matrix4().makeScale(0.95, 0.88, 0.95)), boneId('chest'), rgb('#4a4334'), 0.85);
  return S.done();
}
/** A bat lying loose, along x with its middle at 0. */
export const looseBat = (len: number, h: number, br: number) => keep(`bat${len}|${h}|${br}`, () => { const g = bat(len, h, br, 1); g.translate(0, -len / 2, 0); g.rotateZ(-Math.PI / 2); return g; });
