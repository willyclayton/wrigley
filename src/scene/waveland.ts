import * as THREE from 'three';
import type { GB } from './props';
import { type P2 } from './geom';

// The rooftop clubs of 1032-1050 W Waveland, across from the left-field bleachers, each drawn from its own photographs:
// 2012 from the upper deck (research/img/realism-new/Wrigley_Field_left_field_rooftops_2012.JPG.jpg: the fullest view), 1038
// close up, undated, about 2010-12 (Wrigley_Rooftops_1038_Waveland.jpg.jpg), the 2022 aerial (research/img/1988-2025/
// Wrigley_Field_in_line_with_home_plate.jpg) and 2025 after a game (public/photos/grandstand-after-game-2025.jpg, from which the
// heights are measured, good to 1-2 ft). Drawn from 2010; before that the plain decks and stands of context.ts stand, an assumption.
// The measurements are written up in research/catalog/outfield.md, "Waveland row measured". Everything is in the city's grid (e, n), feet.

export const WAVELAND_FROM = 2010;
/** W3's flat roof, for the years before the stand. */
export const W3_ROOF = 41.9;
/** The bare stand on W3, 1032-34, in the city's grid. The Rooftop view stands on its top row (park.ts, VIEWS), so the two move together. */
export const W3_STAND = { e0: -4, e1: 25.6, n0: 454.6, y0: 50.6, rows: 10, tread: 2.6, rise: 1.3 };
/** The roof outlines of the map that are drawn here instead: W8, W7, W6, W4, W3. */
export const WAVELAND_ROOFS = new Set([451958286, 451958285, 450948750, 451958287, 450948749]);

export interface WavelandOpts {
  year: number; at: (e: number, n: number) => P2; ang: number;
  B: (feat: string, key: 'plain' | 'glass' | 'steel') => GB;
  rail: (clear: boolean) => GB;
  plate: (c: P2, nrm: P2, y0: number, w: number, h: number, m: THREE.Material, back?: boolean) => void;
  sign: (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, glow?: number, alpha?: boolean) => THREE.Material;
  row: (a: P2, b: P2, y: number, to: P2, seed: number, stand: number, gap?: number) => void;
}

