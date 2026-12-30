import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Station, hash } from './geom';
import { walkBay } from './arrival';
import * as T from './textures';
import { blockText, brickBond, brickBondNormal, ironTex, rollDoorTex, signTex } from './texturesExt';
import { Kit, Path, STEEL16 } from './exterior';
import { alphaMat, concreteMat, kitSteel, mat, sharedMat, steelMat } from './park';
import { nightGlow } from './daylight';
import { buildWestDeck } from './westDeck';
import { buildPlazaWest } from './plazaWest';
import { CAP1, fittings16, openLevel16, pier16, pierCap16, sashWall16, splice16, streetWall16, stucco16, TILE0, TILE1, tileBand16 } from './facade2016';
import { grille16 } from './grille2016';

// The street wall of the grandstand, bay by bay, from the left-field end on Waveland down the west side, round the
// Clark and Addison corner and along Addison to Sheffield. Heights are above the sidewalk.

export type FacadeEra = 'o' | 'c' | 'g' | 'p' | 'r';
/** 1923-26 open steel and a white office block; 1927 cream stucco; 1938 grey with orange-red trim; 1959-60 precast panels;
 *  2016 the restoration (stucco, brick band, clay tile, ornamental gates). */
export const facadeEra = (year: number): FacadeEra => (year >= 2016 ? 'r' : year >= 1960 ? 'p' : year >= 1938 ? 'g' : year >= 1927 ? 'c' : 'o');

export type Ground = 'gate' | 'tix' | 'wall' | 'store' | 'roll' | 'open' | 'door' | 'base' | 'recess' | 'plain' | 'roundel' | 'glass';
export type Mezz = 'win' | 'grille' | 'blank' | 'open' | 'chain' | 'three' | 'six' | 'precast';
export type Upper = 'open' | 'panel' | 'chain' | 'solid' | 'sheet';
/** `canopy` is the depth in feet of a clay-tile roof over the sidewalk; `skirt` a steep tile band on the wall face;
 *  `beam` is lettering painted on the lintel; `booth` the number of ticket booths standing on the sidewalk. */
export interface Bay { ground: Ground; mezz: Mezz; upper: Upper; sign?: string; beam?: string; booth?: number; lamp?: boolean; canopy?: number; skirt?: boolean; /** the canopy is a separate hipped one in front of a 3.2 ft lean-to */ hip?: boolean; /** a sloping ledge from the ground storey's top back to the ramps */ ledge?: boolean; awning?: boolean; /** ticket window numbers, left to right from the street */ tix?: number[] }

export const BAYS = 56;
/** How far column line k stands along the wall, in bays. The columns are not quite evenly spaced from end to end: measured on the 2022
 *  aerial with its fitted camera (public/photos/aerial-clark-addison-2022.jpg), lines 26-35 stand 0.16-0.26 bay on. The ends were not
 *  measured, so the shift runs out to nothing over the last ten bays: an assumption. Same frame since the 1920s, so every year. */
export const bayLine = (k: number) => k + 0.22 * Math.max(0, Math.min(1, k / 10, (BAYS - k) / 10));
/** Bay numbers of the places that matter: 0 is at Waveland, the marquee hangs over bays 27 and 28 (2022 aerial), 55 is at Sheffield.
 *  The layouts below are read from the photographs catalogued in research/catalog/facade-old.md and facade-new.md. */
const WEST_END = 21, CORNER_END = 34;
/** The year whose state bay k shows: in 2016 the Addison straight still stands as in 2015 (see buildFacade). */
export const bayYear = (year: number, k: number) => (year === 2016 && k > CORNER_END ? 2015 : year);

/** What each bay holds, by era. */
export function bayOf(year: number, k: number): Bay {
  const era = facadeEra(year), side = k <= WEST_END ? 'west' : k <= CORNER_END ? 'corner' : 'addison';
  if (era === 'r') {
    // 2016 on. Curved corner: Gate 3 under hipped tile canopies, cream stucco and paired windows above. West side and
    // Addison: a steep tile skirt on the wall and a sunburst grille in every bay (2017, 2019, 2024 and 2025 photographs).
    const b: Bay = { ground: 'recess', mezz: 'grille', upper: 'open', skirt: true };
    if (k >= 23 && k <= 33) {
      b.skirt = false; b.mezz = 'win'; b.canopy = 3.2; b.ground = 'wall';
      // hipped canopies on every other bay round the curve, stepping forward of the lean-to between them (counted from the
      // marquee, which covers bays 27 and 28, in the June 2019 and November 2025 photographs: p2/facade-new/2019_marquee-
      // corner-from-clark_47996783347.jpg, 2025_marquee-corner-front_nov25.jpg)
      if (k >= 25 && k % 2 === 1) { b.canopy = 5.5; b.hip = true; }
      // iron gates from the marquee's west edge eastward; west of it a bay of four glazed green doors (3A) and two shop
      // windows, both in 2019 and 2025. 2016-18 hold gates in those bays, as in August 2016. At the Addison end glazed doors
      // and a shop window again (2022 aerial)
      if (k >= 27 && k <= 31) b.ground = 'gate';
      else if (k === 26 || k === 32) b.ground = year >= 2019 ? 'glass' : k === 26 ? 'gate' : 'wall';
      else if (k === 25) b.ground = year >= 2019 ? 'store' : 'gate';
      // the fifth ticket bay, west of the Gate 3 doors, in August 2016 (B16: research/img/exterior/2017_grandstand_exterior_
      // 2326.jpg); storefront glazing by 2019 (2019_marquee-corner-from-clark_47996783347.jpg), 2017-18 held as in 2016
      else if (k === 23) b.ground = 'tix'; else if (k === 24) b.ground = year >= 2019 ? 'store' : 'tix'; else if (k === 33) b.ground = year >= 2019 ? 'store' : 'door';
      // GATE 3 boards between the windows of the bay under the marquee's west half, the first bay east of it and the third: none in the August 2016
      // photographs, all three in 2019 (2019_marquee-corner-from-clark_47996783347.jpg); 2017-18 held without (an assumption)
      if ((k === 27 || k === 29 || k === 31) && year >= 2019) b.sign = '3';
    } else if (k <= 22) {
      // four ticket bays under grilles, next to the brick and paired windows of the curve (2024 photograph research/img/p2/
      // facade-new/2024_west-elevation-tickets-grilles_8506.jpg); the curve's first bay is a fifth, above
      if (k >= 19) b.ground = 'tix';
      // open to the concourse behind the plaza deck, whose gates hang between its own legs (2018 photograph from the lawn: westDeck.ts)
      else if (k >= 11 && k <= 14) { b.ground = 'open'; b.mezz = 'open'; b.skirt = false; }
      // north end, counted from the left-field end (2024_west-north-end-sandberg_54288845405.jpg; three solid bays in 2018 too): open
      // steel, a plain wall, two grilles, then three solid bays with three dark windows each. 2016-17 held the same: an assumption
      else if (k >= 6 && k <= 8) b.mezz = 'three';
      else if (k === 3) b.mezz = 'blank';
      else if (k <= 2) { b.mezz = 'open'; if (k <= 1) { b.ground = 'gate'; b.skirt = false; } }
    } else {
      // Addison: the same storey, tile band, pier caps and grilles at the same heights as on the west side, read off the 2022 aerial with
      // its fitted camera (public/photos/aerial-clark-addison-2022.jpg; catalog/facade-new.md 2c). The two bays next to the curve keep
      // the paired windows of the curve. In that picture the tile band stops at about bay 46 and plain stucco between piers runs on to
      // Sheffield behind the sportsbook's steel; before it, 2017-21, the gates of the end bays are held (an assumption)
      if (k <= 35) b.mezz = 'win';
      if (year >= 2022) { if (k >= 46) { b.ground = 'plain'; b.skirt = false; } }
      else if (k >= 52 && k <= 54) { b.ground = 'gate'; b.skirt = false; if (k === 53 && year >= 2019) b.sign = '1'; }
    }
    return b;
  }
  if (era === 'p') {
    // 1960-2015, as photographed 2003-2014: ticket windows 10-27 in four bays on the Clark side of the corner, Gate G under
    // the middle of the marquee, Gate F in roll-grille openings east of it, Gate D at the right-field end; stucco
    // infill above on the Clark side, chain-link over the ramps elsewhere, ribbed precast at the ends.
    const b: Bay = { ground: 'base', mezz: 'chain', upper: 'chain' };
    // Gates J and K are photographed on Waveland east of the grandstand end (2007, 2009; bleacherStreet.ts streetEnds2006),
    // not on this side, so these two bays carry no gate letters
    if (k <= 1) b.ground = 'roll';
    else if (side === 'west') { if (k >= 16 && k <= 19) b.upper = 'panel'; }
    else if (k >= 22 && k <= 36) {
      // over the windows, from the 2007 photograph (2007_clark_addison_overall_highsm64239.jpg; 2005, 2006 and 2008 agree): one bay filled
      // to the top, then four filled to a dark slot, the last two behind the marquee; wire screens on either side. The bay left of the
      // filled one had white sheeting behind its screen in 2007 only. The wall lamps stand on every other column. Held for 1960-2015
      b.mezz = 'win'; b.lamp = k % 2 === 0; b.ground = 'wall';
      if (k === 24) b.upper = 'solid'; else if (k >= 25 && k <= 28) b.upper = 'panel'; else if (k === 23 && year === 2007) b.upper = 'sheet';
      if (k === 23) b.ground = year >= 1988 ? 'roundel' : 'wall';
      // the beam over the windows: 1987 "...BS TICKETS" in white, the first letters out of the photo's frame (Flickr 30124670243),
      // so only "TICKETS" is drawn; gold serif script "Advance Tickets" in 2007 (research/img/p2/facade-old/
      // 2007_clark_groundstorey_cubslogo_tickets22-27_highsm64239.jpg). The change year, 1990, is an assumption.
      // ticket windows 10-27, one shallow recess with a segmental head per bay, numbers rising northward: 27-24 (24 set low)
      // under the beam, then 23-19, 18-14 and 13-10 (2007 photographs research/img/p2/facade-old/2007_clark_ticketwindows10-21_
      // highsm64239.jpg and 2007_clark_groundstorey_cubslogo_tickets22-27_highsm64239.jpg); held for 1960-2015, an assumption
      // before 2007
      else if (k >= 24 && k <= 27) { b.ground = 'tix'; b.tix = [[27, 26, 25, 24], [23, 22, 21, 20, 19], [18, 17, 16, 15, 14], [13, 12, 11, 10]][k - 24]; if (k === 24) b.beam = year < 1990 ? 'TICKETS' : 'Advance Tickets'; }
      // (the marquee covers the last ticket bay and the first grille; Gate G is the narrow opening between them, in buildFacade:
      // 2007_clark_addison_overall_highsm64239.jpg)
      else if (k >= 28 && k <= 32) { b.ground = 'roll'; if (year < 1990) { b.ground = 'gate'; if (k === 29) b.beam = 'CLARK STREET - GATE F'; } else if (k === 30 || k === 32) b.beam = 'GATE F'; }
      else if (k >= 36) b.mezz = 'precast'; // the screens run on over it (2007)
    } else if (k >= 50) {
      b.mezz = 'precast'; b.upper = year >= 2010 ? 'chain' : 'panel';
      if (k >= 53) { b.ground = 'roll'; if (k === 54) b.beam = 'GATE D'; }
    }
    return b;
  }
  if (era === 'c' || era === 'g') {
    // 1927-1959 (1939 street photograph, 1951 and 1958 aerials): round the corner, pairs of small tile-roofed ticket booths
    // on the sidewalk with gate openings between the pairs, all under one pent awning; a light wall with paired windows
    // above and an open concourse over that. West of it and along Addison the frame stands open above a one-storey wall
    // with a sloping ledge on it, the ramps showing pale in the dark. White walls with small windows fill the mezzanine of
    // bays 5-7 on the west side and 48-51 on Addison. Bays counted on the 1951 Grogan aerial (loc.gov/item/2024687346) from
    // the marquee and the dormers; held for 1927-59, an assumption away from 1951 and 1958.
    if (side === 'west') return { ground: 'base', mezz: k >= 5 && k <= 7 ? 'three' : 'open', upper: 'open', ledge: true };
    if (side === 'corner' && k >= 22) return (k - 22) % 2 === 0 ? { ground: 'wall', mezz: 'win', upper: 'open', booth: 2, awning: true } : { ground: 'open', mezz: 'win', upper: 'open', awning: true };
    // three cloth awnings at bays 47-49, and from 52 a long pent over dark openings with a booth under it at 52 and 54 (1951)
    const b: Bay = { ground: 'wall', mezz: k >= 48 && k <= 51 ? 'three' : 'open', upper: 'open', ledge: true };
    if (k === 35) { b.mezz = 'win'; b.ledge = false; }
    if (k >= 47 && k <= 49) { b.ground = 'door'; b.awning = true; }
    if (k >= 52) { b.ground = 'open'; b.awning = true; b.ledge = false; if (k % 2 === 0) b.booth = 1; }
    return b;
  }
  // 1923-26: an open steel frame. The white office block fills the storey between the floor lines (about 12-27 ft) over
  // four bays at the Addison end of the curve, two small windows to a bay, open frame under it and round the rest of the
  // corner (January 1923 photograph, research/catalog/facade-old.md 3). At the Sheffield end the stucco entrance
  // photographed in October 1923 - a wide gate under a tile pent roof with a tile-roofed ticket booth beside it; the gate
  // closes with an iron picket gate (research/img/p2/early/1923_sheffield-ticket-booths-bomb_wpbomb.png)
  const b: Bay = { ground: 'open', mezz: k >= 31 && k <= 34 ? 'win' : 'blank', upper: 'open' };
  if (k === 54) { b.ground = 'gate'; b.canopy = 3; } else if (k === 55 || k === 53) { b.ground = 'wall'; b.canopy = 3; if (k === 53) b.booth = 1; }
  return b;
}

