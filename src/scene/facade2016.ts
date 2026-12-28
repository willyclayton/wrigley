import * as THREE from 'three';
import * as T from './textures';
import { hash } from './geom';
import { blockText } from './texturesExt';
import { Kit, Path } from './exterior';
import { nightGlow } from './daylight';
import { alphaMat, kitSteel, mat, sharedMat, steelMat } from './park';

// The street storey of the 2016-17 restoration, piece by piece: stucco piers on plinths, ticket windows, blank panels, the clay-tile
// band and its pier caps. Heights and widths are read with a fitted camera from the 2024 photograph of the ticket bays (research/img/
// p2/facade-new/2024_west-elevation-tickets-grilles_8506.jpg; an ultra-wide lens 28 ft from the wall) and checked against the 2018
// close-up (2018_ticket-windows-close_43344250662.jpg), 2017_west-tickets-grilles_185032.jpg and, on Addison, the 2022 aerial
// (public/photos/aerial-clark-addison-2022.jpg). See catalog/facade-new.md 2.

/** Foot of the wall. The plaza's paving lies about 0.45 ft under the sidewalk. */
const FOOT = -0.6;
/** Foot of the tile band, top of its ridge caps, top of the pier caps, and the outer face of the piers. */
export const TILE0 = 9.35, TILE1 = 12, CAP1 = 13.4, PIER = 0.75;
const PIER_W = 3.7, TILE_W = 0.735;

type P3 = [number, number, number];
/** One bay laid flat between its column lines: x in feet from its middle, left to right from the street; o feet out; y up. */
export class Front {
  readonly w: number; private c: THREE.Vector3; private t: THREE.Vector3; private n: THREE.Vector3;
  constructor(private kit: Kit, path: Path, s0: number, s1: number) {
    const a = path.pos(s0, 0, 0), b = path.pos(s1, 0, 0), d = b.clone().sub(a);
    this.w = d.length(); this.c = a.clone().add(b).multiplyScalar(0.5); this.t = d.normalize(); this.sm = (s0 + s1) / 2;
    this.n = new THREE.Vector3(-this.t.z, 0, this.t.x); if (path.pos(this.sm, 1, 0).sub(path.pos(this.sm, 0, 0)).dot(this.n) < 0) this.n.negate();
  }
  readonly sm: number;
  /** The way the bay faces, as Path.yaw. */
  get yaw() { return Math.atan2(this.n.x, this.n.z); }
  at([x, o, y]: P3) { return new THREE.Vector3(this.c.x + this.t.x * x + this.n.x * o, y, this.c.z + this.t.z * x + this.n.z * o); }
  /** Four points, bottom left first and on round to the right as seen from the side it faces. */
  quad(p: P3[], m: THREE.Material, uv = [0, 0, 1, 0, 1, 1, 0, 1]) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p.flatMap(q => this.at(q).toArray()), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); this.kit.raw(g, m, this.yaw);
  }
  /** Upright face toward the street, its texture in feet (10 ft to a tile) unless given. */
  face(x0: number, x1: number, y0: number, y1: number, o: number, m: THREE.Material, uv?: number[]) {
    if (x1 - x0 < 0.01 || y1 - y0 < 0.01) return; const a = (this.sm + x0) / 10, b = (this.sm + x1) / 10;
    this.quad([[x0, o, y0], [x1, o, y0], [x1, o, y1], [x0, o, y1]], m, uv ?? [a, y0 / 10, b, y0 / 10, b, y1 / 10, a, y1 / 10]);
  }
  /** Box without a back, from the wall line out. */
  box(x: number, w: number, y0: number, h: number, o0: number, d: number, m: THREE.Material) {
    const l = x - w / 2, r = x + w / 2, o1 = o0 + d, y1 = y0 + h, e = [0, y0 / 10, d / 10, y0 / 10, d / 10, y1 / 10, 0, y1 / 10], f = [0, 0, w / 10, 0, w / 10, d / 10, 0, d / 10];
    this.face(l, r, y0, y1, o1, m); this.quad([[l, o0, y0], [l, o1, y0], [l, o1, y1], [l, o0, y1]], m, e); this.quad([[r, o1, y0], [r, o0, y0], [r, o0, y1], [r, o1, y1]], m, e);
    this.quad([[l, o1, y1], [r, o1, y1], [r, o0, y1], [l, o0, y1]], m, f); this.quad([[l, o0, y0], [r, o0, y0], [r, o1, y0], [l, o1, y0]], m, f);
  }
  /** Wall with square openings `d` deep in it, each closed at the back by its own panel. */
  pierced(x0: number, x1: number, y0: number, y1: number, o: number, m: THREE.Material, holes: { x: number; w: number; y0: number; y1: number; d: number; back: THREE.Material; flat?: boolean }[]) {
    let at = x0;
    for (const h of [...holes].sort((a, b) => a.x - b.x)) {
      const l = h.x - h.w / 2, r = h.x + h.w / 2, q = o - h.d, e = [0, h.y0 / 10, h.d / 10, h.y0 / 10, h.d / 10, h.y1 / 10, 0, h.y1 / 10], f = [0, 0, h.w / 10, 0, h.w / 10, h.d / 10, 0, h.d / 10];
      this.face(at, l, y0, y1, o, m); this.face(l, r, y0, h.y0, o, m); this.face(l, r, h.y1, y1, o, m); at = r;
      this.quad([[l, o, h.y0], [l, q, h.y0], [l, q, h.y1], [l, o, h.y1]], m, e); this.quad([[r, q, h.y0], [r, o, h.y0], [r, o, h.y1], [r, q, h.y1]], m, e);
      this.quad([[l, o, h.y0], [r, o, h.y0], [r, q, h.y0], [l, q, h.y0]], m, f); this.quad([[l, q, h.y1], [r, q, h.y1], [r, o, h.y1], [l, o, h.y1]], m, f);
      this.face(l, r, h.y0, h.y1, q, h.back, h.flat ? undefined : [0, 0, 1, 0, 1, 1, 0, 1]);
    }
    this.face(at, x1, y0, y1, o, m);
  }
  /** One course of clay tiles along a line in plan from `a` toward `d`, leaning on a wall that faces `n`: foot at y0 and `f0` ft off it,
   *  head at y1 and f1 ft off. Each tile is 8.8 in wide with two shallow flutes and a sharp joint to the next
   *  (measured on 8506); the butts show their scalloped edge and thickness from below. */
  course(a: [number, number], d: [number, number], n: [number, number], L: number, y0: number, f0: number, y1: number, f1: number, m: THREE.Material, row: number) {
    const k = Math.max(1, Math.round(L / TILE_W)), prof = [[0, 0], [0.04, 0.11], [0.14, 0.12], [0.27, 0.03], [0.4, 0.11], [0.5, 0.12], [0.6, 0.11], [0.73, 0.03], [0.86, 0.11], [0.95, 0.11]], pos: number[] = [], uv: number[] = [], idx: number[] = [], low: number[] = [], luv: number[] = [], lidx: number[] = [];
    const xs: [number, number][] = []; for (let i = 0; i < k; i++) for (const [q, b] of prof) xs.push([(i + q) / k * L, b]); xs.push([L, 0]);
    const put = (l: number[], x: number, off: number, y: number) => l.push(...this.at([a[0] + d[0] * x + n[0] * off, a[1] + d[1] * x + n[1] * off, y]).toArray());
    const shift = Math.floor(hash(row * 7.3 + this.sm) * 8) / 8;
    xs.forEach(([x, b], i) => {
      put(pos, x, f0 + b, y0 - b * 0.35); put(pos, x, f1 + b * 0.8, y1); const u = x / L * k / 8 + shift; uv.push(u, row / 4, u, (row + 1) / 4);
      put(low, x, f0 + b, y0 - b * 0.35); put(low, x, f0 - 0.22, y0); luv.push(u, (row + 0.94) / 4, u, (row + 0.98) / 4); // the butts are seen from below, in their own shade
      if (i) { const j = i * 2; idx.push(j - 2, j, j + 1, j - 2, j + 1, j - 1); lidx.push(j - 1, j + 1, j, j - 1, j, j - 2); }
    });
    for (const [p, t, ix] of [[pos, uv, idx], [low, luv, lidx]]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); g.setIndex(ix); g.computeVertexNormals(); this.kit.raw(g, m); }
  }
  /** Half-round ridge caps laid end to end from x0 to x1. */
  ridge(x0: number, x1: number, o: number, y: number, r: number, m: THREE.Material) {
    const n = Math.max(1, Math.round((x1 - x0) / 1.08)), w = (x1 - x0) / n;
    for (let i = 0; i < n; i++) {
      const a = x0 + i * w - (i ? 0.1 : 0), b = x0 + (i + 1) * w, pos: number[] = [], uv: number[] = [], idx: number[] = [], u = Math.floor(hash(i * 3.7 + this.sm) * 8) / 8;
      for (let j = 0; j <= 6; j++) { const g = Math.PI * j / 6; for (const [x, q, e] of [[a, r * 0.86, 0], [b, r, 1]]) { pos.push(...this.at([x, o + Math.cos(g) * q, y + Math.sin(g) * q]).toArray()); uv.push(u + e * 0.12, 0.05 + j / 40); } if (j) { const k = j * 2; idx.push(k - 2, k - 1, k + 1, k - 2, k + 1, k); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); this.kit.raw(g, m);
    }
  }
}

