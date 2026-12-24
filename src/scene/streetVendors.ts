import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { P2 } from './geom';
import { sharedMat, mat } from './park';
import { canvasTex } from './textures';
import { Crowd } from './seating';
import { Humans, Person, humansReady, palmIn, person } from './humans';
import { apron, bag, box, can, carried, item, part, wear } from './vendors';

// The people who sell on the streets round the park, and what they sell from. Evidence, corner by corner, in
// research/catalog/street-vendors.md (S1-S14 below are its numbers).
//
//   Since 2006 nobody may peddle on the park's own sidewalks on a game day (Municipal Code 4-244-140(b)), so the sellers stand on
//   the FAR side of Addison, Sheffield, Waveland and Clark. No dated photograph shows one in 2025; the latest are of 28 September
//   2024, held to 2025.
//   S1  coolers at the south-east corner of Addison and Sheffield: 19 July 2018 (Commons "Wrigleyville.jpg") and 28 September 2024
//       (Commons IMG077); what they held is from texts of 2015 and 2022.
//   S2  shirts hung about 9 ft high at the north-east corner: 2018 (same picture) and 2021 (Flickr 51484052613); not there on 28
//       September 2024, so 2024-25 is an assumption.
//   S3  Addison between Sheffield and the 'L': "T-shirts, pennants, peanuts" (Chicago Reader, 2015); the furniture is an assumption.
//   S4  a peanut seller on a soapbox opposite the marquee (ABC7, 2018, there over 25 years).
//   S5  a rack of six shirts on Clark south of Addison (Commons IMG074, 28 September 2024).
//   S6  Waveland: men with boards of shirts on poles (Commons "Waveland Avenue 2009" and Flickr 3772363321), held 2006-15; after
//       that one man with peanuts and caps (texts of 2018), an assumption as to place and years.
//   S7  the shirt trailer on Clark at Newport (Flickr 13719418594, 2014) is outside the part of the city built here.
//   S8  two big shirt stands on the lot at Clark, Waveland and Clifton (Flickr 957976020, 2007; Commons "Boutiques", 2008-09).
//   S9  the Vienna Beef cart in Gallagher Way (Flickr 54288845330, 28 September 2024).
//   S10 a truck hung with shirts and two cooler sellers at the south-west corner of Addison and Sheffield (Flickr 8655500738, 2012).
//   S11 a man with a shirt on a pole at the south-west corner of Clark and Addison (Flickr 169916610, 2006; 957941254, 2007).
//   S13 the ticket trailer on Clark (Flickr 4515963344 and 4515947878, April 2010).
//   Before 1990 no picture or text of a street seller has been found: the one peanut seller shown is an assumption, dressed like
//   the sellers outside Ebbets Field on 6 October 1920 (vendors.ts). In 1990 a table of shirts is photographed (Flickr
//   30124671883) on a corner that cannot be told; it stands here at Addison and Sheffield.
//   No wording was read on any peanut or water seller, so theirs is blank.

type Pose = 'stand' | 'pockets' | 'foldarms' | 'sell' | 'hail' | 'carry' | 'offer';
interface Man { x: number; z: number; /** which way he looks, in the stall's frame */ look: P2; rest: Pose; act?: Pose; hand?: 'peanuts'; up?: number; cloth?: string; hat?: string; pants?: string; body?: string }
interface Stall { at: P2; /** the way it faces */ to: P2; y?: number; /** stands where cars park */ lot?: boolean; parts: THREE.BufferGeometry[]; men: Man[]; signs?: { w: number; h: number; x: number; y: number; z: number; turn?: number; m: THREE.Material }[]; extra?: THREE.Object3D }
/** A place on a sidewalk: `p` so many feet in from the curb of the named street, nearest to the place asked for; `out` from the street to the buildings, `t` along it. */
export type Curb = (street: RegExp, e: number, n: number, inland: number) => { p: P2; out: P2; t: P2 };