interface Look { band?: number; stucco: string; steel: number; frame: string; ground: number; mezz: number; open: number; top: number; brick: [number, number] | null; pent: [number, number, number] | null; tile: string }
/** Heights from 2007_clark_addison_overall_highsm64239.jpg, squeeze corrected: the mezzanine beam 25-26.9 ft, the open storey to 43, the rim's top 48.1. */
function lookOf(era: FacadeEra, year = 2000): Look {
  // 1987 photograph at Clark and Addison: whitewashed walls, the frame painted pale blue, a navy beam lettered in white over
  // the ground storey. Green by the 1990 photograph of the grandstand end; the change date is not known more closely.
  if (era === 'p' && year < 1990) return { band: 0x1d2c4a, stucco: '#dddbd4', steel: 0x8fb0c2, frame: '#f2f1ec', ground: 10, mezz: 25, open: 43, top: 48.1, brick: null, pent: null, tile: '' };
  switch (era) {
    case 'r': return { stucco: '#bdb8aa', steel: STEEL16, frame: '#2b4236', ground: 9.6, mezz: 24, open: 43, top: 48.1, brick: [24, 26.6], pent: [9.6, 12.8, 5], tile: '#94503f' };
    case 'p': return { stucco: '#b9b6b0', steel: 0x1f3a2c, frame: '#eeeeea', ground: 10, mezz: 25, open: 43, top: 48.1, brick: null, pent: null, tile: '' };
    case 'g': return { stucco: '#cfccc2', steel: 0xd6d2c6, frame: '#e6e2d6', ground: 9.5, mezz: 25, open: 43, top: 48.1, brick: null, pent: null, tile: '#77574c' };
    case 'c': return { stucco: '#e9dfc2', steel: 0x2f5a40, frame: '#2f5a40', ground: 9.5, mezz: 25, open: 43, top: 48.1, brick: null, pent: null, tile: '#9c4a2e' };
    default: return { stucco: '#d9d6cc', steel: 0x2f4a3c, frame: '#39413f', ground: 11, mezz: 11, open: 40.6, top: 48.1, brick: null, pent: null, tile: '#8c4a32' };
  }
}

