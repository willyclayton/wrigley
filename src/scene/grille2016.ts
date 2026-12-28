import * as THREE from 'three';
import * as T from './textures';
import { Kit, Path } from './exterior';
import { Front } from './facade2016';
import { alphaMat, kitSteel, mat, sharedMat, steelMat } from './park';
import { device } from './device';

// The ornamental steel grilles over the street storey, 2016 on, bar by bar. Pattern, counts and proportions are read from the 2017
// close-up (research/img/p2/facade-new/2017_sunburst-grille-close_184827b.jpg), heights and widths from the 2024 photograph whose camera
// is fitted (2024_west-elevation-tickets-grilles_8506.jpg), what stands behind them from that one, 2024_west-grilles-stairtower_8503.jpg,
// 2018_west-toyota-booth-stair_42488180875.jpg and 2017_west-tickets-grilles_185032.jpg. See catalog/facade-new.md 3.

/** Foot of the grille, on its ledge, and the four rails: under and over the lower frieze, under and over the upper one. */
const FOOT = 12.5, RAILS = [12.62, 14.42, 18.87, 20.8], SPRING = 20.9, RO = 3.6, RI = 1.77;

/** One straight member: from, to, breadth, back and front face in feet off the wall line; `end` closes its ends. */
interface Bar { x0: number; y0: number; x1: number; y1: number; t: number; o0: number; o1: number; end?: boolean }