const BLUE = '#26408c', MIX = [BLUE, BLUE, '#8b8f98', BLUE, '#f0efe9', BLUE, '#b3202c', BLUE, '#8b8f98', '#0d5e3e', BLUE, '#e6b7c4', BLUE, '#16181d', BLUE, '#f0efe9'];
/** A T-shirt hung up, its body gathered in at the waist: 1.7 ft across and 1.5 high, the top of the neck at (x, y, z). */
function shirt(x: number, y: number, z: number, hex: string, k = 1): THREE.BufferGeometry[] {
  const b = 0.13, P: number[] = [], q = (a: number[], c: number[], d: number[], e: number[]) => { for (const v of [a, c, d, a, d, e]) P.push(x + v[0] * k, y + v[1] * k, z + v[2] * k); };
  for (const s of [-1, 1]) {
    q([0, -0.1, b * 0.7], [s * 0.2, 0.02, 0.02], [s * 0.55, -0.08, 0], [0, -0.45, b]); q([0, -0.45, b], [s * 0.55, -0.08, 0], [s * 0.5, -0.5, 0.02], [0, -0.8, b]);
    q([0, -0.8, b], [s * 0.5, -0.5, 0.02], [s * 0.33, -1.5, 0.02], [0, -1.52, b * 0.8]); q([s * 0.55, -0.08, 0], [s * 0.86, -0.42, -0.02], [s * 0.66, -0.64, 0.02], [s * 0.5, -0.5, 0.02]);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
  const pale = ['#f0efe9', '#e6b7c4', '#8b8f98', '#8a8f9c'].includes(hex), m = new THREE.PlaneGeometry(0.52 * k, 0.24 * k); m.translate(x, y - 0.42 * k, z + (b + 0.012) * k); // a plain print across the chest
  return [part(g, hex), part(m, pale ? BLUE : '#e9e8e2')];
}
/** Rows of hung shirts on sticks: `w` ft wide, the top row at `top`. */
function rack(w: number, rows: number, top: number, col: string[], z = 0, seed = 0): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [], n = Math.max(1, Math.round(w / 1.62));
  for (let k = 0; k <= Math.max(1, Math.round(w / 6)); k++) out.push(box(0.12, top + 0.25, 0.12, -w / 2 + k * w / Math.max(1, Math.round(w / 6)), (top + 0.25) / 2, z - 0.1, '#a58a62'));
  for (let r = 0; r < rows; r++) { const y = top - r * 1.62; out.push(box(w, 0.1, 0.08, 0, y + 0.1, z - 0.06, '#a58a62')); for (let i = 0; i < n; i++) out.push(...shirt(-w / 2 + (i + 0.5) * w / n, y, z, col[(i * 5 + r * 3 + seed) % col.length])); }
  return out;
}
/** A folding table with its goods on it. */
function table(w: number, goods: 'shirts' | 'peanuts' | 'caps', x = 0, z = 0, seed = 0): THREE.BufferGeometry[] {
  const H = 2.45, d = 2.1, a = [box(w, 0.09, d, x, H, z, '#b9b5b1')]; for (const sx of [-1, 1]) for (const sz of [-1, 1]) a.push(box(0.09, H, 0.09, x + sx * (w / 2 - 0.35), H / 2, z + sz * (d / 2 - 0.2), '#6e7276'));
  if (goods === 'shirts') for (let i = 0, n = Math.floor(w / 1.05); i < n; i++) for (const r of [-0.5, 0.5]) { const k = 4 + (i * 7 + seed + (r > 0 ? 3 : 0)) % 6; for (let j = 0; j < k; j++) a.push(box(0.86, 0.085, 0.8, x - w / 2 + (i + 0.5) * w / n + 0.02 * ((j * 7) % 3 - 1), H + 0.09 + j * 0.09, z + r, MIX[(i * 3 + seed + (r > 0 ? 5 : 0) + (j > 5 ? 2 : 0)) % MIX.length])); }
  else if (goods === 'peanuts') { for (let i = 0, n = Math.floor(w / 0.3); i < n; i++) for (let r = 0; r < 4; r++) if ((i * 5 + r * 3 + seed) % 7) a.push(bag(x - w / 2 + (i + 0.5) * w / n, H + 0.25, z - 0.72 + r * 0.42, '#e9e4d6', 0.1 * (((i + r) * 5) % 3 - 1))); }
  else for (let i = 0, n = Math.floor(w / 0.85); i < n; i++) for (const r of [-0.5, 0.45]) { const c = MIX[(i * 5 + (r > 0 ? 2 : 0)) % 7], g = new THREE.SphereGeometry(0.31, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, 0.95, 1.12); g.translate(x - w / 2 + (i + 0.5) * w / n, H + 0.05, z + r); a.push(part(g, c), box(0.5, 0.035, 0.3, x - w / 2 + (i + 0.5) * w / n, H + 0.09, z + r + 0.42, c)); }
  return a;
}
/** A picnic cooler, 1.8 ft wide, with a carton on it or without. */
function cooler(x: number, z: number, body: string, lid: string, carton = false): THREE.BufferGeometry[] {
  const a = [box(1.8, 1.25, 1.15, x, 0.66, z, body), box(1.88, 0.24, 1.23, x, 1.4, z, lid), box(0.1, 0.12, 1.0, x - 0.95, 1.0, z, '#e8ebee'), box(0.1, 0.12, 1.0, x + 0.95, 1.0, z, '#e8ebee')];
  if (carton) a.push(box(1.3, 0.78, 0.95, x, 1.91, z, '#a07c50'), ...[-0.4, -0.13, 0.14, 0.41].flatMap(dx => [bag(x + dx, 2.42, z - 0.16, '#e9e4d6', 0.12), bag(x + dx + 0.08, 2.4, z + 0.2, '#e9e4d6', -0.1)]));
  else for (let i = 0; i < 5; i++) a.push(can(0.1, 0.6, x - 0.62 + i * 0.31, 1.82, z + (i % 2 ? 0.2 : -0.18), '#cfe0ea'), can(0.055, 0.1, x - 0.62 + i * 0.31, 2.16, z + (i % 2 ? 0.2 : -0.18), i % 2 ? '#2f63b5' : '#f2f2f2'));
  return a;
}
/** A board of shirt fronts on a pole, its top about 9 ft up: plain squares, the slogans of 2009 are not copied. */
const poleBoard = (x: number, z: number, cols: number, rows: number, seed: number) => {
  const w = cols * 1.12, h = rows * 1.25, a = [can(0.07, 9, x, 4.5, z - 0.1, '#dfe1e2'), box(w + 0.2, h + 0.2, 0.08, x, 9 - h / 2, z, '#e9e9e6')];
  for (let i = 0; i < cols; i++) for (let r = 0; r < rows; r++) { const c = MIX[(i * 3 + r * 5 + seed) % MIX.length], px = x + (i - (cols - 1) / 2) * 1.12, py = 9 - (r + 0.5) * 1.25; a.push(box(1.0, 1.12, 0.05, px, py, z + 0.06, c), box(0.55, 0.3, 0.02, px, py + 0.12, z + 0.1, c === '#f0efe9' ? BLUE : '#e9e8e2')); }
  return a;
};
/** The big stand of 2007 (Flickr 957976020): blue plywood counter 26 ft long, three cases of caps, five rows of shirts above. */
function bigStand(seed: number): THREE.BufferGeometry[] {
  const a = [box(26, 3.7, 0.12, 0, 1.85, 1.6, '#01336e'), box(26, 0.12, 2, 0, 3.7, 0.7, '#7d6b4f')];
  for (const x of [-9, 0, 9]) { a.push(box(5.2, 5, 0.1, x, 6.2, -1.7, '#b89a68')); for (let s = 0; s < 6; s++) { a.push(box(5.2, 0.07, 0.8, x, 4 + s * 0.85, -1.3, '#b89a68')); for (let i = 0; i < 6; i++) { const g = new THREE.SphereGeometry(0.29, 7, 3, 0, Math.PI * 2, 0, Math.PI / 2); g.translate(x - 2.1 + i * 0.84, 4.05 + s * 0.85, -1.3); a.push(part(g, MIX[(i * 5 + s + seed) % 7])); } } }
  for (let r = 0; r < 5; r++) { const y = 16.4 - r * 1.55; a.push(box(26, 0.1, 0.08, 0, y + 0.1, -1.9, '#a58a62')); for (let i = 0; i < 16; i++) if (r < 5) a.push(...shirt(-12.2 + i * 1.63, y, -1.8, MIX[(i * 5 + r * 3 + seed) % MIX.length])); }
  for (const x of [-13, -4.4, 4.4, 13]) a.push(box(0.16, 16.8, 0.16, x, 8.4, -2, '#a58a62'));
  for (let i = 0; i < 8; i++) a.push(box(0.86, 0.5, 0.8, -11 + i * 3.1, 4.0, 0.9, MIX[(i * 3 + seed) % MIX.length]));
  return a;
}
const words = (key: string, w: number, h: number, bg: string, ink: string, lines: [string, number, number][], draw?: (c: CanvasRenderingContext2D) => void) => sharedMat('street-' + key, () => mat({ roughness: 0.7, map: canvasTex('street-' + key, w, h, c => {
  c.fillStyle = bg; c.fillRect(0, 0, w, h); draw?.(c); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [t, y, px] of lines) { c.font = `800 ${px}px Arial, sans-serif`; c.fillText(t, w / 2, y, w * 0.92); }
}, false) }));