const PX = 26; // texture pixels per foot
function stucco(c: CanvasRenderingContext2D, w: number, h: number, base: string, seed: number) {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  T.blotches(c, w, h, 14, 0.035, seed, 30, 120);
  for (let i = 0; i < 10; i++) { const x = hash(i * 3.1 + seed) * w, l = 20 + hash(i * 5.3 + seed) * h * 0.4; const g = c.createLinearGradient(0, 0, 0, l); g.addColorStop(0, 'rgba(60,52,40,0.13)'); g.addColorStop(1, 'rgba(60,52,40,0)'); c.fillStyle = g; c.fillRect(x, 0, 2 + hash(i + seed) * 5, l); }
  T.speckle(c, w, h, Math.round(w * h / 60), 0.045, seed);
}
function windowAt(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, frame: string, panes: [number, number]) {
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x - 3, y - 3, w + 6, h + 6);
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#5a6c78'); g.addColorStop(0.5, '#27323a'); g.addColorStop(1, '#131a1f'); c.fillStyle = g; c.fillRect(x, y, w, h);
  c.strokeStyle = frame; c.lineWidth = 4; c.strokeRect(x + 2, y + 2, w - 4, h - 4); c.lineWidth = 2.5;
  for (let i = 1; i < panes[0]; i++) { c.beginPath(); c.moveTo(x + i * w / panes[0], y); c.lineTo(x + i * w / panes[0], y + h); c.stroke(); }
  for (let i = 1; i < panes[1]; i++) { c.beginPath(); c.moveTo(x, y + i * h / panes[1]); c.lineTo(x + w, y + i * h / panes[1]); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(x - 5, y + h, w + 10, 5); c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(x - 5, y + h + 5, w + 10, 3);
}
/** Mezzanine wall of one bay between the column lines: two windows. */
function mezzTex(era: FacadeEra, L: Look, wFt: number, hFt: number, kind: Mezz = 'win'): THREE.CanvasTexture {
  return T.canvasTex('fMezz2' + era + L.steel + kind + wFt.toFixed(1), Math.round(wFt * PX), Math.round(hFt * PX), (c, w, h) => {
    if (kind === 'precast') { // vertical-ribbed buff panels about 2 ft wide, two tiers (Gate D, 2003 and 2010 photographs)
      c.fillStyle = '#bab19b'; c.fillRect(0, 0, w, h); const n = Math.round(wFt / 2);
      for (let i = 0; i < n; i++) { const x = i * w / n; c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x, 0, 2, h); c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(x + w / n * 0.38, 0, w / n * 0.24, h); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(x + w / n * 0.62, 0, 3, h); }
      c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(0, h / 2 - 1, w, 3); T.blotches(c, w, h, 10, 0.05, 5, 30, 100); T.speckle(c, w, h, 3000, 0.05, 2); return;
    }
    stucco(c, w, h, L.stucco, 3);
    if (kind === 'three') { for (const f of [0.2, 0.5, 0.8]) windowAt(c, w * f - 1.1 * PX, h - 8.6 * PX, 2.2 * PX, 3.6 * PX, L.frame, [1, 2]); c.fillStyle = 'rgba(0,0,0,0.14)'; c.fillRect(0, 0, w, 10); return; }
    if (kind === 'six') { for (const f of [0.14, 0.28, 0.42, 0.58, 0.72, 0.86]) windowAt(c, w * f - 0.9 * PX, h - 8.4 * PX, 1.8 * PX, 3.6 * PX, L.frame, [1, 2]); return; }
    const ww = (era === 'r' ? 3.1 : 2.6) * PX, wh = (era === 'r' ? 5.6 : era === 'o' ? 6.2 : 5) * PX, sill = h - (era === 'r' ? 4.2 : era === 'o' ? 2.6 : 4) * PX;
    // 1923-26: the pairs sit at about 0.28 and 0.64 of each bay (January 1923 photograph)
    for (const f of era === 'o' ? [0.28, 0.64] : era === 'p' ? [0.26, 0.78] : [0.3, 0.7]) // 1960-2015: 2007 photograph
      windowAt(c, w * f - ww / 2, sill - wh, ww, wh, L.frame, era === 'r' ? [1, 2] : [1, 2]);
    if (era === 'c') { c.fillStyle = '#2f5a40'; c.fillRect(0, 0, w, 7); }
    c.fillStyle = 'rgba(0,0,0,0.14)'; c.fillRect(0, 0, w, 10);
  }, false);
}
/** Top band: one long pale panel in a steel frame (1960-2015), or cream panels between green rails (2016). */
function fasciaTex(era: FacadeEra, L: Look): THREE.CanvasTexture {
  return T.canvasTex('fFascia4' + era + L.steel, 512, 104, (c, w, h) => {
    const fr = '#' + L.steel.toString(16).padStart(6, '0');
    c.fillStyle = fr; c.fillRect(0, 0, w, h);
    if (era === 'g') stuccoRect(c, 0, 0, w, h, '#e4e1d8'); // one unbroken white band (1939 snapshot, 1951 and 1958 aerials)
    else if (era === 'r') { // cream panels in a green frame: a cornice over them, a deeper beam under them (2019, 2024 and 2025 photographs)
      stuccoRect(c, 16, 14, w - 32, h - 38, '#ebe7da');
    } else stuccoRect(c, 8, 12, w - 16, h - 24, era === 'p' ? '#f0f0ee' : L.stucco);
    c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(0, h - 5, w, 5);
  }, false);
}
function stuccoRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string) { c.fillStyle = col; c.fillRect(x, y, w, h); for (let i = 0; i < 200; i++) { c.fillStyle = `rgba(0,0,0,${hash(i) * 0.05})`; c.fillRect(x + hash(i * 3) * w, y + hash(i * 7) * h, 3, 2); } }
/** Ground storey between piers. */
function groundTex(era: FacadeEra, L: Look, kind: Ground, wFt: number, hFt: number, tix?: number[], pale = false): THREE.CanvasTexture {
  return T.canvasTex('fGround' + era + L.steel + kind + wFt.toFixed(1) + hFt.toFixed(1) + (tix ?? '') + (pale ? 'pale' : ''), Math.round(wFt * PX), Math.round(hFt * PX), (c, w, h) => {
    stucco(c, w, h, L.stucco, 7);
    const Y = (ft: number) => h - ft * PX, green = '#' + L.steel.toString(16).padStart(6, '0');
    if (kind === 'tix' && era !== 'r' && tix) {
      // 1960-2015: one recess about 17 ft wide, outlined in a thin dark line with a segmental head; dark-framed windows with
      // grey shutters, price boards between some of them, the number painted over each, one grey counter ledge
      const x0 = w * 0.04, x1 = w * 0.96, spring = Y(6.7), crown = Y(7.9), n = tix.length, cw = (x1 - x0) / n, ww = 2.1 * PX;
      c.fillStyle = 'rgba(0,0,0,0.05)'; c.beginPath(); c.moveTo(x0, Y(3.1)); c.lineTo(x0, spring); c.quadraticCurveTo(w / 2, crown - (spring - crown), x1, spring); c.lineTo(x1, Y(3.1)); c.closePath(); c.fill();
      c.strokeStyle = '#2b302d'; c.lineWidth = 4; c.stroke();
      tix.forEach((num, i) => {
        const cx = x0 + cw * (i + 0.5), low = num === 24 ? 0.8 : 0, top = Y(6.4 - low), bot = Y(3.2 - low), x = cx - ww / 2;
        c.fillStyle = '#1b2023'; c.fillRect(x, top, ww, bot - top);
        c.fillStyle = '#7f8689'; c.fillRect(x + 5, top + 0.7 * PX, ww - 10, bot - top - 0.7 * PX - 4); c.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = top + 0.7 * PX; y < bot; y += 5) c.fillRect(x + 5, y, ww - 10, 1);
        if (i < n - 1 && num !== 24 && num !== 18) { c.fillStyle = '#d8d6e0'; c.fillRect(cx + cw / 2 - 0.8 * PX, Y(6.2), 1.6 * PX, 3 * PX); c.fillStyle = 'rgba(60,90,160,0.55)'; c.fillRect(cx + cw / 2 - 0.4 * PX, Y(6), 0.5 * PX, 1.4 * PX); }
        blockText(c, String(num), cx, Y(6.95 - low * 0), 0.5 * PX, { color: '#1d1f1e', weight: 0.2, gap: 0.2 });
        // the counter ledge, dropped under the low window
        const lx = num === 24 ? x - 6 : cx - cw / 2, lw = num === 24 ? ww + 12 : cw;
        c.fillStyle = '#a3a6a4'; c.fillRect(lx, bot, lw, 0.35 * PX); c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(lx, bot + 0.35 * PX, lw, 3);
      });
    } else if (kind === 'store') {
      c.fillStyle = '#16211c'; c.fillRect(w * 0.06, Y(8.6), w * 0.88, Y(0.4) - Y(8.6));
      const g = c.createLinearGradient(0, Y(8.6), 0, Y(0.4)); g.addColorStop(0, 'rgba(120,150,165,0.75)'); g.addColorStop(0.45, 'rgba(40,52,58,0.9)'); g.addColorStop(1, 'rgba(18,24,26,0.95)'); c.fillStyle = g; c.fillRect(w * 0.06 + 6, Y(8.6) + 6, w * 0.88 - 12, Y(0.4) - Y(8.6) - 12);
      c.strokeStyle = green; c.lineWidth = 6; for (let i = 0; i <= 4; i++) { const x = w * 0.06 + 3 + i * (w * 0.88 - 6) / 4; c.beginPath(); c.moveTo(x, Y(8.6)); c.lineTo(x, Y(0.4)); c.stroke(); }
      c.beginPath(); c.moveTo(w * 0.06, Y(6.9)); c.lineTo(w * 0.94, Y(6.9)); c.stroke();
    } else if (kind === 'glass') {
      // four glazed doors in dark green frames, a long steel pull on each (November 2025)
      c.fillStyle = green; c.fillRect(w * 0.04, Y(8.4), w * 0.92, Y(0) - Y(8.4));
      for (let i = 0; i < 4; i++) {
        const lw = w * 0.92 / 4, x = w * 0.04 + i * lw + 0.28 * PX, ww = lw - 0.56 * PX, g = c.createLinearGradient(0, Y(8), 0, Y(0.7));
        g.addColorStop(0, '#33443f'); g.addColorStop(0.5, '#1c2725'); g.addColorStop(1, '#121817'); c.fillStyle = g; c.fillRect(x, Y(8), ww, Y(0.8) - Y(8));
        c.fillStyle = '#c4c8c6'; c.fillRect(i % 2 ? x + 0.3 * PX : x + ww - 0.45 * PX, Y(6.4), 0.13 * PX, 4.6 * PX);
      }
    } else if (kind === 'door') {
      c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(w / 2 - 2.1 * PX, Y(7.4), 4.2 * PX, 7.4 * PX); c.fillStyle = green; c.fillRect(w / 2 - 1.9 * PX, Y(7.2), 3.8 * PX, 7.2 * PX);
      c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 2; c.strokeRect(w / 2 - 1.9 * PX, Y(7.2), 1.9 * PX, 7.2 * PX); c.strokeRect(w / 2, Y(7.2), 1.9 * PX, 7.2 * PX);
    } else if (kind === 'base' && pale) {
      // 1951 aerial: a weathered wall of mid-pale grey, well under the white of the bands, with small windows high up, about three to a bay
      c.fillStyle = '#aba79b'; c.fillRect(0, 0, w, h); T.blotches(c, w, h, 40, 0.13, 11, 30, 130); T.speckle(c, w, h, 5000, 0.08, 6);
      for (const f of [0.25, 0.5, 0.75]) { c.fillStyle = '#c9c5b8'; c.fillRect(w * f - 0.9 * PX, Y(7.9), 1.8 * PX, 2.7 * PX); c.fillStyle = '#34363a'; c.fillRect(w * f - 0.65 * PX, Y(7.6), 1.3 * PX, 2.1 * PX); }
    } else if (kind === 'base') {
      // low base wall under the open frame: red-brown in the 1950s colour slide, painted later
      c.fillStyle = era === 'p' ? '#8e8d8a' : '#7a4a3c'; c.fillRect(0, 0, w, h); T.blotches(c, w, h, 12, 0.06, 11, 30, 110); T.speckle(c, w, h, 5000, 0.06, 6);
      c.fillStyle = 'rgba(0,0,0,0.18)'; for (let y = 0; y < h; y += 2.67 / 12 * PX * 3) c.fillRect(0, y, w, 1);
    } else if (kind === 'roundel') {
      // painted club roundel, about 5.5 ft across, centre 5 ft above the sidewalk (2007 photograph)
      const cx = w / 2, cy = Y(5), R = 2.75 * PX; c.fillStyle = '#1f4fa8'; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill(); c.fillStyle = '#f2f0e8'; c.beginPath(); c.arc(cx, cy, R * 0.8, 0, 7); c.fill();
      c.strokeStyle = '#c8102e'; c.lineWidth = R * 0.2; c.beginPath(); c.arc(cx, cy, R * 0.52, 0.7, Math.PI * 2 - 0.7); c.stroke(); blockText(c, 'UBS', cx + R * 0.06, cy, R * 0.3, { color: '#c8102e', weight: 0.24, gap: 0.12 });
    } else if (kind === 'wall' && era !== 'o') {
      // small high windows of the rooms behind: three to a bay along Addison in 1951
      for (const f of [0.22, 0.5, 0.78]) windowAt(c, w * f - 1.3 * PX, Y(7.8), 2.6 * PX, 3 * PX, L.frame, [2, 1]);
    } else if (kind === 'wall') {
      for (const f of [0.2, 0.5, 0.8]) windowAt(c, w * f - 1.2 * PX, Y(8.4), 2.4 * PX, 4.6 * PX, '#39413f', [1, 2]);
    }
    if (L.band) { c.fillStyle = '#' + L.band.toString(16).padStart(6, '0'); c.fillRect(0, 0, w, 1.3 * PX); }
    // 1990-2015: a dark green beam over the ticket windows and the Cubs roundel (research/img/p2/facade-old/
    // 2007_clark_ticketwindows10-21_highsm64239.jpg, 2007_clark_groundstorey_cubslogo_tickets22-27_highsm64239.jpg)
    else if (era === 'p' && (kind === 'tix' || kind === 'roundel')) { c.fillStyle = green; c.fillRect(0, 0, w, 1.3 * PX); }
    const g5 = c.createLinearGradient(0, Y(2.5), 0, h); g5.addColorStop(0, 'rgba(40,36,30,0)'); g5.addColorStop(1, 'rgba(40,36,30,0.3)'); c.fillStyle = g5; c.fillRect(0, Y(2.5), w, h);
  }, false);
}
/** Precast infill of 1959-60 in the upper band: ribbed panels, the top few feet left open behind chain-link. */
function precastTex(): THREE.CanvasTexture {
  return T.canvasTex('fPrecast', 448, 416, (c, w, h) => {
    stuccoRect(c, 0, 0, w, h, '#b5b1a7'); for (let x = 0; x < w; x += w / 4) { c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(x, 0, 3, h); c.fillStyle = 'rgba(255,255,255,0.14)'; c.fillRect(x + 3, 0, 2, h); }
    T.blotches(c, w, h, 12, 0.05, 9, 30, 100);
    for (let i = 0; i < 14; i++) { const x = hash(i * 3.1) * w, l = 30 + hash(i * 5.3) * 140; const g = c.createLinearGradient(0, 0, 0, l); g.addColorStop(0, 'rgba(50,44,36,0.2)'); g.addColorStop(1, 'rgba(50,44,36,0)'); c.fillStyle = g; c.fillRect(x, 0, 3 + hash(i) * 5, l); }
    T.speckle(c, w, h, 4000, 0.05, 4);
  }, false);
}
/** The bay filled to the top west of the marquee: stucco in three lifts, a crack along each joint (2007 photograph). */
function infillTex(col: string): THREE.CanvasTexture {
  return T.canvasTex('fInfill' + col, 448, 384, (c, w, h) => {
    stucco(c, w, h, col, 11);
    for (const [y, x0, x1] of [[0.31, 0, 1], [0.53, 0, 0.82]]) { c.fillStyle = 'rgba(40,36,30,0.42)'; c.fillRect(w * x0, h * y, w * (x1 - x0), 2); c.fillStyle = 'rgba(255,255,255,0.2)'; c.fillRect(w * x0, h * y + 2, w * (x1 - x0), 2); }
  }, false);
}
/** White roman capitals of the 2019 boards, drawn `sx` times as wide as the typeface. */
function boardText(c: CanvasRenderingContext2D, t: string, x: number, y: number, px: number, width: number, col = '#f1f0ea') {
  c.save(); c.font = `700 ${px}px Georgia, "Times New Roman", serif`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = col;
  c.translate(x, y); c.scale(width / c.measureText(t).width, 1); c.fillText(t, 0, 0); c.restore();
}
/** Gate sign. 2016: a plain green board, GATE in small roman capitals over a tall numeral and an arrowhead pointing down at the gate
 *  (November 2025 photograph, p2/facade-new/2025_marquee-corner-front_nov25.jpg). Before: a white board lettered GATE and a letter. */
