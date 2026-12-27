import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CLOCKS, Crowd, type Aisle } from './seating';
import { Humans, humansReady, palmIn, person, type Person } from './humans';
import { moves } from './sunmap';

// The vendors: people working the aisles of the stands with a load on a strap, who climb to a row, turn to it, hold something out and
// go on. Where each is at a time is worked out from that time alone, as for the people in the concourse (seating.ts strollers).
//
// What they wore, by year:
//   to 1968   cap, shirt sleeves and a white apron: hot dog sellers outside Ebbets Field, October 6, 1920 (Library of Congress,
//             ppmsca 18463), the only dated photograph found of vendors at a ballpark before 1969; held until then (assumption)
//   1969-72   pale blue "fatigues"; then red, white and blue striped smocks "as 1970s fashion got more garish"; in 1980 a short-lived
//             red outfit: Chronicle Media, July 10, 2018, on Lloyd Rutzky and Joel Levin's book of vendors' photographs, as a search
//             engine sums it up (the page itself could not be opened). The year the smocks came in, 1973, is an assumption.
//   from 1981 a plain blue shirt and cap: an assumption, no dated photograph or description found
// What they carried is an assumption in every year but for the goods: hot dogs and lemonade in the 1920 photograph, Frosty Malts in the
// 1970s book, beer after Prohibition ended in 1933. Nothing is lettered: no wording has been seen.
interface Wear { cloth: string; hat: string; pants: string; apron?: boolean; stripes?: boolean; body: [string, string] }
export const wear = (y: number): Wear => y < 1969 ? { cloth: '#d9d6cb', hat: y < 1946 ? '#6b655a' : '#d8d5cc', pants: '#3a3936', apron: true, body: ['mShirt', 'fDay'] }
  : y < 1973 ? { cloth: '#9db7cc', hat: '#9db7cc', pants: '#8ba6bd', body: ['mShirt', 'fTee'] }
  : y < 1980 ? { cloth: '#e8e6e0', hat: '#1f3f8a', pants: '#33415c', stripes: true, body: ['mBig', 'fBig'] }
  : y === 1980 ? { cloth: '#b3242b', hat: '#b3242b', pants: '#2c2f3a', body: ['mBig', 'fBig'] }
  : { cloth: '#33578c', hat: '#264673', pants: y < 2000 ? '#33353c' : '#8b8069', body: ['mTee', 'fTee'] };
type Load = 'peanuts' | 'hotdogs' | 'bottles' | 'cans' | 'malts' | 'candy';
/** Beer in the seats from 1934, bottles to about 1965 and cans after; frozen malts from 1960, cotton candy from 1985: assumptions, all but the malts of the 1970s. */
const loads = (y: number): Load[] => y < 1934 ? ['peanuts', 'hotdogs', 'bottles'] : y < 1960 ? ['bottles', 'peanuts', 'hotdogs', 'bottles'] : y < 1966 ? ['bottles', 'peanuts', 'hotdogs', 'malts'] : y < 1985 ? ['cans', 'peanuts', 'hotdogs', 'cans', 'malts'] : ['cans', 'peanuts', 'cans', 'hotdogs', 'candy', 'cans', 'malts'];

