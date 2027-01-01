// The people seen close: real bodies, faces, clothes and hair, drawn as skinned instances.
//
// The figures are MakeHuman's (CC0; README.md), shaped, dressed, posed and thinned by scripts/people/build.py into
// public/data/people: people.bin (shapes, weights and poses), color.webp and normal.webp (one atlas for everything). A
// person is three pieces on one skeleton: an outfit, a head with its hair, and perhaps a hat. The pictures hold only the
// detail of a cloth, a skin or a head of hair about its mean; the colour is each person's own, from the era's palette
// (seating.ts), so the detailed figure wears what the plain one in the same seat wore.
//
// Nothing here is needed for the first picture. Until the files arrive, or if they never do, the plain figures (people.ts)
// stand in for these everywhere.
import * as THREE from 'three';
import { fanKit } from './fanKit';
import { moves } from './sunmap';

type Sex = 'm' | 'f';
interface Lod { v: number; t: number; pos: number; nrm: number; uv: number; bone: number; wgt: number; reg: number; ao: number; idx: number }
interface Marks { eye: number[]; lip: number[]; chin: number[]; corner: number[]; top: number }
interface Head { bones: string[]; faces: Record<string, Marks>; sexes: Record<Sex, { poses: string[]; at: number; joints: Record<string, number[]> }>; pieces: Record<string, Lod[]> }
interface Data { head: Head; buf: ArrayBuffer; base: number; bones: THREE.DataTexture; row: Record<Sex, number>; pose: Record<string, number>; color: THREE.Texture; normal: THREE.Texture }
let data: Data | null = null, asked: Promise<boolean> | null = null;
const waiting: (() => void)[] = [];

/** The regions a vertex can belong to (build.py). */
const CLOTH = 0, SKIN = 1, HAT = 2, PANTS = 3, HAIR = 4, ABS = 5, CUP = 6, SHOE = 7, BAND = 8;
export const humansReady = () => !!data;
/** Called once the figures are in (at once if they are already). */
export function onHumans(f: () => void) { if (data) f(); else waiting.push(f); }
/** Fetch the figures, once. Resolves to whether they are in. `small`: phones take the pictures at half size. */
export function loadHumans(small = false): Promise<boolean> {
  return asked ??= (async () => {
    try {
      if (typeof DecompressionStream === 'undefined') return false;
      const at = 'public/data/people/', get = async (f: string) => { const r = await fetch(at + f, { signal: AbortSignal.timeout?.(60000) }); if (!r.ok) throw new Error(f + ': ' + r.status); return r; };
      const pic = async (f: string, srgb: boolean) => {
        const b = await (await get(f)).blob(), full = await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
        const im = small ? await createImageBitmap(full, { resizeWidth: full.width / 2, resizeHeight: full.height / 2, premultiplyAlpha: 'none', resizeQuality: 'high' }) : full;
        const t = new THREE.Texture(im as unknown as HTMLImageElement); t.flipY = false; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = small ? 2 : 4; t.needsUpdate = true; return t;
      };
      const [raw, color, normal] = await Promise.all([get('people.bin').then(r => new Response(r.body!.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), pic('color.webp', true), pic('normal.webp', false)]);
      const n = new DataView(raw).getUint32(4, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 8, n))) as Head, base = 8 + n;
      const made = head.sexes.m.poses, names = [...made, ...LADEN], W = head.bones.length * 3, H = names.length * 2, px = new Float32Array(W * H * 4), row = { m: 0, f: names.length };
      for (const s of ['m', 'f'] as Sex[]) { const t = new Float32Array(raw, base + head.sexes[s].at, W * made.length * 4), at = row[s] * W * 4; px.set(t, at); px.set(laden(head, s, t, W * 4), at + t.length); }
      const bones = new THREE.DataTexture(px, W, H, THREE.RGBAFormat, THREE.FloatType); bones.minFilter = bones.magFilter = THREE.NearestFilter; bones.needsUpdate = true;
      data = { head, buf: raw, base, bones, row, pose: Object.fromEntries(names.map((k, i) => [k, i])), color, normal };
      for (const f of waiting.splice(0)) f();
      return true;
    } catch (e) { console.info('detailed figures not loaded; the plain ones stay', e); return false; }
  })();
}

// ---- poses with a load ------------------------------------------------------------------------
/** A vendor's poses (vendors.ts), worked out from the ones in the file: standing with a tray held at the waist, holding something
 *  out to one side, holding it up; and the walk with the tray, whose legs are the walk's own. */