function gateSignTex(era: FacadeEra, id: string): THREE.CanvasTexture {
  return era === 'r'
    ? signTex('fGateS' + id, { w: 224, h: 280, bg: '#1d4630', lines: [], extra: (c, w, h) => { boardText(c, 'GATE', w / 2, h * 0.24, h * 0.2, w * 0.72); boardText(c, id === '3' ? '3' : id, w / 2, h * 0.76, h * 0.62, w * (id === '1' ? 0.4 : 0.56)); c.fillStyle = '#f1f0ea'; c.beginPath(); c.moveTo(w * 0.38, h * 0.85); c.lineTo(w * 0.62, h * 0.85); c.lineTo(w * 0.5, h * 0.94); c.fill(); } })
    : signTex('fGateP' + id, { w: 256, h: 96, bg: '#ecebe4', border: '#1f3a2c', borderW: 5, lines: [], extra: (c, w, h) => { blockText(c, 'GATE ' + id, w / 2, h / 2, h * 0.5, { gap: 0.3, weight: 0.18, color: '#1f3a2c' }); } });
}
/** Board pointing to the other gates (2019 on): roman capitals over a white arrow with the street names cut out of it in green. */
function wayTex(a: string, b: string, right: boolean): THREE.CanvasTexture {
  return signTex('fWayS' + a, { w: 1024, h: 210, bg: '#1d4630', lines: [], extra: (c, w, h) => {
    boardText(c, a, w / 2, h * 0.5, h * 0.54, w * 0.8);
    const y0 = h * 0.58, y1 = h * 0.9, m = (y0 + y1) / 2; c.save(); if (!right) { c.translate(w, 0); c.scale(-1, 1); }
    c.fillStyle = '#f1f0ea'; c.beginPath(); c.moveTo(w * 0.05, y0 + 6); c.lineTo(w * 0.9, y0 + 6); c.lineTo(w * 0.9, y0 - 6); c.lineTo(w * 0.965, m); c.lineTo(w * 0.9, y1 + 6); c.lineTo(w * 0.9, y1 - 6); c.lineTo(w * 0.05, y1 - 6); c.lineTo(w * 0.075, m); c.fill(); c.restore();
    boardText(c, b, w * (right ? 0.485 : 0.515), y1 - h * 0.065, h * 0.24, w * 0.78, '#1d4630');
  } });
}
/** Rail of the open level: posts, top rail and a mesh panel. One tile is about 6.5 ft. */
/** Open coiling grille: horizontal rods at 2 in, short vertical links at 9 in staggered row by row (2010 close-up,
 *  research/img/p2/facade-old/2010_rollgrille_close_4437328948.jpg). One tile is 1.5 ft wide by 1 ft high. */
function coilGrilleTex(): THREE.CanvasTexture {
  return T.canvasTex('coilGrille2', 72, 48, (c, w, h) => {
    // opaque, the gaps painted as the dark concourse behind: alpha-tested 2-in rods vanish at street distance
    c.fillStyle = '#16191a'; c.fillRect(0, 0, w, h); c.fillStyle = '#4a4f51';
    for (let r = 0; r < 6; r++) { const y = r * h / 6; c.fillRect(0, y, w, 2); for (let x = (r % 2) * w / 4; x < w; x += w / 2) c.fillRect(x, y, 2, h / 6); }
  });
}
function meshRailTex(color: string): THREE.CanvasTexture {
  return T.canvasTex('fMeshRail' + color, 128, 96, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.strokeStyle = color; c.lineWidth = 1.2; c.globalAlpha = 0.9;
    for (let i = -8; i < 16; i++) { c.beginPath(); c.moveTo(i * 9, 8); c.lineTo(i * 9 + h, h); c.stroke(); c.beginPath(); c.moveTo(i * 9, 8); c.lineTo(i * 9 - h, h); c.stroke(); }
    c.globalAlpha = 1; c.fillStyle = color; c.fillRect(0, 0, w, 8); c.fillRect(0, h - 6, w, 6); c.fillRect(0, 0, 6, h);
  });
}
/** Diamond-lattice girder under the roof edge (seen where the 1960 panels were taken off in 2015-16). */
function latticeTex(color: string): THREE.CanvasTexture {
  return T.canvasTex('fLattice' + color, 256, 96, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = 7;
    c.fillRect(0, 0, w, 9); c.fillRect(0, h - 9, w, 9);
    for (let i = -2; i < 6; i++) { c.beginPath(); c.moveTo(i * 64, 4); c.lineTo(i * 64 + 64, h - 4); c.stroke(); c.beginPath(); c.moveTo(i * 64 + 64, 4); c.lineTo(i * 64, h - 4); c.stroke(); }
  });
}

interface Ctx { year: number; st: Station[]; add: (feature: string, geo: THREE.BufferGeometry, material: THREE.Material, opts?: { cast?: boolean; receive?: boolean }) => THREE.Mesh }