// ---- what they carry: in the figure's own frame, ft, the hips at 0, facing +z; the hands are at the sides of the tray (humans.ts HOLD) ----
const tint = new THREE.Color();
export function part(g: THREE.BufferGeometry, hex: string): THREE.BufferGeometry {
  const p = g.index ? g.toNonIndexed() : g, n = p.getAttribute('position').count, c = new Float32Array(n * 3); tint.set(hex); for (let i = 0; i < n; i++) c.set([tint.r, tint.g, tint.b], i * 3);
  p.setAttribute('color', new THREE.BufferAttribute(c, 3)); p.deleteAttribute('uv'); return p;
}
export const box = (w: number, h: number, d: number, x: number, y: number, z: number, hex: string, tilt = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (tilt) g.rotateZ(tilt); g.translate(x, y, z); return part(g, hex); };
export const can = (r: number, h: number, x: number, y: number, z: number, hex: string, r1 = r, n = 8) => { const g = new THREE.CylinderGeometry(r1, r, h, n); g.translate(x, y, z); return part(g, hex); };
/** A paper bag of peanuts, its top folded over. */
export const bag = (x: number, y: number, z: number, hex: string, tilt = 0) => { const g = new THREE.BoxGeometry(0.21, 0.42, 0.16, 1, 3, 1), a = g.getAttribute('position'); for (let i = 0; i < a.count; i++) { const k = (a.getY(i) + 0.21) / 0.42; a.setZ(i, a.getZ(i) * (k > 0.9 ? 0.18 : k > 0.5 ? 0.85 : 1)); a.setX(i, a.getX(i) * (k > 0.9 ? 1.08 : 1)); } g.computeVertexNormals(); g.rotateZ(tilt); g.translate(x, y, z); return part(g, hex); };
/** A waist apron, hung from the hips to the knees, round the front (the sellers of 1920 wore them). */
export function apron(): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(1, 1, 10, 6), a = g.getAttribute('position');
  for (let i = 0; i < a.count; i++) { const x = a.getX(i) * 2, k = 0.5 - a.getY(i), w = 0.56 + 0.06 * k, t = x * 1.15; a.setXYZ(i, Math.sin(t) * w * 1.05, 0.02 - 1.72 * k, 0.06 + Math.cos(t) * (0.42 + 0.1 * k) + 0.018 * Math.sin(x * 9) * k); }
  g.translate(0, 0.42, 0); g.computeVertexNormals(); return part(g, '#cfccc0');
}
/** An open tray or tub: a floor and four sides. */
const tray = (w: number, h: number, d: number, y: number, z: number, hex: string) => [box(w, 0.04, d, 0, y, z, hex), box(w, h, 0.05, 0, y + h / 2, z + d / 2, hex), box(w, h, 0.05, 0, y + h / 2, z - d / 2, hex), box(0.05, h, d, w / 2, y + h / 2, z, hex), box(0.05, h, d, -w / 2, y + h / 2, z, hex)];
/** The strap: up from both ends of the load, over the shoulders and round the back of the neck. */
function strap(hex: string, w: number, y: number, z: number): THREE.BufferGeometry {
  const pts = [[w / 2, y, z], [0.42, 1.42, 0.50], [0.33, 1.98, 0.32], [0.24, 2.17, 0.02], [0.10, 2.20, -0.20], [-0.10, 2.20, -0.20], [-0.24, 2.17, 0.02], [-0.33, 1.98, 0.32], [-0.42, 1.42, 0.50], [-w / 2, y, z]].map(p => new THREE.Vector3(...p as [number, number, number]));
  const pos: number[] = [], out = new THREE.Vector3(), side = new THREE.Vector3(), dir = new THREE.Vector3(), edge = pts.map((p, i) => { dir.subVectors(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)]).normalize(); out.set(p.x * 0.5, 0.25, p.z + 0.15).normalize(); side.crossVectors(dir, out).normalize().multiplyScalar(0.06); return [p.clone().add(side), p.clone().sub(side)]; });
  for (let i = 1; i < pts.length; i++) { const [a, b] = edge[i - 1], [c, d] = edge[i]; for (const v of [a, b, c, b, d, c]) pos.push(v.x, v.y, v.z); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return part(g, hex);
}
const grid = (nx: number, nz: number, w: number, d: number, z: number, f: (x: number, z: number, i: number) => THREE.BufferGeometry[]) => Array.from({ length: nx * nz }, (_, i) => f(((i % nx) + 0.5) / nx * w - w / 2, z + (Math.floor(i / nx) + 0.5) / nz * d - d / 2, i)).flat();
const Z = 1.0, W = 1.24, D = 0.86;
export function carried(l: Load, y: number): THREE.BufferGeometry {
  const old = y < 1950, mid = y < 1981, web = old ? '#5b4632' : '#d8d4c8', a: THREE.BufferGeometry[] = [];
  if (l === 'peanuts') { const paper = old ? '#b89a6c' : '#e9e4d6'; a.push(...tray(W, 0.42, D, 0.28, Z, old ? '#8a6a42' : mid ? '#c9c3b4' : '#3c6298'), ...grid(5, 3, W - 0.12, D - 0.12, Z, (x, z, i) => [bag(x, 0.58 + 0.05 * (i * 7 % 3), z, paper, 0.12 * ((i * 5 % 3) - 1))])); }
  else if (l === 'hotdogs') { const metal = old ? '#b9b7b0' : '#c9ccd0'; a.push(box(W, 0.74, D, 0, 0.56, Z, metal), box(W + 0.05, 0.07, D + 0.05, 0, 0.96, Z, old ? '#8f8d86' : '#a9adb3'), box(0.34, 0.06, 0.08, 0, 1.03, Z, '#2a2a2a'), box(W + 0.02, 0.05, D + 0.02, 0, 0.22, Z, '#7d7c78')); }
  else if (l === 'bottles') a.push(...tray(W, 0.36, D, 0.28, Z, '#7d6242'), ...grid(5, 3, W - 0.12, D - 0.12, Z, (x, z, i) => [can(0.09, 0.42, x, 0.52, z, i % 4 === 1 ? '#6f8f62' : '#5a3417'), can(0.075, 0.26, x, 0.86, z, i % 4 === 1 ? '#6f8f62' : '#5a3417', 0.035), can(0.042, 0.04, x, 1.0, z, '#cfc9b8')]));
  else if (l === 'cans') a.push(...tray(W, 0.5, D, 0.24, Z, mid ? '#c4bfb0' : '#3c6298'), box(W - 0.1, 0.05, D - 0.1, 0, 0.5, Z, '#dfe8ec'), ...grid(5, 3, W - 0.12, D - 0.12, Z, (x, z, i) => [can(0.108, 0.40, x, 0.64 + 0.03 * (i % 2), z, ['#e9e6dc', '#c9ccd0', '#e9e6dc', '#27479a'][i % 4]), can(0.10, 0.015, x, 0.85 + 0.03 * (i % 2), z, '#b9bcc0')]));
  else if (l === 'malts') a.push(box(W, 0.72, D, 0, 0.56, Z, '#e6e4dc'), box(W + 0.04, 0.09, D + 0.04, 0, 0.95, Z, mid ? '#c9c5ba' : '#3c6298'), box(W + 0.01, 0.12, D + 0.01, 0, 0.5, Z, mid ? '#a8323a' : '#3c6298'));
  else { // cotton candy in clear bags, pinned to a board on a pole held up in front
    a.push(box(0.09, 4.2, 0.09, 0, 1.9, Z + 0.05, '#b08a58'), box(1.7, 0.09, 0.09, 0, 3.86, Z + 0.05, '#b08a58'), box(1.7, 0.09, 0.09, 0, 2.86, Z + 0.05, '#b08a58'));
    for (let i = 0; i < 12; i++) { const g = new THREE.IcosahedronGeometry(0.25, 1); g.scale(0.92, 1.35, 0.8); g.translate(((i % 4) - 1.5) * 0.46, 4.0 - Math.floor(i / 4) * 0.62, Z + 0.05 + (i % 2 ? 0.2 : -0.12)); a.push(part(g, i % 2 ? '#f0a9c6' : '#a9cfee')); }
    return mergeGeometries(a)!;
  }
  a.push(strap(web, W, 0.7, Z - D / 2 + 0.06)); return mergeGeometries(a)!;
}
/** What is held out, standing on the palm. */
export function item(l: Load, y: number): THREE.BufferGeometry {
  if (l === 'peanuts') return bag(0, 0.18, 0, y < 1950 ? '#b89a6c' : '#e9e4d6');
  if (l === 'hotdogs') { const bun = new THREE.CapsuleGeometry(0.08, 0.32, 3, 8); bun.rotateZ(Math.PI / 2); bun.translate(0, 0.08, 0); const dog = new THREE.CapsuleGeometry(0.045, 0.40, 3, 6); dog.rotateZ(Math.PI / 2); dog.translate(0, 0.15, 0); return mergeGeometries([part(bun, '#cf9c58'), part(dog, '#8f3a22'), box(0.4, 0.03, 0.22, 0, 0.0, 0, '#efece2')])!; }
  if (l === 'bottles') return mergeGeometries([can(0.09, 0.42, 0, 0.1, 0, '#5a3417'), can(0.075, 0.26, 0, 0.44, 0, '#5a3417', 0.035)])!;
  if (l === 'cans') return mergeGeometries([can(0.108, 0.40, 0, 0.12, 0, '#e9e6dc'), can(0.10, 0.015, 0, 0.325, 0, '#b9bcc0')])!;
  if (l === 'malts') return mergeGeometries([can(0.12, 0.3, 0, 0.08, 0, '#e9e4d6', 0.15), can(0.155, 0.03, 0, 0.24, 0, '#a8323a')])!;
  const g = new THREE.IcosahedronGeometry(0.25, 1); g.scale(0.92, 1.35, 0.8); g.translate(0, 0.3, 0); return part(g, '#f0a9c6');
}