const LADEN = ['carry', 'offer', 'call', 'sell', 'hail', ...Array.from({ length: 16 }, (_, i) => 'carry' + String(i).padStart(2, '0'))];
type V3 = [number, number, number];
/** An arm: where the wrist goes, which way the elbow points, the fingers, and the palm. As scripts/people/pose.py has them. */
type Arm = [V3, V3, V3, V3];
const HOLD: Arm = [[0.70, 0.50, 0.86], [0.9, -0.55, -0.35], [-0.18, 0.12, 0.98], [-1, 0.05, 0]], flipX = (a: Arm) => a.map(v => [-v[0], v[1], v[2]]) as Arm;
const OUT: Arm = [[-1.25, 1.22, 1.12], [-0.5, -0.85, -0.2], [-0.62, 0.22, 0.75], [0.1, 0.95, -0.2]], UP: Arm = [[-0.98, 2.62, 0.62], [-0.9, -0.3, 0.1], [-0.05, 0.98, 0.18], [0.35, -0.1, 0.93]];
function laden(head: Head, s: Sex, t: Float32Array, W: number): Float32Array {
  const J = head.sexes[s].joints as Record<string, V3>, B = head.bones, P = head.sexes[s].poses, out = new Float32Array(LADEN.length * W), k = s === 'f' ? 0.93 : 1;
  const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a: V3) => Math.sqrt(dot(a, a)), mul = (a: V3, x: number): V3 => [a[0] * x, a[1] * x, a[2] * x], add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], u = (a: V3) => mul(a, 1 / (len(a) || 1)), cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const axes = (d: V3, h: V3): V3[] => { d = u(d); h = u(sub(h, mul(d, dot(h, d)))); return [d, h, cross(d, h)]; };
  /** The turn that takes one direction and one side of it to another: rows of a 3 x 3 matrix. */
  const turn = (d0: V3, h0: V3, d1: V3, h1: V3): V3[] => { const a = axes(d0, h0), b = axes(d1, h1); return [0, 1, 2].map(r => [0, 1, 2].map(c => b[0][r] * a[0][c] + b[1][r] * a[1][c] + b[2][r] * a[2][c]) as V3); };
  LADEN.forEach((name, n) => {
    const from = P.indexOf(name.length === 7 ? name.replace('carry', 'walk') : 'stand') * W, M = out.subarray(n * W, (n + 1) * W); M.set(t.subarray(from, from + W));
    for (const side of ['L', 'R'] as const) {
      if (side === 'L' && (name === 'sell' || name === 'hail')) continue; // a seller on the street, no tray: his left arm hangs
      const arm: Arm = side === 'L' ? HOLD : name === 'offer' || name === 'sell' ? OUT : name === 'call' || name === 'hail' ? UP : flipX(HOLD), [wr, pole, fd, pn] = arm, a = J['uarm' + side], f = J['farm' + side], h = J['hand' + side], c = B.indexOf('clav' + side) * 12;
      const S = [0, 1, 2].map(r => M[c + r * 4] * a[0] + M[c + r * 4 + 1] * a[1] + M[c + r * 4 + 2] * a[2] + M[c + r * 4 + 3]) as V3, l1 = len(sub(f, a)), l2 = len(sub(h, f));
      let d = sub(mul(wr, k), S); const D = Math.min(Math.max(len(d), Math.abs(l1 - l2) + 0.01), (l1 + l2) * 0.9985); d = u(d); const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), q = u(sub(pole, mul(d, dot(pole, d))));
      const E = add(add(S, mul(d, x)), mul(q, Math.sqrt(Math.max(0, l1 * l1 - x * x)))), H = add(S, mul(d, D)), n0 = cross(sub(f, a), sub(h, f)), n1 = cross(sub(E, S), sub(H, E));
      const palm = mul(cross(sub(J['f' + side], h), sub(J['i' + side], J['p' + side])), side === 'L' ? 1 : -1);
      for (const [bone, R, at, to] of [['uarm', turn(sub(f, a), n0, sub(E, S), n1), a, S], ['farm', turn(sub(h, f), n0, sub(H, E), n1), f, E], ['hand', turn(sub(J['f' + side], h), palm, fd, pn), h, H]] as [string, V3[], V3, V3][]) {
        const o = B.indexOf(bone + side) * 12; for (let r = 0; r < 3; r++) { for (let j = 0; j < 3; j++) M[o + r * 4 + j] = R[r][j]; M[o + r * 4 + 3] = to[r] - dot(R[r], at); }
      }
    }
  });
  return out;
}

// ---- shapes -----------------------------------------------------------------------------------
const shapes = new Map<string, Record<string, THREE.BufferAttribute> & { index: THREE.BufferAttribute }>();
/** The scalp under a head of hair pokes through it in places, and shows through its gaps: bare patches on the back of the head. Marks
 *  that skin with a shade of 0, which no other skin keeps, for the picture to give it the colour of the hair. */
function scalp(pos: Float32Array, nrm: Int8Array, reg: Uint8Array, wgt: Uint8Array, lod: number) {
  const hair: number[] = []; let lo = 1e9, hi = -1e9; for (let i = 0; i < reg.length; i++) { if (reg[i] === HAIR) hair.push(i); else if (reg[i] === SKIN) { lo = Math.min(lo, pos[i * 3 + 1]); hi = Math.max(hi, pos[i * 3 + 1]); } }
  const wide = lod ? 0.15 : 0.1;
  for (let i = 0; i < reg.length; i++) {
    if (reg[i] !== SKIN) continue; const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], nx = nrm[i * 4] / 127, ny = nrm[i * 4 + 1] / 127, nz = nrm[i * 4 + 2] / 127, k = Math.min(1, Math.max(0, (z - 0.05) / 0.3)); let under = false;
    if (y > lo + (hi - lo) * (0.33 + 0.42 * k * k * (3 - 2 * k))) for (const h of hair) { // over the nape behind, over the hairline in front
      const dx = pos[h * 3] - x, dy = pos[h * 3 + 1] - y, dz = pos[h * 3 + 2] - z, out = dx * nx + dy * ny + dz * nz; if (out > -0.06 && out < 0.3 && dx * dx + dy * dy + dz * dz - out * out < wide * wide) { under = true; break; }
    }
    wgt[i * 4 + 3] = under ? 0 : Math.max(wgt[i * 4 + 3], 34);
  }
}
/** One piece's vertex buffers, shared by every pool that draws it. */
function shape(piece: string, lod: number) {
  const key = piece + '|' + lod, hit = shapes.get(key); if (hit) return hit;
  const d = data!, L = d.head.pieces[piece][lod], at = (o: number) => d.base + o, P = new Uint16Array(d.buf, at(L.pos), L.v * 3), pos = new Float32Array(L.v * 3);
  for (let i = 0; i < pos.length; i++) pos[i] = P[i] / 65535 * 16 - 8;
  const b3 = new Uint8Array(d.buf, at(L.bone), L.v * 3), w3 = new Uint8Array(d.buf, at(L.wgt), L.v * 3), reg = new Uint8Array(d.buf, at(L.reg), L.v), ao = new Uint8Array(d.buf, at(L.ao), L.v), bone = new Uint8Array(L.v * 4), wgt = new Uint8Array(L.v * 4);
  for (let i = 0; i < L.v; i++) { for (let k = 0; k < 3; k++) { bone[i * 4 + k] = b3[i * 3 + k]; wgt[i * 4 + k] = w3[i * 3 + k]; } bone[i * 4 + 3] = reg[i]; wgt[i * 4 + 3] = ao[i]; }
  const N = new Int8Array(d.buf, at(L.nrm), L.v * 3), nrm = new Int8Array(L.v * 4); for (let i = 0; i < L.v; i++) for (let k = 0; k < 3; k++) nrm[i * 4 + k] = N[i * 3 + k];
  if (piece.startsWith('head.')) scalp(pos, nrm, reg, wgt, lod); else for (let i = 0; i < L.v; i++) if (reg[i] === SKIN) wgt[i * 4 + 3] = Math.max(wgt[i * 4 + 3], 34); // a shade of 0 is the scalp's alone
  // trousers draw in under a shirt that hangs over them: thinned, the two would cross at the hem
  if (piece.startsWith('body.') && piece !== 'body.fSkirt') { let hem = 9; for (let i = 0; i < L.v; i++) if (reg[i] === 0) hem = Math.min(hem, pos[i * 3 + 1]);
    for (let i = 0; i < L.v; i++) if (reg[i] === PANTS) { const k = 0.07 * THREE.MathUtils.smoothstep(pos[i * 3 + 1], hem - 0.02, hem + 0.12); pos[i * 3] -= nrm[i * 4] / 127 * k; pos[i * 3 + 2] -= nrm[i * 4 + 2] / 127 * k; } }
  // the pictures are not flipped (an ImageBitmap cannot be), so v runs down
  const U = new Uint16Array(d.buf, at(L.uv), L.v * 2), uv = new Uint16Array(L.v * 2); for (let i = 0; i < L.v; i++) { uv[i * 2] = U[i * 2]; uv[i * 2 + 1] = 65535 - U[i * 2 + 1]; }
  const s = { position: new THREE.BufferAttribute(pos, 3), normal: new THREE.BufferAttribute(nrm, 4, true), uv: new THREE.BufferAttribute(uv, 2, true), aBone: new THREE.BufferAttribute(bone, 4), aWgt: new THREE.BufferAttribute(wgt, 4, true), index: new THREE.BufferAttribute(new Uint16Array(d.buf, at(L.idx), L.t * 3), 1) };
  shapes.set(key, s as never); return s as never as Record<string, THREE.BufferAttribute> & { index: THREE.BufferAttribute };
}
/** For the players (players.ts): one piece's arrays, without the regions named. */
export function rawPiece(piece: string, lod: number) { return data && data.head.pieces[piece] ? { s: shape(piece, lod), joints: data.head.sexes[piece.split('.')[1][0] as Sex].joints, face: data.head.faces[piece.split('.')[1]] as Marks | undefined, color: data.color } : null; }