/** Every member of a grille whose end posts stand `W` ft from its middle. */
function members(W: number): Bar[] {
  const out: Bar[] = [], P = Math.min(7.1, W - 1.6);
  const bar = (x0: number, y0: number, x1: number, y1: number, t: number, o0: number, o1: number, end = false) => out.push({ x0, y0, x1, y1, t, o0, o1, end });
  const arc = (r: number, a0: number, a1: number, n: number, t: number, o0: number, o1: number, cx = 0, cy = SPRING) => {
    for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n; bar(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(b) * r, cy + Math.sin(b) * r, t, o0, o1); }
  };
  for (const sg of [-1, 1]) {
    // posts with stepped square caps by the column and one panel in from it; the legs of the two arches
    for (const x of [W, P]) { bar(sg * x, FOOT, sg * x, 21.2, 0.28, 0, 0.28); bar(sg * x, 21, sg * x, 21.16, 0.42, -0.07, 0.35, true); bar(sg * x, 21.16, sg * x, 21.32, 0.55, -0.13, 0.41, true); bar(sg * x, 21.32, sg * x, 21.5, 0.4, -0.06, 0.34, true); }
    bar(sg * RO, FOOT, sg * RO, SPRING, 0.28, -0.04, 0.36); bar(sg * RI, FOOT, sg * RI, SPRING, 0.24, 0, 0.32);
    for (const y of [13.6, 19.9]) bar(sg * W, y, sg * (W + 0.75), y, 0.16, 0.08, 0.2); // brackets to the column
  }
  for (const y of RAILS) bar(-W, y, W, y, 0.17, 0.05, 0.23);
  // ten panels to a frieze: one, two, one between the arch legs, two in the middle, and back
  const cut = [-W, -P, -(P + RO) / 2, -RO, -RI, 0, RI, RO, (P + RO) / 2, P, W];
  for (const [y0, y1] of [[RAILS[0], RAILS[1]], [RAILS[2], RAILS[3]]]) for (let i = 0; i < 10; i++) {
    const [x0, x1] = [cut[i], cut[i + 1]], xm = (x0 + x1) / 2, ym = (y0 + y1) / 2, t = 0.06, a = 0.09, b = 0.17, R = 0.21, L = Math.hypot(x1 - x0, y1 - y0) / 2, dx = (x1 - xm) * R / L, dy = (y1 - ym) * R / L;
    // both diagonals, stopped by the ring in the middle; a diamond on the middles of the sides; the ring; its four spokes
    for (const [p, q] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { bar(xm + p * dx, ym + q * dy, p > 0 ? x1 : x0, q > 0 ? y1 : y0, t, a, b); bar(p > 0 ? x1 : x0, ym, xm, q > 0 ? y1 : y0, t, a, b); }
    bar(xm + R, ym, x1, ym, t, a, b); bar(x0, ym, xm - R, ym, t, a, b); bar(xm, ym + R, xm, y1, t, a, b); bar(xm, y0, xm, ym - R, t, a, b);
    arc(R, 0, Math.PI * 2, 8, 0.08, 0.05, 0.21, xm, ym);
    if (i === 1 || i === 4 || i === 7) bar(x1, y0, x1, y1, 0.08, 0.06, 0.2);
  }
  // upright bars about 5 in apart between the friezes
  const posts = [-W, -P, -RO, -RI, RI, RO, P, W];
  for (let i = 0; i < 7; i++) { const [x0, x1] = [posts[i], posts[i + 1]], n = Math.round((x1 - x0) / 0.45); for (let j = 1; j < n; j++) { const x = x0 + (x1 - x0) * j / n; bar(x, RAILS[1], x, RAILS[2], 0.085, 0.1, 0.185); } }
  // the head: two arches, 22 flat rays from the inner one through the outer to square studs, a fan on a half rosette inside
  arc(RO, 0, Math.PI, 26, 0.27, -0.04, 0.36); arc(RI, 0, Math.PI, 18, 0.22, 0, 0.32); arc(0.72, 0, Math.PI, 10, 0.1, 0.06, 0.22); arc(0.42, 0, Math.PI, 8, 0.1, 0.06, 0.22);
  for (let i = 0; i < 22; i++) { const a = (4 + i * 172 / 21) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); bar(c * RI, SPRING + s * RI, c * 4.05, SPRING + s * 4.05, 0.085, 0.08, 0.24); bar(c * 4.03, SPRING + s * 4.03, c * 4.17, SPRING + s * 4.17, 0.15, 0.08, 0.24, true); }
  for (let i = 0; i < 18; i++) { const a = (i + 0.5) / 18 * Math.PI, c = Math.cos(a), s = Math.sin(a); bar(c * 0.72, SPRING + s * 0.72, c * 1.6, SPRING + s * 1.6, 0.06, 0.1, 0.2); bar(c * 1.54, SPRING + s * 1.54, c * 1.66, SPRING + s * 1.66, 0.11, 0.09, 0.21, true); }
  for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * Math.PI; bar(Math.cos(a) * 0.42, SPRING + Math.sin(a) * 0.42, Math.cos(a) * 0.72, SPRING + Math.sin(a) * 0.72, 0.1, 0.1, 0.2); }
  return out;
}

/** How light a member's front looks: the frame, arches and rings pale, the rays and uprights darker, the thin diagonals darkest (2017
 *  close-up; the fronts of the thin ones are rounded and seen half from the side). */
