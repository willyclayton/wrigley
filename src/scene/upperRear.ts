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
 * (research/catalog/facade-new.md, "Upper deck rear"). The street wall's top is 48.1 ft (park.ts, CONC). `t` runs along the stand, 0 at the left-field end and 1 at the right-field end.
 */
export const REAR_NEW = 2019;
/** The street-wall bay each ramp dormer stands over, counted on the 2022 aerial: a flag stands on every column between two dormers, and
 *  there are 4, 7, 4, 7, 5, 7 and 5 of them, with the marquee over bays 27 and 28. The 1951 aerial has the same eight in the same order;
 *  the places are held for all years. The 2018 west photograph and the 1951 aerial seem to show two bays north of the first dormer, where
 *  a wall of 56 bays leaves one: not settled. */
export const DORMER_BAYS = [1, 7, 16, 22, 31, 38, 47, 54];
/** The middle of each of those bays along the stand. */
export const DORMERS = [0.031, 0.1302, 0.3201, 0.4066, 0.5503, 0.6536, 0.8098, 0.9453];

/** t at a street-wall bay (its middle is at .5), between the dormers either side. */
export const bayT = (k: number) => { let i = 0; while (i < DORMERS.length - 2 && DORMER_BAYS[i + 1] + 0.5 < k) i++; const a = DORMER_BAYS[i] + 0.5, b = DORMER_BAYS[i + 1] + 0.5; return lerp(DORMERS[i], DORMERS[i + 1], (k - a) / (b - a)); };

/** The steel's green since the 2015-16 rebuild: a greyed mid green. The green pixels of 27 photographs of 2017-25 have medians from
 *  40, 54, 46 in shade to 118, 145, 138 in sun (red, green, blue); November 2025 has 78, 97, 86 beside stucco of 209, 205, 184.
 *  June 2019 is the one clearly stronger green (73, 113, 95). 2016 is held as in 2017. Set from the steel against the stucco beside it in the
 *  same light: November 2025 and the clear June 2022 aerial (54, 68, 55 beside 169, 168, 149); a lighter green used before came from a glancing view. */
export const GREEN16 = '#' + STEEL16.toString(16);
const GREEN = GREEN16, CREAM = '#b9b5a6';
const FLOOR = 58.6, CLUB = 50.8, EDGE = 48.5; // the roofs stop behind the green cornice of the street wall, which shows whole in June 2019 and November 2025
/** terraces, walkways to the end dormers, and the club, by t */
const TERR: P2[] = [[0.137, 0.309], [0.331, 0.396], [0.561, 0.641], [0.664, 0.799]];
const WALK: P2[] = [[0.041, 0.12], [0.821, 0.935]];
const CLUB_T: P2 = [0.4, 0.549];
const within = (L: P2[]) => (s: Station) => L.some(r => s.t >= r[0] && s.t <= r[1]);

/** The rear wall is about 36 ft from the ramps to the eave at the sides and 32 behind home. The drawings are TALL ft high and hang from the eave, so the
 *  foot is cut off where the wall is lower. The older ones are drawn on a scale of 31 with their upper part read down from the eave: GREW lifts it. */
const TALL = 37, GREW = TALL - 31;

/** Rear wall of the deck behind the terraces and the club, one bay of about 13 ft to the tile. From the 17 June 2022 aerial, held back to 2019.
 *  a: a stucco parapet about 14 ft over the terrace, a dark open gallery above it with an arched green pipe over each opening, the green beam at the
 *  deck's back edge, and open mesh in pale frames up to the eave. The parapet's top is about 72.5 ft up, the beam 78
 *  (the same aerial, fitted again with the street wall at 48.1 ft; good to about 2 ft). p: the plain bay at a dormer, stucco up to the beam. c: over the club, one broad pair of
 *  grey-teal panes with blinds to a street bay, in pale grey frames on a grey sill. */