/** The restoration's stucco: smooth, a warm grey, with hardly a stain (2024 photograph of the ticket bays). One tile is 10 ft. */
export const stucco16 = (base: string) => sharedMat('stucco16' + base, () => mat({ map: T.canvasTex('stucco16' + base, 256, 256, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); T.blotches(c, w, h, 12, 0.022, 9, 40, 110); T.speckle(c, w, h, 4000, 0.03, 8); }), normalMap: T.grainNormal(), normalScale: new THREE.Vector2(0.04, 0.04), roughness: 0.92 }));

/** Tone of the tiles, eight across and four courses: a muted brown-red with paler and darker ones among them (2017, 2018 and 2024). */
function tileToneTex(base: string): THREE.CanvasTexture {
  return T.canvasTex('tile16c' + base, 256, 128, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let r = 0; r < 4; r++) for (let q = 0; q < 8; q++) {
      const k = hash(r * 9.1 + q * 3.3); c.fillStyle = k > 0.5 ? `rgba(236,196,170,${(k - 0.5) * 0.18})` : `rgba(48,20,14,${(0.5 - k) * 0.2})`; c.fillRect(q * 32, r * 32, 32, 32);
      const g = c.createLinearGradient(0, r * 32, 0, r * 32 + 32); g.addColorStop(0, 'rgba(22,6,4,0.86)'); g.addColorStop(0.14, 'rgba(22,6,4,0.6)'); g.addColorStop(0.36, 'rgba(30,8,4,0.08)'); g.addColorStop(1, 'rgba(30,8,4,0)'); c.fillStyle = g; c.fillRect(q * 32, r * 32, 32, 32);
    }
    T.speckle(c, w, h, 1600, 0.07, 5);
  });
}
const tileMat = (base: string) => sharedMat('f16Tile' + base, () => mat({ map: tileToneTex(base), roughness: 0.82, side: THREE.DoubleSide }));

/** Ticket window: metal frame, dark glass, a round speaker at mid height and a half-round slot at the foot (2018 close-up). In 2024 a
 *  small printed card at the lower left of the glass. */