const tone = (t: number) => t > 0.2 ? 1 : t > 0.1 ? 0.92 : t > 0.082 ? 0.62 : t > 0.07 ? 0.85 : 0.5;
/** The members as four-sided bars, their sides and backs in shade. */
function bars(f: Front, list: Bar[]): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], col: number[] = [];
  const face = (q: [number, number, number][], k = 0.22) => { for (const i of [0, 1, 2, 0, 2, 3]) { const p = q[i]; pos.push(...f.at(p).toArray()); col.push(k, k, k); uv.push((f.sm + p[0] + p[1]) / 10, p[2] / 10); } };
  for (const { x0, y0, x1, y1, t, o0, o1, end } of list) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1, px = -(y1 - y0) / L * t / 2, py = (x1 - x0) / L * t / 2;
    const at = (e: number, s: number, o: number): [number, number, number] => [(e ? x1 : x0) + px * s, o, (e ? y1 : y0) + py * s];
    face([at(0, -1, o1), at(1, -1, o1), at(1, 1, o1), at(0, 1, o1)], tone(t)); face([at(0, 1, o0), at(1, 1, o0), at(1, -1, o0), at(0, -1, o0)]);
    face([at(0, 1, o1), at(1, 1, o1), at(1, 1, o0), at(0, 1, o0)]); face([at(0, -1, o0), at(1, -1, o0), at(1, -1, o1), at(0, -1, o1)]);
    if (end) { face([at(1, -1, o1), at(1, -1, o0), at(1, 1, o0), at(1, 1, o1)]); face([at(0, -1, o0), at(0, -1, o1), at(0, 1, o1), at(0, 1, o0)]); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
/** The same members drawn flat, for a device short of memory. */
function flatTex(hex: string, W: number, H: number): THREE.CanvasTexture {
  return T.canvasTex('grille16' + hex, 768, 616, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.strokeStyle = hex; const sx = w / (2 * W), sy = h / H;
    for (const b of members(W - 0.72)) { c.lineWidth = Math.max(2.2, b.t * sx); c.beginPath(); c.moveTo((b.x0 + W) * sx, h - (b.y0 - FOOT) * sy); c.lineTo((b.x1 + W) * sx, h - (b.y1 - FOOT) * sy); c.stroke(); }
  });
}

/** Partition behind the ticket bays' grilles: upright seams about 15 in apart. One tile is 10 ft. */
const partitionM = () => sharedMat('g16Part', () => mat({ map: T.canvasTex('g16Part', 256, 128, (c, w, h) => {
  c.fillStyle = '#aba695'; c.fillRect(0, 0, w, h); T.blotches(c, w, h, 8, 0.04, 6, 20, 70);
  for (let x = 0; x < w; x += 32) { c.fillStyle = 'rgba(0,0,0,0.42)'; c.fillRect(x, 0, 2, h); c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(x + 2, 0, 1, h); }
}), roughness: 0.85, side: THREE.DoubleSide }));
/** Openings and doors in it, feet from the bay's left column line, and the head's height: bay 20 measured in 2024 (8506), 19 and 22 read by
 *  eye in the same photograph and 8503. `door`: closed by pale leaves. */
const OPENINGS: Record<number, [x0: number, x1: number, head: number, door?: boolean][]> = { 19: [[2.4, 4.6, 17, true]], 20: [[3.2, 4.8, 17], [6.2, 7.7, 16.9], [9.3, 11.8, 17, true]], 22: [[4, 6.4, 17, true]] };

export interface GrilleBay { kit: Kit; path: Path; year: number; k: number; s0: number; s1: number; steel: number; m0: number; top: number; /** the recess is closed on this side: the next bay has none */ endL: boolean; endR: boolean }