// ---- drawing ----------------------------------------------------------------------------------
/** The clocks the crowd and the walkers go by (seating.ts). */
export interface Clocks { t: { value: number }; pitch: { value: number }; cheer: { value: number }; walk: { value: number }; song: { value: THREE.Vector2 }; wave: { value: THREE.Vector4 } }
/** How far a spectator has taken up the song (flag up, swaying), for the shaders of everybody who sings (here, seating.ts, win.ts). */
export const SONG_UP = `uniform vec2 uSong; uniform vec4 uWave; uniform vec3 uViewer;
/** The share of the cheer that brings someone to their feet: none within 16 ft of the visitor, who would see a row of backs and arms
 *  and no field (they clap in their seats instead), all of it from 34 ft. */
float cheerUp(float c) {
#ifdef USE_INSTANCING
  return c * smoothstep(16.0, 34.0, distance((modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz, uViewer));
#else
  return c;
#endif
}
float songUp() {
#ifdef USE_INSTANCING
  vec4 w = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); vec2 d = w.xz - uWave.xy; return uSong.x * (1.0 - smoothstep(10.0, 55.0, dot(d, uWave.zw)) * (1.0 - smoothstep(220.0, 320.0, length(d))));
#else
  return uSong.x;
#endif
}`;

export type Mode = 'seat' | 'walk';
const mats = new Map<Mode, { look: THREE.MeshStandardMaterial; depth: THREE.MeshDepthMaterial }>();
function vertexHead(mode: Mode): string {
  const d = data!, id = (k: string) => String(d.pose[k]), jm = d.head.sexes.m.joints, jf = d.head.sexes.f.joints, f = (x: number) => x.toFixed(4);
  return `
uniform highp sampler2D uBones; uniform float uT, uP, uCheer, uWalk; ${SONG_UP}
attribute vec4 aBone, aWgt; attribute vec4 iPose; ${mode === 'walk' ? 'attribute vec3 iGait;' : ''}
vec4 hA, hB, hC;
void row(float r, float k, float up, float fore) {
  if (k <= 0.001) return;
  for (int i = 0; i < 3; i++) {
    float w = aWgt[i] * k; if (w <= 0.0) continue; int x = int(aBone[i] + 0.5) * 3, y = int(r + 0.5);
    hA += w * texelFetch(uBones, ivec2(x, y), 0); hB += w * texelFetch(uBones, ivec2(x + 1, y), 0); hC += w * texelFetch(uBones, ivec2(x + 2, y), 0);
  }
  hB.w += up * k; hC.w += fore * k;
}
/** Sets the three rows of this vertex's matrix; turns the head in the resting figure first. */
void human(inout vec3 p, inout vec3 n) {
  hA = hB = hC = vec4(0.0);
  float fl = mod(iPose.z, 8.0), base = floor(iPose.z / 8.0), sd = fract(iPose.w), s2 = fract(sd * 7.31 + 0.27), s3 = fract(sd * 13.7 + 0.61), reg = aBone.w;
  vec3 J = base < 0.5 ? vec3(${f(jm.head[1])}, ${f(jm.head[2])}, ${f(jm.hat[0])}) : vec3(${f(jf.head[1])}, ${f(jf.head[2])}, ${f(jf.hat[0])});
  // hair goes up under a hat
  if (reg > ${HAIR - 0.5} && reg < ${HAIR + 0.5} && mod(fl, 2.0) > 0.5) { float over = max(smoothstep(-0.03, 0.10, p.y - J.z + 0.30 * (0.1 - p.z)), smoothstep(0.12, 0.2, p.z) * smoothstep(-0.32, -0.2, p.y - J.z)); vec3 c = vec3(0.0, J.z - 0.05, ${f(jm.hat[1])}); p = mix(p, c + (p - c) * vec3(0.78, 0.70, 0.76), over); }
  float hw = 0.0; for (int i = 0; i < 3; i++) { float b = aBone[i]; hw += b > 3.5 && b < 4.5 ? aWgt[i] : b > 2.5 && b < 3.5 ? aWgt[i] * 0.4 : 0.0; }
  ${mode === 'seat' ? `
  float cW = 0.62831853, watch = smoothstep(3.2, 4.6, uP) * (1.0 - smoothstep(5.0, 6.8, uP));
  float yaw = (0.55 * (s2 - 0.5) + 0.42 * sin(cW * (1.0 + floor(s3 * 2.0)) * uT + sd * 6.2831853) * step(0.35, s2) + (sd < 0.5 ? 0.85 : -0.85) * step(0.7, s3) * smoothstep(0.25, 0.75, sin(cW * uT + s2 * 6.2831853))) * (1.0 - 0.8 * watch), nod = 0.06 * sin(cW * 2.0 * uT + s3 * 6.2831853) + 0.10 * (s3 - 0.35);` : `
  float yaw = 0.34 * (s2 - 0.5) + 0.22 * sin(uWalk * (0.23 + 0.2 * s2) + sd * 6.2831853), nod = 0.05 + 0.10 * (s3 - 0.3);`}
  if (hw > 0.0) {
    float a = yaw * hw, c = cos(a), s = sin(a), b = nod * hw, cb = cos(b), sb = sin(b); vec3 q = p - vec3(0.0, J.x, J.y);
    q.yz = vec2(cb * q.y - sb * q.z, sb * q.y + cb * q.z); n.yz = vec2(cb * n.y - sb * n.z, sb * n.y + cb * n.z);
    q.xz = vec2(c * q.x + s * q.z, c * q.z - s * q.x); n.xz = vec2(c * n.x + s * n.z, c * n.z - s * n.x); p = q + vec3(0.0, J.x, J.y);
  }
  float o = base * ${d.row.f}.0;
  ${mode === 'walk' ? `
  // two poses given: somebody carrying a load (vendors.ts), whose arms do not swing and whose steps are given, not timed; iGait.y goes from one pose to the other
  bool full = iPose.y != iPose.x; float w = clamp(iGait.z / 0.42, 0.0, 1.0), fr = fract((full ? iGait.x : iGait.x + uWalk * iGait.y) / 6.2831853) * 16.0, a0 = floor(fr), a1 = mod(a0 + 1.0, 16.0), k = fr - a0, wk = o + (full ? ${id('carry00')}.0 : ${id('walk00')}.0), to = full ? iGait.y : 0.0;
  row(wk + a0, w * (1.0 - k), 0.0, 0.0); row(wk + a1, w * k, 0.0, 0.0); row(o + iPose.x, (1.0 - w) * (1.0 - to), 0.0, 0.0); row(o + iPose.y, (1.0 - w) * to, 0.0, 0.0);
  bool cup = false;` : `
  bool cup = iPose.x == ${id('drink')}.0 || iPose.x == ${id('sip')}.0 || iPose.x == ${id('standDrink')}.0, seated = iPose.x < ${id('stand')}.0 - 0.5;
  float kAB = iPose.y == iPose.x ? 0.0 : smoothstep(0.35, 0.8, sin(cW * uT + sd * 6.2831853));
  float up = seated ? smoothstep(0.0, 0.10, sd - (1.0 - 0.85 * cheerUp(uCheer))) * smoothstep(0.0, 0.3, cheerUp(uCheer)) : 0.0;
  // singing after a win: nearly all on their feet, some with their arms up, all swaying to the beat; a few hold a W flag up by its corners (win.ts)
  bool hold = iPose.w > 1.5; float song = (hold ? 1.0 : step(sd, 0.96)) * smoothstep(sd * 0.7, sd * 0.7 + 0.3, songUp()), bt = 3.14159265 * uSong.y + 0.9 * (s2 - 0.5); if (seated) up = max(up, song);
  float clap = (cup ? 0.0 : step(0.62, s2) * smoothstep(5.0, 5.5, uP) * (1.0 - smoothstep(6.9, 7.7, uP))); clap = max(clap, cup ? 0.0 : step(0.4, s2) * smoothstep(0.1, 0.35, uCheer)) * (1.0 - up); if (iPose.w < 0.0) clap = 0.0;
  float beat = 0.5 + 0.5 * sin(uT * cW * (24.0 + floor(sd * 5.0) * 2.0) + sd * 40.0), rest = (1.0 - clap) * (1.0 - up);
  row(o + iPose.x, rest * (1.0 - kAB), 0.0, 0.0); row(o + iPose.y, rest * kAB, 0.0, 0.0);
  float c0 = seated ? ${id('clap')}.0 : ${id('applaud')}.0, c1 = seated ? ${id('clap2')}.0 : ${id('applaud')}.0;
  row(o + c0, clap * beat, 0.0, 0.0); row(o + c1, clap * (1.0 - beat), 0.0, 0.0);
  float s0 = cup ? ${id('standDrink')}.0 : s3 < 0.62 ? ${id('cheer')}.0 : s3 < 0.82 ? ${id('cheer1')}.0 : ${id('applaud')}.0, s1 = cup ? ${id('stand')}.0 : s3 < 0.62 ? ${id('cheer1')}.0 : s3 < 0.82 ? ${id('cheer')}.0 : ${id('stand')}.0, pump = 0.32 * (0.5 + 0.5 * sin(uT * cW * 14.0 + sd * 40.0));
  if (song > 0.0 && !cup) { bool arms = s3 < 0.4; s0 = arms ? ${id('cheer')}.0 : ${id('applaud')}.0; s1 = arms ? ${id('cheer1')}.0 : ${id('stand')}.0; pump = arms ? 0.5 + 0.5 * sin(bt) : 0.86; if (hold) { s0 = ${id('hold')}.0; s1 = ${id('hold1')}.0; pump = 0.5 + 0.5 * sin(bt); } }
  row(o + s0, up * (1.0 - pump), 1.645, 0.62); row(o + s1, up * pump, 1.645, 0.62);`}
  if (reg > ${CUP - 0.5} && reg < ${CUP + 0.5} && !cup) { hA = hB = hC = vec4(0.0); }
  n = vec3(dot(hA.xyz, n), dot(hB.xyz, n), dot(hC.xyz, n)); vec4 v = vec4(p, 1.0); p = vec3(dot(hA, v), dot(hB, v), dot(hC, v));
  ${mode === 'seat' ? `
  // breathing and shifting in the seat, on whole-number multiples of the loop's 0.1 Hz; everyone leans in as the pitch comes
  float cK = clamp(p.y / 2.7, 0.0, 1.0); p.x += cK * 0.05 * sin(cW * (1.0 + floor(sd * 3.0)) * uT + sd * 6.2831853); p.z += cK * (0.03 * sin(cW * (2.0 + floor(s2 * 3.0)) * uT + s2 * 6.2831853) + (seated ? 0.14 * smoothstep(3.6, 4.6, uP) * (1.0 - smoothstep(5.3, 6.6, uP)) : 0.0));
  // on their feet, the weight goes over onto one leg, stays there a while, and goes back
  if (!seated) { float sh = sin(cW * (1.0 + step(0.5, s2)) * uT + s3 * 6.2831853); sh = clamp(1.8 * sh, -1.0, 1.0); sh *= 1.5 - 0.5 * sh * sh; float leg = clamp((p.y + 2.9) / 3.0, 0.0, 1.0); p.x += (0.13 * leg - 0.07 * cK) * sh * rest; p.y -= 0.03 * leg * abs(sh) * rest; }
  p.x += song * 0.34 * smoothstep(-1.4, 4.4, p.y) * sin(bt); p.y += song * 0.09 * abs(sin(bt));` : `
  // standing about on the street: breath, and the weight going from one leg to the other
  { float st = 1.0 - w, sh = clamp(1.8 * sin(uWalk * (0.24 + 0.2 * s2) + sd * 6.2831853), -1.0, 1.0); sh *= 1.5 - 0.5 * sh * sh; float leg = clamp((p.y + 2.9) / 3.0, 0.0, 1.0), top = clamp(p.y / 2.7, 0.0, 1.0);
    p.x += st * ((0.14 * leg - 0.08 * top) * sh + 0.02 * top * sin(uWalk * 0.9 + s3 * 6.2831853)); p.y -= st * 0.03 * leg * abs(sh); p.z += st * top * 0.03 * sin(uWalk * 1.4 + s2 * 6.2831853); }`}
}
`;
}
/** The material the figures are drawn with, and the one for their shadows. */
function materials(mode: Mode, c: Clocks) {
  const hit = mats.get(mode); if (hit) return hit;
  const d = data!, vh = vertexHead(mode), uni = (sh: THREE.WebGLProgramParametersWithUniforms) => { sh.uniforms.uBones = { value: d.bones }; sh.uniforms.uT = c.t; sh.uniforms.uP = c.pitch; sh.uniforms.uCheer = c.cheer; sh.uniforms.uWalk = c.walk; sh.uniforms.uSong = c.song; sh.uniforms.uWave = c.wave; sh.uniforms.uViewer = { value: viewer }; };
  const look = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, map: d.color, normalMap: d.normal, side: THREE.DoubleSide, alphaTest: 0.42, normalScale: new THREE.Vector2(0.9, 0.9) });
  const kit = mode === 'seat' ? fanKit() : null, smock = mode === 'walk';
  look.onBeforeCompile = sh => {
    uni(sh); if (kit) sh.uniforms.uKit = { value: kit };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 iA, iB, iC;\nvarying vec4 vTint; varying vec4 vHu; varying vec3 vMop;\n' + (kit || smock ? 'varying vec4 vKit;' : '') + vh)
      .replace('#include <beginnormal_vertex>', `
        vec3 hp = position, objectNormal = normal; float reg = aBone.w, fl0 = mod(iPose.z, 8.0), sd0 = fract(iPose.w);
        ${kit ? `vKit = vec4(position.x / 1.42 + 0.5, (2.16 - position.y) / 1.86, normal.z, 0.0); { float ks = fract(dot(instanceMatrix[3].xz, vec2(0.75487766, 0.56984029))), kw = fract(ks * 13.7); // who wears which: as fanKit.ts dressFans
          if (reg < 0.5 && mod(floor(fl0 / 2.0), 2.0) > 0.5 && kw < 0.36) vKit.w = (abs(position.x) > 0.78 ? 2.0 : 1.0) + 4.0 * (floor(ks * 4.0) + (kw < 0.21 ? 0.0 : 4.0)); }` : ''}
        ${smock ? `vKit = vec4(position.xy, normal.z, 0.0); if (iPose.w > 3.5 && reg < 0.5) vKit.w = 1.0;` : ''}
        if (reg > ${SKIN - 0.5} && reg < ${SKIN + 0.5} && aWgt.w < 0.02) hp -= normal * 0.045; // the scalp, tucked in under the hair
        human(hp, objectNormal);
        // the palette's light skins are screen colours, brighter than any skin is: down to what skin reflects, a little warmer
        float sl = dot(iB, vec3(0.2126, 0.7152, 0.0722)); vec3 skin = iB * mix(vec3(1.0), vec3(0.74, 0.69, 0.65), smoothstep(0.10, 0.50, sl));
        // the tint: pictures are stored at half strength, so a tint is doubled; what is shown as painted has a tint of one
        float early = floor(fl0 / 4.0), sh1 = fract(sd0 * 31.7);
        vec3 shoe = early > 0.5 ? mix(vec3(0.030, 0.018, 0.012), vec3(0.11, 0.045, 0.02), sh1) : sh1 < 0.42 ? vec3(0.55, 0.55, 0.53) : sh1 < 0.66 ? vec3(0.035) : sh1 < 0.86 ? vec3(0.16, 0.17, 0.19) : vec3(0.09, 0.05, 0.03);
        vTint = reg < 0.5 ? vec4(iA * 2.0, 0.93) : reg < 1.5 ? vec4(skin * 2.0, 0.56) : reg < 2.5 ? vec4(iA * 2.0, 0.9) : reg < 3.5 ? vec4(iC * 2.0, 0.92) : reg < 4.5 ? vec4(max(iA, vec3(0.034, 0.028, 0.025) /* the darkest head in upper-deck-panorama-2018.jpg is 7 6 6 in the deck's shade, not 1 */) * 2.0, 0.62) : reg < 5.5 ? vec4(vec3(1.0), 0.6) : reg < 6.5 ? vec4(vec3(1.62, 1.6, 1.54), 0.55) : reg < 7.5 ? vec4(shoe * 2.0, 0.5) : vec4(vec3(0.05, 0.05, 0.07), 0.6);
        vHu = vec4(aWgt.w, reg, 0.0, 0.0); vMop = iA;`)
      .replace('#include <begin_vertex>', 'vec3 transformed = hp;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vTint; varying vec4 vHu; varying vec3 vMop;\n' + (kit ? 'varying vec4 vKit; uniform sampler2D uKit;' : smock ? 'varying vec4 vKit;' : ''))
      .replace('#include <map_fragment>', `
        vec4 tx = texture2D(map, vMapUv); diffuseColor = vec4(tx.rgb * vTint.rgb, vHu.y > ${HAIR - 0.5} && vHu.y < ${HAIR + 0.5} ? tx.a : 1.0);
        if (vHu.y > ${HAIR - 0.5} && vHu.y < ${HAIR + 0.5}) diffuseColor.rgb *= clamp(0.35 + 1.3 * tx.g, 0.3, 1.35); // dark between the locks: as the picture has it, a head of hair was one smooth shell
        if (vHu.y > ${SKIN - 0.5} && vHu.y < ${SKIN + 0.5}) diffuseColor.rgb = mix(diffuseColor.rgb, vMop * (0.5 + tx.g), clamp(2.0 - 2.0 * tx.a, 0.0, 1.0)); // brows, stubble and the scalp under the hair, painted in the skin's alpha (build.py facecell)
        float bald = vHu.y > ${SKIN - 0.5} && vHu.y < ${SKIN + 0.5} ? 1.0 - smoothstep(0.03, 0.11, vHu.x) : 0.0; diffuseColor.rgb = mix(diffuseColor.rgb, vMop * 1.15, bald); // and what of it shows through (scalp)
        ${kit ? `if (vKit.w > 0.5) { // the fan jerseys (fanKit.ts), printed on the shirt
          float kq = floor(vKit.w + 0.5), who = floor(kq / 4.0), part = kq - who * 4.0, rw = who < 3.5 ? 0.0 : 2.0; bool front = vKit.z > 0.0; vec2 panel = clamp(vKit.xy, 0.02, 0.98); if (!front) panel.x = 1.0 - panel.x; if (part > 1.5) panel = vec2(0.05, 0.75);
          vec2 page = (vec2(mod(who, 4.0), rw + (front ? 1.0 : 0.0)) + panel) * 0.25; vec2 gx = dFdx(vKit.xy) * 0.25, gy = dFdy(vKit.xy) * 0.25; diffuseColor.rgb = textureGrad(uKit, vec2(page.x, 1.0 - page.y), gx, gy).rgb * (0.55 + 0.9 * tx.g);
        }` : `if (vKit.w > 0.5) { // the vendors' smock of the 1970s, in red, white and blue stripes
          float sx = fract(vKit.x / 0.46); diffuseColor.rgb = (sx < 0.25 ? vec3(0.44, 0.02, 0.03) : sx < 0.5 ? vec3(0.72) : sx < 0.75 ? vec3(0.02, 0.05, 0.26) : vec3(0.72)) * (0.55 + 0.9 * tx.g);
        }`}`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = vTint.w; gStrand = vHu.y > ${HAIR - 0.5} && vHu.y < ${HAIR + 0.5} ? tx.g : -1.0;`)
      // hair catches the light along its strands: a pale band where it turns away from the crown and a wider one, in its own
      // colour, just under it (Kajiya and Kay's rule, shifted as Marschner's measurements have it), broken up strand by strand
      .replace('#include <lights_physical_pars_fragment>', `float gStrand = -1.0;
#include <lights_physical_pars_fragment>
void RE_Direct_Human(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
  if (gStrand < 0.0) { RE_Direct_Physical(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); return; }
  float nl = dot(geometryNormal, directLight.direction), st = (gStrand - 0.5) * 1.6; vec3 up = (viewMatrix * vec4(0.0, 1.0, 0.12, 0.0)).xyz, T = normalize(up - geometryNormal * dot(up, geometryNormal) + 1e-4), H = normalize(directLight.direction + geometryViewDir);
  vec3 lit = directLight.color * smoothstep(-0.25, 0.55, nl); float a = dot(normalize(T + geometryNormal * (0.10 + 0.22 * st)), H), b = dot(normalize(T + geometryNormal * (-0.14 + 0.28 * st)), H);
  reflectedLight.directDiffuse += directLight.color * clamp(nl * 0.8 + 0.2, 0.0, 1.0) * BRDF_Lambert(material.diffuseColor);
  reflectedLight.directSpecular += lit * clamp(0.55 + st, 0.1, 1.3) * (0.030 * pow(max(1.0 - a * a, 0.0), 40.0) + (material.diffuseColor * 0.15 + 0.004) * pow(max(1.0 - b * b, 0.0), 9.0));
}
#undef RE_Direct
#define RE_Direct RE_Direct_Human
#define SUN_EDGE -0.26 // hair is lit a little past the edge; unshadowed there it drew a gold stripe on every head under a roof`)
      // hair is shaded as one rounded mass from either side; skin and hair have no cloth folds
      .replace('#include <normal_fragment_maps>', `if (vHu.y > ${HAIR - 0.5} && vHu.y < ${HAIR + 0.5}) normal = normalize(vNormal); else if (vHu.y < 0.5 || (vHu.y > 1.5 && vHu.y < 3.5)) {\n#include <normal_fragment_maps>\n}`)
      // how much sky the spot sees past the rest of the figure: under the chin, the arms, a hat's brim
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nfloat hAo = mix(clamp(vHu.x * 1.12, 0.0, 1.0), 0.6, bald); reflectedLight.indirectDiffuse *= mix(0.18, 1.0, hAo); reflectedLight.indirectSpecular *= hAo; reflectedLight.directDiffuse *= mix(0.62, 1.0, hAo);');
  };
  look.customProgramCacheKey = () => 'human-' + mode + '-15'; look.name = 'human';
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  depth.onBeforeCompile = sh => { uni(sh); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + vh).replace('#include <begin_vertex>', 'vec3 transformed = position, hn = vec3(0.0, 1.0, 0.0); human(transformed, hn);'); };
  depth.customProgramCacheKey = () => 'human-depth-' + mode + '-7';
  const m = { look, depth }; mats.set(mode, m); return m;
}