function windowTex(card: boolean): THREE.CanvasTexture {
  return T.canvasTex('f16WinB' + card, 160, 320, (c, w, h) => {
    c.fillStyle = '#8d8577'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(10, 10, w - 20, h - 20);
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#232b30'); g.addColorStop(0.5, '#141a1d'); g.addColorStop(1, '#0d1113'); c.fillStyle = g; c.fillRect(14, 14, w - 28, h - 28);
    c.fillStyle = '#d9dad6'; c.beginPath(); c.arc(w / 2, h * 0.52, 15, 0, 7); c.fill(); c.fillStyle = '#6d716f'; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(w / 2 + Math.cos(i * 0.524) * 9, h * 0.52 + Math.sin(i * 0.524) * 9, 1.6, 0, 7); c.fill(); }
    c.fillStyle = '#b9bdba'; c.beginPath(); c.arc(w / 2, h - 14, 24, Math.PI, 0); c.fill(); c.fillStyle = '#0a0d0e'; c.beginPath(); c.arc(w / 2, h - 14, 20, Math.PI, 0); c.fill();
    if (card) { c.strokeStyle = '#d8d9d2'; c.lineWidth = 2; c.beginPath(); c.arc(w / 2 + 42, h * 0.52, 7, 0, 7); c.stroke(); c.fillStyle = '#bcd8d6'; c.fillRect(22, h - 86, 50, 52); c.fillStyle = '#23404a'; c.font = '700 10px Helvetica, Arial, sans-serif'; c.textAlign = 'center'; c.fillText('Ballpark', 47, h - 74, 42); c.fillStyle = '#1b2326'; for (let i = 0; i < 81; i++) if (hash(i * 2.3) > 0.46) c.fillRect(33 + (i % 9) * 3.1, h - 68 + Math.floor(i / 9) * 3.1, 3.1, 3.1); }
  }, false);
}
/** The lit word at the head of a ticket window (SALES, SCANNING and MOBILE are read in the 2017 and 2024 photographs). */
const wordMat = (t: string) => sharedMat('f16Word' + t, () => { const map = T.canvasTex('f16WordB' + t, 256, 62, (c, w, h) => { c.fillStyle = '#0c1012'; c.fillRect(0, 0, w, h); blockText(c, t, w / 2, h / 2, h * 0.74, { gap: 0.2, weight: 0.24, color: '#eef2f0', maxW: w * 0.97 }); }, false); return mat({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.55, roughness: 0.4 }); });

/** Poster in a black frame: WRIGLEY FIELD over a seating map or a season's schedule. The titles are read in the 2017 and 2018
 *  photographs only; in other years the space is left without words. */
function posterTex(kind: 'map' | 'sched', year: number): THREE.CanvasTexture {
  const title = year === 2018 && kind === 'map' ? ['2018 SEATING MAP'] : (year === 2017 || year === 2018) && kind === 'sched' ? [`${year} SEASON`, 'SCHEDULE'] : [];
  return T.canvasTex('f16PosterB' + kind + title.join(), 224, 352, (c, w, h) => {
    c.fillStyle = '#121414'; c.fillRect(0, 0, w, h); c.fillStyle = '#e9e7df'; c.fillRect(12, 12, w - 24, h - 24);
    c.fillStyle = '#16211d'; c.fillRect(12, 12, w - 24, 44); blockText(c, 'WRIGLEY FIELD', w / 2, 34, 16, { gap: 0.3, weight: 0.17, color: '#f2f1ec', maxW: w - 50 });
    title.forEach((t, i) => blockText(c, t, w / 2, 72 + i * 20, 12, { gap: 0.3, weight: 0.17, color: '#b3242b', maxW: w - 56 }));
    const y0 = 64 + title.length * 20 + 12;
    if (kind === 'map') { // the stands round the field in blocks of colour
      const cx = w / 2, cy = y0 + (h - 24 - y0) * 0.44, R = 82, col = ['#8f9a93', '#6f7f77', '#b0b5ac', '#5d7466', '#9aa08f'];
      for (let r = 0; r < 3; r++) for (let i = 0; i < 18; i++) { const a = Math.PI * (0.02 + i * 0.96 / 17); c.fillStyle = col[(r * 2 + Math.floor(i / 3)) % 5]; c.beginPath(); c.arc(cx, cy, R - r * 15, a, a + 0.15); c.arc(cx, cy, R - r * 15 - 12, a + 0.15, a, true); c.fill(); }
      c.fillStyle = '#5a8a48'; c.beginPath(); c.moveTo(cx, cy + 30); c.lineTo(cx - 40, cy - 12); c.quadraticCurveTo(cx, cy - 58, cx + 40, cy - 12); c.fill(); c.fillStyle = '#b98a5a'; c.beginPath(); c.moveTo(cx, cy + 30); c.lineTo(cx - 14, cy + 14); c.lineTo(cx, cy - 1); c.lineTo(cx + 14, cy + 14); c.fill();
      c.fillStyle = '#8d8f8c'; for (let i = 0; i < 6; i++) c.fillRect(26, h - 74 + i * 8, (w - 52) * (0.55 + hash(i) * 0.45), 3);
    } else for (let i = 0; i < 6; i++) { // six months, each a small table
      const x = 24 + (i % 2) * 92, y = y0 + Math.floor(i / 2) * (h - 30 - y0) / 3, hh = (h - 30 - y0) / 3 - 10; c.fillStyle = '#c33a3a'; c.fillRect(x, y, 84, 9);
      for (let r = 0; r < 5; r++) for (let q = 0; q < 7; q++) { const k = hash(i * 40 + r * 7 + q); c.fillStyle = k > 0.55 ? '#2c5a9c' : k > 0.25 ? '#c9d3de' : '#f4f3ee'; c.fillRect(x + q * 12, y + 11 + r * (hh - 10) / 5, 11, (hh - 10) / 5 - 1); }
    }
  }, false);
}