/** Build the street wall. Returns the wall line so other things (marquee, statues) can be placed on it. */
/** A 2014 centenary wrap: mesh-blue field, the numeral in red with a broad white edge, nearly filling the width. */
function wrap2014Tex(d: string): THREE.CanvasTexture {
  return T.canvasTex('wrap2014' + d, 256, 600, (c, w, h) => {
    c.fillStyle = '#26459a'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) { c.fillStyle = 'rgba(255,255,255,0.04)'; c.fillRect(0, y, w, 1); }
    c.font = `900 ${Math.round(h * 0.6)}px "Arial Black", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const sx = Math.min(1.25, (w * 0.84) / c.measureText(d).width);
    c.save(); c.translate(w / 2, h * 0.5); c.scale(sx, 1.15); c.lineJoin = 'round';
    c.strokeStyle = '#f3f1ec'; c.lineWidth = w * 0.1 / sx; c.strokeText(d, 0, 0); c.fillStyle = '#d23a2f'; c.fillText(d, 0, 0); c.restore();
  }, false);
}

/** A row of eight rivet heads: dark below, a little light on top. */
const rivetTex = () => T.canvasTex('fRivet', 256, 32, (c, w, h) => {
  c.clearRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) { const q = i * 32 + 16; c.fillStyle = 'rgba(8,16,14,0.72)'; c.beginPath(); c.arc(q, h / 2 + 3, 9, 0, 7); c.fill(); c.fillStyle = '#7d9a90'; c.beginPath(); c.arc(q, h / 2 - 2, 6, 0, 7); c.fill(); }
});

/** One bay of the shaded space under the stand, seen from the street. */
function deepTex(): THREE.CanvasTexture {
  return T.canvasTex('fDeep1', 256, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#34383a'); g.addColorStop(0.45, '#4d504d'); g.addColorStop(0.85, '#79776e'); g.addColorStop(1, '#8d897d'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(28,34,32,0.55)'; c.lineWidth = 7; for (const q of [0.25, 0.75]) { c.beginPath(); c.moveTo(w * q, 0); c.lineTo(w * q, h); c.stroke(); }
    c.lineWidth = 9; c.beginPath(); c.moveTo(0, h * 0.2); c.lineTo(w, h * 0.2); c.stroke();
    c.lineWidth = 5; for (const q of [0.25, 0.75]) { c.beginPath(); c.moveTo(w * q, h * 0.42); c.lineTo(w * (q - 0.13), h * 0.2); c.moveTo(w * q, h * 0.42); c.lineTo(w * (q + 0.13), h * 0.2); c.stroke(); }
  });
}
export function buildFacade(x: Ctx): Path {
  const { st, add } = x, kit = new Kit();
  const path = new Path(st.map(s => s.b), [-700, -700]), bw = path.len / BAYS;
  // behind the closed gates: the dark of the concourse, seen from the street only; from the walk one looks out through the ironwork
  const darkOutM = sharedMat('fDarkOut', () => new THREE.MeshStandardMaterial({ color: 0x141a19, roughness: 1, side: THREE.FrontSide, shadowSide: THREE.DoubleSide }));
  const slotM = sharedMat('fSlot', () => new THREE.MeshStandardMaterial({ color: 0x070908, roughness: 1, envMapIntensity: 0.2, side: THREE.DoubleSide })); // the dark slot over the filled bays, 2007
  // The dark behind the open level is drawn for the street only: from the seats the back of the stand is open, and daylight comes in
  // under the mezzanine over the last rows (1997, 2012 and 2025 photographs of the grandstand).
  const backM = sharedMat('fBack', () => new THREE.MeshStandardMaterial({ color: 0x141a19, roughness: 1 }));
  // 1923-59: the depth of the stand behind the open storey, dim and not black: light off the floor at the foot, the shade under the
  // seats at the top, a row of columns and the sloping beams. What stood there is not in any photograph; the shading is an assumption
  const deepM = sharedMat('fDeep', () => new THREE.MeshStandardMaterial({ map: deepTex(), roughness: 1 }));
  const paleBack = sharedMat('fBackPale', () => new THREE.MeshStandardMaterial({ color: 0xb9b5a9, roughness: 1 }));
  const darkM = sharedMat('fDark', () => new THREE.MeshStandardMaterial({ color: 0x141a19, roughness: 1, side: THREE.DoubleSide }));
  const slabM = sharedMat('fSlab', () => new THREE.MeshStandardMaterial({ color: 0x8f8b80, map: T.concreteDetail('#e8e6df', 'fs'), roughness: 0.95, side: THREE.DoubleSide }));
  const lit = (key: string, map: THREE.Texture) => sharedMat('fTex' + key, () => mat({ map, roughness: 0.88 }));
  const colW = 1.5, inner = bw - colW;
  /** Free quad through four points given as [station, out, height]; texture runs along the first edge. */
  const quad = (pts: [number, number, number][], m: THREE.Material, uv: number[] = [0, 0, 1, 0, 1, 1, 0, 1]) => {
    const g = new THREE.BufferGeometry(), v = pts.map(q => path.pos(q[0], q[1], q[2]));
    g.setAttribute('position', new THREE.Float32BufferAttribute(v.flatMap(q => [q.x, q.y, q.z]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(pts.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); kit.raw(g, m);
  };
  // The 2015-17 rebuild went round the stand in phases. By August 2016 the west side and the whole corner are finished at
  // street level, the marquee rehung over new stucco, tile and gates (research/img/exterior/2017_grandstand_exterior_2326.jpg
  // and 2017_marquee_grandstand_IMG_2339.jpg, both August 2016; 2016_marquee_1022.jpg, October). The "south facade" is
  // the third phase, November 2016 to April 2017 (Wikipedia, research/catalog/facade-new.md 12), so in 2016 the Addison
  // straight is drawn as it stood in 2015. No 2016 photograph of the Addison straight was found: an assumption.
  const phases: [number, number, number][] = x.year === 2016 ? [[2016, 0, CORNER_END], [2015, CORNER_END + 1, BAYS - 1]] : [[x.year, 0, BAYS - 1]];
  for (const [year, k0, k1] of phases) {
    const era = facadeEra(year), L = lookOf(era, year), pierW = era === 'r' ? 3.4 : 2.2, foot = era === 'r' ? -0.6 : 0; // the plaza's paving lies about 0.45 ft under the sidewalk
    const steelAll = kitSteel(L.steel), stuccoM = era === 'r' ? stucco16(L.stucco) : concreteMat(L.stucco, 0.9);
    const hex = '#' + L.steel.toString(16).padStart(6, '0');
    const railAll = alphaMat('fMeshRail' + hex, meshRailTex(hex), { roughness: 0.6, metalness: 0.3 });
    // 1938-59, west side: the frame and rails cream and an orange-red band on the floor beam at the mezzanine line, over
    // the red-brown base wall (c.1953-57 colour slide, research/img/p2/facade-old/1950s_west_side_colour_tracks.jpg). The
    // band scales to about 24 ft, about 15 ft over the top of the base, so it goes on the 25 ft floor line as on the corner
    // (not at 10 ft). The corner and Addison keep the darker frame: the slide does not show them.
    const westG = (k: number) => era === 'g' && k <= WEST_END;
    const creamSteel = steelMat(0xe6ddc4), railCream = alphaMat('fMeshRail#e6ddc4', meshRailTex('#e6ddc4'), { roughness: 0.6, metalness: 0.3 }), bandG = steelMat(0xb8442e), eaveG = steelMat(0x33362f), beamG = steelMat(0x3a4a44);
    // the floor beam is dark against the pale columns in the 1939 snapshot (1939_marquee_corner_52358841455.jpg) and cannot be made out
    // against the dark in 1951; on the west side it is pale in 1951 and red in the slide, so the red starts with the slide, 1953
    // the west base wall: pale and weathered in the 1951 aerial, red-brown in the slide, so it changes with the beam in 1953; held back to 1927
    const paleBase = (era === 'c' || era === 'g') && year < 1953;
    const floorG = (k: number) => westG(k) ? year >= 1953 ? bandG : creamSteel : era === 'g' ? beamG : null;
    const brickM = sharedMat('fBrickBand', () => mat({ map: brickBond('facadeBand', { lo: '#8a4632', hi: '#b06a4c', mortar: '#c9bfb0', bond: 'running', dark: 0.06 }), normalMap: brickBondNormal('running'), roughness: 0.92 }));
    const ironM = alphaMat('fIron' + era, ironTex(era === 'r' ? '#2c5c42' : '#2f5544', era === 'r' ? 'gate3' : era === 'o' ? 'picket' : 'bars'), { roughness: 0.6, metalness: 0.15, depthWrite: true, transparent: false, alphaTest: 0.5 });

    // the canopies' and awnings' tile is a stronger orange than the band's and the caps' (June 2022 aerial, enlarged; the 2024 ground
    // photograph 8506 has 164, 96, 88): this is between the two
    const roofTile = era === 'r' ? '#a85c42' : L.tile || '#b4502f', tileM = sharedMat('fTileRoof' + roofTile, () => mat({ map: T.tileTexture(roofTile), roughness: 0.8, side: THREE.DoubleSide }));
    const pipeM = steelMat(0xb7b4aa), ledgeM = sharedMat('fLedge', () => mat({ color: 0xb5aa94, roughness: 0.95 })), stuccoSlab = sharedMat('fRampStucco' + L.stucco, () => mat({ color: new THREE.Color(L.stucco), map: T.concreteDetail('#e8e6df', 'fs'), roughness: 0.95, side: THREE.DoubleSide }));
    const awnM = sharedMat('fAwning', () => mat({ color: 0x2b3a33, roughness: 0.8, side: THREE.DoubleSide }));
    const ledgeG = sharedMat('fLedge51', () => mat({ color: 0x8d8b83, map: T.concreteDetail('#e8e6df', 'fs'), roughness: 0.95, side: THREE.DoubleSide }));
    const pipes = era === 'c' || era === 'g', pipeRail = alphaMat('fPipeRail', T.railTexture('#e0dccf'), { roughness: 0.6 });
    const chainM = alphaMat('fChain', T.chainLinkTexture('#9aa29c', 0.9), { roughness: 0.5 });
    const beamText = (t: string) => sharedMat('fBeamTxt' + t, () => { const m = mat({ map: signTex('fBeam' + t, { w: t === 'Advance Tickets' ? 920 : (t.length > 14 ? 76 : 64) * Math.max(2, t.length), h: 96, lines: [], extra: (c, w, h) => { if (t === 'Advance Tickets') {
        // in the 2007 photograph the script runs about 10 ft along the beam, its letters widely spaced
        c.fillStyle = '#e3c253'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = `italic 700 ${Math.round(h * 0.8)}px Georgia, "Times New Roman", serif`;
        const w0 = c.measureText(t).width, sp = Math.max(0, (w * 0.9 - w0) / (t.length - 1)); (c as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = sp + 'px';
        c.fillText(t, (w - (w0 + sp * (t.length - 1))) / 2, h / 2 + 3); } else blockText(c, t, w / 2, h / 2, h * 0.62, { gap: 0.28, weight: 0.17, color: '#f2f0e8' }); } }), roughness: 0.8 }); m.transparent = true; m.alphaTest = 0.4; return m; });
    const cano = (k: number) => { if (k < k0 || k > k1) return 0; const q = bayOf(year, k); return q.hip ? 3.2 : q.canopy ?? 0; }; // depth of the lean-to

    // the street storey of 2016 on, west side and Addison: stucco piers on the column lines, clay-tile band and caps (facade2016.ts)
    const st16 = { kit, path, year, stucco: L.stucco, steel: L.steel, tile: L.tile };
    const ped = (k: number) => era === 'r' && k >= k0 && k <= k1 && (k <= 22 || k > 33) && /tix|recess|plain/.test(bayOf(year, k).ground), skirted = (k: number) => k >= k0 && k <= k1 && !!bayOf(year, k).skirt;
    const pierAt = (k: number, s: number) => {
      const cap = skirted(k - 1) || skirted(k); if (cap) pierCap16(st16, s); if (ped(k - 1) || ped(k)) pier16(st16, k, s, cap ? TILE0 + 0.06 : TILE1, true);
      return cap ? CAP1 - 0.1 : ped(k - 1) || ped(k) ? TILE1 : L.ground;
    };
    for (let k = k0; k <= k1; k++) {
      const s0 = bayLine(k) * bw, s1 = bayLine(k + 1) * bw, sm = (s0 + s1) / 2, b = bayOf(year, k), a = s0 + colW / 2, z = s1 - colW / 2, r16 = era === 'r' && (b.ground === 'tix' || b.ground === 'recess' || b.ground === 'plain');
      const steel = westG(k) ? creamSteel : steelAll, railM = westG(k) ? railCream : railAll, G = L.ground;
      // 1923-26, over the Sheffield entrance: a band of diagonal lattice grillwork between the posts above the pent roof
      // (October 1923 photograph research/img/p2/early/1923_sheffield-ticket-booths-bomb_wpbomb.png). The photograph cuts it
      // off at the top: 4.5 ft is an estimate. Pathy's "stucco and wrought iron grillwork" on every bay is not drawn, as no
      // photograph shows the rest of the street wall finished.
      if (era === 'o' && k >= 53) kit.wall(path, a, z, L.ground + 0.4, L.ground + 4.9, alphaMat('fLat23', latticeTex('#2f4a3a'), { depthWrite: true, transparent: false, alphaTest: 0.5 }), 0.1, [0, 0, (z - a) / 12.5, 1]);
      // ---- ground storey ----
      if (b.ground === 'gate' || b.ground === 'roll' || b.ground === 'open') {
        const g0 = s0 + pierW / 2, g1 = s1 - pierW / 2, gh = L.ground - 1.3;
        kit.box(path, s0, pierW, L.ground - foot, 1.7, foot, stuccoM, -1.3); if (k === k1 || bayOf(year, k + 1).ground !== b.ground) kit.box(path, s1, pierW, L.ground - foot, 1.7, foot, stuccoM, -1.3);
        kit.box(path, (g0 + g1) / 2, g1 - g0, L.ground - gh, 0.6, gh, L.band ? steelMat(L.band) : era === 'p' ? steel : stuccoM, -0.5);         // lintel, solid so it is there from the concourse too
        kit.slab(path, g0, g1, gh, -7, 0.1, slabM, false);
        // One bay stands open for the walk in, as the gates are on a game day (arrival.ts walkBay). Gate 3 since 2016 (November
        // 2025 corner photo, catalog/facade-new.md); the same bay's gate or coiling grille from 1960; before that one of the
        // open bays between the ticket booths. That this bay was the one in use, and the depth inside, are inferred.
        if (k === walkBay(year)) {
          kit.slab(path, g0, g1, 0.22, -10, 0.25, slabM);
          // 1923-59: the bay's two posts stand, and the turnstiles between them leave the middle of the three openings clear
          if (b.ground === 'open') for (const [q, a0, a1] of [[0.33, 0, 0.33], [0.67, 0.67, 1]]) {
            kit.box(path, g0 + (g1 - g0) * q, 0.35, gh, 0.35, 0, steel, -1.2);
            kit.wall(path, g0 + (g1 - g0) * a0, g0 + (g1 - g0) * a1, 0, 3.6, alphaMat('fTurn', ironTex(hex, 'turnstile'), { depthWrite: true, transparent: false, alphaTest: 0.5 }), -2.2, [0, 0, 1, 1]);
          }
          if (b.ground === 'gate') for (const side of [-1, 1]) {
            const jamb = side < 0 ? g0 : g1;
            kit.box(path, jamb, 0.55, gh, 8, 0, stuccoM, -8, 6);
            // Iron gate leaves folded back into the reveals.
            const post = jamb - side * 0.46;
            for (const y of [0.35, 3.4, gh-0.45]) kit.box(path, post, 0.18, 0.19, 6.8, y, steelAll, -7.3);
            for (let j = 0; j < 16; j++) {
              const w = j % 15 === 0 ? 0.22 : 0.08;
              kit.box(path, post, w, gh-0.45, w, 0.2, steelAll, -7.28+j*0.44);
            }
          }
        } else {
        kit.wall(path, g0, g1, 0, gh, darkOutM, -7);
        if (b.ground === 'gate') kit.wall(path, g0, g1, 0, gh, ironM, -0.9, era === 'r' ? [0, 0, 1, 1] : [0, 0, 2, 1]);
        else if (b.ground === 'roll' && era === 'p' && year >= 1990 && k >= 28 && k <= 32) {
          // Gate F, 1990-2015: six openings from Gate G round onto Addison - one open coiling grille about 16.5 ft wide in
          // each of three bays, then three about 9 ft across the next bay and a half, the last of them a solid slatted
          // shutter (2007 photograph research/img/p2/facade-old/2007_gateG_gateF_rollgrilles_highsm64239.jpg; catalog
          // facade-old.md 7.3). The grilles read near-black against the dark concourse.
          const grille = sharedMat('fCoil', () => mat({ map: coilGrilleTex(), roughness: 0.6, metalness: 0.4 }));
          const slats = sharedMat('fRoll', () => mat({ map: rollDoorTex('#59625f'), roughness: 0.6, metalness: 0.4 })), mid = (g0 + g1) / 2;
          const open = (p0: number, p1: number, m: THREE.Material, uv: [number, number, number, number]) => kit.wall(path, p0, p1, 0, gh, m, -0.6, uv);
          if (k <= 30) open(g0 + 0.3, g1 - 0.3, grille, [0, 0, (g1 - g0) / 1.5, gh]);
          else if (k === 31) { for (const [p0, p1] of [[g0, mid], [mid, g1]]) open(p0 + 0.3, p1 - 0.3, grille, [0, 0, (p1 - p0) / 1.5, gh]); kit.box(path, mid, 1.2, gh, 1.2, 0, stuccoM, -1.2); }
          else { open(g0 + 0.3, mid - 0.3, slats, [0, 0, 1, 1]); kit.box(path, mid, 1.2, gh, 1.2, 0, stuccoM, -1.2); kit.wall(path, mid, g1, 0, gh, stuccoM, 0.1); }
        }
        else if (b.ground === 'roll') { const half = (g1 - g0) / 2; for (const q of [0, 1]) kit.wall(path, g0 + q * half + 0.3, g0 + (q + 1) * half - 0.3, 0, gh, sharedMat('fRoll', () => mat({ map: rollDoorTex('#59625f'), roughness: 0.6, metalness: 0.4 })), -0.9); kit.box(path, sm, 0.6, gh, 0.9, 0, stuccoM, -1.1); }
        else { for (const q of [0.33, 0.67]) kit.box(path, g0 + (g1 - g0) * q, 0.35, gh, 0.35, 0, steel, -1.2); kit.wall(path, g0, g1, 0, 3.6, alphaMat('fTurn', ironTex(hex, 'turnstile'), { depthWrite: true, transparent: false, alphaTest: 0.5 }), -2.2, [0, 0, 3, 1]); }
        }
      } else {
        if (r16) streetWall16(st16, k, s0, s1, b.ground as 'tix' | 'recess' | 'plain', k >= 23 && k <= 33 ? G : TILE1 + 0.2, !!b.canopy);
        else kit.wall(path, a, z, 0, G, lit('G' + era + L.steel + b.ground + G + (b.tix ?? '') + paleBase, groundTex(era, L, b.ground, inner, G, b.tix, paleBase)), 0.02);
        kit.wall(path, z, a, 0, G, stuccoM, r16 ? -0.45 : -0.1); // its plain inside face, clear of the backs of the windows from 2016, or the wall is missing from the concourse
      }
      // Gate G, 1990-2015: a white picket gate about 3 ft wide between the last ticket bay and the first grille, a white G over it on
      // the beam (2007_clark_addison_overall_highsm64239.jpg)
      if (era === 'p' && year >= 1990 && k === 27) {
        kit.panel(path, z - 1.8, 3.4, 8, 0, darkOutM, 0.06); kit.panel(path, z - 1.8, 3, 7, 0.2, alphaMat('fGateG', ironTex('#dcdad2', 'picket'), { depthWrite: true, transparent: false, alphaTest: 0.5 }), 0.12);
        kit.panel(path, z - 1.8, 1.6, 1.15, L.ground - 1.25, beamText('G'), 0.25);
      }
      // ---- mezzanine ----
      if (L.mezz > L.ground) {
        const top = L.brick ? L.brick[0] : L.mezz;
                if (b.mezz === 'grille') {
          // the restoration's ornamental grille and the room behind it (grille2016.ts); a stucco wall under it where there is no tile band
          const lone = (n: number) => n < k0 || n > k1 || bayOf(year, n).mezz !== 'grille', foot = G + 2.6; if (!r16) kit.wall(path, a, z, G, foot, stuccoM, 0.02);
          kit.wall(path, z, a, G, foot, stuccoM, -0.1); grille16({ kit, path, year, k, s0, s1, steel: L.steel, m0: foot, top: L.brick![1], endL: lone(k - 1), endR: lone(k + 1) }); }
        else if (b.mezz === 'open' || b.mezz === 'chain') {
          kit.wall(path, s0, s1, L.ground, top, darkM, -9); kit.slab(path, s0, s1, L.ground + 0.4, -9, 0, slabM);
          if (era === 'c' || era === 'g') {
            // long flights with pale parapets, four bays up and four down, out of step with the storey above (1951: two pale lines
            // crossing slowly along Addison); lengths by eye
            const lift = (q: number) => { const m = (q + 4) % 8; return L.ground + 1.6 + (top - L.ground - 6.6) * (m < 4 ? m / 4 : 2 - m / 4); }, e0 = lift(k), e1 = lift(k + 1), n = bw / 8;
            quad([[s0, -6, e0 - 0.9], [s1, -6, e1 - 0.9], [s1, -6, e1 + 3], [s0, -6, e0 + 3]], stuccoSlab, [0, 0, n, 0, n, 0.5, 0, 0.5]); quad([[s0, -6, e0 - 0.9], [s1, -6, e1 - 0.9], [s1, -9, e1 - 0.9], [s0, -9, e0 - 0.9]], slabM);
          } else {
          const r0 = (L.ground + top) / 2 + (k % 2 ? 2.5 : -2.5), r1 = (L.ground + top) / 2 + (k % 2 ? -2.5 : 2.5);
          quad([[s0, -6, r0], [s1, -6, r1], [s1, -6, r1 - 0.9], [s0, -6, r0 - 0.9]], slabM); quad([[s0, -6, r0 - 0.9], [s1, -6, r1 - 0.9], [s1, -9, r1 - 0.9], [s0, -9, r0 - 0.9]], slabM); // the ramp's edge and its underside, back to the wall
          }
          if (b.mezz === 'chain') kit.wall(path, a, z, L.ground, top, chainM, 0, [0, 0, inner / 1.5, (top - L.ground) / 1.5]); else if (!b.ledge) kit.wall(path, a, z, L.ground + 0.4, L.ground + 4.2, railM, 0, [0, 0, 3, 1]);
        }
        else if (era === 'r' && b.mezz === 'three') { sashWall16(st16, s0, s1, TILE1 + 0.2, top); kit.wall(path, z, a, L.ground, top, stuccoM, -0.4); }
        else { kit.wall(path, a, z, L.ground, top, lit('M' + era + L.steel + b.mezz, mezzTex(era, L, inner, top - L.ground, b.mezz)), 0.02); kit.wall(path, z, a, L.ground, top, stuccoM, -0.1); }
        if (L.brick && b.mezz !== 'grille') kit.wall(path, a, z, L.brick[0], L.brick[1], k < 21 ? steel : brickM, 0.02, [s0 / 8, L.brick[0] / 8, s1 / 8, L.brick[1] / 8]);
      } else if (b.mezz === 'win') {
        // 1923-26 office block between the floor beams at 11-12 ft and 27-28 ft (January 1923 photograph)
        kit.wall(path, a, z, L.ground + 1, 27, lit('M' + era + L.steel + 'win', mezzTex(era, L, inner, 27 - L.ground - 1, 'win')), 0.02);
        kit.box(path, sm, bw, 1, 0.9, 27, steel, -0.2);
      }
      // ---- tile canopies, tile skirt, awnings ----
      /** a clay-tile pent roof d ft deep with its eave at y0, hipped at either end by h0 / h1 ft */
      const pent = (d: number, y0: number, pitch: number, h0: number, h1: number) => {
        const y1 = y0 + d * pitch, n = Math.round(bw / 4);
        quad([[s0, d, y0], [s1, d, y0], [s1 - h1, 0, y1], [s0 + h0, 0, y1]], tileM, [0, 0, n, 0, n, 1, 0, 1]);
        if (h0) quad([[s0, 0, y0], [s0, d, y0], [s0 + h0, 0, y1]], tileM, [0, 0, 1, 0, 0.5, 1]);
        if (h1) quad([[s1, d, y0], [s1, 0, y0], [s1 - h1, 0, y1]], tileM, [0, 0, 1, 0, 0.5, 1]);
        quad([[s0, d, y0 - 0.8], [s1, d, y0 - 0.8], [s1, d, y0], [s0, d, y0]], stuccoM); quad([[s0, 0, y0 - 0.8], [s1, 0, y0 - 0.8], [s1, d, y0 - 0.8], [s0, d, y0 - 0.8]], stuccoM);
        if (h0) quad([[s0, 0, y0 - 0.8], [s0, d, y0 - 0.8], [s0, d, y0], [s0, 0, y0]], stuccoM); if (h1) quad([[s1, 0, y0 - 0.8], [s1, d, y0 - 0.8], [s1, d, y0], [s1, 0, y0]], stuccoM);
      };
      if (b.canopy) {
        // over a Gate 3 opening a separate hipped canopy steps forward and down in front of the continuous lean-to, its
        // fascia at the top of the gates (November 2025 photograph research/img/p2/facade-new/2025_marquee-corner-front_nov25.jpg)
        const lean = cano(k);
        pent(lean, L.ground + 0.3, 0.5, cano(k - 1) < lean ? lean * 0.9 : 0, cano(k + 1) < lean ? lean * 0.9 : 0);
        if (b.hip) pent(b.canopy, L.ground - 0.5, 0.4, b.canopy * 0.9, b.canopy * 0.9);
      }
      if (b.skirt) tileBand16(st16, s0, s1);
      if (b.ledge) { const back = b.mezz === 'open' ? -3 : 0.05, lip = 1; quad([[s0, lip, L.ground], [s1, lip, L.ground], [s1, back, L.ground + 2.4], [s0, back, L.ground + 2.4]], ledgeG, [0, 0, bw / 8, 0, bw / 8, 0.5, 0, 0.5]); quad([[s0, 0, L.ground - 0.1], [s1, 0, L.ground - 0.1], [s1, lip, L.ground], [s0, lip, L.ground]], ledgeG); }
      if (era === 'r' && k <= 23) fittings16(st16, k, s0, s1, (L.brick?.[1] ?? 0) + 6.2, L.open);
      if (b.awning) quad([[s0, 5, L.ground - 0.6], [s1, 5, L.ground - 0.6], [s1, 0, L.ground + 1.8], [s0, 0, L.ground + 1.8]], L.tile && !(k >= 47 && k <= 49) ? tileM : awnM, [0, 0, 5, 0, 5, 1, 0, 1]);
      if (b.beam) kit.panel(path, sm, b.beam === 'Advance Tickets' ? 11 : b.beam.length > 14 ? b.beam.length * 0.95 : Math.min(inner - 2, b.beam.length * 0.95 + 0.6), 1.15, L.ground - 1.25, beamText(b.beam), b.beam.length > 14 && b.beam !== 'Advance Tickets' ? 0.5 : 0.25);
      // ---- upper band: the ramps and concourse behind ----
      const top0 = L.brick ? L.brick[0] : L.mezz, u0 = L.brick ? L.brick[1] : L.mezz, beam = era === 'o' ? 1 : 2.2;
      // the restoration's west side: the pale edge of the floor slab over a deep green beam (2024 photograph 8503, listed in facade2016.ts)
      if (era === 'r' && k < 21) { kit.box(path, sm, bw, 1.85, 0.9, u0 - 0.85, steel, -0.2); kit.box(path, sm, bw, 1.2, 0.75, u0 + 1, steel, -0.2);
        kit.wall(path, s0 + 0.7, s1 - 0.7, u0 - 0.83, u0 - 0.61, alphaMat('fRivet', rivetTex(), { roughness: 0.5 }), 0.715, [0, 0, (bw - 1.4) / 3.6, 1]); } // rivets about 5 in apart along its foot (2024, 8506)
      else kit.box(path, sm, bw, beam, 0.9, u0, floorG(k) ?? steel, -0.2);
      // a pale ledge on the beam, and a wider one like a shelf over the ground-storey beam round the corner (2007 photograph)
      if (era === 'p') { kit.box(path, sm, bw, 0.3, 1.15, u0 + beam, ledgeM, -0.2); if (k >= 22 && k <= 34) kit.box(path, sm, bw + 0.1, 0.3, 2.4, L.ground, ledgeM, -0.1); }
      if (b.upper === 'panel') { kit.wall(path, a, z, u0 + beam, L.open - 4, b.mezz === 'precast' ? lit('M' + era + 'precast', mezzTex(era, L, inner, top0 - L.ground, 'precast')) : b.mezz === 'win' ? stuccoM : lit('precast', precastTex()), 0.02); kit.wall(path, s0, s1, u0, L.open, era === 'p' && b.mezz === 'win' ? slotM : darkM, era === 'p' && b.mezz === 'win' ? -2.4 : -5); kit.slab(path, s0, s1, u0 + beam, -5, 0, slabM); kit.slab(path, s0, s1, L.open, -5, 0, slabM, false); if (era !== 'p' || b.mezz !== 'win') kit.wall(path, a, z, L.open - 4, L.open, chainM, 0, [0, 0, inner / 1.5, 4 / 1.5]); if (era === 'p') kit.box(path, sm, 0.2, 4, 0.2, L.open - 4, pipeM, 0); }
      else if (b.upper === 'solid') { kit.wall(path, a, z, u0 + beam, L.open, lit('infill', infillTex(L.stucco)), 0.02); kit.wall(path, z, a, u0 + beam, L.open, stuccoM, -0.1); }
      else {
        if (era === 'r') openLevel16(st16, k, s0, s1, u0 + beam, L.open, k < 21 || k > 29, railM);
        else { kit.wall(path, s0, s1, u0, L.open, westG(k) ? paleBack : year < 1960 ? deepM : backM, -9); // pale behind the west side's frame, whose shadows cross it in the 1951 aerial
           kit.slab(path, s0, s1, u0 + beam, -9, 0, slabM); kit.slab(path, s0, s1, L.open, -9, 0, slabM, false); }
        // Round the corner since 2016 there is no ramp in view: a deep girder and a green main under the ceiling, and pale braces
        // running down and back from the column heads (2019 and November 2025 photographs, above).
        if (era === 'r' && k >= 21 && k <= 29) {
          kit.box(path, sm, bw, 1.5, 0.8, L.open - 2.6, steel, -4.5); kit.box(path, sm, bw, 0.7, 0.7, L.open - 1.9, steel, -2);
          const br = steelMat(0xb9b3a2); quad([[s0 - 0.35, -2.5, L.open - 0.5], [s0 + 0.35, -2.5, L.open - 0.5], [s0 + 0.35, -8.8, u0 + beam + 3], [s0 - 0.35, -8.8, u0 + beam + 3]], br); quad([[s0, -2.5, L.open - 0.5], [s0, -2.5, L.open - 1.4], [s0, -8.8, u0 + beam + 2.1], [s0, -8.8, u0 + beam + 3]], br);
        } else if (era !== 'r') {
          // the ramps behind: long flights climbing four bays one way and four back, each with its rail (the lengths are an estimate from
          // the 1951 and 2024 photographs, which show long even slopes)
          const lo = u0 + beam + 1.2, hi = L.open - 4.2, up = (q: number) => { const m = (((era === 'p' ? q - 2 : q) % 8) + 8) % 8; // 1960-2015: the flight that shows right of the marquee falls eastward over bays 30-33 (2007)
            return lo + (hi - lo) * (m < 4 ? m / 4 : 2 - m / 4); }, r0 = up(k), r1 = up(k + 1);
          quad([[s0, -5.6, r0 - 0.9], [s1, -5.6, r1 - 0.9], [s1, -5.6, r1], [s0, -5.6, r0]], slabM); quad([[s0, -5.6, r0 - 0.9], [s1, -5.6, r1 - 0.9], [s1, -9, r1 - 0.9], [s0, -9, r0 - 0.9]], slabM);
          // 1960-2015 the ramps have solid stucco parapets, closed to the floor on the flight right of the marquee (2007 photograph); rails otherwise
          if (era === 'p') { const f = k >= 30 && k <= 33 ? [u0 + beam, u0 + beam] : [r0, r1], n = bw / 8; quad([[s0, -5.55, f[0]], [s1, -5.55, f[1]], [s1, -5.55, r1 + 3.4], [s0, -5.55, r0 + 3.4]], stuccoSlab, [0, 0, n, 0, n, 0.5, 0, 0.5]); }
          // pale solid parapets too in 1951, seen between the columns of all three sides
          else if (era === 'g') { const n = bw / 8; quad([[s0, -5.55, r0], [s1, -5.55, r1], [s1, -5.55, r1 + 3.2], [s0, -5.55, r0 + 3.2]], stuccoSlab, [0, 0, n, 0, n, 0.5, 0, 0.5]); }
          else quad([[s0, -5.6, r0], [s1, -5.6, r1], [s1, -5.6, r1 + 3.6], [s0, -5.6, r0 + 3.6]], railM, [0, 0, 3, 0, 3, 1, 0, 1]);
        }
        if (b.upper === 'chain' || b.upper === 'sheet') {
          // wire screens in a pale pipe frame: a post in the middle of the bay and three rails (2006 and 2007 photographs)
          const y0 = u0 + beam, H = L.open - y0;
          kit.wall(path, a, z, y0, L.open, chainM, 0, [0, 0, inner / 1.5, H / 1.5]);
          kit.box(path, sm, 0.2, H, 0.2, y0, pipeM, 0); for (const q of [0.22, 0.47, 0.73]) kit.box(path, sm, inner, 0.14, 0.14, y0 + H * q, pipeM, 0.02);
          if (b.upper === 'sheet') kit.wall(path, a, z, y0 + H * 0.3, L.open - 0.6, sharedMat('fSheeting', () => mat({ color: 0xc9ccd0, roughness: 0.7, transparent: true, opacity: 0.75, side: THREE.DoubleSide })), -0.6);
        }
        // 1927-59 a plain pipe rail, four posts to a bay, the people behind it in full view (September 1939 snapshot; hardly to be seen in the 1951 aerial)
        else kit.wall(path, a, z, u0 + beam, u0 + beam + (pipes ? 3.4 : 4), pipes ? pipeRail : railM, 0, [0, 0, pipes ? 4 : 3, 1]);
        // the dark board across the bay beside the marquee, CINN. over CUBS at its left end (1939 snapshot; gone in the 1951 aerial). The years
        // 1938 and 1940-50 are an assumption, and the board is left blank in them
        if (k === 29 && year >= 1938 && year <= 1950) kit.wall(path, a, z, u0 + beam - 0.2, u0 + beam + 4.3, sharedMat('fTeams39' + (year === 1939), () => mat({ map: signTex('fTeams39' + (year === 1939), { w: 1024, h: 256, bg: '#22302c', lines: [], extra: (c, _w, h) => { if (year !== 1939) return; c.fillStyle = '#efece0'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '700 74px Arial, Helvetica, sans-serif'; c.fillText('CINN.', 14, h * 0.3); c.fillText('CUBS', 14, h * 0.7); } }), roughness: 0.8, side: THREE.DoubleSide })), 0.25);
      }
      // ---- top band ----
      // 2016-18 the bare diamond-lattice truss, cream, with the roof structure dark behind it (August and October 2016,
      // 2017 and 2018 photographs: research/img/exterior/2017_grandstand_exterior_2326.jpg, 2016_marquee_1022.jpg,
      // research/img/p2/facade-new/2017_west-tickets-grilles_185032.jpg, 2018_west-from-plaza-lawn_43344192702.jpg). Cream
      // panels in green frames on the corner in 2019 (2019_marquee-corner-from-clark_47996783347.jpg) and on the west side
      // by 2024; the west side is given them from 2019 too (not photographed between 2018 and 2024: an assumption)
      if (era === 'r' && year <= 2018) { kit.wall(path, s0, s1, L.open, L.top, darkM, -3); kit.slab(path, s0, s1, L.open + 0.05, -3, 0, darkM); /* seen from above between the bars */ kit.wall(path, s0, s1, L.open + 0.2, L.top, alphaMat('fLatF', latticeTex('#e4dcc4'), { depthWrite: true, transparent: false, alphaTest: 0.5 }), 0.05); }
      else {
        kit.wall(path, s0, s1, L.open, L.top, lit('F' + era, fasciaTex(era, L)), 0.05);
        // the frame stands proud of the panels: a stepped cornice along the top, a beam along the bottom (2019, November 2025)
        // 1927-2015: one white panel to a bay, straight between the columns, a heavy steel cornice over it and a beam under it (1939 and
        // 2007 photographs)
        if (era === 'p' || era === 'g' || era === 'c') { kit.box(path, sm, bw + 0.3, 1.1, 1.5, L.top - 0.5, era === 'g' ? eaveG : steel, -0.1); kit.box(path, sm, bw + 0.2, 0.9, 0.75, L.open - 0.1, steel, -0.1); }
        if (era === 'r') { kit.box(path, sm, bw + 0.3, 0.55, 1.3, L.top - 0.1, steel, -0.1); kit.box(path, sm, bw + 0.2, 0.35, 0.8, L.top - 0.45, steel, -0.1); kit.box(path, sm, bw + 0.2, 0.9, 0.7, L.open - 0.1, steel, -0.1); }
      }
      // ---- column on the bay line ----
      const cy0 = era === 'r' ? pierAt(k, s0) : 0;
      kit.box(path, s0, colW, L.top - cy0, era === 'r' ? 0.85 : 1.1, cy0, steel, -0.1);
      // round the curve the columns stop at the canopies and the stucco wall runs on unbroken to the sidewalk (2017 photographs)
      if (era === 'r' && !(ped(k - 1) || ped(k)) && b.ground !== 'gate' && b.ground !== 'roll' && b.ground !== 'open') kit.box(path, s0, colW + 0.1, cy0 - foot, 0.5, foot, stuccoM, -0.4);
      if (era === 'r') splice16(st16, s0, L.brick![1] - 1.2);
      if (k === k1 && era === 'r') { const y = pierAt(k + 1, s1); kit.box(path, s1, colW, L.top - y, 0.85, y, steel, -0.1); }
      else if (k === k1) kit.box(path, s1, colW, L.top, 1.1, 0, steel, -0.1);
      // ---- signs and fittings ----
      if (b.sign) {
        if (era === 'r') kit.panel(path, sm, 2.8, 3.5, L.ground + 3.4, lit('sign' + b.sign, gateSignTex(era, b.sign)), 0.3);
        else kit.panel(path, sm, 5, 1.9, L.ground + 0.3, lit('signP' + b.sign, gateSignTex(era, b.sign)), 0.3);
      }
      if (b.lamp) { const globe = new THREE.SphereGeometry(0.75, 10, 8); kit.put(path, s0, globe, sharedMat('fGlobe', () => nightGlow(mat({ color: 0xf4f1e4, roughness: 0.3, emissive: 0xfff0d0, emissiveIntensity: 0.2 }), 0.2, 2.6)), 2.2, 24.1); const armM = steelMat(0x1b1d1c); kit.box(path, s0, 0.16, 0.16, 1.9, 22.3, armM, 0.8); kit.box(path, s0, 0.3, 1.2, 0.3, 22.2, armM, 2.05); kit.box(path, s0, 0.35, 1.6, 0.3, 21.4, armM, 1); }
      // a small floodlight under the beam in the middle of each windowed bay (2007 photograph)
      if (era === 'p' && b.mezz === 'win') { const cup = new THREE.ConeGeometry(0.42, 0.7, 10); kit.put(path, sm, cup, ledgeM, 1.3, 23.9); kit.box(path, sm, 0.12, 0.12, 1.4, 24.3, ledgeM, 0); }
      for (let q = 0; q < (b.booth ?? 0); q++) { // small hip-roofed ticket booth standing on the sidewalk (1923-1958): about 9 ft wide, 6 ft deep, two windows
        const c = b.booth === 1 ? sm : s0 + bw * (q ? 0.74 : 0.26);
        kit.box(path, c, 8.6, 8.4, 6, 0, stuccoM, 0.2); for (const dx of [-1.9, 1.9]) kit.panel(path, c + dx, 2.2, 2.4, 4, sharedMat('fBoothWin', () => mat({ color: 0x232b2e, roughness: 0.4 })), 6.25);
        const roof = new THREE.ConeGeometry(6.4, 2.6, 4); roof.rotateY(Math.PI / 4); kit.put(path, c, roof, tileM, 3.2, 9.7);
      }
    }
  }
  // 2014, the park's hundredth season: a tall blue wrap in each of four bays either side of the marquee's bay, a red numeral
  // outlined in white on each, "1914" on the Clark side ending at the bay beside the marquee and "2014" beginning on the Addison
  // side beyond it; each runs from the top of the ground storey to under the cornice, the mezzanine beam across it
  // (research/img/p2/facade-old/2014_marquee_wraps_wide_14503890848.jpg and 2014_marquee_100years_14667520656.jpg; bays 23-26
  // and 29-32 read off the wide photograph, where the G beam and the windowed bay sit under the sign)
  if (x.year === 2014) {
    const lo = 11, m0 = 24.6, m1 = 25.6, hi = 46.8, H = hi - lo;
    ([[23, '1'], [24, '9'], [25, '1'], [26, '4'], [29, '2'], [30, '0'], [31, '1'], [32, '4']] as [number, string][]).forEach(([k, d]) => {
      const m = lit('wrap' + d, wrap2014Tex(d)), s = bayLine(k + 0.5) * bw;
      kit.panel(path, s, inner - 0.3, m0 - lo, lo, m, 1.2, [0, 0, 1, (m0 - lo) / H]);
      kit.panel(path, s, inner - 0.3, hi - m1, m1, m, 1.2, [0, (m1 - lo) / H, 1, 1]);
    });
  }
  // wayfinding boards on the corner: first photographed in 2019 (research/img/p2/facade-new/2019_marquee-corner-from-clark_
  // 47996783347.jpg); none in the August 2016 photographs, and 2017-18 are held in that state (an assumption)
  if (x.year >= 2019) { kit.panel(path, bayLine(30.5) * bw, 13.5, 2.77, 29.4, lit('way12', wayTex('GATES 1&2', 'ADDISON & SHEFFIELD', true)), 0.25); kit.panel(path, bayLine(25.5) * bw, 13.5, 2.77, 29.4, lit('way45', wayTex('GATES 4&5', 'WAVELAND AVENUE', false)), 0.25); }
  { const hex = '#' + STEEL16.toString(16); buildWestDeck(kit, path, bw, x.year, alphaMat('fMeshRail' + hex, meshRailTex(hex), { roughness: 0.6, metalness: 0.3 }), kitSteel(STEEL16)); }
  kit.build((g, m) => add('facade', g, m), mergeGeometries);
  { const pw = new Kit(); buildPlazaWest(pw, path, bw, x.year); pw.build((g, m) => add('gallagher', g, m), mergeGeometries); }
  return path;
}