// ---- who works where --------------------------------------------------------------------------------------------------------
const hash = (x: number) => { const s = Math.sin(x * 127.1) * 43758.5453; return s - Math.floor(s); };
const smooth = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
interface Leg { t0: number; t1: number; from: number; to: number; /** at the end he stands until t2, turned to one side */ t2: number; side: number; pose: 'offer' | 'call' }
interface Vendor { a: Aisle; load: Load; who: () => Person; me?: Person; s: number; sy: number; legs: Leg[]; T: number; at0: number; slot: number }
const PACE = 1.9;   // ft a second along the slope, two steps to a row
export interface Vendors { group: THREE.Group; tick: (t: number) => void; see: (cam: THREE.Vector3) => void; /** for the checks: feet (u, v, h) and what each carries */ spots: () => { at: number[]; load: Load; deck: string }[] }
/** `keep`: places nobody may stand near (the views, the way in), with how near, ft; `front`: a place that should have one in sight, and the way it looks. */
export function vendors(year: number, aisles: Aisle[], share: number, keep: { p: THREE.Vector3; r: number }[], front?: { p: THREE.Vector3; to: THREE.Vector3 }): Vendors {
  const group = new THREE.Group(); group.name = 'vendors'; moves(group); const P = new THREE.Vector3(), none: Vendors = { group, tick: () => {}, see: () => {}, spots: () => [] };
  if (year === 2020 || share < 0.02) return none;   // no fans were let in during 2020
  const stand = (a: Aisle, r: number, out: THREE.Vector3) => { const b = Math.floor(r), d = (r + 0.5) * a.pitch; return out.set(a.at[0] + a.dir[0] * d, a.at[1] + (b + 1 + smooth(0.3, 0.9, r - b)) * a.rise, a.at[2] - a.dir[1] * d); };
  // the longest run of rows on each aisle that is clear of the places to keep
  const runs = aisles.filter(a => a.fill > 0.2).map(a => { let best = [0, -1], from = a.first; for (let r = a.first; r <= a.rows; r++) { const bad = r === a.rows || (stand(a, r, P), keep.some(k => k.p.distanceToSquared(P) < k.r * k.r)); if (bad) { if (r - 1 - from > best[1] - best[0]) best = [from, r - 1]; from = r + 1; } } return { a, r0: best[0], r1: best[1], mid: stand(a, (best[0] + best[1]) / 2, new THREE.Vector3()) }; }).filter(r => r.r1 - r.r0 >= 4);
  if (!runs.length) return none;
  const count = Math.min(runs.length, Math.round((year < 1923 ? 8 : year < 1950 ? 13 : year < 1990 ? 17 : 20) * (0.35 + 0.65 * share))), got: typeof runs = [];
  if (front) { const look = front.to.clone().sub(front.p).setY(0).normalize(); const score = (r: (typeof runs)[0]) => { P.copy(r.mid).sub(front.p); const h = Math.abs(P.y); P.y = 0; const d = P.length(), c = P.normalize().dot(look); return Math.abs(d - 34) + (c < 0.8 ? 200 : 0) + (h > 14 ? 60 : 0) - 0.4 * (r.r1 - r.r0); }; got.push(runs.reduce((a, b) => score(b) < score(a) ? b : a)); }
  // then each as far as can be from those already there, so they are spread over every deck
  while (got.length < count) { let best = runs[0], far = -1; for (const r of runs) { const d = got.length ? Math.min(...got.map(g => g.mid.distanceTo(r.mid))) * (0.8 + 0.4 * hash(year * 0.7 + r.mid.x * 0.13 + r.mid.z * 0.29)) : hash(r.mid.x); if (d > far) { far = d; best = r; } } got.push(best); }
  const crowd = new Crowd(year), dress = wear(year), goods = loads(year), rgb = (hex: string, k = 1): [number, number, number] => { tint.set(hex); return [tint.r * k, tint.g * k, tint.b * k]; }, n: Partial<Record<Load, number>> = {};
  const all: Vendor[] = got.map((g, i) => {
    const h = year * 0.311 + i * 1.618, d = crowd.dress(h), load = goods[i % goods.length], legs: Leg[] = []; let t = 0, row = g.r0 + Math.floor(hash(h * 2.3) * (g.r1 - g.r0 + 1)); const start = row, N = 7;
    for (let k = 0; k < N; k++) {
      let to = k === N - 1 ? start : g.r0 + Math.floor(hash(h * 3.1 + k * 0.77) * (g.r1 - g.r0 + 1)); if (to === row && k < N - 1) to = row < g.r1 ? row + 1 : row - 1;
      const t1 = t + Math.abs(to - row) * g.a.pitch / PACE, t2 = t1 + 6 + 8 * hash(h * 5.7 + k); legs.push({ t0: t, t1, from: row, to, t2, side: hash(h * 7.9 + k) < 0.5 ? 1 : -1, pose: hash(h * 9.1 + k) < 0.62 ? 'offer' : 'call' }); t = t2; row = to;
    }
    const s = 0.95 + 0.1 * hash(h * 4.4), slot = n[load] ?? 0; n[load] = slot + 1;
    // women among them from the 1970s (one is in a family of vendors, chicagonow.com, September 2014); the share is an assumption
    const woman = year >= 1970 && hash(h * 6.1) < (year < 1990 ? 0.12 : 0.22);
    const who = () => { const p = person({ year, head: woman ? 'long' : 'brim', cloth: rgb(dress.cloth, 0.92 + 0.12 * hash(h)), skin: d.skin, hat: rgb(dress.hat), pants: rgb(dress.pants), hair: d.hair, h }), f = p.sex === 'f'; return { ...p, body: dress.body[f ? 1 : 0], hat: 'cap', hatC: rgb(dress.hat), pants: rgb(dress.pants), kit: false, stripes: dress.stripes }; };
    return { a: g.a, load, who, s, sy: s, legs, T: t, at0: hash(h * 8.8) * t, slot };
  });
  const look = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.02, side: THREE.DoubleSide });
  const mk = (g: THREE.BufferGeometry, c: number) => { const m = new THREE.InstancedMesh(g, look, c); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; m.userData.feature = 'vendors'; m.name = 'vendors'; m.visible = false; group.add(m); return m; };
  const gear = new Map((Object.entries(n) as [Load, number][]).map(([l, c]) => [l, { load: mk(carried(l, year), c), hand: mk(item(l, year), c) }]));
  const bibs = dress.apron ? mk(apron(), all.length) : null, HIP = 0.42;
  const M = new THREE.Matrix4(), H = new THREE.Matrix4(), R = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), eye = new THREE.Vector3(0, 1e9, 0), NONE = new THREE.Matrix4().makeScale(0, 0, 0), gait = [0, 0, 0];
  let real: Humans | null = null, last = 0; const palms = new Map<string, number[]>();
  const turn = (a: number, b: number, k: number) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return a + d * k; };
  /** Where one of them is: his place, which way he faces, how far into a step, and how far his arm is out. */
  const where = (w: Vendor, t: number) => {
    const u = ((w.at0 + t) % w.T + w.T) % w.T, i = w.legs.findIndex(l => u < l.t2), l = w.legs[i < 0 ? w.legs.length - 1 : i], a = w.a, was = w.legs[(i + w.legs.length - 1) % w.legs.length];
    const up = Math.atan2(a.dir[0], -a.dir[1]), way = (x: Leg) => x.to >= x.from ? up : up + Math.PI, aside = (x: Leg) => up + x.side * Math.PI / 2;
    if (u < l.t1) { const k = (u - l.t0) / (l.t1 - l.t0), r = l.from + (l.to - l.from) * k; stand(a, r, P); return { l, face: turn(aside(was), way(l), smooth(0, 0.7, u - l.t0)), step: Math.abs(r - l.from), swing: 0.68 * smooth(0, 0.35, u - l.t0) * smooth(0, 0.35, l.t1 - u), out: 0 }; }
    stand(a, l.to, P); return { l, face: turn(way(l), aside(l), smooth(0, 0.8, u - l.t1)), step: Math.abs(l.to - l.from), swing: 0, out: smooth(1.3, 2.1, u - l.t1) * smooth(0.7, 1.5, l.t2 - u) };
  };
  const tick = (t: number) => {
    last = t; if (!real) { if (!humansReady()) return; real = new Humans(group, 'vendors', 'vendors', 'walk', CLOCKS, true); for (const g of gear.values()) g.load.visible = g.hand.visible = true; if (bibs) bibs.visible = true; }
    real.begin();
    for (const [i, w] of all.entries()) {
      const q = where(w, t), me = w.me ??= w.who(), g = gear.get(w.load)!; P.y += 2.93 * w.sy; Q.setFromAxisAngle(UP, q.face); M.compose(P, Q, S.set(w.s, w.sy, w.s));
      gait[0] = q.step * 2 * Math.PI; gait[1] = q.out; gait[2] = 0.42 * q.swing; real.add(me, M.elements, 0, P.distanceTo(eye) < 24 ? 0 : 1, 'carry', q.l.pose, gait); g.load.setMatrixAt(w.slot, M);
      if (bibs) bibs.setMatrixAt(i, H.copy(M).multiply(R.makeTranslation(0, HIP, 0)).multiply(R.makeRotationX(-0.42 * q.swing * Math.abs(Math.cos(gait[0])))).multiply(R.makeTranslation(0, -HIP, 0))); // the leading knee pushes the apron out
      if (q.out > 0.4) { const key = me.sex + q.l.pose; let at = palms.get(key); if (!at) palms.set(key, at = palmIn(me.sex, q.l.pose, 'R')); g.hand.setMatrixAt(w.slot, H.makeTranslation(at[0], at[1] + (q.l.pose === 'call' ? 0.1 : 0.06), at[2] + (q.l.pose === 'call' ? 0.09 : 0.03)).premultiply(M)); } else g.hand.setMatrixAt(w.slot, NONE);
    }
    real.end(); for (const m of [...[...gear.values()].flatMap(g => [g.load, g.hand]), ...(bibs ? [bibs] : [])]) { m.instanceMatrix.needsUpdate = true; m.boundingSphere = null; }
  };
  let seen = 1e9; const see = (cam: THREE.Vector3) => { group.worldToLocal(eye.copy(cam)); const near = Math.round(eye.x / 8) * 1e4 + Math.round(eye.z / 8); if ((!real && humansReady()) || near !== seen) { seen = near; tick(last); } };
  return { group, tick, see, spots: () => all.map(w => { where(w, last); return { at: [P.x, -P.z, P.y], load: w.load, deck: w.a.feature }; }) };
}
