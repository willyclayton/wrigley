import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { P2, Station, dist, lerp, lerp2, ribbon } from './geom';
import * as T from './textures';
import { Path } from './exterior';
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
/** Middle of each ramp dormer (2022 aerial). The 1951 aerial has the same eight in the same order; the places are held for all years. */
export const DORMERS = [0.026, 0.127, 0.32, 0.407, 0.55, 0.652, 0.823, 0.94];

/** The steel's green since the 2015-16 rebuild: a greyed mid green. The green pixels of 27 photographs of 2017-25 have medians from
 *  40, 54, 46 in shade to 118, 145, 138 in sun (red, green, blue); November 2025 has 78, 97, 86 beside stucco of 209, 205, 184.
 *  June 2019 is the one clearly stronger green (73, 113, 95). 2016 is held as in 2017. */
export const STEEL16 = '#4b6659';
const GREEN = STEEL16, CREAM = '#c9c5b5';
const FLOOR = 56, CLUB = 48.2, EDGE = 45.9; // the roofs stop behind the green cornice of the street wall, which shows whole in June 2019 and November 2025
/** terraces, walkways to the end dormers, and the club, by t */
const TERR: P2[] = [[0.137, 0.309], [0.331, 0.396], [0.561, 0.641], [0.663, 0.812]];
const WALK: P2[] = [[0.04, 0.117], [0.834, 0.93]];
const CLUB_T: P2 = [0.4, 0.549];
const within = (L: P2[]) => (s: Station) => L.some(r => s.t >= r[0] && s.t <= r[1]);