export function waveland(o: WavelandOpts) {
  const { year, at } = o, K = (h: number) => new THREE.Color(h), F = 'rooftops', pl = o.B(F, 'plain'), gl = o.B(F, 'glass'), st = o.B(F, 'steel');
  const S0 = at(0, 0), S1 = at(0, -1), south: P2 = [S1[0] - S0[0], S1[1] - S0[1]];
  const alu = K(0xc2c7c9), grey = K(0x8a9092), dark = K(0x24282b), blue = K(0x2c5490), stone = K(0xcdc3b0), block = K(0x7d8286), white = K(0xe8e8e4), brick = K(0xa8573a);
  /** A box from (e0, n0, y0) to (e1, n1, y1). */
  const box = (gb: GB, e0: number, e1: number, n0: number, n1: number, y0: number, y1: number, k: THREE.Color) => { const q = at((e0 + e1) / 2, (n0 + n1) / 2); gb.box(q[0], q[1], y0, e1 - e0, y1 - y0, n1 - n0, o.ang, k); };
  /** A square bar between two points [e, n, y]. */
  const bar = (a: number[], b: number[], t: number, k: THREE.Color, gb = st) => {
    const A = at(a[0], a[1]), B = at(b[0], b[1]), p = new THREE.Vector3(A[0], a[2], -A[1]), q = new THREE.Vector3(B[0], b[2], -B[1]), L = p.distanceTo(q), g = new THREE.BoxGeometry(t, t, L);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), q.clone().sub(p).normalize())); g.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); gb.add(g, k);
  };
  /** A rail of posts, a top bar and thin bars between, from a to b [e, n, y of its foot], `h` high. */
  const rail = (a: number[], b: number[], h: number, k: THREE.Color, bars = 4, post = 5) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / post)), p = (f: number, y: number) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + y];
    for (let i = 0; i <= n; i++) bar(p(i / n, -0.1), p(i / n, h), 0.2, k);
    for (let i = 1; i <= bars; i++) bar(p(0, h * i / bars), p(1, h * i / bars), i === bars ? 0.2 : 0.09, k);
  };
  /** Panes of tinted glass between posts, the same way. */
  const glassRail = (a: number[], b: number[], h: number, k: THREE.Color) => {
    rail(a, b, h, k, 1, 4.5); const A = at(a[0], a[1]), B = at(b[0], b[1]);
    o.rail(false).quad([A[0], a[2] + 0.3, -A[1]], [B[0], b[2] + 0.3, -B[1]], [A[0], a[2] + h - 0.2, -A[1]], [B[0], b[2] + h - 0.2, -B[1]], [0, 0, 1, 1], K(0x9fd8c8));
  };
  const people = (e0: number, e1: number, n: number, y: number, seed: number, stand: number, gap?: number) => o.row(at(e0, n), at(e1, n), y, south, seed, stand, gap);
  interface Tiers { e0: number; e1: number; n0: number; y0: number; rows: number; tread: number; rise: number; roof: number; seat: 'blue' | 'alu' | 'chair'; steel: THREE.Color; seed: number; gap?: number }
  /** An open stand of benches on steel, climbing away from the park: a plank to walk on and a bench to each row, and on the clubs with
   *  blue ones a board along the backs of the people in front (1038 close up). */
  const tiers = (t: Tiers) => {
    for (let i = 0; i < t.rows; i++) {
      const n = t.n0 + i * t.tread, y = t.y0 + i * t.rise;
      box(pl, t.e0, t.e1, n, n + t.tread * 0.82, y - 0.16, y, alu);
      if (t.seat === 'chair') for (let e = t.e0 + 1; e < t.e1 - 0.8; e += 1.75) { box(pl, e - 0.7, e + 0.7, n + 1.1, n + 2.2, y + 1.3, y + 1.45, K(0xb9c4b2)); box(pl, e - 0.7, e + 0.7, n + 2.2, n + 2.32, y + 1.5, y + 2.8, K(0xb9c4b2)); }
      else { box(pl, t.e0, t.e1, n + 1.5, n + 2.35, y + 1.3, y + 1.45, alu); for (let e = t.e0 + 0.4; e < t.e1; e += (t.e1 - t.e0 - 0.8) / Math.max(1, Math.round((t.e1 - t.e0) / 6))) box(st, e - 0.08, e + 0.08, n + 1.6, n + 2.2, y, y + 1.3, grey); }
      if (t.seat === 'blue') box(pl, t.e0, t.e1, n + 0.02, n + 0.14, y + 1.45, y + 2.5, blue); else if (t.seat === 'alu') box(pl, t.e0, t.e1, n - 0.06, n, y - 0.75, y, alu);
      people(t.e0 + 0.8, t.e1 - 0.8, n + 1.9, y, t.seed + i * 1.3, 0, t.gap);
    }
    const N = t.rows, nb = t.n0 + N * t.tread, yb = t.y0 + (N - 1) * t.rise, nf = Math.max(2, Math.round((t.e1 - t.e0) / 9)); // the frames under it, nine feet apart
    for (let j = 0; j <= nf; j++) {
      const e = t.e0 + 0.3 + (t.e1 - t.e0 - 0.6) * j / nf; bar([e, t.n0, t.y0 - 0.45], [e, nb, yb - 0.1], 0.5, t.steel);
      for (let i = 0; i <= N; i += 3) { const n = t.n0 + i * t.tread, y = t.y0 + i * t.rise - 0.5; if (y - t.roof > 0.6) { box(st, e - 0.2, e + 0.2, n - 0.2, n + 0.2, t.roof, y, t.steel); if (i + 3 <= N) bar([e, n, t.roof + 0.4], [e, n + 3 * t.tread, y + 3 * t.rise - 0.3], 0.18, t.steel); } }
    }
    for (let i = 3; i <= N; i += 3) { const n = t.n0 + i * t.tread, y = t.y0 + i * t.rise - 0.9; if (y > t.roof + 3) bar([t.e0, n, y], [t.e1, n, y], 0.3, t.steel); }
    for (const e of [t.e0, t.e1]) rail([e, t.n0, t.y0], [e, nb, yb + 0.6], 3.4, t.steel, 3, 5.8); // rails up the sides and across the back
    rail([t.e0, nb, yb], [t.e1, nb, yb], 3.6, t.steel, 3, 6);
    return { nb, yb };
  };
  /** The stair beside a stand, its nosings yellow on 1038. */
  const stairs = (e0: number, e1: number, n0: number, y0: number, n1: number, y1: number, nose: THREE.Color) => {
    const N = Math.max(3, Math.round((y1 - y0) / 0.68)); for (let i = 0; i < N; i++) { const n = n0 + (n1 - n0) * i / N, y = y0 + (y1 - y0) * (i + 1) / N; box(pl, e0, e1, n, n + (n1 - n0) / N, y - 0.12, y, grey); box(pl, e0, e1, n - 0.03, n + 0.14, y - 0.12, y + 0.02, nose); }
    for (const e of [e0, e1]) { bar([e, n0, y0 - 0.1], [e, n1, y1 - 0.1], 0.35, dark); rail([e, n0, y0 + 0.6], [e, n1, y1], 3, grey, 1, 6); }
  };
  /** A dark window with its lights, standing 0.2 ft proud of the front at n. */
  const glazing = (e0: number, e1: number, n: number, y0: number, y1: number, lights: number, transom = 0, f = K(0x2a2c2d)) => {
    box(gl, e0, e1, n - 0.2, n, y0, y1, K(0x1d2428));
    for (let i = 0; i <= lights; i++) { const e = e0 + (e1 - e0) * i / lights; box(pl, e - 0.13, e + 0.13, n - 0.34, n - 0.1, y0, y1, f); }
    for (const y of transom ? [y0, y1 - transom, y1 - 0.2] : [y0, y1 - 0.2]) box(pl, e0, e1, n - 0.34, n - 0.1, y, y + 0.22, f);
  };
  const board = (key: string, e: number, n: number, y0: number, w: number, h: number, txt: string, bg: string, fg: string, serif = false) => o.plate(at(e, n), south, y0, w, h, o.sign('wv' + key, 1024, Math.round(1024 * h / w), (c, W, H) => {
    c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = serif ? `700 ${Math.round(H * 0.6)}px Georgia, "Times New Roman", serif` : `800 ${Math.round(H * 0.66)}px Arial, sans-serif`; c.fillText(txt, W / 2, H * 0.53, W * 0.9);
  }, serif ? 0 : 0.12));
  const NAME = 'WRIGLEYROOFTOPS.COM', GRN = '#1f5a45';
  /** An umbrella over a table. */
  const umbrella = (e: number, n: number, y: number, k: THREE.Color, r = 4) => {
    const q = at(e, n), g = new THREE.ConeGeometry(r, 1.7, 8, 1, true), u = new THREE.ConeGeometry(r, 1.7, 8, 1, true); g.translate(q[0], y + 8.1, -q[1]); u.scale(-1, 1, 1); u.translate(q[0], y + 8.06, -q[1]); pl.add(g, k); pl.add(u, k.clone().multiplyScalar(0.7));
    bar([e, n, y], [e, n, y + 8.7], 0.16, alu); box(pl, e - 1.4, e + 1.4, n - 1.4, n + 1.4, y + 2.4, y + 2.55, dark);
  };
  /** A globe or a flood on a pole. */
  const lamp = (e: number, n: number, y: number, h: number, globe: boolean) => { bar([e, n, y], [e, n, y + h], 0.2, dark); const q = at(e, n), g = globe ? new THREE.SphereGeometry(0.55, 10, 8) : new THREE.BoxGeometry(1.3, 0.8, 0.8); g.translate(q[0], y + h + 0.4, -q[1]); pl.add(g, white); };

  // ---- W3, 1032-34: a buff front 44.5 ft to its edge, a pipe rail along it, and a bare aluminium stand (2012, 2022, 2025; the blue
  // seats an earlier model gave it are in none of them) on dark steel over a white room, its stair at the east
  {
    const R = W3_ROOF, E = 44.6;
    rail([-11.4, 446.7, E], [35.6, 446.7, E], 3.5, alu, 3, 6);
    const t = tiers({ ...W3_STAND, roof: R, seat: 'alu', steel: grey, seed: 210, gap: 2.8 });
    box(pl, -2, 24, 464, 480, R, 53.4, white); for (const e of [1, 7, 13, 19]) glazing(e, e + 3.6, 464, 45, 51, 2);
    stairs(27, 30.4, 457, R, t.nb, t.yb, grey); box(pl, 26.4, 31, t.nb, t.nb + 4, t.yb - 0.2, t.yb, grey);
    people(-10, 34, 449.4, R + 0.3, 233, 1, 9);
    for (const [a, b] of [[-9.6, -0.5], [3.8, 13.5]]) { glazing(a, b, 445.8, 28, 34.5, 1); box(pl, a - 0.4, b + 0.4, 445.3, 445.8, 27.4, 28, stone); } // two wide dark openings low in the west half (2012, 2025)
    // the banner along the front from 2016 (first read then; 2022 and 2025)
    if (year >= 2016) o.plate(at(9.5, 445.7), south, 45.9, 41, 2.9, o.sign('wvW3', 1680, 120, (c, W, H) => { c.fillStyle = '#f1f3ee'; c.fillRect(0, 0, W, H); c.fillStyle = GRN; c.fillRect(8, 8, W - 16, H - 16); c.fillStyle = '#ffffff'; c.font = `800 ${H * 0.72}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(NAME, W * 0.56, H * 0.54, W * 0.8); }, 0.12));
  }

  // ---- W4, 1038: narrow, orange-red brick; its two upper openings framed in pale stone, the higher glazed in three lights under a
  // transom; the club's name on a stone plate; an iron rail between brick piers; thirteen rows behind blue boards
  {
    const n = 455.5, e0 = -35.1, e1 = -14.1, R = 45.1;
    glazing(-32.7, -16.3, n - 0.1, 34.2, 44.8, 3, 2.4, K(0x6b7276)); box(gl, -32.9, -16.1, n - 0.3, n, 24.6, 30.7, K(0x15191b));
    for (const [a, b, y0, y1] of [[-34, -32.5, 32.4, 46], [-16.5, -15, 32.4, 46], [-34, -15, 44.8, 45.9], [-34, -15, 32.4, 34.1]]) box(pl, a, b, n - 0.6, n, y0, y1, stone);
    for (const [a, b, y0, y1] of [[-34, -32.9, 24.6, 31.6], [-16.1, -15, 24.6, 31.6], [-34, -15, 30.7, 31.7]]) box(pl, a, b, n - 0.5, n, y0, y1, stone);
    board('W4', -24.6, n - 0.15, 46.1, 9.2, 1.5, 'BEYOND the IVY', '#cdc6b6', '#3f3b38', true);
    for (const [a, b] of [[e0, e0 + 1.2], [e1 - 1.4, e1]]) box(pl, a, b, n - 0.1, n + 1.4, 46.4, 52.6, brick);
    rail([e0 + 1.2, n - 0.25, 48.5], [e1 - 1.4, n - 0.25, 48.5], 4.3, dark, 7, 4.6);
    for (let i = 0; i < 6; i++) { const e = e0 + 1.3 + i * 3.66; bar([e, n - 0.3, 46.2], [e, n - 0.3, 48.6], 0.24, dark); }
    box(pl, e0 + 1, e1 - 1, n + 1.2, n + 10, 47.8, 48.6, grey); // the deck behind the rail
    people(-33, -16, n + 2, 48.6, 141, 1, 2.6);
    const t = tiers({ e0: -30.5, e1: -15.6, n0: 465, y0: 53.4, rows: 13, tread: 2.8, rise: 1.36, roof: R, seat: 'blue', steel: grey, seed: 143, gap: 2.6 });
    stairs(-34.2, -31.2, 462, 48.6, t.nb, t.yb, K(0xd9b53c));
    box(pl, e1 - 0.8, e1, 459, 497, R, 53, block); // the grey block wall on its east side
    lamp(-33, t.nb, t.yb, 8, false);
    // 2016: "773-248-ROOF"; from 2024 the green banner on the rail, held for 2025, where it is read again
    if (year >= 2024) board('W4b', -24.6, n - 0.5, 49.7, 17, 3, NAME, GRN, '#ffffff'); else if (year >= 2016) board('W4a', -24.6, n - 0.5, 49.2, 15, 2.8, '773-248-ROOF', '#1f3f7a', '#ffffff');
    // the yellow sign with 460, the feet to the plate, stands on its west corner in 2012 and something like it in 2025
    { const e = -35.9; bar([e - 1.1, n + 1, 46], [e - 1.1, n + 1, 63.3], 0.22, K(0xe0c22e)); box(pl, e - 1, e + 1, n + 0.75, n + 1.25, 53.1, 61.8, K(0xd98f2a));
      o.plate(at(e, n + 0.75), south, 53.1, 2, 8.7, o.sign('wv460', 64, 278, (c, W, H) => { c.fillStyle = '#eddb35'; c.fillRect(0, 0, W, H); c.fillStyle = '#2b2a22'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 70px Arial, sans-serif'; ['4', '6', '0'].forEach((d, i) => c.fillText(d, W / 2, H * (i + 0.5) / 3 + 4)); }), false); }
  }

  // ---- W6, 1044: a pale stone frame; people on the open roof behind the parapet, and over them, on dark steel, a raised stand of pale
  // green chairs under a black edge, then a deck with white umbrellas; a wall of grey block up its east side
  {
    const R = 42.4, e0 = -109.6, e1 = -89.2;
    people(e0 + 2, e1 - 2, 466, R + 1.4, 171, 0.6); people(e0 + 2, e1 - 2, 469.5, R + 1.4, 172, 0.9, 2.6);
    box(pl, e0, e1, 464.6, 484, R, R + 1.4, K(0x6e6a63));
    people(e0 + 1.5, e1 - 3, 466, 29.3, 187, 1, 3.6); people(e0 + 1.5, e1 - 3, 466.4, 16.1, 189, 1, 5); // on the open floors below (2012)
    box(pl, e0, e1, 471.2, 471.8, 52.2, 53.6, dark); box(pl, e0, e1, 471.8, 503, 52.4, 52.8, dark); rail([e0, 471.4, 53.6], [e1, 471.4, 53.6], 3, dark, 2, 4.5);
    for (const e of [e0 + 0.4, (e0 + e1) / 2, e1 - 0.6]) for (const n of [471.6, 486, 501]) box(st, e - 0.35, e + 0.35, n - 0.35, n + 0.35, R, 52.4, dark);
    for (let i = 0; i < 5; i++) { const n = 472.6 + i * 2.8, y = 53 + i * 1.7; box(pl, e0, e1, n, n + 2.8, y - 0.9, y, K(0x5d625f)); for (let e = e0 + 1.2; e < e1 - 1; e += 1.75) { box(pl, e - 0.7, e + 0.7, n + 1.2, n + 2.3, y + 1.3, y + 1.45, K(0xb7c4b0)); box(pl, e - 0.7, e + 0.7, n + 2.3, n + 2.42, y + 1.5, y + 2.9, K(0xb7c4b0)); } people(e0 + 1, e1 - 1, n + 1.9, y, 174 + i * 1.3, 0, 2); }
    box(pl, e0, e1, 486.6, 504, 61.2, 61.8, K(0x77726a)); rail([e0, 486.8, 61.8], [e1, 486.8, 61.8], 3.4, dark, 3, 5); for (const e of [e0, e1]) rail([e, 486.8, 61.8], [e, 504, 61.8], 3.4, dark, 3, 5);
    for (const [e, n] of [[-105, 490.5], [-98.8, 490.5], [-92.8, 490.5], [-102, 498], [-95, 498]]) umbrella(e, n, 61.8, white, 3.1);
    people(e0 + 1.5, e1 - 1.5, 492, 62, 183, 0.4, 2); people(e0 + 1.5, e1 - 1.5, 499, 62, 184, 0.5, 2.6);
    for (const e of [e0 + 0.2, e1 - 0.2]) bar([e, 487, 61.8], [e, 487, 72.4], 0.45, dark); bar([e0 + 0.2, 487, 72.4], [e1 - 0.2, 487, 72.4], 0.45, dark); // the pipe frame over the deck
    box(pl, e1, e1 + 0.8, 465, 471.6, R, 47.6, block); box(pl, e1, e1 + 0.8, 471.6, 486.6, R, 61, block); box(pl, e1, e1 + 0.8, 486.6, 504, R, 65, block);
    for (const [n, y, h] of [[474, 48.5, 4.6], [477, 48.5, 4.6], [480, 48.5, 4.6], [484, 52, 4.6], [487, 52, 4.6]]) box(pl, e1 + 0.72, e1 + 0.9, n, n + 1.7, y, y + h, K(0x2b1f1b));
    for (const y of [R, 49, 55.4]) stairs(e1 + 1.4, e1 + 4.4, y === 49 ? 516 : 506, y, y === 49 ? 506 : 516, y + 6.4, grey); // steel stairs behind
    if (year >= 2024) board('W6b', -99.4, 462.6, 46.1, 19, 2.6, NAME, GRN, '#ffffff'); else if (year >= 2016) board('W6a', -99.4, 462.6, 46.1, 14, 2.6, '773-ROOF', '#1f3f7a', '#ffffff');
  }

  // ---- W7, 1048: red brick under a pale stone parapet that bears the club's name, a wide window and a balcony below it; thirteen
  // rows behind blue boards, the narrowest stand of the row
  {
    const n = 460.6, e0 = -133.2, e1 = -113.7, R = 41.9;
    box(pl, e0, e1, n - 0.3, n, 40.9, 41.5, stone);
    glazing(-130.2, -116.8, n - 0.1, 31.6, 39, 4, 0, K(0x6b7276)); box(pl, -130.6, -116.4, n - 0.45, n, 39, 40.4, stone);
    for (const [a, b] of [[e0, -130.4], [-116.6, e1]]) box(pl, a, b, n - 0.35, n, 34.7, 35.3, stone);
    box(pl, -130.6, -116.4, n - 2.9, n, 30.7, 31.4, stone); box(pl, -130.6, -116.4, n - 3, n - 2.6, 30, 30.8, dark); rail([-130.5, n - 2.8, 31.4], [-116.5, n - 2.8, 31.4], 3.3, dark, 3, 3.5);
    for (const e of [-130.5, -116.5]) rail([e, n - 2.8, 31.4], [e, n, 31.4], 3.3, dark, 3, 3);
    board('W7', -123.4, n - 0.15, 42.9, 8.4, 1.4, 'BEYOND the IVY', '#cbc1ad', '#8f8676', true);
    box(pl, e0, e0 + 1.1, n, n + 1.2, 45.3, 49, brick); box(pl, e1 - 1.8, e1, n, n + 1.4, 45.3, 49, stone); rail([e0 + 1.1, n + 0.4, 45.3], [e1 - 1.8, n + 0.4, 45.3], 3.5, grey, 3, 5.5);
    const t = tiers({ e0: -127.6, e1: -117.4, n0: 474, y0: 49.4, rows: 13, tread: 2.8, rise: 1.72, roof: R, seat: 'blue', steel: grey, seed: 121, gap: 8 }); // nearly empty in 2012
    stairs(-131.6, -128.4, 472, R + 0.4, t.nb, t.yb, grey); stairs(-116.8, -114.4, 472, R + 0.4, t.nb, t.yb, grey);
    for (const e of [-131, -127, -116.5]) lamp(e, t.nb + 1, t.yb, 7, false); people(e0 + 2, e1 - 3, n + 3.5, R + 0.4, 122, 0.8, 3.4);
    if (year >= 2024) board('W7b', -123.6, n - 0.3, 45.3, 17, 2.7, NAME, GRN, '#ffffff');
  }

  // ---- W8, 1050: brick porches with pale bands, the top one under a striped awning (2012); a roof deck and a stand between rails of
  // green glass, climbing to a box with a deck on its roof
  {
    const n = 450.5, e0 = -155, e1 = -137.2, R = 47.4, gr = K(0x9ccfc0);
    box(pl, e0 - 0.3, e1 + 0.3, n - 0.7, n + 0.4, 46.6, 47.5, stone); for (let i = 0; i < 16; i++) box(pl, e0 + 0.3 + i * 1.13, e0 + 0.8 + i * 1.13, n - 0.45, n, 45.8, 46.6, stone); // its dentils; the porches are in context.ts
    people(e0 + 2.5, e1 - 2.5, n + 2.4, 31.6, 106, 1, 3.2); people(e0 + 2.5, e1 - 2.5, n + 3, 21.2, 107, 1, 6);
    { const A = at(e0 + 1, n - 0.1), B2 = at(e1 - 0.6, n - 0.1), C = at(e0 + 0.2, n - 4), D = at(e1 - 0.4, n - 4), N = 22; // the awning, purple and white
      for (let i = 0; i < N; i++) { const L = (p: P2, q: P2, f: number) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f], a = L(C, D, i / N), b = L(C, D, (i + 1) / N), c = L(A, B2, i / N), d = L(A, B2, (i + 1) / N), k = i % 2 ? K(0xcfccd8) : K(0x5d4f86);
        pl.quad([a[0], 40.6, -a[1]], [b[0], 40.6, -b[1]], [c[0], 44.4, -c[1]], [d[0], 44.4, -d[1]], [0, 0, 1, 1], k); pl.quad([b[0], 40.56, -b[1]], [a[0], 40.56, -a[1]], [d[0], 44.36, -d[1]], [c[0], 44.36, -c[1]], [0, 0, 1, 1], k);
        pl.quad([a[0], 39.9, -a[1]], [b[0], 39.9, -b[1]], [a[0], 40.6, -a[1]], [b[0], 40.6, -b[1]], [0, 0, 1, 1], k); } }
    box(pl, e0, e1, n + 0.2, 467, R - 0.6, R, K(0x8b867b)); // the deck
    if (year >= 2017 && year < 2024) board('W8a', -146, n - 0.15, 44.6, 13, 1.8, 'WRIGLEY VIEW', '#1f3f7a', '#ffffff'); // read across the front in 2017 (research/catalog/outfield.md B11); its height is a guess
    glassRail([e0, n + 0.2, R], [e1, n + 0.2, R], 5, gr); for (const e of [e0, e1]) glassRail([e, n + 0.2, R], [e, 466, R], 5, gr);
    people(e0 + 1.5, e1 - 1.5, n + 4, R, 101, 0.5, 2.2); people(e0 + 2, e1 - 2, n + 9, R, 102, 0.6, 2.6);
    const t = tiers({ e0: -153.6, e1: -141.4, n0: 466, y0: 48.2, rows: 11, tread: 2.7, rise: 1.35, roof: 44, seat: 'alu', steel: grey, seed: 104 });
    for (const e of [-154, -141]) glassRail([e, 466, 48.2], [e, t.nb, t.yb + 0.6], 4.6, gr);
    // the box behind: a pale front with a dark opening for the bar, the sign over it, and people at tables on its roof
    const b0 = -156, b1 = -138, nb = t.nb + 3.4, wall = year >= 2024 ? K(0xd7d3c8) : K(0x9c8a7a);
    box(pl, b0, b1, t.nb, nb, t.yb - 0.4, t.yb, grey); box(pl, b0, b1, nb, nb + 13, 44, 72.4, wall); box(pl, b0 + 1.4, b0 + 11.5, nb - 0.12, nb, t.yb, 69.4, K(0x191a1b)); box(pl, b0 + 11.9, b1 - 0.6, nb - 0.14, nb, t.yb, 69.4, white);
    if (year < 2024) board('W8', (b0 + b1) / 2, nb - 0.2, 69.9, 17.6, 2.3, 'WRIGLEYVIEW.com', '#7f9a94', '#ffffff');
    box(pl, b0 - 0.4, b1 + 0.4, nb - 0.4, nb + 13.4, 72.4, 72.8, grey); rail([b0, nb, 72.8], [b1, nb, 72.8], 4.2, dark, 4, 4.5); for (const e of [b0, b1]) rail([e, nb, 72.8], [e, nb + 13, 72.8], 4.2, dark, 4, 4.5);
    people(b0 + 1.5, b1 - 1.5, nb + 3, 72.8, 118, 0.5, 2.2); for (const e of [-152, -147.5, -143]) box(pl, e - 1.3, e + 1.3, nb + 4, nb + 6.6, 75.4, 75.6, dark);
    for (const e of [-150, -145.6, -141.2, -138.6]) lamp(e, nb + 0.4, 72.8, 6.4, true); if (year >= 2024) umbrella(-149, nb + 6, 72.8, K(0x3a3f42), 4.6);
  }

  // ---- W5, 1040-42: no stand on its roof in 2012, 2022 or 2025. From 2024 (28 September; its first year is not known) the
  // Coca-Cola script in white edged with red, on a braced black frame with a red bottle at its right-hand end
  if (year >= 2024) {
    const n = 458.6, R = 43.9, e0 = -83, e1 = -50, blk = K(0x1a1b1c), red = K(0xb3202a);
    o.plate(at((e0 + e1) / 2, n), south, 51.2, e1 - e0, 10.8, o.sign('wvCoke', 1320, 432, (c, W, H) => {
      c.clearRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.font = `700 ${H * 0.86}px "Snell Roundhand", "Brush Script MT", "Segoe Script", cursive`;
      for (const [lw, k] of [[62, '#c22a33'], [26, '#f6f3ee']] as [number, string][]) { c.lineWidth = lw; c.strokeStyle = k; c.fillStyle = k; c.strokeText('Coca-Cola', W / 2, H * 0.74, W * 0.93); c.fillText('Coca-Cola', W / 2, H * 0.74, W * 0.93); }
    }, 0.25, true), false);
    for (const y of [51, 56, 61]) bar([e0, n + 0.5, y], [e1 + 4, n + 0.5, y], 0.35, blk);
    for (let i = 0; i <= 8; i++) { const e = e0 + 1 + (e1 - e0 + 2) * i / 8; bar([e, n + 0.6, R], [e, n + 0.6, 61.6], 0.4, blk); bar([e, n + 0.6, 57], [e + 4.4, n + 11, R], 0.32, blk); bar([e, n + 0.6, 51.4], [e, n + 7, R], 0.26, blk); }
    const pts = ([[0, 0], [2.5, 0.05], [2.8, 0.7], [2.8, 3.6], [2.35, 5.2], [2.8, 7.4], [2.75, 8.8], [2.1, 11.2], [1.65, 13], [1.65, 14.3], [1.8, 14.4], [1.8, 15.2], [0, 15.3]] as P2[]).map(p => new THREE.Vector2(p[0], p[1])), g = new THREE.LatheGeometry(pts, 20), q = at(-47.4, n + 0.2);
    g.scale(1, 1, 0.45); g.rotateY(o.ang); g.translate(q[0], 50.3, -q[1]); pl.add(g, red);
  }
}