/** The 2024 poster, the same in all three frames of a bay (8506): a dark green head with the park's name, a sheet with rounded corners,
 *  three rows of four small blue tables, "Ballpark" beside a square code, columns of small print and the seating bowl. The small headings
 *  cannot be read and are drawn as grey bars. */
function poster24Tex(): THREE.CanvasTexture {
  return T.canvasTex('f16Poster24', 256, 528, (c, w, h) => {
    c.fillStyle = '#4b4f4e'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d3a30'; c.fillRect(14, 14, w - 28, h - 28);
    blockText(c, 'WRIGLEY FIELD', w / 2, 46, 24, { gap: 0.26, weight: 0.18, color: '#eef0ea', maxW: w - 60 }); c.fillStyle = '#cfd6cf'; c.fillRect(64, 66, w - 128, 4);
    c.fillStyle = '#edeeea'; c.beginPath(); c.roundRect(20, 84, w - 40, h - 104, 14); c.fill();
    c.fillStyle = '#1d3a30'; c.beginPath(); c.arc(w / 2, 84, 11, 0, 7); c.fill(); c.fillStyle = '#d9ddd6'; c.beginPath(); c.arc(w / 2, 84, 6, 0, 7); c.fill();
    const bar = (x: number, y: number, bw: number, bh: number, col: string) => { c.fillStyle = col; c.fillRect(x, y, bw, bh); };
    bar(w / 2 - 44, 106, 88, 7, '#6f7a75');
    for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) { const x = 31 + q * 49.5, y = 124 + r * 36; bar(x, y, 44, 30, '#dfe4ea'); for (let i = 0; i < 28; i++) { const k = hash(r * 97 + q * 31 + i); if (k > 0.35) bar(x + 1 + (i % 7) * 6.1, y + 5 + Math.floor(i / 7) * 6.2, 5.4, 5.2, k > 0.62 ? '#34507f' : '#8fa3bd'); } }
    bar(31, 240, 56, 4, '#9da29e'); bar(96, 240, 100, 4, '#b4b8b3'); bar(31, 262, w - 62, 2, '#8d938e');
    c.fillStyle = '#26302c'; c.font = '700 25px Helvetica, Arial, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('Ballpark', 46, 303, 112);
    bar(182, 272, 44, 44, '#f8f8f5'); for (let i = 0; i < 100; i++) if (hash(i * 2.3 + 4) > 0.48) bar(184 + (i % 10) * 4, 274 + Math.floor(i / 10) * 4, 4, 4, '#1b1e1d');
    bar(31, 338, w - 62, 2, '#8d938e'); bar(w / 2 - 50, 350, 100, 7, '#6f7a75');
    for (const x of [31, 70]) for (let i = 0; i < 20; i++) bar(x, 372 + i * 6.2, 32 * (0.5 + hash(i * 3.1 + x) * 0.5), 2.6, '#9a9f9b');
    const cx = 172, cy = 432; c.lineWidth = 15; ['#4d6a58', '#6d5b49', '#59715f', '#8a7a62', '#47614f'].forEach((col, i) => { c.strokeStyle = col; c.beginPath(); c.arc(cx, cy, 42, 0.12 * Math.PI + i * 0.36 * Math.PI, 0.12 * Math.PI + (i + 0.97) * 0.36 * Math.PI); c.stroke(); });
    c.fillStyle = '#5c8a4c'; c.beginPath(); c.arc(cx, cy, 31, 0, 7); c.fill(); c.fillStyle = '#b08a5e'; c.beginPath(); c.moveTo(cx - 14, cy + 22); c.lineTo(cx + 5, cy + 12); c.lineTo(cx - 5, cy - 4); c.lineTo(cx - 20, cy + 5); c.fill();
  }, false);
}

/** TICKETS in thin block capitals 9 in high, 7 in wide and 22 in apart: green steel letters, their faces white with a dark edge in 2024
 *  (8506), dark green against the light behind them in 2017 (185032; 2018-23 held as in 2017, an assumption). */
function lettersTex(face: '' | 'dark' | 'white'): THREE.CanvasTexture {
  return T.canvasTex('f16Tix' + face, 1024, 72, (c, w, h) => {
    c.clearRect(0, 0, w, h); const ft = w / 12, o = { aspect: 1.08 };
    [...'TICKETS'].forEach((t, i) => { const x = w / 2 + (i - 3) * 1.85 * ft; blockText(c, t, x, h / 2, h * 0.94, { ...o, weight: 0.24, color: '#2b4a3b' }); if (face === 'white') blockText(c, t, x, h / 2, h * 0.84, { ...o, weight: 0.13, color: '#f1f2ec' }); });
  });
}
/** Black double-hung window of the storey over bays 6-8 (2018 lawn photograph, 2024_west-north-end-sandberg). */
function sashTex(): THREE.CanvasTexture {
  return T.canvasTex('f16Sash', 128, 256, (c, w, h) => {
    c.fillStyle = '#17191a'; c.fillRect(0, 0, w, h);
    for (const [y0, y1] of [[10, h / 2 - 5], [h / 2 + 5, h - 12]]) { const g = c.createLinearGradient(0, y0, w, y1); g.addColorStop(0, '#46545b'); g.addColorStop(0.5, '#232b2f'); g.addColorStop(1, '#14191b'); c.fillStyle = g; c.fillRect(11, y0, w - 22, y1 - y0); }
  }, false);
}
/** Quilted black cover hung over an opening in two halves (2018 and 2024). */
function quiltTex(): THREE.CanvasTexture {
  return T.canvasTex('f16Quilt', 256, 256, (c, w, h) => {
    c.fillStyle = '#1b1c1d'; c.fillRect(0, 0, w, h); T.blotches(c, w, h, 16, 0.12, 4, 20, 70);
    c.strokeStyle = 'rgba(0,0,0,0.75)'; c.lineWidth = 3; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, h); c.moveTo(0, i * 32); c.lineTo(w, i * 32); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,0.09)'; c.lineWidth = 2; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(0, i * 32 + 6); c.lineTo(w, i * 32 + 6); c.stroke(); }
  });
}
/** Half-round fan of bunting: a blue middle with stars, white, then red, in pleats (2024). */
function fanTex(): THREE.CanvasTexture {
  return T.canvasTex('f16Fan', 256, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    for (const [r, col] of [[126, '#b3202c'], [92, '#efece4'], [58, '#22396f']] as [number, string][]) { c.fillStyle = col; c.beginPath(); c.arc(w / 2, 0, r, 0, Math.PI); c.fill(); }
    c.fillStyle = '#f0eee6'; for (let i = 0; i < 7; i++) { const a = Math.PI * (i + 0.5) / 7; c.beginPath(); c.arc(w / 2 + Math.cos(a) * 42, Math.sin(a) * 42, 4, 0, 7); c.fill(); }
    c.save(); c.beginPath(); c.arc(w / 2, 0, 126, 0, Math.PI); c.clip(); for (let i = 0; i < 22; i++) { const a = Math.PI * i / 22; c.strokeStyle = 'rgba(0,0,0,0.24)'; c.lineWidth = 3; c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2 + Math.cos(a) * 130, Math.sin(a) * 130); c.stroke(); } c.restore();
  });
}