/** A bay's grille and what is seen through it, from the ledge at m0 to the brick band's top. */
export function grille16(x: GrilleBay) {
  const { kit, path, year, k, m0, top } = x, f = new Front(kit, path, x.s0, x.s1), hw = f.w / 2, D = 6, west = k <= 22;
  if (device.light || device.phone) { const hex = '#' + x.steel.toString(16).padStart(6, '0'); f.face(-hw + 0.75, hw - 0.75, FOOT, FOOT + 12.7, 0.15, alphaMat('g16' + hex, flatTex(hex, hw - 0.75, 12.7), { depthWrite: true, transparent: false, alphaTest: 0.45, metalness: 0.3 }), [0, 0, 1, 0, 1, 1, 0, 1]); }
  else kit.raw(bars(f, members(hw - 0.72)), kitSteel(x.steel));
  // the room behind: a deep brown, nearly black between the bars, with paler beams under its ceiling (2017, 2024)
  const room = sharedMat('g16Room', () => mat({ map: T.concreteDetail('#3a352f', 'g16roomB'), roughness: 1, side: THREE.DoubleSide })), beam = sharedMat('g16Beam', () => mat({ color: 0x8a8375, roughness: 0.9 }));
  f.face(-hw, hw, m0, top, -D, room); f.quad([[-hw, 0, m0], [hw, 0, m0], [hw, -D, m0], [-hw, -D, m0]], room, [0, 0, 2, 0, 2, 0.6, 0, 0.6]); f.quad([[-hw, -D, top], [hw, -D, top], [hw, 0, top], [-hw, 0, top]], room, [0, 0, 2, 0, 2, 0.6, 0, 0.6]);
  if (x.endL) f.quad([[-hw, 0, m0], [-hw, -D, m0], [-hw, -D, top], [-hw, 0, top]], room, [0, 0, 0.6, 0, 0.6, 1.4, 0, 1.4]); if (x.endR) f.quad([[hw, -D, m0], [hw, 0, m0], [hw, 0, top], [hw, -D, top]], room, [0, 0, 0.6, 0, 0.6, 1.4, 0, 1.4]);
  for (const c of [-hw / 2, hw / 2]) f.box(c, 0.55, top - 0.75, 0.74, -D, D - 0.3, beam);
  if (!west) return;
  // 2016-17: wire fencing just inside the grilles to about 17.5 ft (2017)
  if (year <= 2017) { if (k >= 15) f.face(-hw, hw, m0, 17.5, -0.7, alphaMat('g16Wire', T.chainLinkTexture('#8f968f', 0.9), { roughness: 0.5 }), [0, 0, f.w / 1.5, 0, f.w / 1.5, 3.4, 0, 3.4]); return; }
  // from 2018 a seamed khaki partition behind bays 15-22, doors in it, a lagged pipe, a tray and lit tubes over it (2018, 2024); a plain
  // wall the full height behind the grille of bay 5 (2024_west-north-end-sandberg_54288845405.jpg; 2018-23 held the same, an assumption)
  if (k === 5) { f.face(-hw, hw, m0, top, -2.2, partitionM()); return; }
  if (k < 15) return;
  const part = partitionM(), pt = 19.7, o = -3.5, holes = (OPENINGS[k] ?? []).map(([a, b, h, door]) => ({ a: a - hw, b: b - hw, h, door })); let at = -hw;
  for (const q of holes) {
    f.face(at, q.a, m0, pt, o, part); f.face(q.a, q.b, q.h, pt, o, part); at = q.b;
    if (q.door) { const leaf = sharedMat('g16Door', () => mat({ color: 0xc9c6ba, roughness: 0.7 })), w = q.b - q.a; f.face(q.a, q.b, m0, q.h, o - 0.12, leaf); f.box((q.a + q.b) / 2, w + 0.3, q.h, 0.16, o - 0.1, 0.22, beam); for (const e of [q.a, q.b]) f.box(e, 0.16, m0, q.h - m0, o - 0.1, 0.22, beam); f.box((q.a + q.b) / 2, 0.05, m0, q.h - m0, o - 0.12, 0.04, sharedMat('f16Joint', () => mat({ color: 0x5b5850, roughness: 1 }))); }
  }
  f.face(at, hw, m0, pt, o, part); f.box(0, f.w, pt, 0.1, o, 0.2, beam);
  const lag = sharedMat('g16Lag', () => mat({ color: 0xc3c0b6, roughness: 0.8 })), tray = steelMat(0x3b3f3d), tube = sharedMat('g16Tube', () => mat({ color: 0xfff4d8, emissive: 0xffe6a8, emissiveIntensity: 0.9, roughness: 0.5 }));
  const pipe = new THREE.CylinderGeometry(0.42, 0.42, f.w, 12, 1, true); pipe.rotateZ(Math.PI / 2); kit.put(path, f.sm, pipe, lag, -1.7, 22.2);
  f.box(0, f.w, 23.6, 0.14, -3.1, 0.9, tray); f.box(0, f.w, 24.4, 0.12, -1.4, 0.12, tray); for (const c of [-hw / 2, hw / 2]) f.box(c, 4, 23.1, 0.1, -2.7, 0.16, tube);
}