/** The Vienna Beef cart and its staff (28 September 2024). */
function cart(): Omit<Stall, 'at' | 'to'> {
  const a = [box(4, 1.2, 2, 0, 2.4, 0, '#f2cf1c'), box(4.04, 0.2, 2.04, 0, 2.05, 0, '#c8202a'), box(4.05, 0.12, 2.05, 0, 1.86, 0, '#1f4fae'), box(4.1, 0.1, 2.1, 0, 3.05, 0, '#c9ccd0'), box(4.4, 2.7, 2.4, 4.9, 1.75, -1.4, '#24272b'), box(4.5, 0.34, 2.5, 4.9, 3.28, -1.4, '#3a3e43'), box(4.42, 0.12, 2.42, 4.9, 0.95, -1.4, '#5a5f65'), box(0.9, 0.1, 0.12, 4.9, 3.0, -0.12, '#8d9196'), ...[-1.9, 1.9].flatMap(x => [-0.95, 0.95].map(z => can(0.2, 0.36, 4.9 + x, 0.2, -1.4 + z, '#17191c')))];
  for (const x of [-0.95, 0.95]) { const g = new THREE.CylinderGeometry(0.55, 0.55, 1.8, 14, 1, false, 0, Math.PI); g.rotateZ(Math.PI / 2); g.rotateX(-Math.PI / 2); g.translate(x, 3.06, 0); a.push(part(g, '#c3c7cb')); }
  for (const x of [-1.35, 1.35]) for (const z of [-1.08, 1.08]) { const t = new THREE.TorusGeometry(0.9, 0.06, 6, 20); t.translate(x, 0.96, z); a.push(part(t, '#23262a')); for (let s = 0; s < 5; s++) { const b = new THREE.BoxGeometry(0.04, 1.76, 0.04); b.rotateZ(s * Math.PI / 5); b.translate(x, 0.96, z); a.push(part(b, '#8d9196')); } }
  a.push(can(0.06, 5.2, 0, 5.6, -0.3, '#c8202a'));
  const side = words('viennaSide', 512, 154, '#f2cf1c', '#1f3f9a', [['Vienna Beef', 58, 74], ['Chicago\u2019s hot dog!', 122, 40]], c => { c.fillStyle = '#c8202a'; c.fillRect(0, 0, 512, 14); });
  const top = new THREE.Mesh(new THREE.ConeGeometry(3.75, 2, 8, 1, true), sharedMat('street-viennaTop', () => mat({ side: THREE.DoubleSide, roughness: 0.85, map: canvasTex('street-viennaTop', 2048, 256, (c, w, h) => {
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#d8232a' : '#f2d21f'; c.fillRect(i * w / 8, 0, w / 8, h); c.fillStyle = i % 2 ? '#f6f2e4' : '#1f3f9a'; c.textAlign = 'center'; c.font = `800 ${i % 2 ? 27 : 42}px Arial, sans-serif`; c.fillText(i % 2 ? 'www.viennabeef.com' : 'Vienna Beef', (i + 0.5) * w / 8, h - 26, w / 8 - 10); }
  }, false) }))); top.position.set(0, 7.3, -0.3); top.castShadow = true;
  const staff = { cloth: '#1c2440', pants: '#3a3a3c', body: 'mTee' };
  return { parts: a, extra: top, signs: [{ w: 3.9, h: 1.15, x: 0, y: 2.42, z: 1.03, m: side }, { w: 3.9, h: 1.15, x: 0, y: 2.42, z: -1.03, turn: Math.PI, m: side }],
    men: [{ x: -0.5, z: -2.0, look: [0.1, 1], rest: 'stand', act: 'sell', hat: BLUE, ...staff }, { x: 2.5, z: -1.7, look: [-0.5, 1], rest: 'foldarms', hat: '#b49a6c', ...staff }, { x: -0.4, z: 2.6, look: [0, -1], rest: 'stand' }, { x: 0.9, z: 3.6, look: [-0.3, -1], rest: 'pockets' }, { x: -1.6, z: 4.4, look: [0.5, -1], rest: 'stand' }] };
}
/** A yellow ticket trailer, April 2010; the words are the ones in the pictures. */
function ticketTrailer(): Omit<Stall, 'at' | 'to'> {
  const a = [box(10, 6.6, 6.6, 0, 4.7, 0, '#f0b414'), box(10.1, 0.14, 6.7, 0, 8.05, 0, '#d9a20f'), box(4.6, 0.12, 1, 0, 4.0, 3.7, '#c9ccd0'), box(4.4, 2.5, 0.06, 0, 5.4, 3.32, '#1c2026'), box(3, 0.15, 0.15, 6.4, 1.2, 0, '#2a2c2e')];
  for (const z of [-3.1, 3.1]) { const g = new THREE.CylinderGeometry(1.05, 1.05, 0.6, 16); g.rotateX(Math.PI / 2); g.translate(-1, 1.05, z); a.push(part(g, '#1c1d1f')); }
  const arrow = (c: CanvasRenderingContext2D, x: number, y: number) => { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x - 9, y); c.lineTo(x + 9, y); c.lineTo(x + 9, y + 26); c.lineTo(x + 22, y + 26); c.lineTo(x, y + 52); c.lineTo(x - 22, y + 26); c.lineTo(x - 9, y + 26); c.fill(); };
  const here = words('tickets', 384, 150, '#1f4f9e', '#ffffff', [['CUBS', 32, 38], ['TICKETS', 74, 38], ['HERE', 116, 38]], c => { arrow(c, 52, 46); arrow(c, 332, 46); });
  const side = words('ticketSide', 384, 360, '#f0b414', '#20416e', [], c => { c.strokeStyle = '#c4920c'; c.lineWidth = 3; c.strokeRect(120, 20, 130, 320); c.fillStyle = '#20416e'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 44px Arial, sans-serif'; [...'CUBS'].forEach((k, i) => c.fillText(k, 62, 70 + i * 62)); [...'TICKETS'].forEach((k, i) => c.fillText(k, 318, 40 + i * 46)); });
  a.push(box(5.4, 2.1, 5.4, -2.1, 9.2, 0, '#1f4f9e'));
  return { parts: a, men: [{ x: 0.3, z: 5.4, look: [-0.05, -1], rest: 'stand' }, { x: 1.6, z: 7.6, look: [-0.2, -1], rest: 'pockets' }],
    signs: [{ w: 5.4, h: 2.1, x: -2.1, y: 9.2, z: 2.72, m: here }, { w: 5.4, h: 2.1, x: -4.82, y: 9.2, z: 0, turn: -Math.PI / 2, m: here }, { w: 6.4, h: 6, x: -5.06, y: 4.8, z: 0, turn: -Math.PI / 2, m: side }] };
}
/** The truck hung with shirts, 14 August 2012; its two pale boards were not legible and are left plain. */
function shirtTruck(): Omit<Stall, 'at' | 'to'> {
  const a = [box(20, 0.25, 8, 0, 9, 0, '#a1a597'), box(20, 1.1, 7.6, 0, 1.7, 0, '#3d4247'), box(19.6, 6.2, 0.1, 0, 5.4, -3.6, '#8f948f'), box(6, 1.7, 0.08, -5, 9.9, 3.8, '#dcdcd2'), box(6, 1.7, 0.08, 5, 9.9, 3.8, '#dcdcd2')];
  for (const x of [-9.8, 0, 9.8]) a.push(box(0.16, 8, 0.16, x, 5, 3.7, '#6e7276')); for (const x of [-6.6, 6.6]) for (const z of [-3.2, 3.2]) { const g = new THREE.CylinderGeometry(1.2, 1.2, 0.7, 14); g.rotateX(Math.PI / 2); g.translate(x, 1.2, z); a.push(part(g, '#1c1d1f')); }
  const s = rack(19.4, 3, 8.4, MIX, 0, 2); for (const g of s) { g.translate(0, 0, 3.9); a.push(g); }
  a.push(...table(8, 'shirts', 0, 6.4, 3)); return { parts: a, men: [{ x: -1, z: 4.9, look: [0.2, 1], rest: 'stand', act: 'sell', cloth: BLUE, hat: BLUE }, { x: 1, z: 8.8, look: [-0.2, -1], rest: 'stand' }, { x: 3, z: 9.2, look: [-0.6, -1], rest: 'pockets' }] };
}
/** A rickshaw behind a bicycle, waiting at the curb. No picture was found, so it is plain. */
function pedicab(): Omit<Stall, 'at' | 'to'> {
  const a: THREE.BufferGeometry[] = [], wheel = (x: number, z: number) => { const t = new THREE.TorusGeometry(1.08, 0.07, 6, 22); t.rotateY(Math.PI / 2); t.translate(x, 1.15, z); a.push(part(t, '#1d1f22')); for (let s = 0; s < 6; s++) { const b = new THREE.BoxGeometry(0.02, 2.1, 0.02); b.rotateX(s * Math.PI / 6); b.translate(x, 1.15, z); a.push(part(b, '#9a9ea3')); } };
  wheel(0, 3.6); wheel(-1.75, -1.6); wheel(1.75, -1.6);
  const bar = (p: number[], q: number[], r: number, hex: string) => { const A = new THREE.Vector3(...p as [number, number, number]), B = new THREE.Vector3(...q as [number, number, number]), g = new THREE.CylinderGeometry(r, r, A.distanceTo(B), 7); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize())); g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); a.push(part(g, hex)); };
  const R = '#2d5a9e'; bar([0, 1.15, 3.6], [0, 2.7, 3.1], 0.07, R); bar([0, 2.5, 3.15], [0, 1.5, 0.6], 0.08, R); bar([0, 1.5, 0.6], [0, 2.9, 0.3], 0.07, R); bar([0, 1.5, 0.6], [0, 1.2, -1.6], 0.09, R); bar([-0.9, 3.2, 2.8], [0.9, 3.2, 2.8], 0.05, '#1d1f22'); bar([0, 2.7, 3.1], [0, 3.2, 2.8], 0.05, '#1d1f22'); bar([-1.75, 1.15, -1.6], [1.75, 1.15, -1.6], 0.07, '#4a4d52');
  a.push(box(0.6, 0.18, 0.9, 0, 3.0, 0.2, '#1d1f22'), box(3, 0.35, 1.5, 0, 1.9, -1.7, '#23262b'), box(3, 1.7, 0.25, 0, 2.8, -2.45, '#23262b'), box(3.1, 0.1, 1.4, 0, 1.0, -0.4, R)); for (const x of [-1.5, 1.5]) bar([x, 1.9, -2.5], [x, 5.6, -2.3], 0.05, '#4a4d52'); a.push(box(3.3, 0.08, 2.6, 0, 5.62, -1.4, R));
  return { parts: a, men: [{ x: 1.9, z: 1.2, look: [1, 0.2], rest: 'foldarms', cloth: '#3f7f4a' }] };
}