/** Words at the window heads, left to right, by bay (2017 photograph of bay 20, 2024 of 19-21; bay 22's are not readable). */
const WORDS: Record<number, string[]> = { 19: ['SALES', 'SALES', 'SALES', 'SALES'], 20: ['SALES', 'SALES', 'SCANNING', 'SCANNING'], 21: ['MOBILE', 'MOBILE', 'MOBILE', 'MOBILE'] };

export interface Street16 { kit: Kit; path: Path; year: number; stucco: string; steel: number; tile: string }

/** Wall of the street storey between the columns of bay k: ticket windows, or blank panels set back in the stucco. */
export function streetWall16(x: Street16, k: number, s0: number, s1: number, kind: 'tix' | 'recess' | 'plain', top: number, lowCanopy: boolean) {
  const { kit, path, year } = x, f = new Front(kit, path, s0, s1), hw = f.w / 2, stuccoM = stucco16(x.stucco), steel = kitSteel(x.steel), O = 0.02, west = k <= 22, corner = k >= 23 && k <= 33;
  const joint = sharedMat('f16JointB', () => mat({ color: 0x2c2a27, roughness: 1 })), seam = sharedMat('f16Seam', () => mat({ color: 0xd9d6cb, roughness: 1 }));
  if (kind === 'plain') f.face(-hw, hw, FOOT, top, O, stuccoM);
  else if (kind === 'recess') {
    // two blank panels to a bay on the west side (2024_west-grilles-stairtower_8503.jpg); three taller ones along Addison, and by the
    // curve a green door in the place of one (2022 aerial, whose camera is fitted)
    const pan = (c: number, y0: number, y1: number) => ({ x: c, w: 2.4, y0, y1, d: 0.3, back: stuccoM, flat: true });
    const door = { x: -4.64, w: 3.4, y0: 0, y1: 7, d: 0.35, back: sharedMat('f16Door', () => mat({ map: T.canvasTex('f16Door', 128, 256, (c, w, h) => { c.fillStyle = '#2f4f40'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 5; c.strokeRect(3, 3, w - 6, h - 3); c.fillStyle = '#c0c2bc'; c.fillRect(w - 26, h * 0.53, 12, 5); }, false), roughness: 0.6 })) };
    f.pierced(-hw, hw, FOOT, top, O, stuccoM, west ? [pan(-2.95, 3.6, 7.2), pan(2.95, 3.6, 7.2)] : k === 35 ? [door, pan(0, 1.2, 6.3), pan(4.64, 1.2, 6.3)] : [pan(-4.4, 1.2, 6.3), pan(0, 1.2, 6.3), pan(4.4, 1.2, 6.3)]);
  } else {
    // four windows to a bay, three posters between them, a flat green canopy with small lamps under it and TICKETS on its front edge.
    // Under the tile roofs of the curve bays (2016-18) it hangs lower
    const cy = lowCanopy ? 7.6 : 8.3, head = Math.min(7.85, cy - 0.45), xs = [-5.8, -1.93, 1.93, 5.8], winM = sharedMat('f16Win' + (year >= 2024), () => mat({ map: windowTex(year >= 2024), roughness: 0.16, metalness: 0.1 }));
    f.pierced(-hw, hw, FOOT, top, O, stuccoM, xs.map(c => ({ x: c, w: 2.15, y0: 3.55, y1: head, d: 0.35, back: winM })));
    const sill = sharedMat('f16Sill', () => mat({ color: 0x9a968c, roughness: 0.85 })), black = steelMat(0x16191a), words = year >= 2017 ? WORDS[k] : undefined;
    xs.forEach((c, i) => { f.box(c, 2.9, 3.28, 0.27, O, 0.5, sill); if (words) f.face(c - 0.87, c + 0.87, head - 0.68, head - 0.25, O - 0.33, wordMat(words[i]), [0, 0, 1, 0, 1, 1, 0, 1]); });
    ([['map', -3.87], ['sched', 0], ['map', 3.87]] as ['map' | 'sched', number][]).forEach(([p, c]) => { f.box(c, 1.42, 3.7, 2.86, O, 0.12, black); f.face(c - 0.68, c + 0.68, 3.73, 6.53, O + 0.13, sharedMat('f16Poster' + (year >= 2024 ? 2024 : p + (year === 2017 || year === 2018 ? year : '')), () => mat({ map: year >= 2024 ? poster24Tex() : posterTex(p, year), roughness: 0.35 })), [0, 0, 1, 0, 1, 1, 0, 1]); });
    f.box(0, f.w - PIER_W - 0.1, cy, 0.2, O, 1.5, steel); f.box(0, 13.9, cy + 0.2, 0.14, 1, 0.42, steel);
    f.box(0, 13.7, cy + 0.22, 0.07, 1.42, 0.05, sharedMat('f16Tube', () => mat({ color: 0xf3f1ea, emissive: 0xfff6e6, emissiveIntensity: 0.25, roughness: 0.4 })));
    const lampM = sharedMat('f16Down', () => mat({ color: 0xf4efe0, emissive: 0xffe9c4, emissiveIntensity: 0.5, roughness: 0.4 })); for (const c of xs) { const q = 0.16; f.quad([[c - q, 0.7, cy - 0.01], [c + q, 0.7, cy - 0.01], [c + q, 0.7 + q * 2, cy - 0.01], [c - q, 0.7 + q * 2, cy - 0.01]], lampM); }
    for (const [o, front] of [[1.12, 0], [1.19, 0], [1.26, 0], [1.33, 1]]) { const t = !front ? '' : year >= 2024 ? 'white' : 'dark'; f.face(-5.42, 6.58, cy + 0.32, cy + 1.1, o, alphaMat('f16Tix' + t, lettersTex(t), { roughness: 0.5, metalness: 0.2, depthWrite: true, transparent: false, alphaTest: 0.5 }), [0, 0, 1, 0, 1, 1, 0, 1]); }
  }
  // the joint over the plinth
  if (!corner) for (const [a, b] of kind === 'recess' && k === 35 ? [[-hw, -6.34], [-2.94, hw]] : [[-hw, hw]]) { f.face(a, b, 0.98, 1.05, O + 0.012, joint); f.face(a, b, 0.91, 0.98, O + 0.012, seam); } // a black line over a white one (8506)
}

