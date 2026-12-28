import * as THREE from 'three';
import type { Kit } from './blocks';
import { hash, type P2 } from './geom';
import type { Walls } from './houses';
import { PANE, SKIN } from './modern';

// Hotel Zachary, across Clark from the ballpark, 2018 on. Its outline is OpenStreetMap's (way 424621447); what stands on it is read
// from photographs whose cameras were solved against that outline:
//  - from the air over the plaza, 17 June 2022 (Commons, Hotel_Zachary_Chicago.jpg, Sea Cow, CC BY-SA 4.0; kept as research/img/p2/
//    zachary/2022_Hotel_Zachary_Chicago.jpg): every place along the Clark front, the roofs, the north side;
//  - from the south-west while it was being built, 15 October 2017 (Commons, Hotel_Zachary_under_construction_(26370796339).jpg): the
//    storeys counted, the Addison corner, the west side as far as the picture goes;
//  - across the plaza, summer 2018 (research/img/p2/facade-new/2018_gallagher-way-pylon-zachary_43344242442.jpg): curtains, pergolas
//    and shop signs in the first year; and up Clark (research/img/p2/clark/42675599654.jpg).
// Seven levels: two of shops, four rows of rooms and one tall floor on top, which is glass in the drum and a band of brick over Clark.
// Until 28 Dec 2026 the model had five rows of rooms, and the terraces, tower and name stood up to 30 ft from their places.
// Error: about 2 ft along the front, 1 to 2 ft in height, 3 to 5 ft in how far the rooms stand back from the street.
// Assumed: the shop windows on Addison follow those on Clark; brick on the south-west walls (sheathing in 2017); the west side
// beyond the 2017 picture and the second western wing; the glass behind the terraces. The black pergolas and the signs of 2022 are
// taken to start that year; everything is held to 2025. Words partly hidden in a photograph are left out.

/** Feet north along the Clark front from its south end (s) and in from Clark (D): the frame everything here is measured in. */
type SD = P2;
interface Hole { x0: number; x1: number; y0: number; y1: number; pane: number }

const F = 'hotel', BLD = 0.63, POD = 32, DECK = 15.8, FL = 10.6, NF = 4, LOW = 78.9, BAND = 92.8, DRUM = 98.8, GL = 22.2, WALL = 25.4;
/** The sill of each row of rooms; the fifth is the edge of the roof over them. A fascia 3 ft high hangs below each. */
const sill = (f: number) => 36.5 + FL * f;
const K = (h: number) => new THREE.Color(h), WHITE = K(0xffffff), STONE = new THREE.Color(0.82, 0.50, 0.44), BLACK = K(0x1b1b1d), PALE = K(0xd9d7d0);
const len = (a: P2, b: P2) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Words squeezed into the board, one line under another. */
const words = (text: string, font: string, fg: string, bg?: string) => (c: CanvasRenderingContext2D, w: number, h: number) => {
  c.clearRect(0, 0, w, h); if (bg) { c.fillStyle = bg; c.fillRect(0, 0, w, h); }
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; const l = text.split('\n'), s = h / l.length;
  l.forEach((t, i) => { c.font = font.replace('#', String(Math.round(s * 0.92))); const k = Math.min(1, w * 0.97 / c.measureText(t).width); c.save(); c.translate(w / 2, s * (i + 0.54)); c.scale(k, 1); c.fillText(t, 0, 0); c.restore(); });
};

/** Words that fill the board from edge to edge, capitals as tall as it is; `halo` a line of light round them. */
const caps = (text: string, font: string, fg: string, halo?: string) => (c: CanvasRenderingContext2D, w: number, h: number) => {
  c.clearRect(0, 0, w, h); c.font = font.replace('#', '200'); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; const m = c.measureText(text), e = halo ? h * 0.07 : 1, a = m.actualBoundingBoxAscent, b = m.actualBoundingBoxDescent, l = m.actualBoundingBoxLeft, r = m.actualBoundingBoxRight;
  c.translate(e, e); c.scale((w - 2 * e) / (l + r), (h - 2 * e) / (a + b)); if (halo) { c.strokeStyle = halo; c.lineWidth = 22; c.lineJoin = 'round'; c.strokeText(text, l, a); } c.fillStyle = fg; c.fillText(text, l, a); c.setTransform(1, 0, 0, 1, 0, 0);
};