// ---- who is who --------------------------------------------------------------------------------
type RGB = ArrayLike<number>;
/** A person as the plain crowd has them (seating.ts Crowd.dress): headwear, colours in linear light, a number of their own. */
export interface Look { year: number; head: 'hair' | 'long' | 'cap' | 'brim'; cloth: RGB; skin: RGB; hat: RGB; pants: RGB; hair: RGB; h: number }
export interface Person { sex: Sex; body: string; head: string; hat: string | null; early: boolean; cloth: RGB; skin: RGB; hatC: RGB; pants: RGB; hair: RGB; h: number; kit: boolean; /** holds up a W flag after a win */ hold?: boolean; /** out on the street: takes no part in what the stands do */ street?: boolean; /** the vendors' striped smock (vendors.ts); walkers only */ stripes?: boolean }
const fr = (x: number) => x - Math.floor(x), rnd = (h: number, k: number) => fr(Math.sin(h * 127.1 + k * 311.7) * 43758.5453), lum = (c: RGB) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
/**
 * Dress a person of the plain crowd in the detailed clothes, by year, with nothing changed that the palettes decide:
 *  - before 1946 dark coats are suits and pale ones shirt sleeves (LEARNINGS S7: "dark suits, white shirts, straw boaters and
 *    felt hats"); women wear the straight dress of the 1920s, then a day dress or a blouse and skirt;
 *  - 1946-65 shirt sleeves, some suits; from 1966 T-shirts and jeans come in, from the 1970s shorts, and from 1990 they rule.
 * The shares within a year are an assumption: the palettes were measured in photographs, the cut of the clothes was not.
 */