/** Rear wall of the deck, 31 ft high from the ramps to the eave, one bay of 13 ft to the tile. */
function rearTexture(kind: 'plain' | 'west' | 'addison' | 'club'): THREE.CanvasTexture {
  return T.canvasTex('rear19' + kind, 256, 512, (c, w, h) => {
    const Y = (ft: number) => h - ft / 31 * h, X = (ft: number) => ft / 13 * w;
    const rect = (x0: number, x1: number, y0: number, y1: number, f: string | CanvasGradient) => { c.fillStyle = f; c.fillRect(X(x0), Y(y1), X(x1) - X(x0), Y(y0) - Y(y1)); };
    c.fillStyle = kind === 'plain' ? '#a9a699' : CREAM; // (2018: a darker grey-beige than the dormers in front of it)
     c.fillRect(0, 0, w, h);
    const g = c.createLinearGradient(0, Y(30), 0, Y(17)); g.addColorStop(0, '#111615'); g.addColorStop(1, '#2a302e');
    const mesh = (y0: number, y1: number) => { c.save(); c.beginPath(); c.rect(0, Y(y1), w, Y(y0) - Y(y1)); c.clip(); c.strokeStyle = 'rgba(160,168,160,0.35)'; c.lineWidth = 1; for (let k = -w; k < w * 2; k += 7) { c.beginPath(); c.moveTo(k, Y(y0)); c.lineTo(k + 120, Y(y0) - 120); c.moveTo(k, Y(y0)); c.lineTo(k - 120, Y(y0) - 120); c.stroke(); } c.restore(); };
    if (kind === 'plain') {
      // 2018: plain stucco up to a strip of mesh between green posts, under a green eave
      rect(0, 13, 23.5, 30, g); mesh(23.5, 30); rect(0, 13, 23.1, 23.6, GREEN); for (const x of [0, 6.5]) rect(x, x + 0.5, 23.5, 30, GREEN);
    } else if (kind === 'west') {
      // 2022: mesh and window panels with green posts over the cream wall
      rect(0, 13, 17, 30, g); mesh(17, 30); rect(0, 13, 16.7, 17.2, GREEN); rect(0, 13, 23.4, 23.8, GREEN);
      for (const x of [0, 4.33, 8.67]) rect(x, x + 0.45, 17, 30, GREEN);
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

export interface Rear { year: number; up: Station[]; path: Path; upB: (D: number, s?: Station) => number; roofB: (D: number, s?: Station) => number; CONC: number; roofMat: THREE.Material;
  add: (feature: string, geo: THREE.BufferGeometry, m: THREE.Material, o?: { cast?: boolean; receive?: boolean }) => THREE.Mesh; fixUV: (m: THREE.Mesh) => void }

/** The wall's kind along the stand. */
export function rearWall({ year, up, upB, roofB, CONC, add, fixUV }: Rear) {
  const kind = (s: Station) => (year < REAR_NEW ? 'plain' : s.t < CLUB_T[0] ? 'west' : s.t < CLUB_T[1] ? 'club' : 'addison') as Parameters<typeof rearTexture>[0];
  for (const k of ['plain', 'west', 'club', 'addison'] as const) for (const run of splitRuns(up, s => kind(s) === k))
    fixUV(add('upperDeck', ribbon(run, (D, s) => [[upB(D, s), roofB(D, s)], [upB(D, s), CONC + 4]], [13, 9999]), sharedMat('rearWall' + k, () => mat({ map: rearTexture(k) }))));
}

export function buildUpperRear(o: Rear) {
  const { year, up, path, upB, CONC, roofMat, add } = o;
  /** the cross-section at any t */
  const at = (t: number) => {
    let i = 0; while (i < up.length - 2 && up[i + 1].t < t) i++;
    const p = up[i], q = up[i + 1], k = Math.max(0, Math.min(1, (t - p.t) / (q.t - p.t || 1)));
    const a = lerp2(p.a, q.a, k), b = lerp2(p.b, q.b, k), D = dist(a, b), dir: P2 = [(b[0] - a[0]) / D, (b[1] - a[1]) / D];
    return { a, D, dir, ub: lerp(upB(dist(p.a, p.b), p), upB(dist(q.a, q.b), q), k), rot: Math.atan2(dir[0], -dir[1]) };
  };
  type At = ReturnType<typeof at>;
  /** stand a geometry at t, d ft back from the front of the stand, its own +z to the street */
  const place = (g: THREE.BufferGeometry, s: At, d: number, y: number) => { g.rotateY(s.rot); g.translate(s.a[0] + s.dir[0] * d, y, -(s.a[1] + s.dir[1] * d)); return g; };
  const lots = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const lay = (m: THREE.Material, g: THREE.BufferGeometry) => { const l = lots.get(m); if (l) l.push(g); else lots.set(m, [g]); };
  const box = (m: THREE.Material, s: At, d: number, y0: number, w: number, h: number, dp: number, x = 0) => { const g = new THREE.BoxGeometry(w, h, dp); g.translate(x, h / 2, 0); lay(m, place(g, s, d, y0)); };

  const slab = concreteMat('#b4b1a8'), green = steelMat(0x4b6659), stucco = sharedMat('clubStucco', () => mat({ color: 0xc9c5b5, roughness: 0.95 })), cream = sharedMat('rearCream', () => mat({ color: 0xbfbbac, roughness: 0.95 }));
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
  for (const t of [0.155, 0.226, 0.3, 0.341, 0.367, 0.389, 0.567, 0.605, 0.633, 0.672, 0.735, 0.8]) {
    const s = at(t), d = s.D - IN - 6.5;
    box(kiosk, s, d, FLOOR, 12, 3.6, 8); box(darkGlass, s, d, FLOOR + 3.6, 11.2, 3.6, 7.2); box(kioskRoof, s, d, FLOOR + 7.2, 13.4, 1.1, 9.6);
  }
  const busy = [0.155, 0.226, 0.3, 0.341, 0.367, 0.389, 0.567, 0.605, 0.633, 0.672, 0.735, 0.8];
  for (const [t0, t1] of TERR) {
    for (let t = t0 + 0.006; t < t1 - 0.004; t += 0.0075) if (busy.every(k => Math.abs(k - t) > 0.0085)) { const s = at(t); for (const [r, h, y] of [[0.12, 3.4, 0], [1.05, 0.14, 3.4]]) { const g = new THREE.CylinderGeometry(r, r, h, 10); g.translate(0, h / 2 + y, 0); lay(white, place(g, s, s.D - IN - 2, FLOOR)); } }
    for (let t = t0 + 0.012; t < t1 - 0.006; t += 0.021) { const s = at(t); box(darkGlass, s, s.ub + 0.1, FLOOR, 5, 7.4, 0.35); box(white, s, s.ub + 0.5, FLOOR + 8.4, 0.8, 0.5, 0.9); }
  }
  // the elevator towers near the two ends; the right-field one stands on a platform (2022 aerial). The left-field one is
  // there in 2018 already (see park.ts)
  elevator(o, 'rf', at(0.95));
  // Flags along the street edge, a white pole about 12 ft high at each measured place (2022 aerial). Blue in front of the
  // terraces in 2022 and 2024 (public/photos/west-facade-gallagher-way-2024.jpg), red and white at the left-field end; over the
  // corner red and white by turns in June 2019 and 2022. November 2025: blue with white names over the corner. Three can be
  // read, the third (MADDUX) through a fold; the others are left without a name.
  // Right of t 0.72 the row is carried on at the same spacing.
  const corner = [0.43, 0.446, 0.463, 0.479, 0.494, 0.51, 0.526], poles: [number, string][] = [];
  for (const t of [0.045, 0.06, 0.075, 0.09]) poles.push([t, poles.length % 2 ? 'red' : 'white']);
  for (const t of [0.15, 0.172, 0.194, 0.21, 0.228, 0.255, 0.276, 0.295, 0.342, 0.356, 0.369, 0.384, 0.574, 0.591, 0.606, 0.619, 0.633, 0.671, 0.685, 0.702, 0.72, 0.737, 0.754, 0.771, 0.788, 0.805, 0.85, 0.868, 0.886, 0.904]) poles.push([t, 'blue']);
  corner.forEach((t, i) => poles.push([t, year >= 2025 ? ['blue', 'blue', 'blue', 'blue', 'JENKINS', 'KELLY', 'MADDUX'][i] : i % 2 ? 'white' : 'red']));
  const cloth = new Map<string, THREE.BufferGeometry[]>();
  poles.forEach(([t, key], i) => {
    const s = at(t), d = s.D - 3, y = EDGE + 0.4, x = s.a[0] + s.dir[0] * d, z = -(s.a[1] + s.dir[1] * d);
    const c = new THREE.CylinderGeometry(0.1, 0.13, 13, 6); c.translate(x, y + 6.5, z); lay(white, c);
    const f = flagGeo(5, 2.9, i + 40, 0, 0.75); f.translate(0.12, 0, 0); f.rotateY(WIND_YAW); f.translate(x, y + 11.3, z); const l = cloth.get(key); if (l) l.push(f); else cloth.set(key, [f]);
  });
  for (const [k, l] of cloth) add('roof', mergeGeometries(l)!, sharedMat('edgeFlag' + k, () => k === 'blue' ? clothMat({ color: 0x1b4fa0 }) : k === 'red' ? clothMat({ color: 0xb8232c }) : k === 'white' ? clothMat({ color: 0xf0efea }) : clothMat({ map: nameFlag(k) }, true)), { cast: false });
  for (const [m, l] of lots) add('upperDeck', mergeGeometries(l.map(g => g.index ? g.toNonIndexed() : g))!, m);
}

/** 2018: a white pole in each bay of the west side with a team's flag (2018_west-from-plaza-lawn_43344192702.jpg). A red one reads
 *  PHILLIES; the others show only their colours, so they are left plain, and their order past the ones in view is an assumption. */
export function teamFlags({ up, add }: Rear) {
  const cols = [0xb8232c, 0x1b4fa0, 0xe0702a, 0x1c1c1e, 0xf0efea, 0xe8b730], poles: THREE.BufferGeometry[] = [], cloth = cols.map(() => [] as THREE.BufferGeometry[]);
  up.filter(s => s.t > 0.06 && s.t < 0.42).forEach((s, i, l) => {
    if (i && Math.floor(s.t * BAYS) === Math.floor(l[i - 1].t * BAYS)) return;
    const n = Math.floor(s.t * BAYS), D = dist(s.a, s.b), k = (D - 2) / D, x = lerp(s.a[0], s.b[0], k), z = -lerp(s.a[1], s.b[1], k), y = EDGE + 0.4;
    const c = new THREE.CylinderGeometry(0.1, 0.13, 13, 6); c.translate(x, y + 6.5, z); poles.push(c);
    const f = flagGeo(5, 2.9, n + 70, 0, 0.75); f.translate(0.12, 0, 0); f.rotateY(WIND_YAW); f.translate(x, y + 11.3, z); cloth[n % cols.length].push(f);
  });
  if (poles.length) add('roof', mergeGeometries(poles)!, sharedMat('terPole', () => mat({ color: 0xf2f2ee, roughness: 0.5, metalness: 0.3 })));
  cloth.forEach((l, i) => { if (l.length) add('roof', mergeGeometries(l)!, sharedMat('teamFlag' + i, () => clothMat({ color: cols[i] })), { cast: false }); });
}

/** A plain stucco elevator tower behind the deck, about 14 by 11 ft, to about 71 ft. Left field: 2018 photograph and 2022 aerial; right field: 2022 aerial. */
export function elevator({ add, upB, up, CONC }: Rear, end: 'lf' | 'rf', s?: { a: P2; D: number; dir: P2; ub: number; rot: number }) {
  if (!s) { const q = up.reduce((a, b) => Math.abs(b.t - 0.042) < Math.abs(a.t - 0.042) ? b : a), D = dist(q.a, q.b), dir: P2 = [(q.b[0] - q.a[0]) / D, (q.b[1] - q.a[1]) / D]; s = { a: q.a, D, dir, ub: upB(D, q), rot: Math.atan2(dir[0], -dir[1]) }; }
  const d = s.ub + 14.5, put = (w: number, h: number, dp: number, y: number, m: THREE.Material) => { const g = new THREE.BoxGeometry(w, h, dp); g.translate(0, h / 2, 0); g.rotateY(s!.rot); g.translate(s!.a[0] + s!.dir[0] * d, y, -(s!.a[1] + s!.dir[1] * d)); add('upperDeck', g, m); };
  const cream = sharedMat('rearCream', () => mat({ color: 0xbfbbac, roughness: 0.95 })), y0 = end === 'rf' ? 57 : CONC + 1;
  put(14, 71 - y0, 11, y0, cream); put(14.6, 0.7, 11.6, 71, sharedMat('elevCap', () => mat({ color: 0xb9b8b0, roughness: 0.9 })));
  if (end === 'rf') { put(17, 1, 14, 56, sharedMat('elevCap', () => mat({ color: 0xb9b8b0, roughness: 0.9 }))); put(15, 56 - CONC - 1, 12, CONC + 1, steelMat(0x4b6659)); }
}

/** The angled flagpoles on the columns beside the marquee, silver with gold balls and usually bare. 2006-14: about 14 ft at 45 degrees
 *  (research/catalog/facade-old.md 7.5). Since the rebuild about 20 ft at 60 degrees, six of them (June 2019 and November 2025
 *  photographs): a low one on the column at each edge of the marquee and a low and a high one on the next column out.
 *  The same columns are assumed for 2006-14, and 2016-18 is held as in 2019. */
export function angledPoles(year: number, path: Path, add: Rear['add']) {
  if (year < 2006 || year === 2015) return;
  const bw = path.len / BAYS, L = year < 2016 ? 14 : 20, tilt = year < 2016 ? Math.PI / 4 : Math.PI / 6, rods: THREE.BufferGeometry[] = [], balls: THREE.BufferGeometry[] = [];
  for (const [k, y] of [[27, 19], [26, 19], [26, 36], [29, 19], [30, 19], [30, 36]]) {
    if (year < 2016 && y > 30) continue;
    const p = path.pos(bayLine(k) * bw, 0.9, y), r = new THREE.CylinderGeometry(0.13, 0.2, L, 8), b = new THREE.SphereGeometry(0.36, 10, 8);
    r.translate(0, L / 2, 0); b.translate(0, L + 0.2, 0);
    for (const g of [r, b]) { g.rotateX(tilt); g.rotateY(path.yaw(bayLine(k) * bw)); g.translate(p.x, p.y, p.z); }
    rods.push(r); balls.push(b);
  }
  add('facade', mergeGeometries(rods)!, sharedMat('anglePole', () => mat({ color: 0xb9bcbd, roughness: 0.35, metalness: 0.6 })));
  add('facade', mergeGeometries(balls)!, sharedMat('angleBall', () => mat({ color: 0xc09a3e, roughness: 0.35, metalness: 0.7 })));
}
