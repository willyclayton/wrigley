import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { P2, Station, dist, lerp, lerp2, ribbon } from './geom';
import * as T from './textures';
import { Path, STEEL16 } from './exterior';
import { BAYS, bayLine } from './facade';
import { clothMat, flagGeo, WIND_YAW } from './cloth';
import { alphaMat, concreteMat, mat, sharedMat, splitRuns, steelMat } from './park';

/**
 * What stands behind the upper deck, over the ramps, since the 2018-19 winter: three open terraces on each side, the Catalina
 * Club and its patio over the corner, kiosks, rails and flags.
 *
 * Dates. The west side has a plain wall and no terrace in 2018 (research/img/p2/facade-new/2018_west-from-plaza-lawn_43344192702
 * .jpg); the corner's new blocks, glass strip and rail are there in June 2019 (2019_marquee-corner-from-clark_47996783347.jpg).
 * Ballpark Digest, 8 April 2019, describes three patios mirrored in left and right field with concession stands and bars, and the
 * Catalina Club patio with its own bar and grill.
 *
 * Places and sizes. Measured on the 17 June 2022 aerial (commons.wikimedia.org/wiki/File:Wrigley_Field_NE.jpg) with a camera
 * fitted to the roof edge, the foot of the wall and the outfield wall: a few feet either way
 * (research/catalog/facade-new.md, "Upper deck rear"). The fit puts the top of the street wall at 48.8 ft against 45.5 here, so
 * 3.3 ft is taken off the heights. `t` runs along the stand, 0 at the left-field end and 1 at the right-field end.
 */
export const REAR_NEW = 2019;
/** The street-wall bay each ramp dormer stands over, counted on the 2022 aerial: a flag stands on every column between two dormers, and
 *  there are 4, 7, 4, 7, 5, 7 and 5 of them, with the marquee over bays 27 and 28. The 1951 aerial has the same eight in the same order;
 *  the places are held for all years. The 2018 west photograph and the 1951 aerial seem to show two bays north of the first dormer, where
 *  a wall of 56 bays leaves one: not settled. */
export const DORMER_BAYS = [1, 7, 16, 22, 31, 38, 47, 54];
/** The middle of each of those bays along the stand. */
export const DORMERS = [0.031, 0.1302, 0.3201, 0.4066, 0.5503, 0.6536, 0.8098, 0.9453];

/** The steel's green since the 2015-16 rebuild: a greyed mid green. The green pixels of 27 photographs of 2017-25 have medians from
 *  40, 54, 46 in shade to 118, 145, 138 in sun (red, green, blue); November 2025 has 78, 97, 86 beside stucco of 209, 205, 184.
 *  June 2019 is the one clearly stronger green (73, 113, 95). 2016 is held as in 2017. */
export const GREEN16 = '#' + STEEL16.toString(16);
const GREEN = GREEN16, CREAM = '#c9c5b5';
const FLOOR = 56, CLUB = 48.2, EDGE = 45.9; // the roofs stop behind the green cornice of the street wall, which shows whole in June 2019 and November 2025
/** terraces, walkways to the end dormers, and the club, by t */
const TERR: P2[] = [[0.137, 0.309], [0.331, 0.396], [0.561, 0.641], [0.664, 0.799]];
const WALK: P2[] = [[0.041, 0.12], [0.821, 0.935]];
const CLUB_T: P2 = [0.4, 0.549];
const within = (L: P2[]) => (s: Station) => L.some(r => s.t >= r[0] && s.t <= r[1]);