function rearTexture(kind: 'a' | 'p' | 'c'): THREE.CanvasTexture {
  return T.canvasTex('rear19f' + kind, 256, 768, (c, w, h) => {
    const Y = (ft: number) => h - ft / TALL * h, X = (ft: number) => ft / 13 * w;
    const rect = (x0: number, x1: number, y0: number, y1: number, f: string | CanvasGradient) => { c.fillStyle = f; c.fillRect(X(x0), Y(y1), X(x1) - X(x0), Y(y0) - Y(y1)); };
    const down = (y1: number, y0: number, f: string, g: string) => { const q = c.createLinearGradient(0, Y(y1), 0, Y(y0)); q.addColorStop(0, f); q.addColorStop(1, g); return q; };
    rect(0, 13, 0, TALL, CREAM);
    if (kind !== 'c') {
      const B = TALL - 8.8, foot = kind === 'a' ? TALL - 14 : B;
      if (kind === 'a') rect(0, 13, foot, B, down(B, foot, '#0f1413', '#262c2a'));
      c.clearRect(0, Y(TALL - 1), w, Y(B + 1) - Y(TALL - 1));
      for (const x of [0, 3.25, 6.5, 9.75]) rect(x, x + 0.3, B + 1, TALL - 1, '#b1b6ae'); rect(0, 13, B + 4.4, B + 4.65, '#b1b6ae'); rect(0, 13, B + 1, B + 1.3, '#b1b6ae');
      rect(0, 13, B, B + 1, '#33483d');
      if (kind === 'a') {
        rect(0, 0.7, foot, B, '#33483d'); rect(0, 13, foot, foot + 0.25, '#d3cfc0');
        c.strokeStyle = '#36423a'; c.lineWidth = 4; c.beginPath(); c.moveTo(X(0.5), Y(foot)); c.quadraticCurveTo(X(6.7), Y(2 * B - foot - 0.6), X(12.9), Y(foot)); c.stroke();
      } else rect(0, 13, foot, foot + 0.3, '#d3cfc0');
    } else {
      rect(0, 13, 22.4 + GREW, TALL - 1, '#bcc3c2'); rect(0, 13, 21.8 + GREW, 22.5 + GREW, '#8f989b');
      for (const x of [0.7, 6.75]) {
        rect(x, x + 5.55, 23 + GREW, 28.4 + GREW, down(28.4 + GREW, 23 + GREW, '#46575c', '#7d9092'));
        c.fillStyle = 'rgba(196,206,202,0.3)'; for (let y = 28.1 + GREW; y > (x < 1 ? 23.4 : 25.4) + GREW; y -= 0.42) c.fillRect(X(x), Y(y), X(5.55), 3);
      }
      rect(0, 0.5, 22.4 + GREW, TALL - 1, '#8c9596');
    }
    rect(0, 13, TALL - 1, TALL, '#33483d');
    c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(0, Y(TALL - 1), w, 5);
    c.fillStyle = 'rgba(60,54,44,0.12)'; c.fillRect(0, Y(6.9), w, 7);
    T.speckle(c, w, h, 2400, 0.045);
  });
}
/** The club's street railing: a lattice frieze about 2 ft deep over a dark green panel (June 2019 photograph, 2022 aerial). One tile is 8 ft. */
const clubRail = () => T.canvasTex('clubRail2', 256, 192, (c, w, h) => {
  c.fillStyle = '#22362b'; c.fillRect(0, 62, w, h - 62); c.fillStyle = 'rgba(0,0,0,0.25)'; for (let x = 0; x < w; x += 8) c.fillRect(x, 62, 2, h);
  c.fillStyle = c.strokeStyle = '#4d6b56'; c.lineWidth = 6; for (const y of [0, 56]) c.fillRect(0, y, w, 9); c.fillRect(0, 118, w, 5); c.fillRect(0, 0, 8, h);
  for (let x = 0; x < w; x += 64) { c.beginPath(); c.moveTo(x, 6); c.lineTo(x + 64, 58); c.moveTo(x + 64, 6); c.lineTo(x, 58); c.stroke(); c.fillRect(x, 6, 5, 50); }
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

/** Pieces of the deck's rear wall by kind, up to the roof's underside, each with its texture 0 to 1 across; upward it hangs from the eave at its own
 *  height `tall`, or without one is stretched to the wall. */
function wallCells<K extends string>({ up, upB, roofB, CONC }: Rear, tall?: number, cut = 0) {
  const lots = new Map<K, THREE.BufferGeometry[]>(), T0 = up[0].t, T1 = up[up.length - 1].t; // short of 0 to 1 when only one side is built
  const at = (t: number) => {
    let i = 0; while (i < up.length - 2 && up[i + 1].t < t) i++;
    const p = up[i], q = up[i + 1], k = Math.max(0, Math.min(1, (t - p.t) / (q.t - p.t || 1)));
    const on = (s: Station) => { const D = dist(s.a, s.b), d = upB(D, s); return { p: lerp2(s.a, s.b, d / D), y: roofB(D, s) + 1.2 - cut }; }, a = on(p), b = on(q);
    return { p: lerp2(a.p, b.p, k), y: lerp(a.y, b.y, k) };
  };
  const cell = (k: K, t0: number, t1: number) => {
    t0 = Math.max(T0, t0); t1 = Math.min(T1, t1); if (t1 - t0 < 0.002) return;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [], n = 3;
    for (let i = 0; i <= n; i++) { const s = at(lerp(t0, t1, i / n)); pos.push(s.p[0], CONC + 4, -s.p[1], s.p[0], s.y, -s.p[1]); uv.push(i / n, tall ? 1 - (s.y - CONC - 4) / tall : 0, i / n, 1); if (i) { const j = i * 2; idx.push(j - 2, j, j - 1, j - 1, j, j + 1); } }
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

/** Whether the strip under the eave is open mesh at this place: everywhere from 1988 but the glass over the corner. */
export const stripOpen = (year: number, t: number) => year < 1988 || year >= 1988 && (year < REAR_NEW ? t < GLAZED[0] - 0.006 || t > GLAZED[1] + 0.006 : t < bayT(24.1) - 0.006 || t > bayT(33) + 0.006);

/** One bay of the rear wall since the 1988 roof works, TALL ft from the ramps to the eave. Heights over 7 are read down from the eave.
 *  g: two big panes about 5.6 ft high in pale frames, 3 ft under the eave, over a pale sill and a blind arch with a thin dark green hood
 *  (2005, 2007 and October 2016). m: the bay at each end of the glass, mesh over stucco. x: a strip of mesh with the seat backs behind it,
 *  open below, with arched green braces (2007 beside the glass; 2018 and 2024 at the left-field end).
 *  s and q: 2018, pale sheeting up to a strip of mesh, two panes to a bay, with and without a faint blind arch. */
function glazedBay(kind: 'g' | 'm' | 'x' | 's' | 'q', wall: string, steel: string): THREE.CanvasTexture {
  return T.canvasTex('rear88c' + kind + wall + steel, 320, TALL * 20, (c, w, h) => {
    const Y = (ft: number) => h - (ft > 7 ? ft + GREW : ft) * 20, rect = (x0: number, x1: number, y0: number, y1: number, f: string | CanvasGradient) => { c.fillStyle = f; c.fillRect(x0 * w, Y(y1), (x1 - x0) * w, Y(y0) - Y(y1)); };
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
      const top = kind === 'm' ? 21 : 23.6; c.clearRect(0, Y(29), w, Y(top) - Y(29)); // open: the seats, the roof and the sky are seen through it
      for (const x of kind === 's' || kind === 'q' ? [0.5] : [0.33, 0.66]) rect(x, x + 0.014, top, 29, '#a9ada8');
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
  const { year, add } = o, { lots, cell } = wallCells<'g' | 'm' | 'x' | 's' | 'q'>(o, TALL), steel = year >= 2016 ? GREEN16 : '#1f3a2c', wall = T.archWallKey(year);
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
  for (const [k, g] of lots) add('upperDeck', mergeGeometries(g)!, sharedMat('rear88c' + k + wall + steel, () => mat({ map: glazedBay(k, wall, steel), alphaTest: k === 'g' ? 0 : 0.5, roughness: k === 'g' ? 0.6 : 0.9, side: THREE.DoubleSide })));
}

/** Rear wall from 2016, by its kind along the stand: open steel at the left-field end, then stucco under a strip of mesh; the glass over the corner to 2018. */
export function rearWall(o: Rear) {
  const { year, add } = o;
  if (year < REAR_NEW) return rearGlazed(o);
  { const { lots, cell } = wallCells<'x'>(o, TALL); for (let i = 0; i < 8; i++) cell('x', OPEN_N * i / 8, OPEN_N * (i + 1) / 8); for (const [k, g] of lots) add('upperDeck', mergeGeometries(g)!, sharedMat('rear19c' + k, () => mat({ map: glazedBay(k, CREAM, GREEN), alphaTest: 0.5, roughness: 0.9, side: THREE.DoubleSide }))); }
  const { lots, cell } = wallCells<'a' | 'p' | 'c'>(o, TALL), SIDE = 0.0115; // one bay of about 12 ft
  const fill = (k: 'a' | 'p' | 'c', t0: number, t1: number, w: number) => { const n = Math.max(1, Math.round((t1 - t0) / w)); for (let i = 0; i < n; i++) cell(k, lerp(t0, t1, i / n), lerp(t0, t1, (i + 1) / n)); };
  // The gallery runs on behind the dormers: only one bay is plain, from a dormer's ridge to the eave on its home side (17 June 2022 aerial, west
  // side, at two dormers; the first-base side is not in it and is drawn the same, an assumption). Glass over the corner.
  for (let i = 1; i < DORMERS.length; i++) {
    const a = DORMERS[i], b = DORMERS[i + 1] ?? 1;
    // over the club the glass runs from bay 24 to bay 33, on behind the corner's dormer: a narrow pair, then one broad pair to each street bay
    // (June 2022 aerial, corrected for its lens and read bay by bay); plain wall in the bays before it. Carried back to 2019 by assumption.
    if (i === 3) { cell('p', a, a + SIDE); fill('a', a + SIDE, bayT(24) - SIDE, 0.0118); cell('p', bayT(24) - SIDE, bayT(24)); cell('c', bayT(24.1), bayT(24.75)); cell('p', bayT(24), bayT(24.1)); cell('p', bayT(24.75), bayT(25)); for (let k = 25; k < 33; k++) cell('c', bayT(k), bayT(k + 1)); continue; }
    if (i === 4) fill('p', bayT(33), a, 0.0118); else if (i === 1) cell('p', OPEN_N, a);
    cell('p', a, a + SIDE); fill('a', a + SIDE, b, 0.0118);
  }
  for (const [k, g] of lots) add('upperDeck', mergeGeometries(g)!, sharedMat('rearWall19f' + k, () => mat({ map: rearTexture(k), alphaTest: k === 'c' ? 0 : 0.5, roughness: k === 'c' ? 0.55 : 0.92, side: THREE.DoubleSide })));
}

export function buildUpperRear(o: Rear) {
  const { year, up, path, upB, CONC, roofMat, add } = o;
  const at = (t: number) => sectionAt(up, upB, t);
  /** stand a geometry at t, d ft back from the front of the stand, its own +z to the street */
  const place = (g: THREE.BufferGeometry, s: At, d: number, y: number) => { g.rotateY(s.rot); g.translate(s.a[0] + s.dir[0] * d, y, -(s.a[1] + s.dir[1] * d)); return g; };
  const lots = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const lay = (m: THREE.Material, g: THREE.BufferGeometry) => { const l = lots.get(m); if (l) l.push(g); else lots.set(m, [g]); };
  const box = (m: THREE.Material, s: At, d: number, y0: number, w: number, h: number, dp: number, x = 0) => { const g = new THREE.BoxGeometry(w, h, dp); g.translate(x, h / 2, 0); lay(m, place(g, s, d, y0)); };

  const slab = concreteMat('#b4b1a8'), green = steelMat(STEEL16), stucco = sharedMat('clubStucco', () => mat({ color: 0xb9b5a6, roughness: 0.95 })), cream = sharedMat('rearCream', () => mat({ color: 0xb5b1a2, roughness: 0.95 }));
  const darkGlass = sharedMat('rearGlass', () => mat({ color: 0x1c2628, roughness: 0.25, metalness: 0.2 })), white = sharedMat('terPole', () => mat({ color: 0xf2f2ee, roughness: 0.5, metalness: 0.3 })), kiosk = sharedMat('kiosk', () => mat({ color: 0x20382c, roughness: 0.7 })), kioskRoof = sharedMat('kioskRoof', () => mat({ color: 0x33373d, roughness: 0.9 })), matRoof = sharedMat('clubMatRoof', () => mat({ color: 0x8c8b84, roughness: 0.95 })), cope = steelMat(0x3c6b4a), fascia = steelMat(0x23382c); // the bars' roofs, the blocks' mat roofs, their copings and the terraces' fascia: June 2022 aerial
  const rail = alphaMat('rail-terrace19', T.meshRailTexture('#456053')), pipe = alphaMat('rail-terrace', T.railTexture(GREEN));
  // the terraces' front edge, in from the street edge, by bay: read off the 2022 aerial on the floor's height, with 1.7 ft added because the
  // street edge itself reads that much too far out. The right-field terraces draw closer to the street as they go round.
  const EDGES: P2[] = [[7, 16], [9, 16], [13.3, 12.5], [15.6, 14.3], [19.8, 12.5], [22, 14.4], [32.3, 19.3], [34, 19.6], [36, 15.7], [37.9, 14.1], [39.8, 11.7], [43.3, 9.8], [47, 9.5]], edgeT = EDGES.map(([k, d]): P2 => [bayT(k), d]);
  const IN = (t: number) => { let i = 0; while (i < edgeT.length - 2 && edgeT[i + 1][0] < t) i++; const [a, b] = [edgeT[i], edgeT[i + 1]]; return lerp(a[1], b[1], Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])))); };

  // ---- floors and the roofs in front of them ----
  const terr = within(TERR), walk = within(WALK), club = within([CLUB_T]);
  for (const run of splitRuns(up, terr)) {
    add('upperDeck', ribbon(run, (D, s) => [[upB(D, s), FLOOR], [D - IN(s.t), FLOOR]], [10, 10]), slab);
    add('upperDeck', ribbon(run, (D, s) => [[D - IN(s.t), FLOOR + 0.1], [D - IN(s.t), FLOOR - 4]], [20, 20]), fascia);
    add('upperDeck', ribbon(run, (D, s) => [[D - IN(s.t), FLOOR], [D - IN(s.t), FLOOR + 3.6]], [7, 3.6]), rail, { cast: false });
    add('roof', ribbon(run, (D, s) => [[D - IN(s.t) - 2, FLOOR - 4.5], [D + 0.3, EDGE], [D + 0.3, EDGE - 0.3]], [28, 40]), roofMat);
  }
  // the walk to the end dormers: a strip about 9 ft wide along the wall behind a green rail with pale posts
  for (const run of splitRuns(up, walk)) {
    add('upperDeck', ribbon(run, (D, s) => [[upB(D, s), FLOOR - 1], [upB(D, s) + 9, FLOOR - 1]], [10, 10]), slab);
    add('upperDeck', ribbon(run, (D, s) => [[upB(D, s) + 9, FLOOR - 1], [upB(D, s) + 9, FLOOR + 2.6]], [7, 3.6]), rail, { cast: false });
    add('roof', ribbon(run, (D, s) => [[upB(D, s) + 9, FLOOR - 1], [upB(D, s) + 9, 52.6], [D + 0.3, EDGE], [D + 0.3, EDGE - 0.3]], [28, 40]), roofMat);
  }
  for (const run of splitRuns(up, s => !terr(s) && !walk(s) && !club(s))) add('roof', ribbon(run, (D, s) => [[upB(D, s), CONC + 9], [D + 0.3, EDGE], [D + 0.3, EDGE - 0.3]], [28, 40]), roofMat);

  // ---- the club over the corner ----
  for (const run of splitRuns(up, club)) {
    add('upperDeck', ribbon(run, (D, s) => [[upB(D, s), CLUB], [D - 10.5, CLUB]], [10, 10]), slab);
    add('roof', ribbon(run, D => [[D - 10.5, CLUB], [D - 9, CLUB], [D - 9, 49.8], [D + 0.3, EDGE], [D + 0.3, EDGE - 0.3]], [28, 40]), roofMat);
    add('facade', ribbon(run, D => [[D - 10.5, CLUB], [D - 10.5, CLUB + 6]], [8, 6]), alphaMat('clubRail', clubRail(), { depthWrite: true, transparent: false, alphaTest: 0.45 }), { cast: false });
    add('facade', ribbon(run, D => [[D - 10.4, CLUB + 0.08], [D - 8.9, CLUB + 0.08], [D - 8.9, CLUB - 0.9]], [13, 13]), cream); // the pale ledge at its foot
    // a plain pipe rail on that ledge (2022 aerial, November 2025 photograph; not in June 2019)
    if (year >= 2022) add('facade', ribbon(run, D => [[D - 9.1, CLUB], [D - 9.1, CLUB + 3.4]], [6, 3.4]), pipe, { cast: false });
  }
  /** a stucco block with a green coping, between two t's: its street face `d` in from the edge */
  const block = (t0: number, t1: number, dIn: number, top: number) => {
    const n = 5, st: Station[] = Array.from({ length: n + 1 }, (_, i) => { const t = lerp(t0, t1, i / n), s = at(t); return { a: s.a, b: [s.a[0] + s.dir[0] * s.D, s.a[1] + s.dir[1] * s.D] as P2, t, ub: s.ub } as Station & { ub: number }; });
    const ub = (s: Station) => (s as Station & { ub: number }).ub;
    add('upperDeck', ribbon(st, (D, s) => [[ub(s), top], [D - dIn, top], [D - dIn, CLUB]], [13, 13]), stucco);
    add('upperDeck', ribbon(st, (D, s) => [[ub(s), top + 0.05], [D - dIn - 0.6, top + 0.05]], [20, 20]), matRoof, { cast: false });
    add('upperDeck', ribbon(st, D => [[D - dIn + 0.15, top - 0.5], [D - dIn + 0.15, top + 0.4], [D - dIn - 0.7, top + 0.4]], [20, 20]), cope, { cast: false });
    for (const t of [t0, t1]) { const s = at(t), dp = s.D - dIn - s.ub; box(stucco, s, s.ub + dp / 2, CLUB, 0.8, top - CLUB, dp); box(cope, s, s.ub + dp / 2, top, 0.9, 0.4, dp); }
  };
  // Measured on the 2022 aerial, on two or three heights each: the blocks' faces stand 27-28 ft in, their tops at 73, 69 and 68.6 ft, and the
  // wall of the patio between them about 41 ft in, 68.6 ft high, with a flat roof behind it to the glass. The deck's own wall is 39-41 ft in
  // here, so the patio wall is held 2.5 ft in front of it. The June 2019 photograph from Clark shows the same blocks; the rest is carried back from 2022.
  const GAP: P2 = [bayT(25.2), 0.511], BACK = 37.5;
  block(0.411, bayT(24.17), 27, 73.1); block(bayT(24.17), GAP[0], 27, 69.1); block(GAP[1], 0.5425, 25.5, 68.6);
  block(GAP[0], GAP[1], BACK, 68.6);
  { // the patio's flat dark roof, running back to the sill of the glass. In the aerial it is about 8 ft deep; the model's deck wall leaves 2.5, so it
    // climbs to the sill instead of lying flat with a wall above it that the photograph doesn't have.
    const st: Station[] = Array.from({ length: 9 }, (_, i) => { const t = lerp(GAP[0], GAP[1], i / 8), s = at(t); return { a: s.a, b: [s.a[0] + s.dir[0] * s.D, s.a[1] + s.dir[1] * s.D] as P2, t, ub: s.ub } as Station & { ub: number }; });
    add('roof', ribbon(st, (D, s) => [[(s as Station & { ub: number }).ub + 0.2, o.roofB(D, s) + 1.2 - 9.2], [D - BACK - 0.6, 68.9]], [20, 20]), sharedMat('patioRoof', () => mat({ color: 0x45464a, roughness: 0.95 })), { cast: false }); }
  const trim = sharedMat('clubGreen', () => mat({ color: 0x23382c, roughness: 0.6, metalness: 0.2 })), tan = sharedMat('clubTan', () => mat({ color: 0x7d6a55, roughness: 0.8 })), steel = sharedMat('clubHeater', () => mat({ color: 0xb9bcbc, roughness: 0.3, metalness: 0.8 })), beige = sharedMat('clubAwning', () => mat({ color: 0xe4ddd0, roughness: 0.9 })), pale = sharedMat('clubPale', () => mat({ color: 0xe6e3da, roughness: 0.85 })), bottles = sharedMat('clubGoods', () => mat({ color: 0x8a5a3c, roughness: 0.6 }));
  /** as box, by bay and feet in from the street edge */
  const put = (m: THREE.Material, k: number, inn: number, y0: number, w: number, h: number, dp: number, x = 0) => { const s = at(bayT(k)); box(m, s, s.D - inn, y0, w, h, dp, x); };
  /** a small white lamp on a wall, a warm patch of light not drawn */
  const lamp = (k: number, inn: number, y: number) => put(white, k, inn - 0.4, y, 0.7, 0.55, 0.8);
  // two tan doors, a white one and a dark sign on the left block, under a row of lamps
  for (const k of [23.3, 23.85]) { put(cream, k, 26.9, CLUB, 5.6, 8.6, 0.3); put(tan, k, 26.8, CLUB, 4.4, 7.6, 0.4); }
  put(pale, 24.55, 26.9, CLUB, 4, 7.6, 0.4); put(darkGlass, 24.96, 26.8, CLUB + 6.4, 3.8, 2.4, 0.5);
  for (const k of [22.95, 23.5, 24.1, 24.75, 25.05]) lamp(k, 27, CLUB + 12.5);
  for (const k of [29.5, 29.8, 30.45, 30.8]) lamp(k, 25.5, CLUB + 10.5);
  for (let i = 0; i < 7; i++) lamp(25.45 + i * 0.54, BACK, 66.2);
  // four small units stepping back along the side of the tall block, and one large with a duct on the right block
  for (let i = 0; i < 4; i++) put(trim, 24.35, 30 + i * 2.7, 69.1, 1.8, 2.8, 2.2);
  put(trim, 29.9, 33, 69.2, 12, 5.4, 6.5); put(green, 29.9, 33, 74.6, 12.4, 0.3, 6.9); put(trim, 30.55, 34, 72.2, 9, 1.5, 1.6); put(trim, 30.8, 31, 68.7, 2, 3.6, 2);
  for (const x of [-3.6, 0, 3.6]) { const g = new THREE.CylinderGeometry(1.4, 1.4, 0.2, 14), s = at(bayT(29.9)); g.translate(x, 74.95, 0); lay(darkGlass, place(g, s, s.D - 33, 0)); }
  // the stair to a landing with glazed doors behind it, green rails, and tall windows to its right
  const LAND = CLUB + 4.6, ST = 26.43;
  for (let i = 0; i < 8; i++) put(pale, ST, 27 + i * 0.85, CLUB, 11, (i + 1) * 0.575, 0.86);
  put(stucco, ST, 35.5, CLUB, 11, 4.6, 4.2); for (const x of [-8.2, 8.2]) put(stucco, ST, 34.6, CLUB, 5.4, 4.6, 6, x);
  { const s = at(bayT(ST)); // sloping rails
    for (const x of [-5.6, 5.6]) for (const up2 of [1.7, 3.3]) { const g = new THREE.BoxGeometry(0.16, 0.16, 8.4); g.rotateX(0.594); g.translate(x, CLUB + 2.6 + up2, 0); lay(green, place(g, s, s.D - 30.2, 0)); }
    for (const x of [-5.6, 5.6]) for (const [inn, y] of [[27, 0.4], [33.4, 4.6]]) box(green, s, s.D - inn, CLUB, 0.2, y + 3.4, 0.2, x);
    for (const x of [-8.2, 8.2]) for (const y of [1.6, 3.3]) box(green, s, s.D - 31.8, LAND + y, 5.4, 0.16, 0.16, x);
    for (const x of [-10.8, -8.2, 8.2, 10.8]) box(green, s, s.D - 31.8, LAND, 0.16, 3.4, 0.16, x); }
  put(pale, ST, BACK - 0.1, LAND, 12.4, 8.9, 0.3); for (const x of [-4.5, -1.5, 1.5, 4.5]) put(darkGlass, ST, BACK - 0.25, LAND + 0.3, 2.6, 8.2, 0.3, x);
  put(pale, 27.55, BACK - 0.1, CLUB + 2, 15.6, 9.6, 0.3); for (let i = 0; i < 5; i++) put(darkGlass, 27.55, BACK - 0.25, CLUB + 2.3, 2.75, 9, 0.3, (i - 2) * 3.05);
  // the two bars: a pale counter, dark shelves behind, and an awning that slopes to the street
  for (const [k, inn, w, aw, m] of [[25.6, 28, 11, 11, beige], [28.55, 30, 10.5, 15, pale]] as [number, number, number, number, THREE.Material][]) {
    put(cream, k, inn, CLUB, w, 3.3, 1.6); put(white, k, inn - 0.1, CLUB + 3.3, w + 0.4, 0.2, 2.2); put(darkGlass, k, BACK - 0.6, CLUB, w + 1, 8.6, 1); for (const y of [4.2, 5.8]) put(bottles, k, BACK - 1.3, CLUB + y, w - 2, 0.8, 0.4);
    const g = new THREE.BoxGeometry(aw, 0.18, 9), s = at(bayT(k)); g.rotateX(0.42); g.translate(0, CLUB + 11.4, 0); lay(m, place(g, s, s.D - BACK + 4.3, 0)); put(m, k, BACK - 8.4, CLUB + 8.7, aw, 0.9, 0.12);
  }
  // round white tables with pale chairs, and steel patio heaters
  const round = (m: THREE.Material, k: number, inn: number, y: number, r0: number, r1: number, h: number, seg = 12) => { const s = at(bayT(k)), g = new THREE.CylinderGeometry(r0, r1, h, seg); g.translate(0, y + h / 2, 0); lay(m, place(g, s, s.D - inn, 0)); };
  for (const [k, inn] of [[23.4, 20], [23.95, 18.5], [24.5, 20], [25.1, 18], [27.1, 26], [27.55, 24.5], [27.25, 20.5], [27.75, 29.5], [28.1, 21], [28.7, 17.5], [29.5, 18.5], [30.2, 17.5]] as P2[]) {
    round(white, k, inn, CLUB + 2.4, 1.35, 1.35, 0.12, 18); round(steel, k, inn, CLUB, 0.1, 0.1, 2.4, 6);
    for (let i = 0; i < 3; i++) { const an = i * 2.1 + k * 7, x = Math.cos(an) * 2.3, z = Math.sin(an) * 2.3, s = at(bayT(k)); box(pale, s, s.D - inn + z, CLUB + 1.4, 1.2, 0.14, 1.2, x); box(pale, s, s.D - inn + z + 0.5 * Math.sign(z), CLUB + 1.4, 1.2, 1.4, 0.12, x); for (const q of [-0.5, 0.5]) box(steel, s, s.D - inn + z, CLUB, 0.08, 1.4, 1, x + q); }
  }
  for (const [k, inn] of [[23.35, 24.5], [25.15, 24], [26.05, 25.5], [27.4, 27.5], [28.95, 24]] as P2[]) { round(steel, k, inn, CLUB, 0.55, 0.8, 1.6, 4); round(steel, k, inn, CLUB + 1.6, 0.25, 0.5, 5, 4); round(steel, k, inn, CLUB + 6.6, 0.75, 0.75, 0.25, 4); }

  // ---- bars, tables, bins and doors on the terraces (2022 aerial) ----
  // Each bar: a flat dark roof about 67 ft up on thin posts, 17-22 ft long and 13 deep. c: a closed green box on the street side; o: a counter all
  // round. One stands at each end of the two long terraces, three on each short one. The letters on two of the west roofs cannot be read whole.
  const huts: [number, number, 'c' | 'o'][] = [[0.163, 17, 'o'], [0.3, 17, 'c'], [0.343, 18, 'o'], [0.3665, 17, 'o'], [0.3885, 16, 'c'], [0.5715, 20, 'c'], [0.6095, 20, 'o'], [0.632, 18, 'c'], [0.6765, 19, 'c'], [0.787, 18, 'o']];
  for (const [t, w, form] of huts) {
    const s = at(t), front = IN(t) + 0.8, d = s.D - front - 6.6;
    { const g = new THREE.BoxGeometry(w + 1.4, 0.45, 14); g.rotateX(0.035); g.translate(0, FLOOR + 8.2, 0); lay(kioskRoof, place(g, s, d, 0)); }
    for (const y of [7.85]) { box(steel, s, d + 6.9, FLOOR + y, w + 1.5, 0.3, 0.15); box(steel, s, d - 6.9, FLOOR + y - 0.3, w + 1.5, 0.3, 0.15); }
    for (const x of [-w / 2, w / 2]) for (const z of [-6.2, 6.2]) box(steel, s, d + z, FLOOR, 0.25, 8, 0.25, x);
    if (form === 'c') { box(kiosk, s, d + 3, FLOOR, w - 0.6, 7, 6); box(kiosk, s, d - 5, FLOOR, w - 0.6, 3.5, 1.4); box(darkGlass, s, d - 0.2, FLOOR + 1, w - 3, 5.6, 0.5); }
    else { for (const z of [-5, 5]) box(kiosk, s, d + z, FLOOR, w - 0.6, 3.5, 1.4); for (const x of [-(w - 2) / 2, (w - 2) / 2]) box(kiosk, s, d, FLOOR, 1.4, 3.5, 8.8, x); box(darkGlass, s, d, FLOOR, w * 0.45, 6, 2.4); box(bottles, s, d, FLOOR + 6, w * 0.35, 0.8, 1.4); for (const z of [-5, 5]) box(steel, s, d + z, FLOOR + 3.5, w - 0.2, 0.12, 2); }
  }
  const clear = (t: number, by: number) => huts.every(([k]) => Math.abs(k - t) > by);
  for (const [t0, t1] of TERR) {
    // by the rail in turn: a tall white table, a green bin
    for (let t = t0 + 0.006, i = 0; t < t1 - 0.004; t += 0.0062, i++) if (clear(t, 0.0115)) { const s = at(t), d = s.D - IN(t) - 2; if (i % 2) box(kiosk, s, d, FLOOR, 1.9, 3.3, 1.9); else for (const [r, h, y] of [[0.12, 3.4, 0], [1.05, 0.14, 3.4]]) { const g = new THREE.CylinderGeometry(r, r, h, 10); g.translate(0, h / 2 + y, 0); lay(white, place(g, s, d, FLOOR)); } }
    // on the wall: a pair of dark doorways, a square dark screen, lamps on arms along the top
    for (let t = t0 + 0.013, i = 0; t < t1 - 0.01; t += 0.0135, i++) { const s = at(t); if (i % 3 === 1) for (const x of [-3, 3]) box(darkGlass, s, s.ub + 0.1, FLOOR, 3.6, 7.8, 0.35, x); else if (i % 3 === 2) box(darkGlass, s, s.ub + 0.35, FLOOR + 5.6, 3, 2.2, 0.6); }
    for (let t = t0 + 0.008, i = 0; t < t1 - 0.004; t += i % 2 ? 0.0085 : 0.003, i++) { const s = at(t); box(white, s, s.ub + 1.2, FLOOR + 10.2, 0.8, 0.4, 1.3); box(white, s, s.ub + 0.4, FLOOR + 10.1, 0.15, 0.15, 0.9); }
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

/** A plain stucco elevator tower behind the deck, about 14 by 11 ft, to about 74 ft. Left field: 2018 photograph and 2022 aerial; right field: 2022 aerial. */
export function elevator({ add, upB, up, CONC }: Rear, end: 'lf' | 'rf', s?: At) {
  if (!s) s = sectionAt(up, upB, 0.048);
  const d = s.ub + 14.5, put = (w: number, h: number, dp: number, y: number, m: THREE.Material) => { const g = new THREE.BoxGeometry(w, h, dp); g.translate(0, h / 2, 0); g.rotateY(s!.rot); g.translate(s!.a[0] + s!.dir[0] * d, y, -(s!.a[1] + s!.dir[1] * d)); add('upperDeck', g, m); };
  const cream = sharedMat('rearCream', () => mat({ color: 0xb5b1a2, roughness: 0.95 })), y0 = end === 'rf' ? 59.6 : CONC + 1;
  put(14, 73.6 - y0, 11, y0, cream); put(14.6, 0.7, 11.6, 73.6, sharedMat('elevCap', () => mat({ color: 0xb9b8b0, roughness: 0.9 })));
  if (end === 'rf') { put(17, 1, 14, 58.6, sharedMat('elevCap', () => mat({ color: 0xb9b8b0, roughness: 0.9 }))); put(15, 58.6 - CONC - 1, 12, CONC + 1, steelMat(STEEL16)); }
}

/** The angled flagpoles on the columns beside the marquee, silver with gold balls and usually bare. 2005-14: about 14 ft long, leaning
 *  about 37 degrees out, the low ones from 16 ft up and the high ones from 32 (scaled from the 2007 photograph, which shows all six on
 *  these columns; one is in a 2005 photograph). Since the rebuild about 20 ft at 60 degrees, six of them (June 2019 and November 2025
 *  photographs): a low one on the column at each edge of the marquee and a low and a high one on the next column out.
 *  2016-18 is held as in 2019. From 2022 they fly flags on game days (aerial-clark-addison-2022.jpg, 17 June 2022, and
 *  p2/facade-new/2024_marquee-cubs-win_54300316640.jpg; bare in June 2019 and in November 2025): plain cloth in the colours
 *  seen, because the designs hang in folds and cannot be read. */
export function angledPoles(year: number, path: Path, add: Rear['add']) {
  if (year < 2005 || year === 2015) return;
  const bw = path.len / BAYS, L = year < 2016 ? 14 : 20, tilt = year < 2016 ? 0.65 : Math.PI / 6, rods: THREE.BufferGeometry[] = [], balls: THREE.BufferGeometry[] = [];
  const cols = year >= 2024 ? [0x2c3f9c, 0xd3dbe2, 0xecece8, 0xb8232c, 0x2456a4, 0xb8232c] : [0x2450a8, 0xd3dbe2, 0xecece8, 0x2b2f6e, 0x2456a4, 0xb8232c]; let i = 0;
  for (const [k, y] of [[27, 19], [26, 19], [26, 36], [29, 19], [30, 19], [30, 36]]) {
    const p = path.pos(bayLine(k) * bw, 0.9, year < 2016 ? (y > 30 ? 32 : 16) : y), r = new THREE.CylinderGeometry(0.13, 0.2, L, 8), b = new THREE.SphereGeometry(0.36, 10, 8);
    r.translate(0, L / 2, 0); b.translate(0, L + 0.2, 0);
    for (const g of [r, b]) { g.rotateX(tilt); g.rotateY(path.yaw(bayLine(k) * bw)); g.translate(p.x, p.y, p.z); }
    rods.push(r); balls.push(b);
    if (year >= 2022) { const t = new THREE.Vector3(0, L - 2.2, 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), tilt).applyAxisAngle(new THREE.Vector3(0, 1, 0), path.yaw(bayLine(k) * bw)).add(p), f = flagGeo(5, 3, k + y, 0, 0.75); f.rotateY(WIND_YAW); f.translate(t.x, t.y, t.z); add('facade', f, sharedMat('angleFlag' + cols[i].toString(16), () => clothMat({ color: cols[i] })), { cast: false }); }
    i++;
  }
  add('facade', mergeGeometries(rods)!, sharedMat('anglePole', () => mat({ color: 0xb9bcbd, roughness: 0.35, metalness: 0.6 })));
  add('facade', mergeGeometries(balls)!, sharedMat('angleBall', () => mat({ color: 0xc09a3e, roughness: 0.35, metalness: 0.7 })));
}

/** What stands between the ramp dormers on the deck's rear wall, one letter to a bay: o an open arch, w a pair of small windows. Counted
 *  on the 1951 Grogan aerial and checked on the 1958 one, which agree on all four runs that both show. The run before the first dormer has two arches in
 *  1951; the dormer's place here leaves room for one. */
const REAR_RUNS = ['o', 'oooo', 'oowwwwoo', 'ooooo', 'oooooooo', 'oooooo', 'owwwwwoo', 'oooowo', 'oo'];

/** One bay of the rear wall as in 1951 and 1958, from the ramps to the eave (drawn on a scale of 31, stretched to the wall): the arch is open from just over the terrace roof
 *  to about 4 ft under the eave, with the ramp's parapet and the roof's braces in the dark behind it. */
function openBay(kind: 'o' | 'w' | 'p', wall: string): THREE.CanvasTexture {
  return T.canvasTex('rearOpen2' + kind + wall, 192, 384, (c, w, h) => {
    const Y = (ft: number) => h - ft / 31 * h; c.fillStyle = wall; c.fillRect(0, 0, w, h);
    const arch = (g: number) => { c.beginPath(); c.moveTo(w * 0.17 - g, Y(5)); c.lineTo(w * 0.17 - g, Y(24)); c.bezierCurveTo(w * 0.26, Y(27.6) - g, w * 0.74, Y(27.6) - g, w * 0.83 + g, Y(24)); c.lineTo(w * 0.83 + g, Y(5)); c.closePath(); };
    if (kind === 'o') {
      const g = c.createLinearGradient(0, Y(26), 0, Y(6)); g.addColorStop(0, '#0c1110'); g.addColorStop(1, '#2b312f');
      c.save(); arch(0); c.clip(); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(120,130,122,0.3)'; c.lineWidth = 4; c.beginPath(); c.moveTo(w * 0.2, Y(9)); c.lineTo(w * 0.8, Y(25)); c.moveTo(w * 0.8, Y(9)); c.lineTo(w * 0.2, Y(25)); c.stroke();
      c.fillStyle = 'rgba(150,152,142,0.2)'; c.fillRect(0, Y(10), w, Y(6) - Y(10)); // the deck's floor, pale from the air (1951), dark from the street (1939)
      c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(w * 0.17, 0, 7, h); // the wall's thickness, in shade
      c.restore(); c.strokeStyle = 'rgba(0,0,0,0.22)'; c.lineWidth = 2; arch(1); c.stroke();
    } else {
      // a blind arch in relief round the windows and on the bay a dormer meets (1951 aerial; clear beside the dormer in 1939)
      c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 4; arch(0); c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 2; arch(4); c.stroke();
      if (kind === 'w')
      for (const x of [0.3, 0.55]) { c.fillStyle = '#26302d'; c.fillRect(w * x, Y(17.5), w * 0.15, Y(12.5) - Y(17.5)); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(w * x, Y(15), w * 0.15, 2); }
    }
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, 0, w, 10); T.speckle(c, w, h, 1600, 0.05);
  });
}

/** The wall stops short of the eave: over it runs an open strip with a post on every bay and a pipe rail, dark under the roof (1939 snapshot
 *  1939_marquee_corner_52358841455.jpg; its rail is the pair of pale lines along the wall's top in the 1951 aerial). About 4.5 ft by eye. */
const STRIP = 4.5;

/** Rear wall of the deck to 1987: seen on the c.1938 and c.1950 postcards, the 1939 snapshot and the 1951 and 1958 aerials. Carrying it back to
 *  1927 and on to the 1988 roof works is an assumption: no photograph of it is known for those years. */
export function rearOpenArches(o: Rear) {
  const { year, add } = o, { lots, cell } = wallCells<'o' | 'w' | 'p'>(o, undefined, STRIP);
  const HALF = 0.0095; // half a dormer
  REAR_RUNS.forEach((run, i) => {
    const t0 = i ? DORMERS[i - 1] + HALF : 0, t1 = i < DORMERS.length ? DORMERS[i] - HALF : 1, w = (t1 - t0) / run.length;
    [...run].forEach((k, j) => cell(k as 'o' | 'w', t0 + j * w, t0 + (j + 1) * w));
    if (i < DORMERS.length) cell('p', DORMERS[i] - HALF, DORMERS[i] + HALF);
  });
  const edge = (D: number, s: Station) => o.roofB(D, s) + 1.2 - STRIP, posts: THREE.BufferGeometry[] = [];
  for (let k = 0; k <= BAYS; k++) { const t = k / BAYS; if (t < o.up[0].t || t > o.up[o.up.length - 1].t) continue; const s = o.up.reduce((a, b) => Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a), D = dist(s.a, s.b), q = lerp2(s.a, s.b, o.upB(D, s) / D), c = new THREE.BoxGeometry(0.6, STRIP + 0.6, 0.6); c.translate(q[0], edge(D, s) + STRIP / 2, -q[1]); posts.push(c); }
  if (posts.length) add('upperDeck', mergeGeometries(posts)!, steelMat(0xd6d2c6));
  add('upperDeck', ribbon(o.up, (D, s) => [[o.upB(D, s) + 0.1, edge(D, s)], [o.upB(D, s) + 0.1, edge(D, s) + 2.8]], [6, 2.8]), alphaMat('rail-roof51', T.railTexture('#e6e4da')), { cast: false });
  const wall = T.archWallKey(year);
  for (const [k, g] of lots) add('upperDeck', mergeGeometries(g)!, sharedMat('rearOpen2' + k + wall, () => mat({ map: openBay(k, wall), roughness: 0.93, side: THREE.DoubleSide })));
}

/** Bare white poles on the roofs, 1938-87: one to a bay along the street edge of the ramp roof and one to two bays along the back of the main
 *  roof (c.1938 and c.1950 postcards, 1951 and 1958 aerials; held to the 1988 works, an assumption).
 *  About 9 ft high by eye against the wall. */
export function roofPoles({ year, up, path, upB, roofB, CONC, add }: Rear) {
  // Small flags fly from them in the September 1939 snapshot and on the postcard of about 1938; the poles are bare in 1951 and 1958. The
  // change year is an assumption (1950), and so are the colours: the card is hand-tinted red and white, the snapshot black and white.
  const g: THREE.BufferGeometry[] = [], cloth: THREE.BufferGeometry[][] = [[], []], bw = path.len / BAYS, stick = (x: number, y: number, z: number) => {
    const c = new THREE.CylinderGeometry(0.08, 0.13, 9, 5); c.translate(x, y + 4.5, z); g.push(c);
    if (year < 1950) { const f = flagGeo(3.4, 2.2, g.length + 30, 0, 0.75); f.rotateY(WIND_YAW); f.translate(x, y + 7.7, z); cloth[g.length % 2].push(f); }
  };
  const T0 = up[0].t, T1 = up[up.length - 1].t;
  for (let k = 1; k < BAYS; k++) {
    const t = k / BAYS; if (t < T0 || t > T1) continue;
    const p = path.pos(bayLine(k) * bw, -0.6, CONC + 0.6); stick(p.x, p.y, p.z);
    if (k % 2) continue;
    const s = up.reduce((a, b) => Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a), D = dist(s.a, s.b), q = lerp2(s.a, s.b, upB(D, s) / D); stick(q[0], roofB(D, s) + 1, -q[1]);
  }
  add('roof', mergeGeometries(g)!, sharedMat('terPole', () => mat({ color: 0xf2f2ee, roughness: 0.5, metalness: 0.3 })));
  cloth.forEach((l, i) => { if (l.length) add('roof', mergeGeometries(l)!, sharedMat('poleFlag39' + i, () => clothMat({ color: i ? 0xe9e5da : 0xb03a33 })), { cast: false }); });
}