export interface StreetVendors { /** places taken, to keep the standing crowd out of them; and those in the roadway */ at: P2[]; road: P2[]; also: (to: Humans, eye: THREE.Vector3, t: number) => void }
const hash = (x: number) => { const s = Math.sin(x * 127.1) * 43758.5453; return s - Math.floor(s); };

function stalls(year: number, curb: Curb, grid: (e: number, n: number) => P2): Stall[] {
  const out: Stall[] = [], neg = (d: P2): P2 => [-d[0], -d[1]], mix = (a: P2, b: P2, k: number): P2 => { const v: P2 = [a[0] + b[0] * k, a[1] + b[1] * k], L = Math.hypot(...v); return [v[0] / L, v[1] / L]; };
  const A = /Addison/, S = /Sheffield/, W = /Waveland/, C = /Clark/, buyer = (x: number, z: number, i = 0): Man => ({ x, z, look: [-x * 0.35, -1], rest: (['stand', 'pockets', 'stand', 'foldarms'] as Pose[])[i % 4] });
  if (year === 2020) return out;   // no fans were let in during 2020
  if (year < 1993) { // an assumption: nothing dated has been found
    const q = curb(A, -136, -290, 2.6), d = wear(year);
    out.push({ at: q.p, to: q.out, parts: [carried('peanuts', year), ...(d.apron ? [apron()] : [])].map(g => { const k = g.clone(); k.translate(0, 2.93, 0); return k; }), men: [{ x: 0, z: 0, look: [0, 1], rest: 'carry', act: 'offer', hand: 'peanuts', cloth: d.cloth, hat: d.hat, pants: d.pants, body: d.body[0] }, buyer(-0.9, 3.4)] });
  }
  if (year >= 1990 && year < 2016) { // 1990: a table heaped with shirts, more hung from it, a seller in a pink cap; its corner is not known
    const q = curb(A, 440, -290, 3);
    out.push({ at: q.p, to: q.out, parts: [...table(6, 'shirts', 0, 0, year), ...[-2.2, -0.6, 1.0, 2.4].flatMap((x, i) => shirt(x, 2.35, 1.1, MIX[i * 2 + 1]))], men: [{ x: 0.3, z: -1.7, look: [0, 1], rest: 'stand', act: 'sell', hat: '#e79ab4' }, buyer(-1, 2.6), buyer(0.8, 3, 1)] });
  }
  if (year >= 1993) { // S4
    const q = curb(A, -136, -290, 2.4);
    out.push({ at: q.p, to: mix(q.out, q.t, 0.4), parts: [box(1.4, 1, 1.4, 0, 0.5, 0, '#a5834f'), box(1.5, 0.9, 1.1, 1.8, 0.45, 0.2, '#a07c50'), ...[-0.5, -0.2, 0.1, 0.4].flatMap(x => [bag(1.8 + x, 1.0, 0.0, '#e9e4d6', 0.1), bag(1.86 + x, 1.0, 0.4, '#e9e4d6', -0.1)])], men: [{ x: 0, z: 0, up: 1, look: [0, 1], rest: 'stand', act: 'hail', hand: 'peanuts', cloth: BLUE, hat: BLUE }, buyer(-1, 3.2)] });
  }
  if (year >= 2016) { // S1
    const q = curb(A, 436, -290, 2.6), r = curb(A, 452, -290, 2.6);
    out.push({ at: q.p, to: mix(neg(q.out), q.t, 0), parts: [...cooler(0, 0.4, '#3a6fb0', '#eef1f3', true)], men: [{ x: 0.3, z: -1.2, look: [-0.5, 1], rest: 'stand', act: 'sell', hand: 'peanuts', cloth: '#2f8f92', hat: '#23262b' }, buyer(1.9, -2.6, 1)] });
    out.push({ at: r.p, to: r.out, parts: [...cooler(0, 0, '#4a719a', '#c4d3e6')], men: [{ x: 1.7, z: 0.1, look: [-0.2, 1], rest: 'stand', act: 'hail', hat: BLUE }, buyer(-0.4, 2.6)] });
  }
  if (year >= 2006) { // S2, S3, and S5 or its like
    const q = curb(S, 440, -204, 2.2); out.push({ at: q.p, to: q.out, parts: [...rack(6, 3, 8.9, MIX, -1.2, 1).map(g => g.translate(-3.1, 0, 0)), ...rack(6, 2, 8.9, MIX, -1.2, 6).map(g => g.translate(3.1, 0, 0)), ...table(6, 'shirts', 0, 0.9, 4)], men: [{ x: 3.9, z: 1.0, look: [-0.2, 1], rest: 'stand', act: 'sell', cloth: BLUE, hat: BLUE }, buyer(-1.2, 3.6), buyer(0.9, 3.4, 1)] });
    const a = curb(A, 474, -215, 2.6), b = curb(A, 508, -215, 2.4), c = curb(A, 541, -215, 2.4);
    out.push({ at: a.p, to: a.out, parts: table(4.4, 'peanuts'), men: [{ x: 0.2, z: -1.7, look: [0, 1], rest: 'stand', act: 'sell', hand: 'peanuts', hat: '#8a2630' }, buyer(-0.6, 2.7), buyer(1.1, 3.3, 3)] });
    out.push({ at: b.p, to: b.out, parts: cooler(0, 0, '#3a6fb0', '#eef1f3'), men: [{ x: -1.7, z: 0.1, look: [0.2, 1], rest: 'pockets', act: 'hail', cloth: '#d9d9d4', hat: BLUE }] });
    const pen: THREE.BufferGeometry[] = [can(0.5, 1.2, 1.5, 0.6, 0.2, '#e4e6e8', 0.56, 12)]; for (let i = 0; i < 9; i++) { const x = 1.5 + 0.3 * Math.cos(i * 2.4), z = 0.2 + 0.3 * Math.sin(i * 2.4), h = 3.3 + 0.25 * (i % 4); pen.push(can(0.022, h, x, h / 2 + 0.2, z, '#c9b48a', 0.022, 5)); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([x, h + 0.2, z, x, h - 0.55, z, x + 1.35 * Math.cos(i * 2.4), h - 0.3, z + 1.35 * Math.sin(i * 2.4) * 0.6 + 0.12], 3)); g.computeVertexNormals(); pen.push(part(g, ['#26408c', '#26408c', '#b3202c', '#f0efe9'][i % 4])); }
    out.push({ at: c.p, to: c.out, parts: [...pen, ...rack(3.4, 2, 7.4, MIX, -0.9, 3).map(g => g.translate(-1.6, 0, 0))], men: [{ x: 0, z: 0, look: [0, 1], rest: 'stand', act: 'hail', cloth: BLUE }, buyer(-1.6, 2.8)] });
  }
  if (year >= 2024) { const q = curb(C, -120, -352, 2.4); out.push({ at: q.p, to: q.out, parts: rack(9.6, 1, 7.9, ['#2c3f9e', '#14151c', '#8a8f9c', '#3444a6', '#14151c', '#2c3f9e'], 0), men: [{ x: -5.6, z: 0.5, look: [0.4, 1], rest: 'stand', act: 'sell', cloth: BLUE, hat: BLUE }, buyer(1.2, 2.8, 1)] }); }
  if (year >= 2006 && year < 2016) { // S6 and Murphy's corner, S11
    [96, 112, 129, 144].slice(0, year < 2010 ? 4 : 3).forEach((e, i) => { const q = curb(W, e, 440, 1.6); out.push({ at: q.p, to: neg(q.out), parts: poleBoard(0, 0, 2 + (i + 1) % 2, 3 - i % 2, i * 4), men: [{ x: 0.75, z: -0.25, look: [-0.1, 1], rest: i % 2 ? 'pockets' : 'stand', act: 'hail', cloth: BLUE, hat: BLUE, pants: '#b8a98a' }] }); });
    [0, 1, 2].forEach(i => { const q = curb(S, 440, 368 - i * 13, 2); out.push({ at: q.p, to: q.out, parts: i === 1 ? rack(1.7, 1, 7.6, [BLUE], 0) : poleBoard(0, 0, 2, 4 - i, 3 + i * 5), men: [{ x: 0.8, z: -0.2, look: [0, 1], rest: 'stand', act: i ? 'hail' : 'sell', cloth: BLUE, hat: i === 1 ? undefined : BLUE }] }); });
    const q = curb(A, -232, -290, 2.4); out.push({ at: q.p, to: mix(neg(q.out), q.t, 0.4), parts: rack(1.7, 1, 7.8, [BLUE], 0), men: [{ x: 0.75, z: -0.1, look: [0, 1], rest: 'stand', act: 'hail', cloth: BLUE }] });
  }
  if (year >= 2016) { const q = curb(W, 128, 440, 2.4); out.push({ at: q.p, to: neg(q.out), parts: [...table(3, 'peanuts', -1.6), ...table(3, 'caps', 1.6)], men: [{ x: 0.1, z: -1.8, look: [0, 1], rest: 'stand', act: 'sell', hand: 'peanuts', cloth: '#5b5f66', hat: BLUE }] }); }
  if (year >= 2007 && year <= 2009) for (const [e, i] of [[-172, 0], [-142, 1]]) { const q = curb(W, e, 440, 20); out.push({ at: q.p, to: neg(q.out), parts: bigStand(i * 5), men: [{ x: -3, z: 0, look: [0.1, 1], rest: 'stand', act: 'sell', cloth: BLUE, hat: BLUE }, { x: 5, z: -0.2, look: [-0.2, 1], rest: 'foldarms', cloth: '#3a3d44' }, buyer(-4, 3.4), buyer(-1.6, 3.8, 1), buyer(3.4, 3.5, 2), buyer(8, 4, 3)] }); }
  if (year >= 2012 && year <= 2015) { const q = curb(A, 349, -290, 15.5); out.push({ at: q.p, to: neg(q.out), lot: true, ...shirtTruck() }); for (const [e, i] of [[372, 0], [360, 1]]) { const r = curb(A, e, -290, 2.6); out.push({ at: r.p, to: r.out, parts: cooler(0, 0, '#3a6fb0', '#eef1f3', i === 0), men: [{ x: 1.7, z: 0, look: [-0.2, 1], rest: 'stand', act: 'sell', hand: i === 0 ? 'peanuts' : undefined, cloth: '#eceae4', hat: BLUE }] }); } }
  if (year === 2010) { const q = curb(C, -110, -364, 16); out.push({ at: q.p, to: neg(q.out), ...ticketTrailer() }); }
  if (year >= 2024) out.push({ at: grid(-283, 78), to: mix(neg(grid(1, 0)), grid(0, 1), 0.35), y: -0.46, ...cart() }); // on the plaza's pavers, which lie at -0.46 (context.ts Y_FLAT)
  if (year >= 2019) for (const e of [-262, -276]) { const q = curb(A, e, -225, -4.4); out.push({ at: q.p, to: q.t[0] > 0 ? q.t : neg(q.t), y: -0.5, ...pedicab() }); }
  return out;
}