/** Rear wall of the deck, 31 ft high from the ramps to the eave, one bay of 13 ft to the tile. */
function rearTexture(kind: 'west' | 'addison' | 'club'): THREE.CanvasTexture {
  return T.canvasTex('rear19b' + kind, 256, 512, (c, w, h) => {
    const Y = (ft: number) => h - ft / 31 * h, X = (ft: number) => ft / 13 * w;
    const rect = (x0: number, x1: number, y0: number, y1: number, f: string | CanvasGradient) => { c.fillStyle = f; c.fillRect(X(x0), Y(y1), X(x1) - X(x0), Y(y0) - Y(y1)); };
    c.fillStyle = CREAM; c.fillRect(0, 0, w, h);
    const g = c.createLinearGradient(0, Y(30), 0, Y(17)); g.addColorStop(0, '#111615'); g.addColorStop(1, '#2a302e');
    const mesh = (y0: number, y1: number) => { c.save(); c.beginPath(); c.rect(0, Y(y1), w, Y(y0) - Y(y1)); c.clip(); c.strokeStyle = 'rgba(160,168,160,0.35)'; c.lineWidth = 1; for (let k = -w; k < w * 2; k += 7) { c.beginPath(); c.moveTo(k, Y(y0)); c.lineTo(k + 120, Y(y0) - 120); c.moveTo(k, Y(y0)); c.lineTo(k - 120, Y(y0) - 120); c.stroke(); } c.restore(); };
    if (kind === 'west') {
      // a strip of mesh about 6 ft high between green posts, the seat backs behind it, over the cream wall (2024_west-north-end-sandberg_54288845405.jpg)
      rect(0, 13, 23.8, 30, g); for (let x = 0.2; x < 13; x += 0.62) rect(x, x + 0.5, 24.6, 26, 'rgba(126,142,148,0.55)'); mesh(23.8, 30);
      rect(0, 13, 23.3, 23.8, '#8c8b80'); rect(0, 0.45, 23.3, 30, GREEN); for (const x of [4.33, 8.67]) rect(x, x + 0.12, 23.8, 30, '#a9ada8');
    } else if (kind === 'addison') {
      // 2022: green segmental hoods over dark openings, a glazed strip under the eave
      rect(0, 13, 17, 30, g); rect(0, 13, 16.7, 17.2, GREEN);
      const gl = c.createLinearGradient(0, Y(30), 0, Y(26.5)); gl.addColorStop(0, '#8fa3aa'); gl.addColorStop(1, '#4b5a5e'); rect(0, 13, 26.5, 30, gl);
      for (const x of [0, 3.25, 6.5, 9.75]) rect(x, x + 0.25, 26.5, 30, GREEN); rect(0, 13, 26.2, 26.6, GREEN);
      c.strokeStyle = '#3f6b4f'; c.lineWidth = 9; c.beginPath(); c.moveTo(X(1.6), Y(17)); c.lineTo(X(1.6), Y(20.5)); c.quadraticCurveTo(X(6.6), Y(29), X(11.6), Y(20.5)); c.lineTo(X(11.6), Y(17)); c.stroke();
      rect(0, 0.6, 17, 30, '#8c8877'); rect(6.4, 6.8, 17, 24.4, GREEN);
    } else {
      // June 2019 and 2022: a flat strip of glass over the club, two panes to a pale frame
      const gl = c.createLinearGradient(0, Y(30), 0, Y(22.5)); gl.addColorStop(0, '#5f7f98'); gl.addColorStop(0.6, '#8ca9b8'); gl.addColorStop(1, '#6f8a96');
      rect(0, 13, 22.5, 29.8, '#d9dad5'); for (const x of [0.5, 6.7]) rect(x, x + 5.7, 23, 29.3, gl);
    }
    rect(0, 13, 30, 31, GREEN);
    c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(0, Y(30), w, 5);
    c.fillStyle = 'rgba(60,54,44,0.12)'; c.fillRect(0, Y(6.7), w, 6);
    T.speckle(c, w, h, 2400, 0.045);
  });
}
/** The club's street railing: a lattice frieze over mesh, green (June 2019 photograph). One tile is 8 ft. */
const clubRail = () => T.canvasTex('clubRail', 256, 192, (c, w, h) => {
  c.fillStyle = '#456053'; c.strokeStyle = '#456053'; c.lineWidth = 4;
  c.globalAlpha = 0.72; c.fillRect(0, 62, w, h - 62); c.globalAlpha = 1;
  c.save(); c.globalCompositeOperation = 'destination-out'; c.lineWidth = 1.5; c.strokeStyle = 'rgba(0,0,0,0.55)'; for (let k = -h; k < w + h; k += 7) { c.beginPath(); c.moveTo(k, 66); c.lineTo(k + h, h + 66); c.moveTo(k, 66); c.lineTo(k - h, h + 66); c.stroke(); } c.restore();
  for (const y of [0, 54, h - 10]) c.fillRect(0, y, w, 9); c.fillRect(0, 0, 9, h);
  for (let x = 0; x < w; x += 64) { c.beginPath(); c.moveTo(x, 8); c.lineTo(x + 64, 56); c.moveTo(x + 64, 8); c.lineTo(x, 56); c.stroke(); c.fillRect(x, 6, 4, 50); }
});
/** A plain team-blue flag, or one with a name in white capitals as read in November 2025. */
const nameFlag = (name: string) => T.canvasTex('nameflag' + name, 200, 112, (c, w, h) => { c.fillStyle = '#1b4fa0'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4f4f0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 46px Arial, Helvetica, sans-serif'; c.fillText(name, w / 2, h / 2 + 3, w - 30); }, false);

export interface At { a: P2; b: P2; t: number; D: number; dir: P2; ub: number; rot: number }
/** The cross-section of the stand at any t, between its stations; `ub` is the depth of the upper deck's rear wall. */
export function sectionAt(up: Station[], upB: (D: number, s?: Station) => number, t: number): At {
  let i = 0; while (i < up.length - 2 && up[i + 1].t < t) i++;
  const p = up[i], q = up[i + 1], k = Math.max(0, Math.min(1, (t - p.t) / (q.t - p.t || 1)));
  const a = lerp2(p.a, q.a, k), b = lerp2(p.b, q.b, k), D = dist(a, b), dir: P2 = [(b[0] - a[0]) / D, (b[1] - a[1]) / D];
  return { a, b, t, D, dir, ub: lerp(upB(dist(p.a, p.b), p), upB(dist(q.a, q.b), q), k), rot: Math.atan2(dir[0], -dir[1]) };
}

export interface Rear { year: number; up: Station[]; path: Path; upB: (D: number, s?: Station) => number; roofB: (D: number, s?: Station) => number; CONC: number; roofMat: THREE.Material;
  add: (feature: string, geo: THREE.BufferGeometry, m: THREE.Material, o?: { cast?: boolean; receive?: boolean }) => THREE.Mesh; fixUV: (m: THREE.Mesh) => void }

/** Pieces of the deck's rear wall by kind, each with its texture running 0 to 1 across and up. */
function wallCells<K extends string>({ up, upB, roofB, CONC }: Rear) {
  const lots = new Map<K, THREE.BufferGeometry[]>(), T0 = up[0].t, T1 = up[up.length - 1].t; // short of 0 to 1 when only one side is built
  const at = (t: number) => {
    let i = 0; while (i < up.length - 2 && up[i + 1].t < t) i++;
    const p = up[i], q = up[i + 1], k = Math.max(0, Math.min(1, (t - p.t) / (q.t - p.t || 1)));
    const on = (s: Station) => { const D = dist(s.a, s.b), d = upB(D, s); return { p: lerp2(s.a, s.b, d / D), y: roofB(D, s) }; }, a = on(p), b = on(q);
    return { p: lerp2(a.p, b.p, k), y: lerp(a.y, b.y, k) };
  };
  const cell = (k: K, t0: number, t1: number) => {
    t0 = Math.max(T0, t0); t1 = Math.min(T1, t1); if (t1 - t0 < 0.002) return;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [], n = 3;
    for (let i = 0; i <= n; i++) { const s = at(lerp(t0, t1, i / n)); pos.push(s.p[0], CONC + 4, -s.p[1], s.p[0], s.y, -s.p[1]); uv.push(i / n, 0, i / n, 1); if (i) { const j = i * 2; idx.push(j - 2, j, j - 1, j - 1, j, j + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const l = lots.get(k); if (l) l.push(g); else lots.set(k, [g]);
  };
  return { lots, cell };
}

/** The ten glazed bays behind home, 1988-2018: their first and last joints, and one bay, by t. Read off the 2007 photograph
 *  (research/img/p2/facade-old/2007_clark_addison_overall_highsm64239.jpg) with a camera fitted to 13 columns of the street wall. */
const GLAZED: P2 = [0.4116, 0.5786], GBAY = (GLAZED[1] - GLAZED[0]) / 10;
/** North of this the wall is open steel (2024 west-side photograph). */
const OPEN_N = 0.131;

/** One bay of the rear wall since the 1988 roof works, 31 ft from the ramps to the eave.
 *  g: two big panes about 5.6 ft high in pale frames, 3 ft under the eave, over a pale sill and a blind arch with a thin dark green hood
 *  (2005, 2007 and October 2016). m: the bay at each end of the glass, mesh over stucco. x: a strip of mesh with the seat backs behind it,
 *  open below, with arched green braces (2007 beside the glass; 2018 and 2024 at the left-field end).
 *  s and q: 2018, pale sheeting up to a strip of mesh, two panes to a bay, with and without a faint blind arch. */
function glazedBay(kind: 'g' | 'm' | 'x' | 's' | 'q', wall: string, steel: string): THREE.CanvasTexture {
  return T.canvasTex('rear88' + kind + wall + steel, 320, 620, (c, w, h) => {
    const Y = (ft: number) => h - ft * 20, rect = (x0: number, x1: number, y0: number, y1: number, f: string | CanvasGradient) => { c.fillStyle = f; c.fillRect(x0 * w, Y(y1), (x1 - x0) * w, Y(y0) - Y(y1)); };
    const pale = '#dcdad3', arch = (x0: number, x1: number, foot: number) => { c.beginPath(); c.moveTo(x0 * w, Y(foot)); c.lineTo(x0 * w, Y(16)); c.quadraticCurveTo(w / 2, Y(22.6), x1 * w, Y(16)); c.lineTo(x1 * w, Y(foot)); };
    rect(0, 1, 0, 31, kind === 'x' ? '#1a201e' : wall);
    if (kind === 'g') {
      rect(0, 1, 21.4, 28.6, pale);
      const g = c.createLinearGradient(0, Y(28), 0, Y(22.2)); g.addColorStop(0, '#3f5666'); g.addColorStop(0.6, '#5f7986'); g.addColorStop(1, '#46565c');
      for (const x of [0.045, 0.51]) { rect(x, x + 0.445, 22.2, 28, g); c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(x * w, Y(28), 0.445 * w, 4); }
      c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(0, Y(21.4), w, 4);
      for (const x of [0, 0.965]) rect(x, x + 0.035, 15.8, 21.4, pale); // the pilaster between two arches
      c.fillStyle = 'rgba(0,0,0,0.07)'; arch(0.1, 0.9, 0); c.closePath(); c.fill(); c.strokeStyle = '#1f3a2c'; c.lineWidth = 7; c.beginPath(); c.moveTo(0.1 * w, Y(16)); c.quadraticCurveTo(w / 2, Y(22.6), 0.9 * w, Y(16)); c.stroke();
    } else {
      const top = kind === 'm' ? 21 : 23.6, g = c.createLinearGradient(0, Y(29), 0, Y(top)); g.addColorStop(0, '#161b1a'); g.addColorStop(1, '#3a403d'); rect(0, 1, top, 29, g);
      for (let x = 6; x < w; x += 13) { c.fillStyle = 'rgba(126,142,148,0.55)'; c.fillRect(x, Y(25.6), 10, 30); } // seat backs
      c.save(); c.beginPath(); c.rect(0, Y(29), w, Y(top) - Y(29)); c.clip(); c.strokeStyle = 'rgba(150,158,152,0.3)'; c.lineWidth = 1; for (let k = -160; k < w + 160; k += 8) { c.beginPath(); c.moveTo(k, Y(top)); c.lineTo(k + 160, Y(top) - 160); c.moveTo(k, Y(top)); c.lineTo(k - 160, Y(top) - 160); c.stroke(); } c.restore();
      for (const x of kind === 's' || kind === 'q' ? [0.5] : [0.33, 0.66]) rect(x, x + 0.008, top, 29, '#a9ada8');
      if (kind === 'x') {
        rect(0, 1, 22.6, 23.6, '#8c8b80'); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, Y(22.6), w, 14); // the edge of the top step
        c.strokeStyle = '#59605a'; c.lineWidth = 9; for (const q of [15.5, 9.5]) { c.beginPath(); c.moveTo(0, Y(q)); c.lineTo(w, Y(q)); c.stroke(); } c.lineWidth = 6; c.beginPath(); c.moveTo(w * 0.1, Y(22)); c.lineTo(w * 0.5, Y(9.5)); c.stroke();
        c.strokeStyle = steel; c.lineWidth = 7; c.beginPath(); c.moveTo(0, Y(16)); c.quadraticCurveTo(w * 0.1, Y(21.4), w / 2, Y(21.6)); c.quadraticCurveTo(w * 0.9, Y(21.4), w, Y(16)); c.stroke();
        rect(0, 1, 0, 6.5, '#6f6d64');
      } else {
        if (kind !== 'm') { rect(0, 1, 23, top, pale); c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(0, Y(23), w, 4); }
        if (kind !== 'q') { c.strokeStyle = 'rgba(0,0,0,0.16)'; c.lineWidth = 3; arch(0.1, 0.9, 0); c.stroke(); }
      }
      for (const x of [0, 0.975]) rect(x, x + 0.025, kind === 'x' ? 0 : top, 29, steel);
    }
    rect(0, 1, 28.6, 31, steel); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, Y(28.6), w, 5);
    if (kind !== 'x') T.speckle(c, w, h, 2400, 0.04);
  });
}

/** Rear wall 1988-2018. The glass over the corner stands from the 1988 press box works (the year is an assumption) to the 2018-19 rebuild: it is
 *  there in 2005, 2007 and October 2016. The open sides before 2016 are carried back from 2018 and out from the 2007 photograph's edges. */
export function rearGlazed(o: Rear) {
  const { year, add } = o, { lots, cell } = wallCells<'g' | 'm' | 'x' | 's' | 'q'>(o), steel = year >= 2016 ? GREEN16 : '#1f3a2c', wall = T.archWallKey(year);
  for (let i = 0; i < 10; i++) cell('g', GLAZED[0] + i * GBAY, GLAZED[0] + (i + 1) * GBAY);
  const side = (t0: number, t1: number) => { const n = Math.max(1, Math.round((t1 - t0) / GBAY)); for (let i = 0; i < n; i++) cell('x', lerp(t0, t1, i / n), lerp(t0, t1, (i + 1) / n)); };
  if (year < 2016) { cell('m', GLAZED[0] - GBAY, GLAZED[0]); cell('m', GLAZED[1], GLAZED[1] + GBAY); side(0, GLAZED[0] - GBAY); side(GLAZED[1] + GBAY, 1); }
  else {
    // 2018_west-from-plaza-lawn_43344192702.jpg, from the north: open steel past the first dormer and the elevator, two bays of sheeting
    // with a faint arch, two open bays up to the second dormer and behind it, one more sheeted bay, an open strip, then unbroken sheeting.
    // Taken back to 2016. The right-field side is not in the photograph: sheeting all the way is an assumption.
    const line = (k: number) => lerp(DORMERS[0], DORMERS[1], (k - 1.5) / 6);
    side(0, line(3)); cell('s', line(3), line(4)); cell('s', line(4), line(5)); side(line(5), line(8)); cell('s', line(8), line(9)); cell('x', line(9), line(9.4));
    for (const [t0, t1] of [[line(9.4), GLAZED[0]], [GLAZED[1], 1]]) { const n = Math.round((t1 - t0) / GBAY); for (let i = 0; i < n; i++) cell('q', lerp(t0, t1, i / n), lerp(t0, t1, (i + 1) / n)); }
  }
  for (const [k, g] of lots) add('upperDeck', mergeGeometries(g)!, sharedMat('rear88' + k + wall + steel, () => mat({ map: glazedBay(k, wall, steel), roughness: k === 'g' ? 0.6 : 0.9, side: THREE.DoubleSide })));
}

/** Rear wall from 2016, by its kind along the stand: open steel at the left-field end, then stucco under a strip of mesh; the glass over the corner to 2018. */
export function rearWall(o: Rear) {
  const { year, up, upB, roofB, CONC, add, fixUV } = o;
  if (year < REAR_NEW) return rearGlazed(o);
  { const { lots, cell } = wallCells<'x'>(o); for (let i = 0; i < 8; i++) cell('x', OPEN_N * i / 8, OPEN_N * (i + 1) / 8); for (const [k, g] of lots) add('upperDeck', mergeGeometries(g)!, sharedMat('rear19' + k, () => mat({ map: glazedBay(k, CREAM, GREEN), roughness: 0.9, side: THREE.DoubleSide }))); }
  const kind = (s: Station) => (s.t < CLUB_T[0] ? 'west' : s.t < CLUB_T[1] ? 'club' : 'addison') as Parameters<typeof rearTexture>[0];
  for (const k of ['west', 'club', 'addison'] as const) for (const run of splitRuns(up, s => s.t >= OPEN_N - 0.006 && kind(s) === k))
    fixUV(add('upperDeck', ribbon(run, (D, s) => [[upB(D, s), roofB(D, s)], [upB(D, s), CONC + 4]], [13, 9999]), sharedMat('rearWall' + k, () => mat({ map: rearTexture(k) }))));
}

export function buildUpperRear(o: Rear) {
  const { year, up, path, upB, CONC, roofMat, add } = o;
  const at = (t: number) => sectionAt(up, upB, t);
  /** stand a geometry at t, d ft back from the front of the stand, its own +z to the street */
  const place = (g: THREE.BufferGeometry, s: At, d: number, y: number) => { g.rotateY(s.rot); g.translate(s.a[0] + s.dir[0] * d, y, -(s.a[1] + s.dir[1] * d)); return g; };
  const lots = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const lay = (m: THREE.Material, g: THREE.BufferGeometry) => { const l = lots.get(m); if (l) l.push(g); else lots.set(m, [g]); };
  const box = (m: THREE.Material, s: At, d: number, y0: number, w: number, h: number, dp: number, x = 0) => { const g = new THREE.BoxGeometry(w, h, dp); g.translate(x, h / 2, 0); lay(m, place(g, s, d, y0)); };

  const slab = concreteMat('#b4b1a8'), green = steelMat(STEEL16), stucco = sharedMat('clubStucco', () => mat({ color: 0xc9c5b5, roughness: 0.95 })), cream = sharedMat('rearCream', () => mat({ color: 0xbfbbac, roughness: 0.95 }));
  const darkGlass = sharedMat('rearGlass', () => mat({ color: 0x1c2628, roughness: 0.25, metalness: 0.2 })), white = sharedMat('terPole', () => mat({ color: 0xf2f2ee, roughness: 0.5, metalness: 0.3 })), kiosk = sharedMat('kiosk', () => mat({ color: 0x20382c, roughness: 0.7 })), kioskRoof = sharedMat('kioskRoof', () => mat({ color: 0x333836, roughness: 0.9 }));
  const rail = alphaMat('rail-terrace19', T.meshRailTexture('#456053')), pipe = alphaMat('rail-terrace', T.railTexture(GREEN));
  const IN = 16; // the terraces' front edge, in from the street edge (12-19 ft measured)

  // ---- floors and the roofs in front of them ----
  const terr = within(TERR), walk = within(WALK), club = within([CLUB_T]);
  for (const run of splitRuns(up, terr)) {
    add('upperDeck', ribbon(run, (D, s) => [[upB(D, s), FLOOR], [D - IN, FLOOR]], [10, 10]), slab);
    add('upperDeck', ribbon(run, D => [[D - IN, FLOOR + 0.1], [D - IN, FLOOR - 5]], [20, 20]), green);
    add('upperDeck', ribbon(run, D => [[D - IN, FLOOR], [D - IN, FLOOR + 3.6]], [7, 3.6]), rail, { cast: false });
    add('roof', ribbon(run, D => [[D - IN, FLOOR - 5], [D + 0.3, EDGE], [D + 0.3, EDGE - 0.3]], [28, 40]), roofMat);
  }
  // the walk to the end dormers: a strip about 9 ft wide along the wall behind a green rail with pale posts
  for (const run of splitRuns(up, walk)) {
    add('upperDeck', ribbon(run, (D, s) => [[upB(D, s), FLOOR - 1], [upB(D, s) + 9, FLOOR - 1]], [10, 10]), slab);
    add('upperDeck', ribbon(run, (D, s) => [[upB(D, s) + 9, FLOOR - 1], [upB(D, s) + 9, FLOOR + 2.6]], [7, 3.6]), rail, { cast: false });
    add('roof', ribbon(run, (D, s) => [[upB(D, s) + 9, FLOOR - 1], [upB(D, s) + 9, 50], [D + 0.3, EDGE], [D + 0.3, EDGE - 0.3]], [28, 40]), roofMat);
  }
  for (const run of splitRuns(up, s => !terr(s) && !walk(s) && !club(s))) add('roof', ribbon(run, (D, s) => [[upB(D, s), CONC + 9], [D + 0.3, EDGE], [D + 0.3, EDGE - 0.3]], [28, 40]), roofMat);

  // ---- the club over the corner ----
  for (const run of splitRuns(up, club)) {
    add('upperDeck', ribbon(run, (D, s) => [[upB(D, s), CLUB], [D - 10.5, CLUB]], [10, 10]), slab);
    add('roof', ribbon(run, D => [[D - 10.5, CLUB], [D - 9, CLUB], [D - 9, 47.2], [D + 0.3, EDGE], [D + 0.3, EDGE - 0.3]], [28, 40]), roofMat);
    add('facade', ribbon(run, D => [[D - 10.5, CLUB], [D - 10.5, CLUB + 6]], [8, 6]), alphaMat('clubRail', clubRail(), { depthWrite: true, transparent: false, alphaTest: 0.45 }), { cast: false });
    // a plain pipe rail along the street edge (2022 aerial, November 2025 photograph; not in June 2019)
    if (year >= 2022) add('facade', ribbon(run, D => [[D - 0.8, EDGE], [D - 0.8, EDGE + 3.4]], [6, 3.4]), pipe, { cast: false });
  }
  /** a stucco block with a green coping, between two t's: its street face `d` in from the edge */
  const block = (t0: number, t1: number, dIn: number, top: number) => {
    const n = 5, st: Station[] = Array.from({ length: n + 1 }, (_, i) => { const t = lerp(t0, t1, i / n), s = at(t); return { a: s.a, b: [s.a[0] + s.dir[0] * s.D, s.a[1] + s.dir[1] * s.D] as P2, t, ub: s.ub } as Station & { ub: number }; });
    const ub = (s: Station) => (s as Station & { ub: number }).ub;
    add('upperDeck', ribbon(st, (D, s) => [[ub(s), top], [D - dIn, top], [D - dIn, CLUB]], [13, 13]), stucco);
    add('upperDeck', ribbon(st, (D, s) => [[ub(s), top + 0.05], [D - dIn - 0.6, top + 0.05]], [20, 20]), kioskRoof, { cast: false });
    add('upperDeck', ribbon(st, D => [[D - dIn + 0.15, top - 0.5], [D - dIn + 0.15, top + 0.4], [D - dIn - 0.7, top + 0.4]], [20, 20]), green, { cast: false });
    for (const t of [t0, t1]) { const s = at(t), dp = s.D - dIn - s.ub; box(stucco, s, s.ub + dp / 2, CLUB, 0.8, top - CLUB, dp); box(green, s, s.ub + dp / 2, top, 0.9, 0.4, dp); }
  };
  block(0.411, 0.432, 24, 73); block(0.432, 0.4535, 23, 69); block(0.509, 0.541, 16.5, 69.5);
  // four small units on the lower west roof, one large on the east (2022 aerial)
  for (const t of [0.436, 0.44, 0.444, 0.448]) { const s = at(t); box(kiosk, s, s.D - 31, 69, 2.6, 2.6, 3); }
  { const s = at(0.526); box(kiosk, s, s.D - 27, 69.5, 13, 5, 7); }
  // the patio wall: doors and dark windows, two pale awnings over them, a bar under each
  for (const t of [0.4615, 0.4725, 0.49, 0.501]) { const s = at(t); box(darkGlass, s, s.ub + 0.1, CLUB, 6, 8, 0.4); }
  for (const t of [0.467, 0.4955]) { const s = at(t); box(white, s, s.ub + 4, CLUB + 10, 17, 0.35, 7); box(kiosk, s, s.ub + 6, CLUB, 14, 3.6, 2.2); box(white, s, s.ub + 6, CLUB + 3.6, 14.6, 0.25, 2.8); for (const x of [-8.2, 8.2]) box(white, s, s.ub + 7.2, CLUB, 0.3, 10, 0.3, x); }

  // ---- kiosks, tables and doors on the terraces (2022 aerial) ----
  // one at each end of the two long terraces, three on each short one
  const busy = [0.155, 0.3, 0.341, 0.367, 0.389, 0.567, 0.605, 0.633, 0.675, 0.787];
  for (const t of busy) {
    const s = at(t), d = s.D - IN - 6.5;
    box(kiosk, s, d, FLOOR, 12, 3.6, 8); box(darkGlass, s, d, FLOOR + 3.6, 11.2, 3.6, 7.2); box(kioskRoof, s, d, FLOOR + 7.2, 13.4, 1.1, 9.6);
  }
  for (const [t0, t1] of TERR) {
    for (let t = t0 + 0.006; t < t1 - 0.004; t += 0.0075) if (busy.every(k => Math.abs(k - t) > 0.0085)) { const s = at(t); for (const [r, h, y] of [[0.12, 3.4, 0], [1.05, 0.14, 3.4]]) { const g = new THREE.CylinderGeometry(r, r, h, 10); g.translate(0, h / 2 + y, 0); lay(white, place(g, s, s.D - IN - 2, FLOOR)); } }
    for (let t = t0 + 0.012; t < t1 - 0.006; t += 0.021) { const s = at(t); box(darkGlass, s, s.ub + 0.1, FLOOR, 5, 7.4, 0.35); box(white, s, s.ub + 0.5, FLOOR + 8.4, 0.8, 0.5, 0.9); }
  }
  // queue posts by the stands of the two long terraces, and a green tent against the wall of the right-field one (2022 aerial)
  if (year >= 2022) {
    for (const t0 of [0.205, 0.725]) for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const g = new THREE.CylinderGeometry(0.06, 0.06, 3.2, 6), s = at(t0 + i * 0.006); g.translate(0, 1.6, 0); lay(darkGlass, place(g, s, s.ub + 6 + j * 3.4, FLOOR)); }
    const s = at(0.763), tent = new THREE.ConeGeometry(7.6, 3.4, 4, 1, true); tent.rotateY(Math.PI / 4); tent.translate(0, 9.4, 0);
    lay(sharedMat('terTent', () => mat({ color: 0x3f7a58, roughness: 0.9, side: THREE.DoubleSide })), place(tent, s, s.ub + 8, FLOOR));
    for (const x of [-5.1, 5.1]) for (const z of [-5.1, 5.1]) box(white, s, s.ub + 8 + z, FLOOR, 0.2, 7.8, 0.2, x);
  }
  // the elevator towers near the two ends, each against the marquee side of its end dormer; the right-field one stands on a platform (2022 aerial). The left-field one is
  // there in 2018 already (see park.ts)
  elevator(o, 'rf', at(0.9283));
  // Flags along the street edge, a white pole about 12 ft high at each measured place (2022 aerial). Blue in front of the
  // terraces in 2022 and 2024 (public/photos/west-facade-gallagher-way-2024.jpg), red and white at the left-field end; over the
  // corner red and white by turns in June 2019 and 2022. November 2025: blue with white names over the corner. Three can be
  // read, the third (MADDUX) through a fold; the others are left without a name.
  // One stands on every column between two dormers.
  const names = ['blue', 'blue', 'blue', 'blue', 'JENKINS', 'KELLY', 'MADDUX'], poles: [number, string][] = [], bw = path.len / BAYS;
  for (let i = 0; i < 7; i++) for (let k = DORMER_BAYS[i] + 2, n = 0; k < DORMER_BAYS[i + 1]; k++, n++) poles.push([k, i === 0 ? n % 2 ? 'red' : 'white' : i !== 3 ? 'blue' : year >= 2025 ? names[n] : n % 2 ? 'white' : 'red']);
  const cloth = new Map<string, THREE.BufferGeometry[]>();
  poles.forEach(([k, key], i) => {
    const y = EDGE + 0.4, { x, z } = path.pos(bayLine(k) * bw, -3, y); if (!onDeck(up, x, z)) return;
    const c = new THREE.CylinderGeometry(0.1, 0.13, 13, 6); c.translate(x, y + 6.5, z); lay(white, c);
    const f = flagGeo(5, 2.9, i + 40, 0, 0.75); f.translate(0.12, 0, 0); f.rotateY(WIND_YAW); f.translate(x, y + 11.3, z); const l = cloth.get(key); if (l) l.push(f); else cloth.set(key, [f]);
  });
  for (const [k, l] of cloth) add('roof', mergeGeometries(l)!, sharedMat('edgeFlag' + k, () => k === 'blue' ? clothMat({ color: 0x1b4fa0 }) : k === 'red' ? clothMat({ color: 0xb8232c }) : k === 'white' ? clothMat({ color: 0xf0efea }) : clothMat({ map: nameFlag(k) }, true)), { cast: false });
  for (const [m, l] of lots) add('upperDeck', mergeGeometries(l.map(g => g.index ? g.toNonIndexed() : g))!, m);
}

/** Whether a point on the plan lies on a stretch of the stand that has an upper deck. */
const onDeck = (up: Station[], x: number, z: number) => up.some(s => Math.hypot(s.b[0] - x, s.b[1] + z) < 12);

/** 2018: a white pole on each column of the west side with a team's flag (2018_west-from-plaza-lawn_43344192702.jpg). A red one reads
 *  PHILLIES; the others show only their colours, so they are left plain. In view: yellow, red and black with gold after the first dormer;
 *  from 2018_west-toyota-booth-stair_42488180875.jpg, after the second: maroon, navy, red-orange, black, white, purple-blue, navy. Those
 *  further round are an assumption. */
export function teamFlags({ up, path, add }: Rear) {
  const cols = [0xb8232c, 0x1b4fa0, 0xe0702a, 0x1c1c1e, 0xf0efea, 0xe8b730, 0x17275c, 0x45459a, 0x6e2140, 0xd6452a], seen: Record<number, number> = { 3: 5, 4: 0, 5: 3, 9: 8, 10: 6, 11: 9, 12: 3, 13: 4, 14: 7, 15: 6 }, bw = path.len / BAYS;
  const poles: THREE.BufferGeometry[] = [], cloth = cols.map(() => [] as THREE.BufferGeometry[]);
  for (let k = 3; k < DORMER_BAYS[3]; k++) {
    if (DORMER_BAYS.some(b => k === b || k === b + 1)) continue;
    const y = EDGE + 0.4, { x, z } = path.pos(bayLine(k) * bw, -2, y); if (!onDeck(up, x, z)) continue;
    const c = new THREE.CylinderGeometry(0.1, 0.13, 13, 6); c.translate(x, y + 6.5, z); poles.push(c);
    const f = flagGeo(5, 2.9, k + 70, 0, 0.75); f.translate(0.12, 0, 0); f.rotateY(WIND_YAW); f.translate(x, y + 11.3, z); cloth[seen[k] ?? k % 6].push(f);
  }
  if (poles.length) add('roof', mergeGeometries(poles)!, sharedMat('terPole', () => mat({ color: 0xf2f2ee, roughness: 0.5, metalness: 0.3 })));
  cloth.forEach((l, i) => { if (l.length) add('roof', mergeGeometries(l)!, sharedMat('teamFlag' + i, () => clothMat({ color: cols[i] })), { cast: false }); });
}

/** A plain stucco elevator tower behind the deck, about 14 by 11 ft, to about 71 ft. Left field: 2018 photograph and 2022 aerial; right field: 2022 aerial. */
export function elevator({ add, upB, up, CONC }: Rear, end: 'lf' | 'rf', s?: At) {
  if (!s) s = sectionAt(up, upB, 0.048);
  const d = s.ub + 14.5, put = (w: number, h: number, dp: number, y: number, m: THREE.Material) => { const g = new THREE.BoxGeometry(w, h, dp); g.translate(0, h / 2, 0); g.rotateY(s!.rot); g.translate(s!.a[0] + s!.dir[0] * d, y, -(s!.a[1] + s!.dir[1] * d)); add('upperDeck', g, m); };
  const cream = sharedMat('rearCream', () => mat({ color: 0xbfbbac, roughness: 0.95 })), y0 = end === 'rf' ? 57 : CONC + 1;
  put(14, 71 - y0, 11, y0, cream); put(14.6, 0.7, 11.6, 71, sharedMat('elevCap', () => mat({ color: 0xb9b8b0, roughness: 0.9 })));
  if (end === 'rf') { put(17, 1, 14, 56, sharedMat('elevCap', () => mat({ color: 0xb9b8b0, roughness: 0.9 }))); put(15, 56 - CONC - 1, 12, CONC + 1, steelMat(STEEL16)); }
}

/** The angled flagpoles on the columns beside the marquee, silver with gold balls and usually bare. 2005-14: about 14 ft long, leaning
 *  about 37 degrees out, the low ones from 16 ft up and the high ones from 32 (scaled from the 2007 photograph, which shows all six on
 *  these columns; one is in a 2005 photograph). Since the rebuild about 20 ft at 60 degrees, six of them (June 2019 and November 2025
 *  photographs): a low one on the column at each edge of the marquee and a low and a high one on the next column out.
 *  2016-18 is held as in 2019. */
export function angledPoles(year: number, path: Path, add: Rear['add']) {
  if (year < 2005 || year === 2015) return;
  const bw = path.len / BAYS, L = year < 2016 ? 14 : 20, tilt = year < 2016 ? 0.65 : Math.PI / 6, rods: THREE.BufferGeometry[] = [], balls: THREE.BufferGeometry[] = [];
  for (const [k, y] of [[27, 19], [26, 19], [26, 36], [29, 19], [30, 19], [30, 36]]) {
    const p = path.pos(bayLine(k) * bw, 0.9, year < 2016 ? (y > 30 ? 32 : 16) : y), r = new THREE.CylinderGeometry(0.13, 0.2, L, 8), b = new THREE.SphereGeometry(0.36, 10, 8);
    r.translate(0, L / 2, 0); b.translate(0, L + 0.2, 0);
    for (const g of [r, b]) { g.rotateX(tilt); g.rotateY(path.yaw(bayLine(k) * bw)); g.translate(p.x, p.y, p.z); }
    rods.push(r); balls.push(b);
  }
  add('facade', mergeGeometries(rods)!, sharedMat('anglePole', () => mat({ color: 0xb9bcbd, roughness: 0.35, metalness: 0.6 })));
  add('facade', mergeGeometries(balls)!, sharedMat('angleBall', () => mat({ color: 0xc09a3e, roughness: 0.35, metalness: 0.7 })));
}

/** What stands between the ramp dormers on the deck's rear wall, one letter to a bay: o an open arch, w a pair of small windows. Counted
 *  on the 1951 Grogan aerial and checked on the 1958 one, which agree on all four runs that both show. The run before the first dormer has two arches in
 *  1951; the dormer's place here leaves room for one. */
const REAR_RUNS = ['o', 'oooo', 'oowwwwoo', 'ooooo', 'oooooooo', 'oooooo', 'owwwwwoo', 'oooowo', 'oo'];

/** One bay of the rear wall as in 1951 and 1958, 31 ft from the ramps to the eave: the arch is open from just over the terrace roof
 *  to about 4 ft under the eave, with the ramp's parapet and the roof's braces in the dark behind it. */
function openBay(kind: 'o' | 'w' | 'p', wall: string): THREE.CanvasTexture {
  return T.canvasTex('rearOpen' + kind + wall, 192, 384, (c, w, h) => {
    const Y = (ft: number) => h - ft / 31 * h; c.fillStyle = wall; c.fillRect(0, 0, w, h);
    const arch = (g: number) => { c.beginPath(); c.moveTo(w * 0.2 - g, Y(6)); c.lineTo(w * 0.2 - g, Y(23.6)); c.quadraticCurveTo(w / 2, Y(29.4) - g * 2, w * 0.8 + g, Y(23.6)); c.lineTo(w * 0.8 + g, Y(6)); c.closePath(); };
    if (kind === 'o') {
      const g = c.createLinearGradient(0, Y(26), 0, Y(6)); g.addColorStop(0, '#0c1110'); g.addColorStop(1, '#2b312f');
      c.save(); arch(0); c.clip(); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(120,130,122,0.45)'; c.lineWidth = 4; c.beginPath(); c.moveTo(w * 0.2, Y(9)); c.lineTo(w * 0.8, Y(25)); c.moveTo(w * 0.8, Y(9)); c.lineTo(w * 0.2, Y(25)); c.stroke();
      c.fillStyle = 'rgba(150,152,142,0.5)'; c.fillRect(0, Y(10), w, Y(6) - Y(10));
      c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(w * 0.2, 0, 7, h); // the wall's thickness, in shade
      c.restore(); c.strokeStyle = 'rgba(0,0,0,0.22)'; c.lineWidth = 2; arch(1); c.stroke();
    } else if (kind === 'w') {
      c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 3; arch(0); c.stroke();
      for (const x of [0.3, 0.55]) { c.fillStyle = '#26302d'; c.fillRect(w * x, Y(17.5), w * 0.15, Y(12.5) - Y(17.5)); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(w * x, Y(15), w * 0.15, 2); }
    }
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, 0, w, 10); T.speckle(c, w, h, 1600, 0.05);
  });
}

/** Rear wall of the deck to 1987: seen on the c.1938 and c.1950 postcards, the 1939 snapshot and the 1951 and 1958 aerials. Carrying it back to
 *  1927 and on to the 1988 roof works is an assumption: no photograph of it is known for those years. */
export function rearOpenArches(o: Rear) {
  const { year, add } = o, { lots, cell } = wallCells<'o' | 'w' | 'p'>(o);
  const HALF = 0.0095; // half a dormer
  REAR_RUNS.forEach((run, i) => {
    const t0 = i ? DORMERS[i - 1] + HALF : 0, t1 = i < DORMERS.length ? DORMERS[i] - HALF : 1, w = (t1 - t0) / run.length;
    [...run].forEach((k, j) => cell(k as 'o' | 'w', t0 + j * w, t0 + (j + 1) * w));
    if (i < DORMERS.length) cell('p', DORMERS[i] - HALF, DORMERS[i] + HALF);
  });
  const wall = T.archWallKey(year);
  for (const [k, g] of lots) add('upperDeck', mergeGeometries(g)!, sharedMat('rearOpen' + k + wall, () => mat({ map: openBay(k, wall), roughness: 0.93, side: THREE.DoubleSide })));
}

/** Bare white poles on the roofs, 1938-87: one to a bay along the street edge of the ramp roof and one to two bays along the back of the main
 *  roof, with a pipe rail there (c.1938 and c.1950 postcards, 1951 and 1958 aerials; held to the 1988 works, an assumption).
 *  About 9 ft high by eye against the wall. */
export function roofPoles({ up, path, upB, roofB, CONC, add }: Rear) {
  const g: THREE.BufferGeometry[] = [], bw = path.len / BAYS, stick = (x: number, y: number, z: number) => { const c = new THREE.CylinderGeometry(0.08, 0.13, 9, 5); c.translate(x, y + 4.5, z); g.push(c); };
  const T0 = up[0].t, T1 = up[up.length - 1].t;
  for (let k = 1; k < BAYS; k++) {
    const t = k / BAYS; if (t < T0 || t > T1) continue;
    const p = path.pos(bayLine(k) * bw, -0.6, CONC + 0.6); stick(p.x, p.y, p.z);
    if (k % 2) continue;
    const s = up.reduce((a, b) => Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a), D = dist(s.a, s.b), q = lerp2(s.a, s.b, upB(D, s) / D); stick(q[0], roofB(D, s) + 1, -q[1]);
  }
  add('roof', mergeGeometries(g)!, sharedMat('terPole', () => mat({ color: 0xf2f2ee, roughness: 0.5, metalness: 0.3 })));
  add('roof', ribbon(up, (D, s) => [[upB(D, s) + 0.9, roofB(D, s) + 1.2], [upB(D, s) + 0.9, roofB(D, s) + 4]], [6, 2.8]), alphaMat('rail-roof51', T.railTexture('#e6e4da')), { cast: false });
}