/** Stucco pier on column line s: a plinth, a dark joint, and near its head a small flat-shaded lamp (2017, 2018; the 2022 aerial on
 *  Addison), in 2024 a pale disc in its place on the west side (held on the lamps to 2023 and the discs after: an assumption). */
export function pier16(x: Street16, k: number, s: number, top: number, fitting: boolean) {
  const { kit, path, year } = x, stuccoM = stucco16(x.stucco), joint = sharedMat('f16Joint', () => mat({ color: 0x5b5850, roughness: 1 }));
  kit.box(path, s, PIER_W, top - FOOT, PIER + 0.4, FOOT, stuccoM, -0.4, 10); kit.box(path, s, PIER_W + 0.4, 0.95 - FOOT, PIER + 0.6, FOOT, stuccoM, -0.4, 10); kit.box(path, s, PIER_W + 0.05, 0.08, PIER + 0.42, 0.97, joint, -0.4);
  if (!fitting) return;
  if (year >= 2024 && k <= 22) { const g = new THREE.CylinderGeometry(0.33, 0.33, 0.12, 20); g.rotateX(Math.PI / 2); kit.put(path, s, g, sharedMat('f16Disc', () => mat({ color: 0xd8d5cb, roughness: 0.6 })), PIER + 0.06, 8.45); return; }
  const lampM = sharedMat('fGooseneck', () => mat({ color: 0x1c1f1e, roughness: 0.5, metalness: 0.4, side: THREE.DoubleSide }));
  kit.box(path, s, 0.3, 0.42, 0.12, 7.75, lampM, PIER); kit.box(path, s, 0.1, 0.1, 0.6, 7.95, lampM, PIER + 0.1);
  const shade = new THREE.ConeGeometry(0.46, 0.24, 16, 1, true); kit.put(path, s, shade, lampM, PIER + 0.72, 7.9);
  const bulb = new THREE.CircleGeometry(0.2, 10); bulb.rotateX(Math.PI / 2); kit.put(path, s, bulb, sharedMat('f16Down', () => mat({ color: 0xf4efe0, emissive: 0xffe9c4, emissiveIntensity: 0.5, roughness: 0.4 })), PIER + 0.72, 7.82);
}

/** The steep clay-tile band between two piers: two courses, a row of ridge caps, and the thin ledge the grille stands on. */
export function tileBand16(x: Street16, s0: number, s1: number) {
  const f = new Front(x.kit, x.path, s0, s1), hw = f.w / 2, tile = tileMat(x.tile), ledge = sharedMat('f16Ledge', () => mat({ color: 0x8f8f88, roughness: 0.9 }));
  f.quad([[-hw, 0, TILE0 + 0.05], [hw, 0, TILE0 + 0.05], [hw, 0.95, TILE0 + 0.05], [-hw, 0.95, TILE0 + 0.05]], stucco16(x.stucco), [0, 0, 2, 0, 2, 0.1, 0, 0.1]);
  f.course([-hw, 0], [1, 0], [0, 1], f.w, TILE0, 1, TILE0 + 1.4, 0.62, tile, 0); f.course([-hw, 0], [1, 0], [0, 1], f.w, TILE0 + 1.25, 0.82, TILE1 - 0.2, 0.36, tile, 1);
  f.ridge(-hw + 1.6, hw - 1.6, 0.34, TILE1 - 0.24, 0.24, tile);
  f.box(0, f.w, TILE1 - 0.02, 0.22, 0, 0.3, ledge);
}