export function streetVendors(parent: THREE.Object3D, year: number, curb: Curb, grid: (e: number, n: number) => P2, coarse: boolean): StreetVendors {
  const F = 'streetVendors', list = stalls(year, curb, grid), crowd = new Crowd(year), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), tint = new THREE.Color(), rgb = (hex: string): [number, number, number] => { tint.set(hex); return [tint.r, tint.g, tint.b]; };
  const goods: THREE.BufferGeometry[] = [], all: { m: Man; who?: Person; h: number; M: number[]; p: THREE.Vector3; T: number }[] = [], look = sharedMat('streetGoods', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: THREE.DoubleSide }));
  const put = (m: THREE.Mesh) => { m.userData.feature = F; m.receiveShadow = true; parent.add(m); };
  list.forEach((s, si) => {
    const ang = Math.atan2(s.to[0], -s.to[1]), y = s.y ?? 0; M.compose(P.set(s.at[0], y, -s.at[1]), Q.setFromAxisAngle(UP, ang), new THREE.Vector3(1, 1, 1)); const here = M.clone();
    for (const g of s.parts) { const k = g.clone(); k.applyMatrix4(here); goods.push(k); }
    for (const q of s.signs ?? []) { const m = new THREE.Mesh(new THREE.PlaneGeometry(q.w, q.h), q.m); m.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(q.x, q.y, q.z), new THREE.Quaternion().setFromAxisAngle(UP, q.turn ?? 0), new THREE.Vector3(1, 1, 1)).premultiply(here)); put(m); }
    if (s.extra) { s.extra.applyMatrix4(here); put(s.extra as THREE.Mesh); }
    s.men.forEach((m, i) => { const h = year * 0.173 + si * 2.17 + i * 0.731, sz = 0.96 + 0.09 * hash(h * 3.3), p = new THREE.Vector3(m.x, 2.93 * sz + (m.up ?? 0), m.z).applyMatrix4(here); M.compose(p, Q.setFromAxisAngle(UP, ang + Math.atan2(m.look[0], m.look[1])), new THREE.Vector3(sz, sz, sz)); all.push({ m, h, M: [...M.elements], p, T: 8 + 7 * hash(h * 5.1) }); });
  });
  if (goods.length) { const g = mergeGeometries(goods.map(k => { const n = k.index ? k.toNonIndexed() : k; for (const a of Object.keys(n.attributes)) if (!['position', 'normal', 'color'].includes(a)) n.deleteAttribute(a); return n; }))!, m = new THREE.Mesh(g, look); m.castShadow = true; put(m); }
  // the bags held out, one mesh for all
  const held = all.filter(a => a.m.hand), bags = held.length ? new THREE.InstancedMesh(item('peanuts', year), look, held.length) : null, NONE = new THREE.Matrix4().makeScale(0, 0, 0), H = new THREE.Matrix4(), B = new THREE.Matrix4(), gait = [0, 0, 0], palms = new Map<string, number[]>();
  if (bags) { bags.frustumCulled = false; for (let i = 0; i < held.length; i++) bags.setMatrixAt(i, NONE); put(bags); }
  const smooth = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); }, far = coarse ? 140 : 420;
  return {
    at: list.map(s => s.at), road: list.filter(s => s.y === -0.5 || s.lot).map(s => s.at),
    also(to, eye, t) {
      if (!humansReady()) return; let k = 0;
      for (const a of all) {
        const d = a.p.distanceTo(eye), slot = a.m.hand ? k++ : -1; if (d > far) { if (slot >= 0) bags!.setMatrixAt(slot, NONE); continue; }
        if (!a.who) { const m = a.m, w = crowd.dress(a.h); a.who = person({ year, ...w, h: a.h, ...(m.cloth ? { cloth: rgb(m.cloth) } : {}), ...(m.hat ? { head: 'cap' as const, hat: rgb(m.hat) } : {}), ...(m.pants ? { pants: rgb(m.pants) } : {}) }); if (m.act) a.who.kit = false; if (m.hat) a.who.hatC = rgb(m.hat); if (m.pants) a.who.pants = rgb(m.pants); if (m.body && a.who.sex === 'm') a.who.body = m.body; }
        // he holds something out, or calls with a hand up, for a few seconds at a time, turning a little to whoever passes
        const u = (t + a.h * 37) % a.T, on = a.m.act ? smooth(1, 1.9, u) * (1 - smooth(a.T * 0.55, a.T * 0.55 + 1.1, u)) : 0, turn = a.m.act ? 0.32 * Math.sin(t * 0.21 + a.h * 9) + 0.18 * Math.sin(t * 0.53 + a.h * 5) : 0.05 * Math.sin(t * 0.3 + a.h * 7);
        B.fromArray(a.M).multiply(H.makeRotationY(turn)); gait[1] = on; to.add(a.who, B.elements, 0, d < 24 && !coarse ? 0 : 1, a.m.rest, a.m.act, gait);
        if (slot >= 0) { if (on > 0.5) { const key = a.who.sex + a.m.act; let at = palms.get(key); if (!at) palms.set(key, at = palmIn(a.who.sex, a.m.act!, 'R')); bags!.setMatrixAt(slot, H.makeTranslation(at[0], at[1] + 0.07, at[2] + 0.05).premultiply(B)); } else bags!.setMatrixAt(slot, NONE); }
      }
      if (bags) bags.instanceMatrix.needsUpdate = true;
    },
  };
}