export function person(l: Look): Person {
  const { year: y, h } = l, a = rnd(h, 1), b = rnd(h, 2), c = rnd(h, 3), dark = lum(l.cloth) < 0.12, tone = lum(l.skin);
  const woman = l.head === 'long' || (l.head === 'cap' && a < 0.3) || (l.head === 'hair' && y >= 1946 && a < 0.16), sex: Sex = woman ? 'f' : 'm';
  let body: string, pants = l.pants;
  if (woman) body = y < 1936 ? 'fDress' : y < 1960 ? (b < 0.55 ? 'fDay' : 'fSkirt') : y < 1976 ? (b < 0.25 ? 'fDay' : b < 0.5 ? 'fSkirt' : 'fTee') : b < (y < 1990 ? 0.5 : 0.42) ? 'fTee' : b < 0.76 ? 'fShorts' : 'fBig';
  else if (y < 1966) body = dark ? 'mSuit' : y < 1956 || b < 0.75 ? 'mShirt' : 'mTee';
  else if (y < 1990) body = b < 0.42 ? 'mTee' : b < 0.68 ? 'mShirt' : b < 0.86 || y < 1974 ? 'mBig' : 'mShorts';
  else body = b < 0.34 ? 'mTee' : b < 0.6 ? 'mShorts' : b < 0.86 ? 'mBig' : 'mShirt';
  if (body === 'mSuit') pants = [l.cloth[0] * 0.92, l.cloth[1] * 0.92, l.cloth[2] * 0.92];
  if (body === 'fDress' || body === 'fDay') pants = l.cloth;
  let head: string;
  if (sex === 'm') head = tone < 0.24 ? (c < 0.55 || y < 1966 ? 'm3' : 'm4') : body === 'mBig' && c < 0.5 && y >= 1960 ? 'm6' : c < 0.32 ? 'm0' : c < 0.6 ? 'm1' : c < 0.76 ? 'm2' : c < 0.88 || y < 1960 ? 'm5' : 'm6';
  else if (tone < 0.24) head = c < 0.6 || y < 1964 ? 'f2' : 'f6';
  else if (l.head === 'cap') head = c < 0.5 ? 'f5' : 'f3';
  else if (l.head === 'hair') head = 'f4';
  else head = y < 1960 ? (c < 0.7 ? 'f1' : 'f4') : c < 0.42 ? 'f0' : c < 0.62 ? 'f1' : c < 0.8 ? 'f3' : 'f5';
  const hat = l.head === 'cap' ? 'cap' : l.head === 'brim' ? (lum(l.hat) > 0.45 && y < 1950 && l.hat[0] > l.hat[2] * 1.25 ? 'boater' : 'fedora') : null;
  return { sex, body, head, hat, early: y < 1966, cloth: l.cloth, skin: l.skin, hatC: l.hat, pants, hair: tone < 0.24 && lum(l.hair) > 0.02 ? [0.012, 0.009, 0.008] : l.hair, h, kit: y === 2025 };
}