/** Tile cap over a pier: three courses, returned round both its sides, closed on top. */
export function pierCap16(x: Street16, s: number) {
  const f = new Front(x.kit, x.path, s - 4, s + 4), tile = tileMat(x.tile), hw = PIER_W / 2 - 0.1, F = PIER - 0.05, H = (CAP1 - TILE0) / 3;
  for (let r = 0; r < 3; r++) {
    const y0 = TILE0 + r * H - (r ? 0.12 : 0), y1 = TILE0 + (r + 1) * H, a = 0.62 - r * 0.13, b = a - 0.26, w = hw + a;
    f.course([-w, F], [1, 0], [0, 1], w * 2, y0, a, y1, b, tile, r); f.course([-hw, 0], [0, 1], [-1, 0], F + a, y0, a, y1, b, tile, r + 1); f.course([hw, F + a], [0, -1], [1, 0], F + a, y0, a, y1, b, tile, r + 2);
  }
  const t = hw + 0.14; f.quad([[-t, F + 0.12, CAP1 - 0.02], [t, F + 0.12, CAP1 - 0.02], [t, 0, CAP1 - 0.02], [-t, 0, CAP1 - 0.02]], tile, [0, 0, 0.5, 0, 0.5, 0.2, 0, 0.2]);
  const u = hw + 0.6; f.quad([[-u, 0, TILE0 + 0.03], [u, 0, TILE0 + 0.03], [u, F + 0.58, TILE0 + 0.03], [-u, F + 0.58, TILE0 + 0.03]], stucco16(x.stucco));
}

/** Storey of three tall black windows to a bay over bays 6-8, about 14 to 19.6 ft up (2018 and 2024 photographs). */
export function sashWall16(x: Street16, s0: number, s1: number, y0: number, y1: number) {
  const f = new Front(x.kit, x.path, s0, s1), hw = f.w / 2, back = sharedMat('f16Sash', () => mat({ map: sashTex(), roughness: 0.25 }));
  f.pierced(-hw, hw, y0, y1, 0.02, stucco16(x.stucco), [0.21, 0.51, 0.82].map(q => ({ x: (q - 0.5) * f.w, w: 2.6, y0: 14.2, y1: 19.6, d: 0.3, back })));
}

/** Fittings of the west side seen in single photographs: covers over the openings, boxes at the column heads, bunting. */
export function fittings16(x: Street16, k: number, s0: number, s1: number, railTop: number, openTop: number) {
  const { kit, path, year } = x, sm = (s0 + s1) / 2, steel = kitSteel(x.steel);
  // black quilted covers in two halves over the upper openings of bays 6 and 7: 2018 and 2024, held for 2017-25
  if (year >= 2017 && (k === 6 || k === 7)) { const f = new Front(kit, path, s0, s1), m = sharedMat('f16QuiltM', () => mat({ map: quiltTex(), roughness: 0.85, side: THREE.DoubleSide })); for (const q of [-1, 1]) f.face(q < 0 ? -f.w / 2 + 0.8 : 0.08, q < 0 ? -0.08 : f.w / 2 - 0.8, railTop - 3.5, openTop - 2, 0.12, m, [0, 0, 1, 0, 1, 1.2, 0, 1.2]); }
  if (year < 2024) return;
  // green steel boxes at the head of every west column, and red, white and blue fans on the rail by the curve (2024_west-elevation-
  // tickets-grilles_8506.jpg, 2024_west-grilles-stairtower_8503.jpg); held for 2025
  if (k <= 22) kit.box(path, s0, 1.3, 1.8, 0.9, openTop - 2.1, steel, 0.7);
  if (k >= 21 && k <= 23) kit.panel(path, sm, 5.4, 2.7, railTop - 2.9, alphaMat('f16Fan', fanTex(), { roughness: 0.85, depthWrite: true, transparent: false, alphaTest: 0.5 }), 0.85);
  // a bundle of white conduits from floor to roof in the open level of bay 19, set back 2.5 ft past its column, with small boxes on it (8506)
  if (k === 19) { const pvc = sharedMat('f16Pipe', () => mat({ color: 0xd9d7cf, roughness: 0.6 })); for (let q = 0; q < 6; q++) kit.box(path, s0 + 2.1 + q * 0.2, 0.13, openTop - railTop + 4, 0.13, railTop - 4, pvc, -2.2 - (q % 2) * 0.1); for (const [q, y] of [[2.3, 1.5], [2.8, 4.2], [2.4, 7]]) kit.box(path, s0 + q, 0.5, 0.7, 0.35, railTop - 4 + y, pvc, -2.05); }
  // and dark green mains with a silver unit box between them in bay 18 (8503)
  if (k === 18) { const main = steelMat(0x3f6a57), h = openTop - railTop + 4; for (const [q, r, o] of [[1.2, 0.3, -1.6], [2.1, 0.42, -2.2], [4.6, 0.24, -2.6], [13.9, 0.42, -2]]) { const g = new THREE.CylinderGeometry(r, r, h, 10, 1, true); kit.put(path, s0 + q, g, main, o, railTop - 4 + h / 2); } kit.box(path, s0 + 8.6, 4.6, 5.4, 3, railTop - 4, sharedMat('f16Unit', () => mat({ color: 0xb9bdbb, roughness: 0.45, metalness: 0.5 })), -5.2); }
}