/** Builds the hotel on its mapped outline (counter-clockwise, field feet) and returns the height of the drum. */
export function hotelZachary(k: Kit, p: P2[]): number {
  const mw = k.B(F, 'modern') as Walls, pl = k.B(F, 'plain'), rf = k.B(F, 'roof', undefined, false), rl = k.B(F, 'railing'), seen22 = k.year >= 2022;
  // the Clark front is the longest side; the outline runs counter-clockwise, so it goes south to north with the inside on its left
  const n = p.length; let ci = 0; for (let i = 0; i < n; i++) if (len(p[i], p[(i + 1) % n]) > len(p[ci], p[(ci + 1) % n])) ci = i;
  const a0 = p[ci], c0 = p[(ci + 1) % n], L0 = len(a0, c0), dir: P2 = [(c0[0] - a0[0]) / L0, (c0[1] - a0[1]) / L0], ang = Math.atan2(dir[1], dir[0]);
  const P = (q: SD): P2 => [a0[0] + dir[0] * q[0] - dir[1] * q[1], a0[1] + dir[1] * q[0] + dir[0] * q[1]];
  const sd = (q: P2): SD => [(q[0] - a0[0]) * dir[0] + (q[1] - a0[1]) * dir[1], (q[1] - a0[1]) * dir[0] - (q[0] - a0[0]) * dir[1]];
  const foot = Array.from({ length: n }, (_, i) => sd(p[(ci + i) % n]));
  const on = (a: SD, b: SD, t: number): SD => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

  // ---- tools: a wall faces the right of its direction, so north when D grows and Clark when s grows
  const BRICK = new THREE.Color(0.8, 0.9, 0.97), GREY = new THREE.Color(0.72, 0.72, 0.73); // the podium's brick reads (135,75,60) from the air, the fascias (125,128,130) from the plaza (17 June 2022, summer 2018)
  const W = (a: SD, b: SD, y0: number, y1: number, pane: number, skin: number, x = 0, tint = skin === SKIN.brick ? BRICK : skin === SKIN.fascia ? GREY : WHITE) => { if (y1 - y0 > 0.02 && len(a, b) > 0.02) mw.panel(P(a), P(b), y0, y1, pane, skin, tint, BLD, hash(y0 * 1.7 + x * 0.31 + a[1] * 0.7), x + 393); };
  /** A storey of wall with openings, their ends in feet from a; `x`: feet of wall before a, so that the courses run on. */
  const wall = (a: SD, b: SD, y0: number, y1: number, skin: number, holes: Hole[] = [], x = 0, tint?: THREE.Color) => {
    const L = len(a, b), at = (t: number) => on(a, b, t / L); let c = 0;
    for (const h of holes) {
      W(at(c), at(h.x0), y0, y1, PANE.none, skin, x + c, tint);
      W(at(h.x0), at(h.x1), y0, h.y0, PANE.none, skin, x + h.x0, tint); W(at(h.x0), at(h.x1), h.y0, h.y1, h.pane, skin, x + h.x0, tint); W(at(h.x0), at(h.x1), h.y1, y1, PANE.none, skin, x + h.x0, tint);
      c = h.x1;
    }
    W(at(c), b, y0, y1, PANE.none, skin, x + c, tint);
  };
  /** A shop window or a wide upper one by the size of its glass. `shop` draws its glass inside the panel's margins (modern.ts). */
  const shop = (x0: number, x1: number, y0: number, y1: number): Hole => { const m = Math.min(1, 0.06 / 0.88 * (x1 - x0)); return { x0: x0 - m, x1: x1 + m, y0: y0 - 1.2, y1: y1 + 2.6, pane: PANE.shop }; };
  const wide = (x0: number, x1: number, y0 = 18.3, y1 = 28.5, pane: number = PANE.strip): Hole => ({ x0, x1, y0, y1, pane });
  const line = (l: SD[], prof: [number, number][], skin: number, tint = WHITE, closed = false) => mw.run(l.map(P), prof, skin, tint, BLD, closed);
  /** A sill of pale red stone under an opening, and the same stone on top of a wall. */
  const sillAt = (a: SD, b: SD, x0: number, x1: number, y: number) => { const L = len(a, b); line([on(a, b, (x0 - 0.3) / L), on(a, b, (x1 + 0.3) / L)], [[0, y - 0.55], [0.35, y - 0.55], [0.35, y], [0, y + 0.03]], SKIN.trim, STONE); };
  const coping = (l: SD[], y: number, back = 1) => line(l, [[0, y - 0.6], [0.3, y - 0.6], [0.3, y + 0.25], [-back, y + 0.25], [-back, y - 0.2]], SKIN.trim, STONE);
  const bx = (s0: number, s1: number, d0: number, d1: number, y0: number, y1: number, c: THREE.Color, gb = pl) => { const m = P([(s0 + s1) / 2, (d0 + d1) / 2]); gb.box(m[0], m[1], y0, s1 - s0, y1 - y0, d1 - d0, ang, c); };
  const flat = (l: SD[], y: number, c: THREE.Color, gb = pl, ft = 10) => gb.poly(l.map(P), y, c, q => [q[0] / ft, q[1] / ft]);
  const rail = (a: SD, b: SD, y: number, c = BLACK, h = 3.5) => rl.wall(P(a), P(b), y, y + h, 0, len(a, b) / 3, 0, 1, c);
  /** A balcony's rail: clear glass in a dark frame, a post every three feet or so. */
  const pane = (a: SD, b: SD, y: number) => { const L = len(a, b), m = Math.max(1, Math.round(L / 3)); k.B(F, 'glassrail', k.glass(), false).wall(P(a), P(b), y + 0.25, y + 3.4, 0, 1, 0, 1, WHITE); mw.run([a, b].map(P), [[0, y + 3.4], [0.12, y + 3.4], [0.12, y + 3.55], [-0.05, y + 3.55]], SKIN.black, WHITE, BLD, false); for (let i = 0; i <= m; i++) { const q = on(a, b, i / m); post(q[0], q[1], y, y + 3.45, 0.06, BLACK, 4); } };
  const post = (s: number, d: number, y0: number, y1: number, r: number, c: THREE.Color, seg = 8) => { const g = new THREE.CylinderGeometry(r, r, y1 - y0, seg), q = P([s, d]); g.translate(q[0], (y0 + y1) / 2, -q[1]); pl.add(g, c); };
  const sedum = (l: SD[], y: number) => flat(l, y, y > 60 ? new THREE.Color(0.53, 0.37, 0.8) : new THREE.Color(0.53, 0.53, 0.46), k.green ? k.B(F, 'zach-green', k.green()) : pl, 20);
  const sign = (key: string, a: SD, b: SD, y0: number, y1: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) => k.put(k.B(F, 'zs-' + key, k.sign('zach-' + key, len(a, b), y1 - y0, draw)), P(a), P(b), y0, y1);
  /** Flower boxes in an open window: orange and yellow over hanging green (2022). */
  const flowers = (a: SD, b: SD, x0: number, x1: number, y: number) => {
    const L = len(a, b), o: P2 = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L], at = (x: number, d: number): SD => { const q = on(a, b, x / L); return [q[0] + o[0] * d, q[1] + o[1] * d]; }, turn = ang + Math.atan2(b[1] - a[1], b[0] - a[0]);
    const m = P(at((x0 + x1) / 2, 0.45)); pl.box(m[0], m[1], y - 0.2, x1 - x0, 0.8, 0.8, turn, K(0x3a2d22));
    for (let x = x0 + 0.3, i = 0; x < x1 - 0.2; x += 0.42, i++) { const h = hash(i * 3.7 + x0 + a[1]), q = P(at(x, 0.35 + 0.5 * hash(i * 1.9 + x0))), g = h < 0.55; pl.box(q[0], q[1], g ? y - 0.4 - 1.1 * h : y + 0.5, 0.45, g ? 1.4 + h : 0.55, 0.4, turn + h * 3, g ? K(0x4d6b2c) : K(h < 0.8 ? 0xd9702a : 0xe0b23a)); }
  };
  const [q0, q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, q11, q12, q13, q14, q15, q16, q17] = foot;
  // the bays of glass repeat every 26.2 ft, white columns between them
  const COL = Array.from({ length: 12 }, (_, i) => 52.3 + 26.2 * i), T1 = [117.5, 188.7], TW = [188.7, 218.7], T2 = [218.7, 294.5], BAY = [199, 222], NB = [341.7, 349.4];

  // ---- the podium on Clark: four bays of brick, a terrace, the entrance tower, a second terrace, the block with BIG STAR
  const up = [[8.5, 33], [37, 61], [65, 88], [92, 114.5]], lo = [[9, 32], [37.5, 60.5], [65, 87.5], [93.5, 113.5]];
  { const a: SD = [0, 0], b: SD = [T1[0], 0];
    wall(a, b, -0.7, 17.2, SKIN.brick, [...lo.slice(0, 3).map(([x, y]) => shop(x, y, 3.8, 12.5)), shop(lo[3][0], lo[3][1], 0.8, 12.6)]);
    wall(a, b, 17.2, POD, SKIN.brick, up.map(([x, y], i) => wide(x, y, 18.3, 28.5, seen22 && i < 2 ? PANE.open : PANE.strip)));
    for (const [x, y] of lo.slice(0, 3)) sillAt(a, b, x, y, 3.8); for (const [x, y] of up) sillAt(a, b, x, y, 18.3);
    if (seen22) for (const [x, y] of up.slice(0, 2)) flowers(a, b, x + 0.4, y - 0.4, 18.4); }
  { const a: SD = [T2[1], 0], b: SD = q1, x = T2[1];
    wall(a, b, -0.7, 17.2, SKIN.brick, [shop(299.5 - x, 306 - x, 0.8, 12), shop(308 - x, 334 - x, 4.6, 12)], x); wall(a, b, 17.2, POD, SKIN.brick, [wide(298.7 - x, 334 - x)], x); sillAt(a, b, 308 - x, 334 - x, 4.6); sillAt(a, b, 298.7 - x, 334 - x, 18.3);
    rail([300, -0.3], [333, -0.3], 18.4, BLACK, 3);
    wall([x, 16], a, DECK, POD, SKIN.brick); wall([T1[0], 0], [T1[0], 16], DECK, POD, SKIN.brick); }
  // the north faces: the block's short side, the pier beside it, and the long side with its patio (2022: open below, black windows above)
  wall(q1, q2, -0.7, 17.2, SKIN.brick, [{ x0: 4, x1: 21, y0: 0.4, y1: 12, pane: PANE.open }], 340); wall(q1, q2, 17.2, POD, SKIN.brick, [wide(4, 21)], 340); sillAt(q1, q2, 4, 21, 18.3);
  wall(q2, q3, -0.7, 17.2, SKIN.brick, [{ x0: 0.5, x1: 6.5, y0: 0.4, y1: 12, pane: PANE.open }], 366); wall(q2, q3, 17.2, POD, SKIN.brick, [wide(0.6, 6.6)], 366);
  { const nb = [[5, 25], [29.5, 49.5], [54, 73]]; wall(q3, q4, -0.7, 17.2, SKIN.brick, nb.map(([x0, x1]) => ({ x0, x1, y0: 0.4, y1: 12, pane: PANE.open })), 377); wall(q3, q4, 17.2, POD, SKIN.brick, nb.map(([x, y]) => wide(x, y)), 377); for (const [x, y] of nb) sillAt(q3, q4, x, y, 18.3); }
  // the Addison side: the Clark pattern again, except the rounded corner, which is plain (2022)
  { const c = foot.slice(17).concat([q0]); let x = 0; for (let i = 0; i + 1 < c.length; i++) { wall(c[i], c[i + 1], -0.7, POD, SKIN.brick, [], x); x += len(c[i], c[i + 1]); } }
  ([[q13, q14, [[3.5, 20.5], [24.5, 41.5]]], [q14, q15, [[1.8, 15.8]]], [q15, q16, [[1.6, 14]]], [q16, q17, [[1.5, 9.6]]]] as [SD, SD, number[][]][]).forEach(([a, b, w], i) => {
    const open = seen22 && i === 3; wall(a, b, -0.7, 17.2, SKIN.brick, w.map(([x, y]) => shop(x, y, 3.8, 12.5)), i * 50); wall(a, b, 17.2, POD, SKIN.brick, w.map(([x, y]) => wide(x, y, 18.3, 28.5, open ? PANE.open : PANE.strip)), i * 50);
    for (const [x, y] of w) { sillAt(a, b, x, y, 3.8); sillAt(a, b, x, y, 18.3); if (open) flowers(a, b, x + 0.3, y - 0.3, 18.4); }
  });
  coping([...foot.slice(13), q0, [T1[0], 0], [T1[0], 16]], POD); coping([[T2[1], 16], [T2[1], 0], q1, q2], POD);
  // the yellow line over the shop windows of the north corner, and the band's name three times (2022)
  if (seen22) line([[T2[1] + 16, 0], q1, q2, q3, on(q3, q4, 0.97)], [[0, 14.2], [0.12, 14.2], [0.12, 14.5], [0, 14.5]], SKIN.trim, new THREE.Color(1.5, 0.85, 0.12));

  // ---- the two terraces, one storey up between the blocks, a pergola in three parts over each: brown in 2018, black in 2022
  const wood = K(seen22 ? 0x18181a : 0x6a452c);
  const pergola = (s0: number, s1: number) => {
    for (let i = 0; i < 14; i++) { const s = s0 + 0.4 + (s1 - s0 - 0.8) * i / 13; bx(s - 0.12, s + 0.12, 2, 16.4, 30.7, 31.35, wood); }
    for (const d of [3.6, 9.3, 15]) bx(s0, s1, d - 0.12, d + 0.12, 30.4, 30.7, wood);
  };
  for (const [[ta, tb], parts, par] of [[T1, [[118.6, 137.2], [142, 163.8], [168.2, 187.6]], 19], [T2, [[220, 241.6], [245.4, 267], [271.4, 293.2]], 18.8]] as [number[], number[][], number][]) {
    flat([[ta, 0.4], [tb, 0.4], [tb, 16], [ta, 16]], DECK, K(0xb7ab98)); W([tb, 1], [ta, 1], DECK, par, PANE.none, SKIN.brick); coping([[ta, 0], [tb, 0]], par); rail([ta + 0.4, 0.35], [tb - 0.4, 0.35], par + 0.1, BLACK, 2.2);
    for (const [x, y] of parts) pergola(x, y);
    for (let i = 0; i < 2; i++) { const g0 = parts[i][1], g1 = parts[i + 1][0]; // the posts stand in bundles between the parts, deep beams across them
      for (const s of [g0 + 0.3, (g0 + g1) / 2, g1 - 0.3]) { for (const d of [2.6, 15.4]) bx(s - 0.25, s + 0.25, d - 0.25, d + 0.25, DECK, 30.4, wood); bx(s - 0.18, s + 0.18, 2, 16, 29.4, 30.4, wood); } }
    // the back of the terrace: dark open bays some 20 ft wide between brick piers, up to 29.3 ft (2018 and 2022)
    const L = tb - ta, m = Math.round(L / 23); wall([ta, 16], [tb, 16], DECK, POD, SKIN.brick, Array.from({ length: m }, (_, i) => ({ x0: L * i / m + 1.5, x1: L * (i + 1) / m - 1.5, y0: DECK, y1: 29.3, pane: PANE.open })), ta); coping([[ta, 16], [tb, 16]], POD);
    // tables and white seats, set out by rule
    for (let i = 0; i < 9; i++) for (const d of [4.2, 11.4]) { const s = ta + 4.5 + (L - 9) * i / 8, h = hash(i * 5.3 + d + ta); if (h < 0.2) continue;
      post(s, d, DECK, DECK + 2.4, 0.14, BLACK, 6); post(s, d, DECK + 2.4, DECK + 2.55, 1.35, K(0x8a6a4a), 14); for (const e of [-1, 1]) { bx(s + e * 2.3 - 0.8, s + e * 2.3 + 0.8, d - 0.8, d + 0.8, DECK, DECK + 1.45, PALE); bx(s + e * 2.95 - 0.12, s + e * 2.95 + 0.12, d - 0.8, d + 0.8, DECK + 1.45, DECK + 2.7, PALE); } }
  }
  if (!seen22) { // a golden skirt of straw hung on the second terrace's rail, small warm bulbs over it (2018)
    for (let s = T2[0] + 0.6, i = 0; s < T2[1] - 0.6; s += 0.42, i++) { const h = hash(i * 2.9 + 4); bx(s, s + 0.36, -0.12 - 0.1 * h, 0.02, 19.7 - 0.5 * h, 21.9 + 0.2 * h, new THREE.Color(0xc9a64a).multiplyScalar(0.7 + 0.5 * hash(i * 1.7))); }
    for (let s = T2[0] + 1.5; s < T2[1]; s += 1.9) bx(s - 0.08, s + 0.08, 0.2, 0.36, 23.2, 23.4, K(0xffe2ae));
  }
  // the shops under them, pier by pier (2022); the ones with a painted sill have it in the same red stone
  { const a: SD = [T1[0], 0], b: SD = [T1[1], 0], x = T1[0]; wall(a, b, -0.7, 19, SKIN.brick, [shop(122.5 - x, 140 - x, 4.7, 13.8), shop(143.4 - x, 150 - x, 0.8, 13), shop(151.5 - x, 165.8 - x, 2.6, 13), wide(170.5 - x, 187.6 - x, 4.5, 12.7, seen22 ? PANE.open : PANE.strip)], x);
    for (const [s0, s1, y] of [[122.5, 140, 4.7], [170.5, 187.6, 4.5]]) sillAt(a, b, s0 - x, s1 - x, y); bx(151.5, 165.8, -0.5, 0, 0, 2.5, K(0xb98479)); }
  { const a: SD = [T2[0], 0], b: SD = [T2[1], 0], x = T2[0]; wall(a, b, -0.7, 18.8, SKIN.brick, [shop(227.5 - x, 243.6 - x, 3.6, 14.2), wide(249 - x, 269 - x, 3.6, 11.4, seen22 ? PANE.open : PANE.strip), wide(274.6 - x, 283 - x, 3.6, 11, seen22 ? PANE.open : PANE.strip), { x0: 284 - x, x1: 292 - x, y0: 0.2, y1: 11, pane: PANE.open }], x);
    for (const [s0, s1] of [[227.5, 243.6], [249, 269], [274.6, 283]]) sillAt(a, b, s0 - x, s1 - x, 3.6);
    for (const [s0, s1] of [[246, 271.4], [272, 290]]) { bx(s0, s1, -4, 0, 12.2, 12.6, K(0x2a2a2c)); } }
  bx(168, 184.7, -4, 0, 13, 13.4, K(0x2a2a2c));
  for (const s of [5, 35, 63, 90.2, 120, 141.7, 168.2, 246.6, 271.8, 296.6, 336.6]) { bx(s - 0.3, s + 0.3, -0.75, 0, 9.6, 11, BLACK); bx(s - 0.2, s + 0.2, -0.62, -0.1, 9.75, 10.4, K(0xfff0d0)); } // lamps on the piers

  // ---- the entrance tower: charcoal brick 1.5 ft proud of the shops, a tall window in a stepped black frame, a canopy over the walk
  { const [ta, tb] = TW, o = -1.5, a: SD = [ta, o], b: SD = [tb, o], T = 33, c = SKIN.charcoal;
    wall(a, b, -0.7, 15.6, c, [shop(4.4, 25.2, 0.8, 11.4)], ta); wall(a, b, 15.6, T, c, [wide(3.9, 25.6, 17, 28)], ta);
    for (const [e, w] of [[0, 0.45], [0.45, 0.3]]) for (const s of [ta + 3.9 + e, tb - 4.4 - e - w]) bx(s, s + w, o - 0.35 + e * 0.5, o + 0.1, 17, 28, BLACK); bx(ta + 3.6, tb - 4.1, o - 0.4, o + 0.1, 28, 28.5, BLACK); bx(ta + 3.6, tb - 4.1, o - 0.4, o + 0.1, 16.5, 17, BLACK);
    wall([ta, 16], a, -0.7, T, c); wall(b, [tb, 16], -0.7, T, c); wall([tb, 16], [ta, 16], POD, T, c);
    line([a, b, [tb, 16], [ta, 16]], [[0, T - 0.5], [0.25, T - 0.5], [0.25, T + 0.35], [-1, T + 0.35], [-1, T - 0.4]], SKIN.dark, new THREE.Color(0.55, 0.62, 0.68), true); sedum([[ta + 0.9, -0.6], [tb - 0.9, -0.6], [tb - 0.9, 15.1], [ta + 0.9, 15.1]], T - 0.35);
    for (const [s, d] of [[ta + 11, 7], [ta + 19, 8]]) bx(s - 1.4, s + 1.4, d - 1.4, d + 1.4, T - 0.4, T + 0.5, PALE);
    bx(191.3, 214.2, -11, o, 11.7, 12.5, K(0x222021)); flat([[191.5, -10.8], [214, -10.8], [214, o], [191.5, o]], 12.54, K(0xe6e6e2));
    for (let i = 0; i < 9; i++) for (const d of [-9.5, -6.5, -3.5]) { const s = 193 + i * 2.45; bx(s - 0.11, s + 0.11, d - 0.11, d + 0.11, 11.45, 11.7, K(0xffe2ae)); } // warm bulbs under it (2018)
    if (seen22) sign('name-canopy', [195, -11.02], [210.5, -11.02], 11.75, 12.45, words('ZACHARY', '700 #px Georgia, serif', '#d9a94c')); else sign('z-disc3', [200.1, o], [201.7, o], 14.9, 16.5, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#3a2f27'; c.beginPath(); c.arc(w / 2, h / 2, w * 0.48, 0, 7); c.fill(); c.fillStyle = '#b9a482'; c.font = `700 ${h * 0.8}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Z', w / 2, h * 0.54); });
  }

  // ---- the podium's roof: a planted strip along the front, a white kerb, gravel in under the rooms
  sedum([[14, 1.1], [T1[0] - 1, 1.1], [T1[0] - 1, 16.8], [T2[1] + 1, 16.8], [T2[1] + 1, 1.1], [338.4, 1.1], [338.9, 20.4], [35, 20.4], [26.5, 12.2], [19.3, 6.6]], POD + 0.05);
  bx(35, 339, 20.4, 21.4, POD - 0.4, POD + 0.5, K(0xe9e8e3)); flat([[36, 21.4], [340, 21.4], [340, 26.2], [38, 26.2]], POD, K(0x55524a));
  W([38, 26], [340, 26], POD - 0.2, 33.6, PANE.none, SKIN.black);

  // ---- the drum's plan: an oval traced on its rim in the air photograph (centre and half-axes in grid feet), flattened where it
  // would come through the mapped west wall, which stands in front of it in 2017
  const CE = -331.1, CN = -189.4, RE = 54.4, RN = 28, NS = 56, pw = (x: number) => Math.sign(x) * Math.abs(x) ** (2 / 2.4);
  const ring = Array.from({ length: NS }, (_, i): SD => { const t = i / NS * Math.PI * 2, q = sd(k.G(CE + RE * pw(Math.cos(t)), CN + RN * pw(Math.sin(t)))); return [q[0], Math.min(q[1], 98.4)]; });

  // ---- four rows of rooms. From the drum up Clark they are one front: fascias from end to end, the glass set back between them
  const arc = [...ring.slice(44), ...ring.slice(0, 12)], join: SD = [36.4, GL], front: SD[] = [...arc, join], a1 = on(q13, q14, 13.5 / len(q13, q14)), w0 = on(q13, q12, 7 / len(q12, q13));
  const inn: SD = (() => { const l = len(q13, q14); return [-(q14[1] - q13[1]) / l, (q14[0] - q13[0]) / l]; })(), r1: SD = [a1[0] + inn[0] * 6, a1[1] + inn[1] * 6];
  const DARK = new THREE.Color(0.34, 0.35, 0.36); // smooth grey sheet with a thin dark line along its top and its foot (2018 and 2022)
  const fascia = (l: SD[], y: number) => { line(l, [[1.2, y - 2.86], [1.2, y - 0.16]], SKIN.fascia, GREY); line(l, [[-0.3, y - 3], [1.2, y - 3], [1.2, y - 2.86]], SKIN.trim, DARK); line(l, [[1.2, y - 0.16], [1.3, y - 0.16], [1.3, y]], SKIN.trim, DARK); line(l, [[1.3, y], [-0.3, y + 0.02]], SKIN.fascia, GREY); };
  /** One row of glass along a line, cut at the breaks given in feet from its start. */
  const glass = (a: SD, b: SD, f: number, cuts: number[], x = 0) => { const L = len(a, b), c = [0, ...cuts.filter(t => t > 0.4 && t < L - 0.4), L]; for (let i = 0; i + 1 < c.length; i++) W(on(a, b, c[i] / L), on(a, b, c[i + 1] / L), sill(f), sill(f + 1) - 3, PANE.suite, SKIN.fascia, x + c[i]); };
  const fin = K(0xddd6c2), column = K(0xbfcfcf); // both sampled from the 2018 photograph
  const whole: SD[] = [w0, q13, q14, ...front, [NB[1], GL], [NB[1], WALL]];
  for (let f = 0; f <= NF; f++) fascia(whole, sill(f));
  // under the lowest fascia the rooms overhang the shops
  flat([[NB[1], GL - 1.1], [NB[1], 26.2], [38, 26.2], [36, GL - 1.1]], sill(0) - 2.98, K(0x6e6f6d)); flat([...foot.slice(13), q0, ring[5], ring[8], ring[11], [50, 60], q12], sill(0) - 2.98, K(0x6e6f6d));
  for (let f = 0; f < NF; f++) {
    const y0 = sill(f), y1 = sill(f + 1) - 3, big = f % 2 === 0; let x = 0;
    glass(a1, q14, f, [4.5, 9, 13.5, 18, 22.5, 27]); for (let i = 0; i + 1 < front.length; i++) { glass(front[i], front[i + 1], f, [], x); x += len(front[i], front[i + 1]); }
    // up Clark: columns every 26.2 ft, fins between them that change place from floor to floor
    for (const [sa, sb] of [[join[0], BAY[0]], [BAY[1], NB[0]]]) {
      const cuts: number[] = []; for (let s = 26.1; s < 360; s += 26.2) for (const o of big ? [0, 5.2, 13.1, 21] : [0, 8.5, 17.7]) cuts.push(s + o - sa);
      glass([sa, GL], [sb, GL], f, cuts, sa - 78.5 + 262);
      for (const s of COL) { if (s > sa && s < sb) bx(s - 0.97, s + 0.97, 21.9, 22.5, y0, y1, column); for (const o of big ? [-5.2, 5.2] : [-8.5, 8.5]) if (s + o > sa + 1 && s + o < sb - 1) bx(s + o - 0.14, s + o + 0.14, 21.5, GL + 0.05, y0, y1, fin); }
    }
    // the bay of balconies over the entrance, two pairs of doors in orange brick, and the narrow one at the north end
    for (const [sa, sb, holes] of [[BAY[0], BAY[1], [[1.6, 9.4], [13.6, 21.4]]], [NB[0], NB[1], [[1.2, 6.4]]]] as [number, number, number[][]][]) {
      const n1 = sb === NB[1]; wall([sa, WALL], [sb, WALL], y0, y1, SKIN.brick, holes.map(([x0, x1]) => ({ x0, x1, y0, y1: y0 + 7, pane: n1 ? PANE.hall : PANE.suite })), sa);
      W([sa, GL], [sa, WALL], y0, y1, PANE.none, SKIN.fascia); if (!n1) { W([sb, WALL], [sb, GL], y0, y1, PANE.none, SKIN.fascia); bx(210.2, 210.8, 21.5, WALL, y0, y1, K(0x2b2826)); }
      flat([[sa, 21.2], [sb, 21.2], [sb, WALL], [sa, WALL]], y0 + 0.03, K(0x8d8b86)); flat([[sa, 21.2], [sb, 21.2], [sb, WALL], [sa, WALL]], y1 - 0.02, K(0xb9b7b1)); pane([sa, 21.4], [sb, 21.4], y0);
    }
    // the corner on Addison: a balcony in the angle, its wall set back 6 ft (2017)
    flat([w0, q13, a1, r1], y0 + 0.03, K(0x8d8b86)); flat([w0, q13, a1, r1], y1 - 0.02, K(0xb9b7b1)); wall(w0, r1, y0, y1, SKIN.brick, [{ x0: 4.5, x1: 11.5, y0, y1: y0 + 7, pane: PANE.suite }]); W(r1, a1, y0, y1, PANE.none, SKIN.fascia);
    pane(w0, q13, y0); pane(q13, a1, y0);
  }
  // the west wall beside it: solid from the ground, a pair of windows to each row, three to each storey of shops (2017)
  for (let f = 0; f < NF; f++) wall(q12, w0, sill(f) - 3, f + 1 < NF ? sill(f + 1) - 3 : LOW, SKIN.brick, [{ x0: 3, x1: 10, y0: sill(f), y1: sill(f) + 7.6, pane: PANE.suite }]);
  wall(q12, q13, -0.7, 17.2, SKIN.brick, [3, 14, 25].map(x => wide(x, x + 8, 3.8, 12.5))); wall(q12, q13, 17.2, sill(0) - 3, SKIN.brick, [3, 14, 25].map(x => wide(x, x + 8)));

  // ---- the high block: brick from the rooms' roof to 93 ft, ribbed where the name stands, and a white roof
  const pier: SD = [350.7, WALL], PALER = new THREE.Color(1.27, 1.55, 1.7); // the band's brick is lighter and greyer than the shops' (17 June 2022)
  W([NB[1], WALL], pier, POD, LOW, PANE.none, SKIN.brick, NB[1]); W([341.2, WALL], [NB[1], WALL], POD, sill(0) - 3, PANE.none, SKIN.brick, 341.2); // the brick pier north of the balconies runs from the ground to the top
  wall([BAY[0], WALL], pier, LOW, 81.9, SKIN.brick, [], BAY[0], PALER); W([BAY[0], WALL], [221.5, WALL], 81.9, 91.5, PANE.none, SKIN.brick, BAY[0], PALER); W([221.5, WALL], pier, 81.9, 91.5, PANE.none, SKIN.groove, 221.5, PALER); wall([BAY[0], WALL], pier, 91.5, BAND, SKIN.brick, [], BAY[0], PALER);
  const terr: SD[] = [[45, 31.5], [55, 35], [75, 66], [178, 66], [BAY[0], WALL]];
  for (let i = 0, x = 0; i + 1 < terr.length; i++) { wall(terr[i], terr[i + 1], LOW, BAND, SKIN.brick, i === 1 ? [{ x0: 14, x1: 17.4, y0: LOW, y1: LOW + 7.4, pane: PANE.open }] : [], x); x += len(terr[i], terr[i + 1]); }
  const high: SD[] = [[BAY[0], WALL], pier, q4, q5, q6, q7, q8, q9, q12, [40, 98.2], ...terr.slice(0, 4)];
  wall(q3, q4, POD, LOW, SKIN.brick, [], 377); wall(q3, q4, LOW, BAND, SKIN.brick, [], 377, PALER); wall(q4, q5, -0.7, BAND, SKIN.brick, [], 454);
  // the second wing on the west, small windows in brick (not photographed)
  for (const [a, b] of [[q5, q6], [q6, q7], [q7, q8]] as [SD, SD][]) { const L = len(a, b), m = Math.max(1, Math.round(L / 12)); wall(a, b, -0.7, POD, SKIN.brick, [], 470); for (let f = 0; f < NF; f++) for (let i = 0; i < m; i++) W(on(a, b, i / m), on(a, b, (i + 1) / m), POD + FL * f, POD + FL * (f + 1), PANE.sash, SKIN.brick, 470 + L * i / m); wall(a, b, POD + FL * NF, BAND, SKIN.brick, [], 470); }
  wall(q8, q12, -0.7, BAND, SKIN.brick, [], 560); wall(q12, [47, 98.5], LOW, BAND, SKIN.brick, [], 0);
  line(high, [[0, BAND - 0.35], [0.12, BAND - 0.35], [0.12, BAND + 0.12], [-0.9, BAND + 0.12], [-0.9, BAND - 0.7]], SKIN.trim, WHITE, true); flat(high, BAND - 0.6, K(0xeceeec), rf, 48);
  // the low wing behind it, about 21 ft
  for (const [a, b] of [[q9, q10], [q10, q11], [q11, q12]] as [SD, SD][]) wall(a, b, -0.7, 21, SKIN.dark, [], 300); line([q9, q10, q11, q12], [[0, 20.7], [0.15, 20.7], [0.15, 21.1], [-0.8, 21.1], [-0.8, 20.4]], SKIN.black); flat([q12, q9, q10, q11], 20.5, K(0xd9dbd8), rf, 48);

  // ---- the boxes of glass that hang on the north side (2022) and on the west (2017; its north end is not in the picture)
  const box = (l: SD[], pitch: number, fins: boolean) => {
    for (let f = 0; f <= NF; f++) fascia(l, sill(f)); flat(l, sill(0) - 2.98, K(0x6e6f6d)); flat(l, LOW + 0.02, K(0xc9ccca));
    for (let f = 0; f < NF; f++) { let x = 131; for (let i = 0; i + 1 < l.length; i++) { const L = len(l[i], l[i + 1]), m = Math.max(1, Math.round(L / pitch)); glass(l[i], l[i + 1], f, Array.from({ length: m }, (_, j) => L * j / m), x);
      if (L > 20) for (let s = 26.2 / 2; s < L; s += 26.2) { const q = on(l[i], l[i + 1], s / L), o = l[i][1] === l[i + 1][1] ? 1 : 0, w = 0.6; bx(q[0] - (o ? w : 0.25), q[0] + (o ? w : 0.3), q[1] - (o ? 0.3 : w), q[1] + (o ? 0.25 : w), sill(f), sill(f + 1) - 3, column);
        if (fins) for (const e of f % 2 ? [-8, -6.6, 7] : [-5, 5, 6.4]) bx(q[0] - 0.1, q[0] + 1.1, q[1] + e - 0.2, q[1] + e + 0.2, sill(f), sill(f + 1) - 3, K(0x4d5356)); }
      x += L; } }
  };
  box([[350.9, 27], [356.5, 27], [356.5, 84], [351.6, 84]], 2.9, true); box([[265, 99.1], [265, 104.2], [56, 104.2], [56, 98.7]], 4.4, false);

  // ---- the roof over the rooms: a terrace behind a rail, floodlights in pairs along the ledge north of it
  flat([[36, 21.6], [BAY[0], 21.6], [BAY[0], WALL], [178, 66], [75, 66], [55, 35], [45, 31.5]], LOW + 0.06, K(0xc7bfae)); for (const y of [1.2, 2.3, 3.4]) { bx(61, 195, 24.97, 25.03, LOW + y, LOW + y + 0.07, BLACK); bx(194.97, 195.03, 25, 33, LOW + y, LOW + y + 0.07, BLACK); } for (let s = 61; s <= 195; s += 134 / 29) post(s, 25, LOW, LOW + 3.5, 0.06, BLACK, 4); for (const d of [29, 33]) post(195, d, LOW, LOW + 3.5, 0.06, BLACK, 4); /* thin bars on posts (2018) */ bx(BAY[0], NB[1], 21.4, WALL, LOW - 0.4, LOW + 0.1, K(0xdddcd6));
  if (seen22) for (let s = 206.5; s < 349; s += s < 306 ? 10.9 : 4.2) for (const e of [-0.7, 0.7]) { post(s + e, 22.4, LOW + 0.5, LOW + 1.4, 0.42, K(0xf0f0ec), 10); bx(s + e - 0.06, s + e + 0.06, 22.4, 22.5, LOW, LOW + 0.5, BLACK); }
  if (seen22) bx(206, 349, 23.6, 23.7, LOW + 2.2, LOW + 2.3, K(0xc4c6c4)); if (seen22) for (let s = 206; s < 349; s += 9.5) bx(s - 0.05, s + 0.05, 23.6, 23.7, LOW, LOW + 2.2, K(0xc4c6c4));
  for (let d = 31; d < 83; d += 10.2) bx(355.4, 356, d - 0.45, d + 0.45, LOW + 0.4, LOW + 1.2, K(0x26282a));

  // ---- the drum's top: tall clear glass with green columns inside it, a frosted band, a grey rim, the light blue roof
  let run = 0;
  ring.forEach((a, i) => { const b = ring[(i + 1) % NS], L = len(a, b); W(a, b, LOW, 86.9, PANE.hall, SKIN.fascia, run); W(a, b, 86.9, 94.3, PANE.hall, SKIN.fascia, run); W(a, b, 94.3, 98.1, PANE.crown, SKIN.fascia, run); run += L; });
  for (const [y, h, o] of [[86.75, 0.3, 0.12], [94.15, 0.35, 0.15]]) line(ring, [[0, y], [o, y], [o, y + h], [0, y + h]], SKIN.trim, WHITE, true);
  line(ring, [[0, 98], [0.55, 98], [0.55, DRUM], [-0.9, DRUM], [-0.9, 98.3]], SKIN.fascia, new THREE.Color(1.25, 1.27, 1.28), true);
  line([...arc, join], [[0.1, 31.2], [0.1, 33.6]], SKIN.brick); // a low ring of brick between the shops and the first fascia (2022)
  const ge = k.G(1, 0), gn = k.G(0, 1), toE = (q: P2) => q[0] * ge[0] + q[1] * ge[1], toN = (q: P2) => q[0] * gn[0] + q[1] * gn[1];
  // twelve pixels to the foot, north up; the word and the globe are placed by the June 2022 aerials (the firm's sign, drawn by hand)
  const roof = k.sign('zach-drumtop', 54, 28.5, (c, w, h) => {
    const X = (e: number) => (e - CE + 54) * 12, Y = (m: number) => (CN + 28.5 - m) * 12, ink = '#3c4549';
    c.fillStyle = '#78bde3'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.10)'; for (let e = -380; e < -276; e += 10) c.fillRect(X(e), 0, 3, h); // the laps of the sheet
    c.save(); c.translate(X(-331), Y(-182)); c.scale(1, 0.44); c.fillStyle = '#b4d8ea'; c.beginPath(); c.arc(0, 0, 176, 0, 7); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 9;
    for (const a of [-0.45, 0.45]) { c.beginPath(); c.moveTo(-176 * Math.cos(a), 176 * Math.sin(a)); c.lineTo(176 * Math.cos(a), 176 * Math.sin(a)); c.stroke(); }
    for (const a of [55, 118]) { c.beginPath(); c.ellipse(0, 0, a, 176, 0, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(0, -176); c.lineTo(0, 176); c.stroke();
    c.strokeStyle = ink; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 178, 0, 7); c.stroke(); c.lineWidth = 44; c.beginPath(); c.arc(0, 0, 150, 0.05, 5.45); c.stroke(); c.fillStyle = ink; c.fillRect(20, -22, 152, 50); c.restore();
    c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = '700 170px Rockwell, "Roboto Slab", Georgia, serif'; const s = 78 * 12 / c.measureText('Gallagher').width; c.save(); c.translate(X(-329), Y(-208)); c.scale(s, 0.95); c.fillText('Gallagher', 0, 0); c.restore();
  });
  flat(ring, 98.35, K(0x78bde3), rf, 48); // solid under the picture
  k.B(F, 'zach-drumtop', roof, false).poly(ring.map(P), 98.5, WHITE, q => [(toE(q) - CE) / 108 + 0.5, (toN(q) - CN) / 57 + 0.5]);
  for (let i = 0; i < 8; i++) { const q = sd(k.G(-366 + i * 10.5, -196 + (i % 2) * 1.5)); post(q[0], q[1], 98.5, 101.2, 0.12, K(0x3b4046), 6); }
  for (let i = 0; i < 7; i++) { const q = sd(k.G(-362 + i * 10, CN + 24.5 - Math.abs(i - 3) * 0.8)); post(q[0], q[1], 98.5, 101, 0.12, K(0x3b4046), 6); }
  for (const [s, d] of [[43.4, 69.5], [45.2, 74.6], [47.1, 79.8]]) post(s, d, 98.5, 99.7, 0.9, K(0xd6dadb), 12);

  // ---- on the white roof (2022): a planted strip behind the band, a louvred pen of cooling machines open to the sky, pipes and vents
  const RY = BAND - 0.6; sedum([[205, 34], [343, 28.4], [345, 39], [201, 45.5], [201, 36]], RY + 0.12);
  { const x0 = 247, x1 = 302, d0 = 47, d1 = 74, T = 98, c: SD[] = [[x0, d0], [x1, d0], [x1, d1], [x0, d1]]; const slat = new THREE.Color(1.15, 1, 0.82);
    c.forEach((a, i) => { const b = c[(i + 1) % 4]; W(a, b, RY, T, PANE.none, SKIN.rib, 0, slat); W(b, a, RY, T, PANE.none, SKIN.rib, 0, slat); });
    for (let i = 0; i < 4; i++) for (const d of [54, 66.5]) { const s = 254.5 + i * 13.2; bx(s - 4.8, s + 4.8, d - 4.2, d + 4.2, RY + 0.8, RY + 4.6, K(0xa3a8a9)); for (const e of [-2.3, 2.3]) { post(s + e, d, RY + 4.6, RY + 5, 1.7, K(0x4d5254), 14); post(s + e, d, RY + 5, RY + 5.05, 0.5, K(0x9a9fa0), 8); } }
    bx(249, 300, 60, 60.4, RY + 1.2, RY + 1.6, K(0xe6e7e4)); }
  for (const [s, d] of [[344, 42], [347, 43], [347.6, 48], [347.6, 56]]) post(s, d, RY, RY + 6.5, 0.45, K(0xc9cccb), 10);
  for (const [s, d] of [[72.7, 97], [165.9, 93.5], [234, 90], [341, 73], [321, 54], [335.6, 64.5], [323, 78], [301.4, 82], [221.5, 52]]) { bx(s - 1, s + 1, d - 1, d + 1, RY, RY + 1.6, K(0xd4d7d6)); bx(s - 1.3, s + 1.3, d - 1.3, d + 1.3, RY + 1.6, RY + 1.9, K(0xb9bdbc)); }

  // ---- the name in dark letters on the ribs near the north end, and a Z round the corner
  const slab = '700 #px Rockwell, "Roboto Slab", Georgia, serif', ink = '#171d2c';
  for (const d of [0.15, -0.05, -0.25]) { const D = WALL + d; // three sheets one behind another give the letters their thickness
    sign('hotel2', [324, D], [336, D], 89.75, 91.6, caps('HOTEL', slab, ink)); sign('zachary2', [314, D], [346.9, D], 84.3, 88.5, caps('ZACHARY', slab, ink)); sign('way2', [319.5, D], [342, D], 82, 83.2, caps('AT GALLAGHER WAY', slab, ink)); }
  sign('z2', on(q3, q4, 5 / 77), on(q3, q4, 10 / 77), 83.6, 91.4, caps('Z', 'italic 400 #px Georgia, serif', '#14161a'));

  // ---- the shops: what each photograph shows, and no more
  sign('mcd', [97, 0], [112, 0], 13.6, 15.6, words("McDonald's", '700 #px Arial, sans-serif', '#ffffff', '#1d1f22')); bx(92.5, 97, -0.35, 0, 13.6, 15.6, K(0x1d1f22)); bx(112, 113.5, -0.35, 0, 13.6, 15.6, K(0x1d1f22));
  sign('arches', [93.6, -0.1], [96.4, -0.1], 13.7, 15.5, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#f2b61b'; c.lineWidth = w * 0.13; c.lineCap = 'butt'; for (const x of [0.29, 0.71]) { c.beginPath(); c.ellipse(w * x, h * 0.96, w * 0.2, h * 0.86, 0, Math.PI, 0); c.stroke(); } });
  bx(143, 166, -0.3, 0, 13.6, 17.8, K(0x2b2624)); sign('wintrust' + (seen22 ? '22b' : '18b'), [147, 0], [161, 0], 13.9, 17.5, (c, w, h) => { c.fillStyle = '#2b2624'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2f0ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; if (seen22) { c.font = `600 ${h * 0.6}px Georgia, serif`; const s = w * 0.96 / c.measureText('WINTRUST').width; c.save(); c.translate(w / 2, h * 0.42); c.scale(s, 1); c.fillText('WINTRUST', 0, 0); c.restore(); c.fillRect(w * 0.02, h * 0.82, w * 0.96, h * 0.05); }
    else { c.font = `600 ${h * 0.5}px Georgia, serif`; const s = w * 0.96 / c.measureText('WINTRUST').width; c.save(); c.translate(w / 2, h * 0.32); c.scale(s, 1); c.fillText('WINTRUST', 0, 0); c.restore(); c.fillRect(w * 0.02, h * 0.62, w * 0.96, h * 0.02); c.fillRect(w * 0.02, h * 0.66, w * 0.96, h * 0.02); c.font = `600 ${h * 0.22}px Georgia, serif`; c.textAlign = 'right'; c.fillText('BANK', w * 0.98, h * 0.83); } });
  sign('westtown2', [175.6, -0.3], [184.8, -0.3], 13.4, 17.8, (c, w, h) => { // a painted board in the shape of a cloud
    c.clearRect(0, 0, w, h); c.fillStyle = '#17181a'; c.beginPath(); for (const [x, y, r] of [[0.16, 0.6, 0.15], [0.34, 0.36, 0.17], [0.55, 0.3, 0.16], [0.76, 0.4, 0.16], [0.86, 0.62, 0.13], [0.5, 0.7, 0.2], [0.3, 0.7, 0.16], [0.7, 0.72, 0.16]]) { c.moveTo(w * x + w * r, h * y); c.arc(w * x, h * y, w * r, 0, 7); } c.fill();
    for (const [x, y, k] of [[0.1, 0.5, '#c8553a'], [0.14, 0.62, '#d9a63c'], [0.09, 0.7, '#4d8f8a']] as [number, number, string][]) { c.fillStyle = k; c.beginPath(); c.ellipse(w * x, h * y, w * 0.03, h * 0.05, 0.5, 0, 7); c.fill(); } // a small coloured pattern
    c.fillStyle = '#f3f1ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [t, y, f] of [['WESTTOWN', 0.34, 0.2], ['BAKERY', 0.58, 0.26], ['+ TAP', 0.82, 0.18]] as [string, number, number][]) { c.font = `italic 700 ${h * f * 1.1}px "Brush Script MT", "Snell Roundhand", cursive`; c.fillText(t, w * 0.54, h * y, w * 0.78); } });
  sign('bbq2', [250, 0], [257.3, 0], 13.4, 16.5, caps('BBQ', '900 #px Arial, sans-serif', '#f4f2ec'));
  if (seen22) {
    sign('blues2', [264.8, 0], [276, 0], 13.5, 16.2, caps('BLUES', '900 #px Arial, sans-serif', '#f4f2ec')); sign('beer2', [283, 0], [292, 0], 13.5, 16.2, caps('BEER', '900 #px Arial, sans-serif', '#f4f2ec'));
    const star = words('BIG STAR', '900 #px Arial, sans-serif', '#e6b422'), nf = (x: number) => on(q3, q4, x / 77); sign('star22', [298.7, 0], [310, 0], 14.7, 16.8, star); sign('star22', on(q1, q2, 3 / 25.3), on(q1, q2, 13 / 25.3), 14.7, 16.8, star); sign('star22', nf(31), nf(49), 14.8, 17.4, star);
    // the patio round the north corner: a low painted wall 4 ft out from the pier, tables and yellow chairs
    bx(354, 354.7, 4, 75, 0, 3, K(0x5d7b80)); rail([341, 1.2], [354, 1.2], 0, BLACK, 3);
    for (let i = 0; i < 5; i++) { const s = 346, d = 3.6 + i * 4.4; post(s, d, 0, 2.4, 0.1, BLACK, 6); post(s, d, 2.4, 2.5, 1.2, K(0x6b5a48), 12); for (const e of [-2.1, 2.1]) { bx(s + e - 0.65, s + e + 0.65, d - 0.65, d + 0.65, 1.3, 1.5, K(0xd9b32a)); bx(s + e * 1.3 - 0.06, s + e * 1.3 + 0.06, d - 0.65, d + 0.65, 1.5, 2.9, K(0xd9b32a)); } }
  } else sign('star18b', [298.7, 0], [310, 0], 14.6, 16.9, caps('BIG STAR', '900 #px Arial, sans-serif', '#e6b422', '#f2efe6')); // on the bare brick, edged in white
  return DRUM;
}