// ---- pools -------------------------------------------------------------------------------------
const nothing = () => {};
interface Pool { mesh: THREE.InstancedMesh; cap: number; n: number; a: Float32Array; b: Float32Array; c: Float32Array; pose: Float32Array; gait?: Float32Array }
/** The detailed people under one parent, gathered afresh whenever who is near changes: begin, add each, end. */
export class Humans {
  private pools = new Map<string, Pool>(); triangles = 0; people = 0;
  constructor(private parent: THREE.Object3D, private feature: string, private name: string, private mode: Mode, private clocks: Clocks, private shadow = false) {}
  private pool(key: string, piece: string, lod: number, cap: number, old?: Pool): Pool {
    const g = new THREE.BufferGeometry(), s = shape(piece, lod), mk = (n: number) => { const x = new THREE.InstancedBufferAttribute(new Float32Array(cap * n), n); x.setUsage(THREE.DynamicDrawUsage); return x; };
    for (const k of ['position', 'normal', 'uv', 'aBone', 'aWgt']) g.setAttribute(k, s[k]); g.setIndex(s.index);
    const A = mk(3), B = mk(3), C = mk(3), P = mk(4), G = this.mode === 'walk' ? mk(3) : null; g.setAttribute('iA', A); g.setAttribute('iB', B); g.setAttribute('iC', C); g.setAttribute('iPose', P); if (G) g.setAttribute('iGait', G);
    const m = materials(this.mode, this.clocks), mesh = new THREE.InstancedMesh(g, m.look, cap);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.customDepthMaterial = m.depth; mesh.castShadow = this.shadow; if (this.shadow) moves(mesh); mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.raycast = nothing; mesh.count = 0; mesh.name = this.name; mesh.userData.feature = this.feature; mesh.userData.human = true;
    const p: Pool = { mesh, cap, n: old?.n ?? 0, a: A.array as Float32Array, b: B.array as Float32Array, c: C.array as Float32Array, pose: P.array as Float32Array, gait: G ? G.array as Float32Array : undefined };
    if (old) { (mesh.instanceMatrix.array as Float32Array).set(old.mesh.instanceMatrix.array); p.a.set(old.a); p.b.set(old.b); p.c.set(old.c); p.pose.set(old.pose); if (old.gait) p.gait!.set(old.gait); this.free(old); }
    this.parent.add(mesh); this.pools.set(key, p); return p;
  }
  /** Lets go of a pool's own buffers; the shape's stay, for the pools that share them. */
  private free(p: Pool) { const g = p.mesh.geometry; this.parent.remove(p.mesh); p.mesh.dispose(); for (const k of ['position', 'normal', 'uv', 'aBone', 'aWgt']) g.deleteAttribute(k); g.setIndex(null); g.dispose(); }
  begin() { for (const p of this.pools.values()) p.n = 0; this.triangles = this.people = 0; }
  /** m: a 4 x 4 matrix, sixteen numbers from `o`; pose: two poses by name, shifted between; gait: phase, rate and swing for walkers. */
  add(w: Person, m: ArrayLike<number>, o: number, lod: number, poseA: string, poseB = poseA, gait?: ArrayLike<number>) {
    const d = data!, pa = d.pose[poseA], pb = d.pose[poseB], flags = (w.hat ? 1 : 0) + (w.kit ? 2 : 0) + (w.early ? 4 : 0) + (w.sex === 'f' ? 8 : 0), sd = rnd(w.h, 9);
    const put = (piece: string, A: RGB, B: RGB, C: RGB) => {
      const key = piece + '|' + lod; let p = this.pools.get(key);
      if (!p) p = this.pool(key, piece, lod, 16); else if (p.n >= p.cap) p = this.pool(key, piece, lod, p.cap * 2, p);
      const j = p.n++, im = p.mesh.instanceMatrix.array as Float32Array; for (let k = 0; k < 16; k++) im[j * 16 + k] = m[o + k];
      for (let k = 0; k < 3; k++) { p.a[j * 3 + k] = A[k]; p.b[j * 3 + k] = B[k]; p.c[j * 3 + k] = C[k]; if (p.gait) p.gait[j * 3 + k] = gait ? gait[k] : 0; }
      p.pose[j * 4] = pa; p.pose[j * 4 + 1] = pb; p.pose[j * 4 + 2] = flags; p.pose[j * 4 + 3] = w.street ? sd - 1 : sd + (w.hold ? 2 : 0) + (w.stripes ? 4 : 0); this.triangles += d.head.pieces[piece][lod].t;
    };
    put('body.' + w.body, w.cloth, w.skin, w.pants); put('head.' + w.head, w.hair, w.skin, w.pants); if (w.hat) put(`hat.${w.sex}.${w.hat}`, w.hatC, w.skin, w.pants);
    this.people++;
  }
  end() {
    for (const p of this.pools.values()) {
      p.mesh.count = p.n; p.mesh.visible = p.n > 0; if (!p.n) continue;
      const up = (a: THREE.BufferAttribute, n: number) => { a.clearUpdateRanges(); a.addUpdateRange(0, p.n * n); a.needsUpdate = true; }, g = p.mesh.geometry;
      up(p.mesh.instanceMatrix, 16); for (const k of ['iA', 'iB', 'iC']) up(g.getAttribute(k) as THREE.BufferAttribute, 3); up(g.getAttribute('iPose') as THREE.BufferAttribute, 4); if (p.gait) up(g.getAttribute('iGait') as THREE.BufferAttribute, 3);
    }
  }
}
/** One detailed person of each sort, seated and afoot, at no size: for warm.ts to make their shaders before anybody comes that near. */
export function samples(clocks: Clocks): THREE.Object3D[] {
  if (!data) return []; const who = person({ year: 2000, head: 'cap', cloth: [1, 1, 1], skin: [1, 1, 1], hat: [1, 1, 1], pants: [1, 1, 1], hair: [1, 1, 1], h: 0.5 }), none = new Float32Array(16); none[15] = 1;
  return (['seat', 'walk'] as Mode[]).map(m => { const g = new THREE.Group(), h = new Humans(g, 'crowd', 'crowd', m, clocks, true), pose = Object.keys(data!.pose)[0]; h.begin(); h.add(who, none, 0, 1, pose); h.end(); return g; });
}
/** A person's own number between 0 and 1, which their sway and timing go by (the shader's sd). */
export const personSeed = (h: number) => rnd(h, 9);
/** Whether someone in the seats has a W flag along: about one in forty of those with their hands free, from 2015. The year and the share are assumptions. */
export const holdsFlag = (h: number, pose: string, year: number) => year >= 2015 && (pose === 'lap' || pose === 'crossed' || pose === 'lean') && rnd(h, 23) < 0.026;
/** Where the left palm (or the right) is in a pose, in the figure's own frame, ft. */
export function palmIn(sex: Sex, pose: string, side: 'L' | 'R' = 'L'): [number, number, number] {
  const d = data!, W = d.head.bones.length * 12, px = d.bones.image.data as Float32Array, at = (d.row[sex] + d.pose[pose]) * W + d.head.bones.indexOf('hand' + side) * 12, j = d.head.sexes[sex].joints['p' + side];
  return [0, 1, 2].map(r => px[at + r * 4] * j[0] + px[at + r * 4 + 1] * j[1] + px[at + r * 4 + 2] * j[2] + px[at + r * 4 + 3]) as [number, number, number];
}
/** Where the picture is taken from, in world terms (seating.ts nearCrowd sets it): walkers near it are drawn in detail. */
export const viewer = new THREE.Vector3(0, 1e9, 0);
/** The detailed poses for a pose of the plain figure (people.ts), two to shift between. */
export function posesFor(pose: string, h: number): [string, string] {
  const a = rnd(h, 5), b = rnd(h, 6);
  if (pose === 'lap') return a < 0.5 ? ['lap', b < 0.4 ? 'lap2' : 'lap'] : ['lap2', b < 0.4 ? 'lap' : 'lap2'];
  if (pose === 'drink') return ['drink', b < 0.6 ? 'sip' : 'drink'];
  if (pose === 'crossed') return ['crossed', b < 0.25 ? 'lap2' : 'crossed'];
  if (pose === 'lean') return a < 0.6 ? ['lean', b < 0.3 ? 'chin' : 'lean'] : ['chin', b < 0.4 ? 'lean' : 'chin'];
  if (pose === 'standDrink') return ['standDrink', 'standDrink'];
  return a < 0.45 ? ['stand', 'stand'] : a < 0.72 ? ['pockets', 'pockets'] : ['foldarms', 'foldarms'];
}