/** Shade at the back of the open upper level: concrete, cream columns and the pale edges of the ramps behind. */
const back16 = () => T.canvasTex('f16Back', 384, 256, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#4e4c45'); g.addColorStop(0.3, '#6d6a61'); g.addColorStop(1, '#8a867b'); c.fillStyle = g; c.fillRect(0, 0, w, h); T.blotches(c, w, h, 14, 0.06, 4, 20, 70);
  for (const [y, a, b] of [[88, 9, '#a9a598'], [97, 14, '#4a5f54'], [176, 8, '#a19d91'], [184, 12, '#465a50']] as [number, number, string][]) { c.fillStyle = b; c.fillRect(0, y, w, a); }
  c.strokeStyle = 'rgba(40,52,46,0.55)'; c.lineWidth = 1.5; for (const y of [48, 60, 72, 138, 150, 162]) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } for (let x = 12; x < w; x += 32) for (const y of [48, 138]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 40); c.stroke(); }
  for (const x of [118, 270]) { c.fillStyle = '#b3ad9b'; c.fillRect(x, 0, 17, h); c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(x + 12, 0, 5, h); }
}, false);
const deck16 = (tan: boolean) => sharedMat('f16Ceil' + tan, () => mat({ map: T.canvasTex('f16Ceil' + tan, 128, 128, (c, w, h) => { c.fillStyle = tan ? '#b3a587' : '#4b4d49'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 12.8) { c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(x, 0, 4, h); c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(x + 6, 0, 3, h); } }), roughness: 0.9 }));

/** The open level over the brick band from inside its floor to the ceiling, y0 to y1: ribbed roof decking on girders, two round lamps
 *  to a bay, and the ramps behind with pale concrete edges over green beams. The flights climb southward over bays 14-17 (2018_west-
 *  toyota-booth-stair_42488180875.jpg) and fall southward over 18-20 (2024_west-elevation-tickets-grilles_8506.jpg); elsewhere four bays up and four down are
 *  carried on from there (an assumption). The decking is tan in 2018 and dark in 2024; it is changed here with the fascia, in 2019 (an assumption). */
export function openLevel16(x: Street16, k: number, s0: number, s1: number, y0: number, y1: number, ramps: boolean, rail: THREE.Material) {
  const { kit, path, year } = x, f = new Front(kit, path, s0, s1), hw = f.w / 2, D = 9, tan = year <= 2018, green = kitSteel(x.steel), slab = stucco16('#c3bfb2');
  f.face(-hw, hw, y0, y1, -D, sharedMat('f16Back', () => mat({ map: back16(), roughness: 0.95 })), [0, 0, 1, 0, 1, 1, 0, 1]);
  kit.slab(path, s0, s1, y0, -D, 0, slab); f.quad([[-hw, -D, y1], [hw, -D, y1], [hw, 0, y1], [-hw, 0, y1]], deck16(tan), [0, 0, f.w / 6, 0, f.w / 6, D / 6, 0, D / 6]);
  const girder = kitSteel(tan ? 0xd8cfb4 : x.steel); for (const o of [-3.2, -6.6]) kit.box(path, f.sm, f.w, 1.1, 0.45, y1 - 1.15, girder, o); for (const c of [-hw * 0.5, hw * 0.5]) f.box(c, 0.4, y1 - 0.75, 0.75, -D, D - 0.4, girder);
  const lamp = sharedMat('f16Down', () => nightGlow(mat({ color: 0xffe2b0, emissive: 0xffd08a, emissiveIntensity: 0.7, roughness: 0.4 }), 0.7, 3)), can = steelMat(0x33413b);
  for (const c of [-hw * 0.5, hw * 0.5]) { const g = new THREE.CylinderGeometry(0.42, 0.42, 0.5, 14); kit.put(path, f.sm + c, g, can, -1.7, y1 - 0.95); const d = new THREE.CylinderGeometry(0.34, 0.34, 0.08, 14); kit.put(path, f.sm + c, d, lamp, -1.7, y1 - 1.22); }
  if (!ramps) return;
  const lo = y0 + 1.4, hi = y1 - 4.6, up = (q: number) => { const m = (((q - 14) % 8) + 8) % 8; return lo + (hi - lo) * (m < 4 ? m / 4 : 2 - m / 4); }, a = up(k), b = up(k + 1), o = -5.4;
  f.quad([[-hw, o, a - 0.7], [hw, o, b - 0.7], [hw, o, b], [-hw, o, a]], slab, [0, 0, 2, 0, 2, 0.07, 0, 0.07]); f.quad([[-hw, o - 0.12, a - 1.8], [hw, o - 0.12, b - 1.8], [hw, o - 0.12, b - 0.7], [-hw, o - 0.12, a - 0.7]], green);
  f.quad([[-hw, -D, a - 1.2], [hw, -D, b - 1.2], [hw, o, b - 1.2], [-hw, o, a - 1.2]], slab, [0, 0, 2, 0, 2, 0.4, 0, 0.4]); f.quad([[-hw, o, a], [hw, o, b], [hw, -D, b], [-hw, -D, a]], slab, [0, 0, 2, 0, 2, 0.4, 0, 0.4]);
  f.quad([[-hw, o + 0.02, a], [hw, o + 0.02, b], [hw, o + 0.02, b + 3.6], [-hw, o + 0.02, a + 3.6]], rail, [0, 0, 3, 0, 3, 1, 0, 1]);
}
/** Riveted plates where the floor beam meets the column (2018, 2024). */
export function splice16(x: Street16, s: number, y: number) {
  const hex = '#' + x.steel.toString(16).padStart(6, '0'), m = sharedMat('f16Splice' + hex, () => mat({ map: T.canvasTex('f16Splice' + hex, 64, 128, (c, w, h) => { c.fillStyle = hex; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(0,0,0,0.35)'; c.strokeRect(1, 1, w - 2, h - 2); for (let i = 0; i < 7; i++) for (const q of [11, 24, 40, 53]) { const v = 10 + i * 18; c.fillStyle = 'rgba(0,0,0,0.4)'; c.beginPath(); c.arc(q, v + 1.4, 3.4, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.arc(q, v, 2.7, 0, 7); c.fill(); } }), roughness: 0.62, metalness: 0.25 }));
  x.kit.box(x.path, s, 1.34, 3.1, 0.07, y, kitSteel(x.steel), 0.75); x.kit.panel(x.path, s, 1.34, 3.1, y, m, 0.83);
}
