import { SURVEY } from '../data/survey';
import { boardAt, CLOCKS, gallagherOffice, railGlass, type OfficeSign } from './office';
import { MIRROR, modernMat, PANE, SKIN } from './modern';
import { AC_ARM, AC_ARM_TOP, AC_FOOT, AC_POD, AC_TOP, AC_UP, addisonClark, sportsbook, steelFrame, type Kit } from './blocks';
import { hotelZachary } from './zachary';
import { plazaPeople, plazaThings } from './plaza';
import { BANKS, COLUMNS, plazaGround } from './plazaGround';
import { Clump, PLANT, PLANT_SHEET, drawPlants, plantCards, plantMat } from './planting';
import { roofKit } from './roofs';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { P2, dist, hash, pointInPoly, smooth } from './geom';
import { painted, renew } from './canvas';
import { FEATURES } from '../data/features';
import { WAVELAND_FROM, WAVELAND_ROOFS, waveland } from './waveland';
import * as CT from './contextTextures';
import { GB, Place, LAMP_HEAD, LampKind, instances, lampGeo, poleGeo, wagonGeo } from './props';
import { season, treeMeshes } from './trees';
import { roadPaint, wear, wearMat } from './streetwear';
import { lampBanners, verge } from './streetFurniture';
import { OPEN, WALL, Walls, houseMat, layout, type Plan } from './houses';
import { CAR_LEN, carColors, fleet, parkedCars } from './cars';
import { viewer } from './humans';
import { lampGlows, nightGlow } from './daylight';
import { statue } from './bleacherStreet';
import type { Man } from './bronze';
import { Crowd } from './seating';
import { streetWallLength, twoFaced, viewAt, viewSpots } from './park';
import { bayLine } from './facade';
import { LAWN_FROM, LAWN_POLES, LAWN_TO, LAWN_TREES, addisonLawn } from './addisonLawn';
import { PLATE_GRID, TURN1, wing1 } from './earlyPlan';
import { walkFor } from './arrival';
import { streetVendors } from './streetVendors';
import { Path, clipLine, joinLines, joinTracks, trains } from './city';
import { StreetIn, Traffic, TransitSpec, buildTraffic } from './traffic';
import { cubsRoundel } from './textures';
import { registerCache } from './cache';

/** Chicago's grid in field coordinates: unit vectors for grid east and grid north. */
const GE: P2 = [0.9964, -0.0842], GN: P2 = [0.0842, 0.9964];
/** Field point to grid (feet east, feet north of home plate) and back. */
const toGrid = (p: P2): P2 => [p[0] * GE[0] + p[1] * GE[1], p[0] * GN[0] + p[1] * GN[1]];
const fromGrid = (e: number, n: number): P2 => [e * GE[0] + n * GN[0], e * GE[1] + n * GN[1]];
const ANG_E = Math.atan2(GE[1], GE[0]), ANG_N = Math.atan2(GN[1], GN[0]);
const LITE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
/** Rectangle on the street grid: (u,v) is its south-west corner, w runs east, d runs north. */
const gridRect = (u: number, v: number, w: number, d: number): P2[] => [
  [u, v], [u + GE[0] * w, v + GE[1] * w], [u + GE[0] * w + GN[0] * d, v + GE[1] * w + GN[1] * d], [u + GN[0] * d, v + GN[1] * d],
];
const gridBox = (e0: number, n0: number, e1: number, n1: number): P2[] => [fromGrid(e0, n0), fromGrid(e1, n0), fromGrid(e1, n1), fromGrid(e0, n1)];

/** Rectangle given by a grid-east and grid-north range. */
const G = (e0: number, n0: number, e1: number, n1: number): P2[] => gridBox(e0, n0, e1, n1);
/** Rectangle centred on a grid point, `w` long along a bearing (degrees east of grid north) and `d` deep. */
const rotBox = (e: number, n: number, w: number, d: number, bearing: number): P2[] => {
  const a = bearing * Math.PI / 180, ax = [Math.sin(a) * w / 2, Math.cos(a) * w / 2], bx = [Math.cos(a) * d / 2, -Math.sin(a) * d / 2];
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => fromGrid(e + ax[0] * i + bx[0] * j, n + ax[1] * i + bx[1] * j));
};
/** Clark Street's centre line in grid feet (east for a given north), and the bearing of the street. */
const clarkE = (n: number) => (n < -122 ? -194 - (n + 254) * 77 / 132 : -271 - (n + 122) * 301 / 529);
const CLARK_BEARING = -29.6;

/** First year each present-day building is drawn, where a photograph or a document gave a date (research/neighborhood.md).
 *  Dates marked ~ are bracketed by photographs only: the building is absent in the earlier one and present in the later. */
const BUILT: Record<number, number> = {
  1265761908: 1923, // caretaker's house
  210328543: 1915, // Engine Co. 78 firehouse
  31136054: 1941, // tavern on the Waveland/Sheffield corner (a stand before that)
  158622288: 1999, // 1050 W Waveland: frame house in the 1951 aerial, rooftop building "dates to 1999"
  210328647: 1996, // 1048 W Waveland: datestone "1996" (2006 photograph); a frame house before
  210328639: 2005, // 1044 W Waveland, purpose-built rooftop building (1999-2010)
  210328617: 1999, // 1038 W Waveland: datestone "1999" (2006 photograph); a gabled frame house in 1978
  210329869: 2006, 210329839: 2006, // ~ 3617-3621 N Sheffield: a parking lot in the c.2002 orthophoto
  210331426: 2010, // ~ corner of Addison and Sheffield: the cream three-storey building stands in June 2010 (research/img/p2/flickr/5023378415.jpg), an older one in 2002
  1079724658: 2020, 1019650755: 2020, // ~ large recent blocks west of Clark; the 2002 orthophoto and a c.2010 aerial show small older buildings there
  1002191518: 2012, // ~ stands in what the c.2002 orthophoto shows as an open parking lot
  424621447: 2018, 445947686: 2019, // Addison & Clark: still sheathed on 13 Jul 2018 (research/img/p2/clark/42488204465.jpg)
  445947685: 1914, 1265638381: 2023, 210331414: 1900,
};
/** 3701 N Kenmore, the house at the corner of Waveland with the painted roof ("the Budweiser roof"). */
const W2_ID = 210329979;
/** 3701 N Kenmore's siding from 2006: a light greige, measured against the white trim in the 2006-08 Waveland photographs
 *  (research/img/p2/outfield/ov_957133331.jpg, overcast: about 85% of the trim's brightness and warmer) and against the white
 *  roof next door in the 2022 aerial (public/photos/aerial-from-center-field-2022.jpg: about 90%, more neutral). */
const W2_SIDING = 0xd4ccbe;
const SKIP = new Set([1161285297, 210328756]); // mapped as building=no; a surface parking lot mapped as a building
/** Storey counts read from photographs where the map has none, or where the map's count is not what the photographs show. */
const STOREYS: Record<number, number> = {
  // 1038, 1044, 1048 and 1050 W Waveland (W4, W6, W7, W8): four storeys in the June 2006 photographs (research/img/p2/
  // outfield/ov_169954834.jpg, ov_169955121.jpg) and in 2017 (ov_34097114982.jpg); the map gives three
  // since set, with 1040-42 and 1032-34 (W5, W3), to the heights measured in the 2012 and 2025 photographs (research/catalog/
  // outfield.md, "Waveland row measured"): parapets at 48.6, 45.8, 45.3, 47.4, 46.5 and 44.5 ft; how many floors that holds is in LEVELS
  210328617: 3.67, 210328639: 3.43, 210328647: 3.38, 158622288: 3.57,
  // 3639, 3637 and 3621-25 N Sheffield (S5, S6, S10): their roof lines read off the May 1970 photograph (public/photos/cubs-reds-1970.jpg,
  // camera fitted to the bases and the pole): 42, 39 and 42 ft to the top of the front, good to about 2 ft
  210329929: 3.19, 210329920: 2.93, 210329877: 3.2,
  210331425: 3, // The Dugout, 950 W Addison: three storeys under its gable (2016 photograph research/img/p2/flickr/23967798635.jpg)
  210328663: 3 /* 1065 W Addison: three storeys in the 2010 and 2016 photographs (research/catalog/bars.md) */, 210329839: 3, 210329869: 3, 31136054: 2, 826048746: 3.557, 210328599: 3, 445947685: 1, 1058679140: 3.38, 1058679139: 3.38, 210329979: 2.4, 210331426: 3, 210329942: 1.7, 210329956: 2.3 };
/** Floors drawn where the measured height does not round to them. The last two are the bays of 1040-42 W Waveland, drawn by themselves. */
const LEVELS: Record<number, number> = { 210328647: 4, 210328639: 3, 826048746: 3, 8260487461: 3, 8260487462: 3 };
/** What individual buildings look like in the photographs: face material, roof form. */
const LOOK: Record<number, { style?: Style; face?: 'red' | 'brown' | 'stone' | 'buff'; hip?: boolean; gable?: boolean }> = {
  210328663: { style: 'shop', face: 'brown' }, // 1065 W Addison, west of the Cubby Bear: dark brown brick over shops (2010, 2016 photographs)
  826048746: { style: 'flat', face: 'brown' }, // dark-brick double three-flat with twin pediments (1951, 1978, 2008 photographs)
  1058679140: { style: 'flat', face: 'buff' }, 1058679139: { style: 'flat', face: 'buff' }, // light three-storey block, north-west corner of Kenmore (1929, 1951, 1978)
  210329976: { style: 'flat', face: 'buff' }, 210330000: { style: 'flat', face: 'buff' }, // long buff-brick block at Sheffield and Waveland, limestone base (2022 photograph)
  210329979: { style: 'flat', face: 'brown', hip: true }, // 3701 N Kenmore: brick house with the sloping roof
  210329962: { style: 'flat', face: 'red' }, 210329956: { style: 'frame' }, // white gable-fronted frame house (2010 photograph)
  210329942: { style: 'flat', face: 'brown', hip: true }, // low dark-brick building under a broad hipped roof (2010 photograph)
  // S5, 3639 N Sheffield: buff brick by 1988 and in 2009-10 (research/img/p2/outfield/ov_3614953812.jpg, ov_4564379664.jpg); held for the earlier years, an assumption
  // The Dugout, 950 W Addison: three storeys of rock-faced reddish-brown sandstone under a steep front gable toward Addison
  // (2016 photograph research/img/p2/flickr/23967798635.jpg). The atlas has no sandstone; its brown is the nearest colour.
  210331425: { style: 'flat', face: 'brown', gable: true },
  210329929: { style: 'flat', face: 'buff' },
  // 3617 and 3619 N Sheffield, the twin clubs of 2006: pale stone fronts, brick sides (public/photos/first-base-grandstand-2012.jpg)
  210329839: { style: 'flat', face: 'stone' }, 210329869: { style: 'flat', face: 'stone' },
  // Sluggers, 3540 N Clark: tan brick (2010 photograph research/img/p2/flickr/4515963344.jpg); 3658 N Clark: buff brick (2007,
  // research/img/p2/flickr/957966722.jpg). Both held for the other years, an assumption.
  210329767: { style: 'shop', face: 'buff' }, 158622318: { style: 'shop', face: 'buff' }, 210329920: { style: 'flat', face: 'red' }, 210329877: { style: 'flat', face: 'stone' },
  210329826: { style: 'flat', face: 'stone' }, 210329811: { style: 'shop', face: 'buff' }, 210328599: { style: 'shop', face: 'buff' }, 210328542: { style: 'shop', face: 'buff' }, 445947685: { style: 'shop', face: 'brown' },
};

/** Flats whose photographs show a flat front, with no bays: 3700-06 and 3708-14 N Sheffield (2022, research/img/p2/flickr/51816012305.jpg)
 *  and 1032-34 W Waveland (1978, research/img/neighborhood/wc_Wrigley_Rooftops_780819b.jpg). */
type Row = [number, number, number?][];
/** Fronts photographed closely enough to draw window by window, west to east or south to north; `south`: the side on Waveland.
 *  1050 W Waveland (W8), June 2006 (research/img/p2/outfield/ov_169954834.jpg): a stack of balconies between rough stone piers, glazed
 *  doors behind; in 2012 and 2017 (ov_34097114982.jpg) open brick porches in their place, drawn from 2010.
 *  1048 (W7), 2006: a door on the left under a white hood, windows, and across the top floor an open porch under a cream parapet.
 *  1044 (W6), 2006: a cream frame, every floor an open porch the width of the front.
 *  1038 (W4), 2006 (ov_169955121.jpg): a cream ground floor, two floors of open porches, wide glazing at the top.
 *  3700-06 N Sheffield (W1), 2022 (research/img/p2/flickr/51816012305.jpg): three stacks of recessed porches with black rails, wide
 *  windows of three lights between them, a door in a stone surround. Its Waveland side has no close photograph: windows by turns. */
const ELIZA = 9000; // Eliza Hall's number in LOST
const KNOWN: Record<number, (year: number, south: boolean) => { floors: Row[]; low: [number, number]; top?: number } | undefined> = {
  // Eliza Hall: five square-headed sash windows to a floor, the middle one of the top floor a small pair and the one below it wide under an
  // arch (weeghman-left-field-1914.jpg). The back and the ends are not seen: the same windows there are an assumption
  [ELIZA]: (_, long) => { const row: Row = long ? [[14, OPEN.one], [12, OPEN.one], [11, OPEN.one], [12, OPEN.one], [14, OPEN.one]] : [[1, OPEN.one], [1, OPEN.one], [1, OPEN.one]]; return { floors: [row, long ? row.map((q, j) => j === 2 ? [11, OPEN.wide] : q) as Row : row, long ? row.map((q, j) => j === 2 ? [11, OPEN.two] : q) as Row : row], low: [OPEN.none, WALL.base] }; },
  // 3621-25 N Sheffield: the recess between its two bays, behind the porch. The doors are hidden by the columns in 1977, so theirs is a guess
  210329877: (_, south) => south ? undefined : { floors: [[[5, OPEN.one], [9, OPEN.french], [5, OPEN.one]], [[1, OPEN.one], [1, OPEN.one], [1, OPEN.one]]], low: [OPEN.none, WALL.base] },
  // 3617 and 3619: across each top floor one opening nearly the width of the front, onto a balcony with a pale rail (the 2012
  // photograph); the floors below are hidden by the stand there, and take plain wide windows, an assumption
  210329839: (_, south) => south ? undefined : { floors: [[[1, OPEN.wide], [1, OPEN.wide]], [[1, OPEN.wide], [1, OPEN.wide]], [[1, OPEN.loft]]], low: [OPEN.none, WALL.base] },
  210329869: (_, south) => south ? undefined : { floors: [[[1, OPEN.wide], [1, OPEN.wide]], [[1, OPEN.wide], [1, OPEN.wide]], [[1, OPEN.loft]]], low: [OPEN.none, WALL.base] },
  158622288: (y, south) => south ? y < WAVELAND_FROM ? { floors: [[[1, OPEN.porch, WALL.base]]], low: [OPEN.cellar, WALL.base] } : { floors: [[[1, OPEN.none]]], low: [OPEN.none, WALL.salmon] } : undefined, // its porches stand in front, below
  210328647: (_, south) => south ? { floors: [[[6.5, OPEN.door], [12.5, OPEN.wide]], [[6.5, OPEN.one], [12.5, OPEN.wide]], [[6.5, OPEN.one], [12.5, OPEN.wide]], [[2, OPEN.none], [15, OPEN.porch], [2, OPEN.none]]], low: [OPEN.cellar, WALL.base], top: WALL.cream } : undefined,
  // 1040-42 W Waveland (W5), 2012 (research/img/realism-new/Wrigley_Field_left_field_rooftops_2012.JPG.jpg): wide windows in the two bays,
  // the recess between them blank but for four small openings at odd heights, set in by hand below; the ground floor is hidden, its doors a guess
  826048746: (_, south) => south ? { floors: [[[16, OPEN.none], [9, OPEN.door], [9, OPEN.door], [15.4, OPEN.none]], [[1, OPEN.none]]], low: [OPEN.none, WALL.base] } : undefined,
  8260487461: (_, south) => south ? { floors: [[[1, OPEN.wide]]], low: [OPEN.cellar, WALL.base] } : undefined, 8260487462: (_, south) => south ? { floors: [[[1, OPEN.wide]]], low: [OPEN.cellar, WALL.base] } : undefined,
  210328639: (_, south) => south ? { floors: [[[3, OPEN.none], [3.6, OPEN.door], [15, OPEN.loft]], [[1, OPEN.loft]]], low: [OPEN.none, WALL.base] } : undefined, // the back wall of its open floors; the frame stands in front, below
  // 1032 W Waveland, the west half of W3: blank above but for two wide dark openings a little under the middle (2012; 2025), set in waveland.ts
  1058679140: (y, south) => south && y >= WAVELAND_FROM ? { floors: [[[8, OPEN.door], [14, OPEN.wide]], [[1, OPEN.none]]], low: [OPEN.none, WALL.base] } : undefined,
  210328617: (_, south) => south ? { floors: [[[7, OPEN.door, WALL.cream], [14, OPEN.wide, WALL.cream]], [[1, OPEN.porch]], [[1, OPEN.porch]], [[1, OPEN.loft]]], low: [OPEN.cellar, WALL.base] } : undefined,
  210329976: (_, south) => south ? undefined : { floors: [
    [[2.4, OPEN.none], [9, OPEN.two], [13, OPEN.wide], [9, OPEN.door], [13.5, OPEN.wide], [6.5, OPEN.none], [8, OPEN.door], [8, OPEN.wide], [6, OPEN.one], [3.1, OPEN.none]],
    [[2.4, OPEN.none], [9, OPEN.porch], [13, OPEN.wide], [9, OPEN.one], [13.5, OPEN.wide], [6.5, OPEN.none], [8, OPEN.porch], [8, OPEN.wide], [6, OPEN.porch], [3.1, OPEN.none]]], low: [OPEN.cellar, WALL.base] },
};
/** Roofs as the June 2022 aerial shows them (aerial-from-center-field-2022.jpg): white membranes, pale grey shingles on Kenmore. Held back to 2010, an assumption. */
const ROOF_2022: Record<number, number> = { 210329985: 0xf4f4f1, 210329962: 0xf0f0ec, 210330002: 0xffffff, 210329979: 0xeeeeec, 210329988: 0xd4d6d8 };
const FLAT_FRONT = new Set([826048746, 8260487461, 8260487462, 210329839, 210329869, 1265761908, 210329877, 210329976, 210330000, 1058679139, 1058679140]);
const WAVE_RED = new Set([210328617, 210328647, 158622288]);
/** Bricks of their own, sampled in the 2012 photograph: the salmon of the rooftop buildings of the 1990s, the brown-red of 1040-42. */
const BRICK: Record<number, number> = {
  9000: WALL.brown, // Eliza Hall: dull dark brick, not bright red (weeghman-left-field-1914.jpg, 1 May 1914)
  210328617: WALL.salmon, 210328647: WALL.salmon, 158622288: WALL.salmon, 826048746: WALL.umber, 1058679139: WALL.sand, 1058679140: WALL.sand };
type Style = 'flat' | 'shop' | 'frame' | 'plain' | 'ware' | 'inst' | 'glass' | 'nbrick' | 'panel' | 'mid';
/** Mean brick colour of each face, for gable ends drawn without the atlas. */
const FACE_K = { red: 0x8f3f2f, brown: 0x6a4334, stone: 0xb9b2a2, buff: 0xc2a676 } as const;
/** 3627, 3631 and 3633 N Sheffield (S9, S8, S7), south to north: grid n of the two sides, the front's stone or brick, storeys. Heights (42, 43
 *  and 44 ft to the top of the front) and 3631's width from the May 1970 photograph (cubs-reds-1970.jpg), good to about 2 ft. */
const SHEF: [number, number, 'stone' | 'buff', number][] = [[47, 74, 'stone', 3.17], [78, 107, 'stone', 3.25], [114, 137, 'buff', 3.36]];
const [S9_H, S8_H, S7_H] = SHEF.map(q => q[3] * 11.5 + 3); // their roofs, as emit() sets them
interface Lost { feature: string; from: number; to: number; p: P2[]; storeys: number; roof?: 'hip' | 'gable' | 'flat'; color: number; style?: Style; face?: 'red' | 'brown' | 'stone' | 'buff'; roofK?: number; pitch?: number }
/** Buildings that stood near the park and are gone, or stood before today's replaced them. Footprints of the 1951 buildings are read
 *  from the Grogan aerial (Library of Congress), those of 1965-2014 from the c.2002 USGS orthophoto; both are good to about 15 ft. */
const E2_OLD = [[-60, -421], [-34, -421], [-36, -384], [-85, -384]]; // the gabled front on Clark, south of the corner store
const LOST: Lost[] = [
  { feature: 'seminary', from: 1893, to: 1914, p: [[73, 342], [136, 336], [132, 294], [69, 300]], storeys: 2.82, roof: 'hip', color: 0x74463a, style: 'inst', face: 'red', roofK: 0x9da1a2, pitch: 0.91 }, // Eliza Hall: three storeys under a light slate hip roof; the eave 35.4 ft up and the roof 19 ft high over it, scaled from the 63 ft front in weeghman-left-field-1914.jpg
  { feature: 'seminary', from: 1892, to: 1914, p: [[252, 339], [321, 333], [318, 303], [250, 309]], storeys: 2.5, roof: 'hip', color: 0x6e4638, style: 'inst', roofK: 0x3f3d3b }, // president's house: dark brick, 2½ storeys, steep dark roof (1914 photographs)
  // 3627, 3631 and 3633 N Sheffield, three-flats demolished 2025-26 (greystone and brick fronts in the 2007 photographs)
  ...SHEF.map(([n0, n1, face, storeys]): Lost => ({ feature: 'sheffieldFlats', from: 1905, to: 2024, p: G(449, n0, 540, n1), storeys, color: 0x9a5a44, style: 'flat', face })),
  // 3617 and 3619 N Sheffield (a continuous row in the 1951 aerial). In 1970 (public/photos/cubs-reds-1970.jpg) 3619 is a two-storey
  // greystone and the L shows through the gap where 3617 stood; on 6 August 1977 both are gone and cars park against 3621-25
  // (Library of Congress afc1981004.b71991, frames 17-26). Each is held to the year before it is seen gone, an assumption.
  { feature: 'blockOld', from: 1905, to: 1976, p: G(445, -43, 540, -13), storeys: 2, color: 0x9a5a44, style: 'flat', face: 'stone' },
  { feature: 'blockOld', from: 1905, to: 1969, p: G(445, -75, 540, -46), storeys: 3, color: 0x9a5a44, style: 'flat', face: 'red' },
  // older corner building at Addison and Sheffield: gone by June 2010, when the cream Sports Corner stands (research/img/p2/flickr/5023378415.jpg)
  { feature: 'blockOld', from: 1914, to: 2009, p: G(440, -219, 499, -146), storeys: 2, color: 0x8f6b55, style: 'shop', face: 'brown' },
  // frame houses on Waveland where the rooftop buildings now stand (1951 aerial, 1978 photograph)
  { feature: 'blockOld', from: 1900, to: 1998, p: G(-157, 455, -139, 503), storeys: 1.8, color: 0xd9d2bc, style: 'frame' },
  { feature: 'blockOld', from: 1900, to: 1995, p: G(-132, 458, -115, 504), storeys: 1.8, color: 0xc8c0ae, style: 'frame' },
  { feature: 'frameHouse', from: 1890, to: 2004, p: G(-110, 462, -90, 506), storeys: 1.8, color: 0xc8c0ae, style: 'frame' },
  { feature: 'blockOld', from: 1900, to: 1998, p: G(-34, 458, -15, 498), storeys: 1.8, color: 0xe8e4d8, style: 'frame' },
  // houses west of Seminary on the north side of Waveland (dark gabled roofs in the 1951 aerial; an open lot by 2002)
  ...[[-300, -277], [-338, -316], [-370, -348], [-402, -380]].map(([e0, e1], i): Lost => ({ feature: 'blockOld', from: 1900, to: 1962, p: G(e0, 440, e1, 486 + (i % 2) * 6), storeys: 1.8, color: 0xb7a98c, style: 'frame' })),
  // south side of Addison as the 1951 aerial shows it, west to east
  // Placed again on 29 Dec 2026 with a camera fitted to the whole 1951 aerial (research/catalog/clark.md, "The south side of Addison
  // measured"), good to about 6 ft; the state of 1951 is held back to 1914 and on to 2015 where nothing later is known, an assumption
  { feature: 'addisonRow', from: 1914, to: 2015, p: G(-46, -393, 60, -340), storeys: 1.35, roof: 'gable', pitch: 0.24, color: 0x7d5544, roofK: 0x55524e }, // long building under a low dark roof with a raised light along the ridge
  { feature: 'addisonRow', from: 1914, to: 1977, p: G(-10, -336, 57, -291), storeys: 0.95, color: 0x8f6b55, style: 'shop', face: 'brown', roofK: 0xd2cdc1 }, // 1031-35 W Addison, the one-storey part east of its two-storey end
  { feature: 'addisonRow', from: 1914, to: 2015, p: G(78, -379, 112, -293), storeys: 0.95, color: 0xa39480, style: 'shop', face: 'buff', roofK: 0xd2cdc1 }, // low, pale gravel roof
  { feature: 'addisonRow', from: 1914, to: 2015, p: [[133, -395], [157, -398], [157, -348], [149, -348], [149, -290], [119, -290], [119, -338], [133, -338]].map(([e, n]) => fromGrid(e, n)), storeys: 2.8, color: 0x6a4334, style: 'flat', face: 'brown', roofK: 0x57544f }, // three storeys, a painted sign on its west wall, timber porches behind
  { feature: 'gasStation', from: 1930, to: 1975, p: G(189, -370, 242, -336), storeys: 0.8, roof: 'gable', pitch: 0.3, color: 0xd9d5c8, roofK: 0x55524e }, // the filling station: a white west wall under a low dark roof, its pumps out toward the street
  { feature: 'addisonRow', from: 1976, to: 2015, p: G(215, -336, 288, -290), storeys: 1.1, color: 0xa39480, style: 'shop', face: 'red' },
  { feature: 'addisonRow', from: 1914, to: 1929, p: G(215, -336, 288, -290), storeys: 2, color: 0x8f6b55, style: 'shop', face: 'red' },
  { feature: 'addisonRow', from: 1914, to: 1979, p: G(259, -379, 314, -342), storeys: 0.85, color: 0xa39480, style: 'shop', face: 'brown', roofK: 0x57544f }, // brick, a dark roof, behind an open lot of cars (1951); its east end is outside the picture
  // the 7-Eleven of 1980 to March 2016 (3554 N Sheffield, research/catalog/bars.md). In 2012 the corner itself is its open lot
  // (research/img/p2/street-vendors/2012-08-14_addison-sheffield-stand-and-coolers_flickr8655500738.jpg), so the store is put at the
  // west side, out of that picture: its place and size are assumptions
  { feature: 'addisonRow', from: 1980, to: 2015, p: G(292, -340, 316, -292), storeys: 1.1, color: 0xa39480, style: 'shop', face: 'brown' },
  // the Cubs Park Storage Co. warehouse, five floors, its west front on Clark's building line about 200 ft south of Addison, 58 ft
  // to the parapet (the fitted 1951 aerial; that height is what puts the front on the building line). Until 29 Dec 2026 it stood
  // about 100 ft too far north. 1923 and 1980 are placeholders: it stands in 1951 and is gone in a c.2010 aerial.
  { feature: 'addisonRow', from: 1923, to: 1980, p: [[-9, -512], [73, -505], [68, -462], [-37, -457]].map(([e, n]) => fromGrid(e, n)), storeys: 4.6, color: 0x8b5a46, style: 'ware', face: 'brown', roofK: 0xd6d2c7 },
  { feature: 'gasStation', from: 1930, to: 1975, p: G(468, 452, 532, 482), storeys: 1, color: 0xe8e4da }, // Waveland/Sheffield, three service bays, seen 1951
  { feature: 'cornerStand', from: 1933, to: 1940, p: gridRect(470, 288, 26, 30), storeys: 0.8, color: 0xc9c2b0 },
  { feature: 'pipeYard', from: 1890, to: 1929, p: gridRect(-455, -160, 28, 110), storeys: 1, color: 0x77695a },
  { feature: 'pipeYard', from: 1890, to: 1929, p: gridRect(-410, -150, 26, 100), storeys: 1, color: 0x77695a },
  // the triangle and the Clark frontage in the c.2002 orthophoto: a restaurant set square to Clark, a long car wash on Waveland, a small shop
  { feature: 'mcdonalds', from: 1980, to: 2015, p: rotBox(-407, -47, 60, 86, CLARK_BEARING), storeys: 0.7, color: 0xeeebe2 },
  { feature: 'lotShops', from: 1965, to: 2004, p: G(-455, 316, -321, 351), storeys: 1, color: 0xc7bfae }, // the car wash: bought by the Cubs in 2005, its site open paving by c.2007
  { feature: 'lotShops', from: 1965, to: 2013, p: rotBox(-332, 102, 50, 50, CLARK_BEARING), storeys: 0.6, color: 0xe2dccb },
  // The Clark and Addison corner before Sports World (1951 aerial, fitted camera): the corner itself is open ground; a two-storey brick
  // store stands 45 ft back from it, and beside it the low stuccoed front with the gables of 1935. Held from 1914 to 1977: a partner in
  // Sports World put its start about 1978, so both ends are assumptions.
  { feature: 'addisonRow', from: 1914, to: 1977, p: [[-87, -381], [-58, -380], [-60, -342], [-106, -341]].map(([e, n]) => fromGrid(e, n)), storeys: 1.9, color: 0x6a4334, style: 'shop', face: 'brown', roofK: 0xd2cdc1 },
  { feature: 'addisonRow', from: 1914, to: 1977, p: E2_OLD.map(([e, n]) => fromGrid(e, n)), storeys: 0.85, color: 0xd9d2bf },
  { feature: 'addisonRow', from: 1914, to: 1977, p: G(-44, -336, -10, -291), storeys: 1.95, color: 0x8f6b55, style: 'shop', face: 'brown', roofK: 0xd2cdc1 }, // 1031-35 W Addison, its two-storey west end
  // round the storage warehouse in the 1951 aerial, by the same fitted camera; dates as the row above, an assumption
  { feature: 'addisonRow', from: 1914, to: 1980, p: [[-38, -455], [19, -451], [19, -427], [-38, -427]].map(([e, n]) => fromGrid(e, n)), storeys: 2.15, color: 0xb9ad98, style: 'shop', face: 'buff', roofK: 0xd2cdc1 }, // against its north corner, a pale roof 28 ft up
  { feature: 'addisonRow', from: 1914, to: 1980, p: [[-59, -424], [-40, -455], [-38.3, -455], [-38.3, -424]].map(([e, n]) => fromGrid(e, n)), storeys: 0.95, color: 0xd9d2bf, style: 'shop', face: 'buff', roofK: 0x6a665f }, // its low pale front on Clark
  { feature: 'addisonRow', from: 1914, to: 1980, p: [[73, -506], [113, -503], [114, -490], [150, -489], [150, -556], [17, -556], [-8, -513]].map(([e, n]) => fromGrid(e, n)), storeys: 1.5, color: 0xa39480, style: 'shop', face: 'buff', roofK: 0xdcd8cc }, // south of it, a wide pale roof 20 ft up; its south side is outside the picture
  { feature: 'addisonRow', from: 1914, to: 1980, p: [[109, -456], [156, -460], [150, -488.5], [114, -489.5]].map(([e, n]) => fromGrid(e, n)), storeys: 1, color: 0xa39480, style: 'plain', roofK: 0xdcd8cc },
  { feature: 'addisonRow', from: 1914, to: 1980, p: G(164, -510, 211, -449), storeys: 1.3, color: 0x8f8272, style: 'plain', roofK: 0xdcd8cc },
  // a one-storey corner store on Addison west of Clark, pale trim round its parapet (1951 aerial); to 1960, an assumption
  { feature: 'addisonRow', from: 1914, to: 1960, p: [[-409, -193], [-383, -193], [-382, -176], [-409, -156]].map(([e, n]) => fromGrid(e, n)), storeys: 0.95, color: 0x7d5544, style: 'shop', face: 'brown', roofK: 0x6a665f },
  { feature: 'addisonRow', from: 1930, to: 1975, p: G(261, -412, 290, -384), storeys: 0.85, color: 0x8a8174, roofK: 0xd2cdc1 }, // shed with a pale roof behind the brick building east of the filling station (1951)
];
/** The storage warehouse's number in LOST. Its walls (1951 aerial): in front two columns of small windows, on the south side none behind the
 *  painted signs and a few beyond; the north and east sides are not seen and are drawn like the south, an assumption. */
const WARE = 9000 + LOST.findIndex(l => l.style === 'ware') * 37;
KNOWN[WARE] = (_, long) => { const row: Row = long ? [[33.5, OPEN.none], [5, OPEN.one], [19, OPEN.none], [5, OPEN.one], [19.5, OPEN.none]] : [[13, OPEN.none], [5, OPEN.one], [29, OPEN.none], [5, OPEN.one], [10, OPEN.none]]; return { floors: [row], low: [OPEN.none, WALL.common] }; };
BRICK[WARE] = WALL.common; // a mid-grey brick in the 1951 aerial, lighter than the flats beside it
/** Open lots that photographs show: [feature, from, to, polygon]. */
const LOTS: [string, number, number, P2[]][] = [
  ['parking', 1963, 2100, G(-431, 428, -250, 540)], // north-west of Seminary and Waveland (c.2002 orthophoto)
  ['parking', 1976, 2100, G(437, 428, 560, 500)], // the former filling station at Waveland and Sheffield
  // 3617-19 N Sheffield: open ground at 3617 in 1970 (its parking then is an assumption), a paved lot over both in August 1977 (frames
  // 17-26 of afc1981004.b71991) and in the c.2002 orthophoto; the years between are held, an assumption
  ['parking', 1970, 1976, G(440, -76, 560, -45)], ['parking', 1977, 2005, G(440, -76, 560, -13)],
  ['parking', 1980, 2015, G(318, -342, 364, -289)], // the corner lot at Addison and Sheffield (14 August 2012 photograph)
  ['parking', 1965, 2100, G(-731, -564, -454, -439)], // surface lot south-west of Clark and Addison (mapped today as a parking lot)
];

/** Year something is first drawn on each mapped roof. Only 1050 W Waveland (1999) has a published year; W4 and W7 follow their
 *  datestones (1999, 1996); the rest are spread across 1996-2006, by which time nearly every roof had been rebuilt in steel. */
const STAND_FROM: Record<number, number> = {
  451958286: 1999, 450948749: 1996, 451958287: 1999, 451958285: 1996, 450948750: 2005, 451958288: 2004, 451958289: 2002, 451958290: 2006, 451958291: 2001,
};
/** Roofs that carried only a railed deck with loose chairs, no tiers, until the year given (June 2006 photographs: W4, W6, W7, W8). */
const DECK_UNTIL: Record<number, number> = { 451958287: 2006, 451958285: 2006, 450948750: 2006, 451958286: 2006 };
/** Names on the rooftop clubs' front banners: text, ground, letters, and the year of the first photograph that reads it
 *  (research/catalog/outfield.md B11). Each is held from that photograph to the stand's end; later years are an assumption.
 *  W3 2016 and 2022; W4 and W6 2016; W7 2010; W8 2017 (ov_34097114982); 3627 (S9) 2008 (ov_2611295857); 3639 (S5) 2009-10
 *  (ov_3614953812, ov_4564379664); 3619 (S11, the cream building with glass boxes) 2010-12 (ov_4515300643, ov_4800442681,
 *  ov_6824885874: "www.WRIGLEYROOFTOPS.com" in white on charcoal, also on 3617, which has no mapped roof outline). */
const ROOF_NAMES: Record<number, [string, string, string, number, boolean?][]> = {
  // W7: "BEYOND the IVY" is carved in the stone band of the parapet under the deck rail, in serif capitals (ov_4515317493,
  // 2010), not a banner; the fifth field marks it as carved
  450948749: [['WRIGLEYROOFTOPS.COM', '#24563c', '#ffffff', 2016]], 451958285: [['BEYOND the IVY', '#cbbfa9', '#4f463d', 2010, true]],
  // W4: "773-248-ROOF" in 2016; on 28 Sep 2024 a green "WRIGLEYROOFTOPS.COM" banner (research/img/measure/
  // c27_3b_stand_lf_corner_3840.jpg, between W5's twin gables and W3's buff front). The change year, 2024, is an assumption.
  451958287: [['773-248-ROOF', '#1f3f7a', '#ffffff', 2016], ['WRIGLEYROOFTOPS.COM', '#24563c', '#ffffff', 2024]],
  451958286: [['WRIGLEY VIEW', '#1f3f7a', '#ffffff', 2017]], 450948750: [['773-ROOF', '#1f3f7a', '#ffffff', 2016]], 3627: [['SKYBOX ON SHEFFIELD.com', '#1f3f7a', '#ffffff', 2008]],
  3639: [['3639wrigleyrooftop.com', '#24563c', '#ffffff', 2009]], 451958290: [['www.WRIGLEYROOFTOPS.com', '#2a2c2e', '#ffffff', 2010]],
};
/** Row counts that photographs give: W3 about five rows of aluminium until 2009 (2006). */
const ROWS: Record<number, [number, number]> = { 450948749: [2009, 5] };

/** Chicago & Evanston (Milwaukee Road) main tracks and the coal-yard siding, from the 1894 Sanborn sheet 116 (grid feet):
 *  the two mains run 44 and 57 ft west of the park's block line and swing south-west across Clark just north of Addison. */
const RAILS_G: P2[][] = [
  [[-284, 760], [-283, 364], [-284, 92], [-285, 24], [-298, -27], [-320, -95], [-347, -231], [-384, -420], [-420, -600]],
  [[-272, 760], [-270.5, 364], [-271, 92], [-272, 24], [-286, -27], [-308, -95], [-335, -231], [-372, -420], [-408, -600]],
];
const SIDING_G: P2[] = [[-297, 372], [-297, 92], [-299, 40], [-290, 0]];
const offsetLine = (p: P2[], o: number): P2[] => p.map((q, i) => {
  const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], L = dist(a, b) || 1;
  return [q[0] - (b[1] - a[1]) / L * o, q[1] + (b[0] - a[0]) / L * o] as P2;
});

export interface ContextData {
  buildings: { id: number; name: string | null; levels: number; kind: string; p: P2[] }[];
  rooftops: { id: number; p: P2[] }[];
  roads: { id: number; name: string | null; kind: string; p: P2[] }[];
  rails: { id: number; kind: string; bridge: boolean; p: P2[] }[];
}

/** A footprint cut to the modelled area (inset by `pad` feet), in field coordinates. */
function clipNear(poly: P2[], pad: number): P2[] {
  let g = poly.map(toGrid);
  const cut = (inside: (q: P2) => boolean, hit: (a: P2, b: P2) => P2) => {
    const out: P2[] = [];
    for (let i = 0; i < g.length; i++) { const a = g[i], b = g[(i + 1) % g.length], ia = inside(a), ib = inside(b); if (ia) out.push(a); if (ia !== ib) out.push(hit(a, b)); }
    g = out;
  };
  const X = (x: number) => (a: P2, b: P2): P2 => [x, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])], Y = (y: number) => (a: P2, b: P2): P2 => [a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]), y];
  cut(q => q[0] >= NEAR.e0 + pad, X(NEAR.e0 + pad)); cut(q => q[0] <= NEAR.e1 - pad, X(NEAR.e1 - pad)); cut(q => q[1] >= NEAR.n0 + pad, Y(NEAR.n0 + pad)); cut(q => q[1] <= NEAR.n1 - pad, Y(NEAR.n1 - pad));
  return g.map(q => fromGrid(q[0], q[1]));
}
/** The corners of a square with sides 2r long round q, squared to the street grid. */
const gridBoxAt = (q: P2, r: number): P2[] => { const [e, n] = toGrid(q); return gridBox(e - r, n - r, e + r, n + r); };
/** The unbroken runs of front in a plan, as lines. */
const fronts = (plan: Plan): P2[][] => {
  const n = plan.p.length, out: P2[][] = [], st = plan.sides.findIndex((s, i) => s && !plan.sides[(i + n - 1) % n]); if (st < 0) return plan.sides[0] ? [[...plan.p, plan.p[0]]] : [];
  let line: P2[] | null = null; for (let k = 0; k <= n; k++) { const i = (st + k) % n; if (k < n && plan.sides[i]) { line ??= [plan.p[i]]; line.push(plan.p[(i + 1) % n]); } else if (line) { out.push(line); line = null; } }
  return out;
};
const cen = (p: P2[]): P2 => p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length] as P2, [0, 0] as P2);
const area = (p: P2[]) => Math.abs(p.reduce((a, q, i) => a + q[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * q[1], 0)) / 2;
/** Clark Street runs diagonally; this is its east curb line as u for a given v. */
const clarkU = (v: number) => -200 - (v + 210) * 0.472;

function classify(b: ContextData['buildings'][0]): string {
  const c = cen(b.p), n = b.name || '';
  if (/Caretaker/.test(n)) return 'caretaker';
  if (/Zachary/.test(n)) return 'hotel';
  if (/Gallagher/.test(n)) return 'gallagher';
  if (/Addison & Clark|DraftKings|Chick-fil-A/.test(n)) return 'newBuild';
  // the triangle between the park and Clark Street was rail yard, then parking, until 2017
  if (c[0] < -228 && c[0] > clarkU(c[1]) - 10 && c[1] > -120 && c[1] < 420) return 'gallagher'; // (the office's north sliver has its centre at v 409)
  if (c[0] < clarkU(c[1]) && c[0] > clarkU(c[1]) - 190 && c[1] > -190 && c[1] < 60 && b.levels >= 5) return 'hotel';
  if (b.levels >= 6) return 'newBuild';
  return 'blockOld';
}

// ------------------------------------------------------------------ street network, analysed once per data set

/** The modelled blocks, in grid feet. Beyond this the city is a repeating block pattern out to the haze. */
/** The modelled area: the ballpark's block and the half-blocks facing it, in street-grid feet. */
export const NEAR = { e0: -735, e1: 742, n0: -592, n1: 748 };
const trimmed = new WeakMap<ContextData, ContextData>();
/** Four vertical planes at the edge of the modelled area; the renderer cuts streets and tracks off cleanly there. */
export function modelEdge(): THREE.Plane[] {
  const e = new THREE.Vector3(GE[0], 0, -GE[1]), n = new THREE.Vector3(GN[0], 0, -GN[1]);
  return [new THREE.Plane(e.clone(), -NEAR.e0), new THREE.Plane(e.clone().negate(), NEAR.e1), new THREE.Plane(n.clone(), -NEAR.n0), new THREE.Plane(n.clone().negate(), NEAR.n1)];
}
const SHEFFIELD_E = 402, ADDISON_N = -251, BLOCK_E = 323.5, BLOCK_N = 656;
const PARK: P2 = [150, 150];
/** Curbs of the park's side of Sheffield (grid east) and Waveland (grid north) since the 2015 bleachers, whose walls took the old
 *  sidewalks: read off the 2022 aerial by its solved camera (public/photos/aerial-from-center-field-2022.jpg; `streetLines` in park.ts),
 *  within about 2 ft. They leave a roadway of some 22 to 24 ft and no parking (2018 and 2022 photographs). On Waveland the photographs
 *  show it from the Left Field Gate east (streetwalls/2018_waveland_east_from_lf_gate); west of the gate the old curb is held. */
const CURB15 = [400, 399.5], W15 = -178;
/** Grid north of Waveland's park-side curb since 2015 at a grid east: the old one, then the new, joined over 28 ft by the gate's west pavilion. */
const curb15N = (e: number) => 387 + (CURB15[1] - 387) * THREE.MathUtils.smoothstep(e, W15, W15 + 28);
/** The ballpark's own block, between the property lines (1894 Sanborn: 588 ft by 593 ft, the south-west corner cut by Clark). */
const PARK_BLOCK: P2[] = [[362, -218], [362, 365], [-226, 365], [-226, -142], [-183, -218]].map(q => fromGrid(q[0], q[1]));

interface Road { name: string; kind: string; p: P2[]; hw: number; walk: number; main: boolean; service: boolean; green: boolean }
interface Piece { r: Road; a: P2; b: P2; t: P2; n: P2; m: P2; L: number; s: number; clear: boolean; inNear: boolean; open: [boolean, boolean] }
interface Net { roads: Road[]; segs: { a: P2; b: P2; r: Road }[]; pieces: Piece[]; nodes: { p: P2; r: Road; t: P2; other: number; main: boolean }[]; bld: Map<string, Ana> }
interface Ana { p: P2[]; face: boolean[]; front: number; rear: number; shop: boolean; area: number; c: P2 }
const nets = new WeakMap<ContextData, Net>();

/** On the park's block of Sheffield or Waveland since 2015: the distance from the street's centreline to the new curb, if `sg` is the
 *  park's side of the piece; otherwise null. */
/** Clark beside Gallagher Way and the hotel, whose lamps and paint are placed by hand from 2018. */
const besideHotel = (street: string, [, n]: P2) => /Clark/.test(street) && n > -212 && n < 366;
const narrowed = (year: number, pc: Piece): boolean => { if (year < 2015) return false; const [e, n] = toGrid(pc.m); return /Sheffield/.test(pc.r.name) ? n > ADDISON_N && n < 405 : /Waveland/.test(pc.r.name) && e > W15 && e < SHEFFIELD_E; };
const parkCurb = (year: number, pc: Piece, sg: number, q: P2 = pc.m): number | null => {
  if (!narrowed(year, pc)) return null;
  const [e, n] = toGrid(q), [e1, n1] = toGrid([q[0] + pc.n[0] * sg, q[1] + pc.n[1] * sg]);
  return /Sheffield/.test(pc.r.name) ? (e1 < e ? e - CURB15[0] : null) : n1 < n ? n - curb15N(e) : null;
};

const segDist = (q: P2, a: P2, b: P2): [number, P2] => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / L2));
  const c: P2 = [a[0] + dx * t, a[1] + dy * t]; return [dist(q, c), c];
};
function nearest(net: Net, q: P2, skip?: string, service = false): { d: number; r: Road | null; c: P2 } {
  let d = 1e9, r: Road | null = null, c: P2 = q;
  for (const s of net.segs) { if (s.r.service !== service || s.r.name === skip) continue; const [dd, cc] = segDist(q, s.a, s.b); if (dd < d) { d = dd; r = s.r; c = cc; } }
  return { d, r, c };
}
/** True when q lies in another street's roadway (plus a margin). */
const inOther = (net: Net, q: P2, self: string, margin: number) => { for (const s of net.segs) { if (s.r.service || s.r.name === self) continue; if (segDist(q, s.a, s.b)[0] < s.r.hw + margin) return true; } return false; };
const inNear = (q: P2, pad = 0) => { const g = toGrid(q); return g[0] > NEAR.e0 - pad && g[0] < NEAR.e1 + pad && g[1] > NEAR.n0 - pad && g[1] < NEAR.n1 + pad; };

function network(data: ContextData): Net {
  const hit = nets.get(data); if (hit) return hit;
  const roads: Road[] = data.roads.filter(r => r.p.length > 1).map(r => {
    const name = r.name ?? 'alley' + r.id, service = r.kind === 'service';
    const clark = /Clark/.test(name), add = /Addison/.test(name), wide = /Sheffield|Racine/.test(name), wav = /Waveland/.test(name);
    return { name, kind: r.kind, p: r.p.map(q => [q[0], q[1]] as P2), service, main: clark || add || wide, green: !(clark || add), hw: service ? 7.5 : clark ? 23 : add ? 22 : wide ? 20 : wav ? 18 : 15, walk: clark || add ? 10.4 : wide ? 18 : wav ? 20 : 16 };
  });
  const net: Net = { roads, segs: [], pieces: [], nodes: [], bld: new Map() };
  for (const r of roads) for (let i = 0; i < r.p.length - 1; i++) if (dist(r.p[i], r.p[i + 1]) > 0.5) net.segs.push({ a: r.p[i], b: r.p[i + 1], r });
  // short pieces of every street, each knowing whether it is clear of crossings
  for (const r of roads) {
    let s = 0; const step = r.service ? 40 : 16;
    for (let i = 0; i < r.p.length - 1; i++) {
      const A = r.p[i], B = r.p[i + 1], L = dist(A, B); if (L < 0.5) continue;
      const k = Math.max(1, Math.round(L / step)), t: P2 = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n: P2 = [-t[1], t[0]];
      for (let j = 0; j < k; j++) {
        const a: P2 = [A[0] + (B[0] - A[0]) * j / k, A[1] + (B[1] - A[1]) * j / k], b: P2 = [A[0] + (B[0] - A[0]) * (j + 1) / k, A[1] + (B[1] - A[1]) * (j + 1) / k], m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const near = inNear(m) || /Clark/.test(r.name);
        const side = (sg: number): boolean => !r.service && !inOther(net, [m[0] + n[0] * sg * (r.hw + 5), m[1] + n[1] * sg * (r.hw + 5)], r.name, 0.5) && !inOther(net, [m[0] + n[0] * sg * (r.hw + r.walk * 0.7), m[1] + n[1] * sg * (r.hw + r.walk * 0.7)], r.name, 0.5);
        net.pieces.push({ r, a, b, t, n, m, L: L / k, s: s + (j + 0.5) * L / k, clear: !r.service && !inOther(net, m, r.name, 9), inNear: near, open: [side(1), side(-1)] });
      }
      s += L;
    }
  }
  // street corners: every leg of every named street that meets a different one
  const at = new Map<string, { r: Road; i: number }[]>();
  for (const r of roads) if (!r.service) r.p.forEach((q, i) => { const k = Math.round(q[0]) + ',' + Math.round(q[1]); if (!at.has(k)) at.set(k, []); at.get(k)!.push({ r, i }); });
  for (const list of at.values()) {
    if (new Set(list.map(x => x.r.name)).size < 2) continue;
    for (const { r, i } of list) for (const dI of [-1, 1]) {
      const q = r.p[i], o = r.p[i + dI]; if (!o) continue; const L = dist(q, o); if (L < 30) continue;
      net.nodes.push({ p: q, r, t: [(o[0] - q[0]) / L, (o[1] - q[1]) / L], other: Math.max(...list.filter(x => x.r.name !== r.name).map(x => x.r.hw + (/Clark/.test(x.r.name) || /Clark/.test(r.name) ? 12 : 0))), main: !!r.main && list.some(x => x.r.name !== r.name && x.r.main) });
    }
  }
  nets.set(data, net); return net;
}

/** Which walls of a footprint face a street, which is the back, and whether it fronts a shopping street. */
function analyse(net: Net, key: string, raw: P2[]): Ana {
  const hit = net.bld.get(key); if (hit) return hit;
  let p = raw.slice(); if (p.length > 3 && dist(p[0], p[p.length - 1]) < 0.05) p.pop();
  if (THREE.ShapeUtils.isClockWise(p.map(q => new THREE.Vector2(q[0], q[1])))) p = p.reverse();
  const face: boolean[] = [], c = cen(p); let front = -1, fl = 0, fn: P2 = [0, 0], shop = false;
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length], L = dist(a, b) || 1, n: P2 = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L], m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const q = nearest(net, m), dl = q.d || 1, f = L > 5 && q.d < 78 && (n[0] * (q.c[0] - m[0]) + n[1] * (q.c[1] - m[1])) / dl > 0.55;
    face.push(f);
    if (f && L > fl) { fl = L; front = i; fn = n; shop = !!q.r && !q.r.green && q.d < 64; }
  }
  let rear = -1, rs = 0;
  if (front >= 0) for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length], L = dist(a, b) || 1, n: P2 = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L], k = -(n[0] * fn[0] + n[1] * fn[1]);
    if (!face[i] && k > 0.7 && L * k > rs) { rs = L * k; rear = i; }
  }
  const out: Ana = { p, face, front, rear, shop, area: area(p), c }; net.bld.set(key, out); return out;
}

/** Oriented bounding box along the longest wall. */
function obb(p: P2[]) {
  let bi = 0, bl = 0; for (let i = 0; i < p.length; i++) { const L = dist(p[i], p[(i + 1) % p.length]); if (L > bl) { bl = L; bi = i; } }
  const a = p[bi], b = p[(bi + 1) % p.length]; let ax: P2 = [(b[0] - a[0]) / bl, (b[1] - a[1]) / bl], bx: P2 = [-ax[1], ax[0]];
  const pa = p.map(q => q[0] * ax[0] + q[1] * ax[1]), pb = p.map(q => q[0] * bx[0] + q[1] * bx[1]);
  let hl = (Math.max(...pa) - Math.min(...pa)) / 2, hs = (Math.max(...pb) - Math.min(...pb)) / 2; const ca = (Math.max(...pa) + Math.min(...pa)) / 2, cb = (Math.max(...pb) + Math.min(...pb)) / 2;
  const c: P2 = [ax[0] * ca + bx[0] * cb, ax[1] * ca + bx[1] * cb];
  if (hs > hl) { [hl, hs] = [hs, hl];[ax, bx] = [bx, ax]; }
  return { c, ax, bx, hl, hs, rect: hl * hs * 4 };
}

const K = (hex: number) => new THREE.Color(hex);
const nearestEdge = (q: P2, p: P2[]) => Math.min(...p.map((a, i) => segDist(q, a, p[(i + 1) % p.length])[0]));
const WHITE = K(0xffffff);

/** The game a context is built for: how full the park is (0-1, main.ts crowdShare), its first pitch (minutes after midnight)
 *  and how long it ran (minutes, Retrosheet's time of game; left out, the era's average, gameLength). */
export interface GameOpts { share?: number; start?: number; dur?: number; date?: string }
/** How long a game ran, in minutes, for when the crowd leaves: league averages by era, rounded (about 1:55 in the 1920s,
 *  2:30 by the 1950s, near 3:00 in the 2000s, 2:40 once the pitch clock came in 2023). An assumption for any one game. */
export const gameLength = (year: number) => year < 1930 ? 115 : year < 1950 ? 135 : year < 1975 ? 150 : year < 2023 ? 175 : 160;
/** Share of the walk-in crowd on the streets at a time of day: building over the two hours before the first pitch, down to
 *  stragglers as it is thrown, then the crowd leaving after the last out. The ramp is an assumption; see the street people below. */
export function walkShare(t: number, start: number, dur: number): number {
  const d = t - start, e = d - dur;
  return d >= -170 && d < -120 ? 0.3 /* a crowd on the plaza at 10:55, 17 June 2022; first pitch taken as 1:20, not checked */ : d >= -120 && d < -75 ? 0.5 : d >= -75 && d < -25 ? 1 : d >= -25 && d < -5 ? 0.6 : d >= -5 && d < 15 ? 0.2
    : e >= -5 && e < 20 ? 1 : e >= 20 && e < 50 ? 0.4 : 0;
}
/** Show the street people of a built context for a time of day (engine.setTime). */
export function showWalkers(ctx: THREE.Object3D, t: number) {
  ctx.userData.clock = t;
  for (const o of ctx.userData.walkers as THREE.Object3D[] ?? []) {
    const k = o.userData.walk as number, { start, dur } = ctx.userData.game as { start: number; dur: number };
    o.visible = k < 0 ? t >= 420 && t <= 1410 : walkShare(t, start, dur) > k * 0.2 + 0.01;
  }
}

export function buildContext(data: ContextData, year: number, game: GameOpts = {}): THREE.Group {
  const g = new THREE.Group(); g.name = 'context-' + year;
  // only buildings that stand wholly inside the modelled area
  // buildings are cut at the edge of the modelled area; slivers left by the cut are dropped
  if (!trimmed.has(data)) trimmed.set(data, {
    ...data, rooftops: data.rooftops.filter(b => b.p.every(q => inNear(q, -4))),
    buildings: data.buildings.map(b => { if (b.p.every(q => inNear(q, -4))) return b; const p = clipNear(b.p, 4); return { ...b, p }; }).filter(b => b.p.length >= 3 && area(b.p) > 420),
  });
  data = trimmed.get(data)!;
  const net = network(data);
  const era = year < 1930 ? 'early' : year < 1970 ? 'mid' : 'late';
  const add = (feature: string, geo: THREE.BufferGeometry, m: THREE.Material, cast = true) => {
    twoFaced(geo, m); const mesh = new THREE.Mesh(geo, m); mesh.userData.feature = feature; mesh.castShadow = cast; mesh.receiveShadow = true; g.add(mesh); return mesh;
  };
  /** Geometry buckets, one mesh per feature and material. */
  const buckets = new Map<string, { gb: GB; feat: string; m: THREE.Material; cast: boolean }>();
  const B = (feat: string, key: string, m?: THREE.Material, cast = true): GB => {
    const k = feat + '|' + key; let b = buckets.get(k);
    if (!b) { b = { gb: key === 'house' || key === 'modern' ? new Walls() : new GB(), feat, m: m ?? (key === 'house' ? houseMat() : key === 'modern' ? modernMat() : CT.mat(key as Parameters<typeof CT.mat>[0])), cast }; buckets.set(k, b); }
    return b.gb;
  };
  const put = (o: THREE.Object3D | null) => { if (o) g.add(o); };
  /** Things that move on the city clock (engine.ts cityT): called with the time and the step, in seconds. */
  const WAVE_S = 366; // south edge of Waveland's sidewalk
  const cityTicks: ((t: number, dt: number) => void)[] = [], clumps: Clump[] = [], treesAt: P2[] = [], gwRim: [P2, P2][] = []; // gwRim: the plaza's edge along Clark's sidewalk, 2017 on, northward
  let trainArrivals = (_t0: number, _t1: number) => 0;
  /** A flat or sloping four-cornered face given as three.js points in ring order, turned to face `want`. */
  const ring = (gb: GB, q: number[][], k: THREE.Color, uvFt: number, want: number[] = [0, 1, 0], uv?: number[]) => {
    const ax = q[1][0] - q[0][0], ay = q[1][1] - q[0][1], az = q[1][2] - q[0][2], bx = q[3][0] - q[0][0], by = q[3][1] - q[0][1], bz = q[3][2] - q[0][2];
    const flip = (ay * bz - az * by) * want[0] + (az * bx - ax * bz) * want[1] + (ax * by - ay * bx) * want[2] < 0;
    const o = flip ? [q[0], q[3], q[2], q[1]] : q, n = gb.pos.length / 3;
    o.forEach((v, i) => { gb.pos.push(v[0], v[1], v[2]); if (uv) { const j = flip ? [0, 3, 2, 1][i] : i; gb.uv.push(uv[j * 2], uv[j * 2 + 1]); } else gb.uv.push(v[0] / uvFt, -v[2] / uvFt); gb.col.push(k.r, k.g, k.b); });
    gb.idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
  };
  const flatUV = (ft: number) => (q: P2): P2 => [q[0] / ft, q[1] / ft];
  /** A band following a line, u across and v along (one tile every `vFt`). */
  const ribbon = (gb: GB, line: P2[], halfW: number, y: number, vFt: number, k = WHITE) => {
    const L = offsetLine(line, halfW), R = offsetLine(line, -halfW); let s = 0;
    for (let i = 0; i < line.length - 1; i++) { const d = dist(line[i], line[i + 1]); ring(gb, [[L[i][0], y, -L[i][1]], [R[i][0], y, -R[i][1]], [R[i + 1][0], y, -R[i + 1][1]], [L[i + 1][0], y, -L[i + 1][1]]], k, 1, [0, 1, 0], [0, s / vFt, 1, s / vFt, 1, (s + d) / vFt, 0, (s + d) / vFt]); s += d; }
  };

  // ------------------------------------------------------------------ ground, near and far
  const roadMain = year < 1930 ? 'brick' : year < 1960 ? 'old' : year < 1990 ? 'mid' : year < 2017 ? 'new' : 'recent'; // recent: the aerial of 17 June 2022 and Clark in 2024 (54299887611); from 2017, an assumption
  // Clark while the streetcars ran (to 1957): vitrified brick in the outer lanes, light granite setts between and beside the rails
  // (1935 photograph research/img/p2/flickr/33922350116.jpg). Asphalt from 1958, after the tracks came out, an assumption.
  const clarkCars = year <= FEATURES.streetcar.to!, gBrick = CT.groundMat('rdbrick', () => CT.paving('brick'), 2, 1.6);
  const roadRes = year < 1930 ? 'macadam' : roadMain, alley = year < 1930 ? 'alleyDirt' : year < 1955 ? 'cinder' : 'alleyConc';
  const gMain = CT.groundMat('rd' + roadMain, () => CT.paving(roadMain), 2, roadMain === 'brick' ? 1.6 : 0.7), gRes = CT.groundMat('rd' + roadRes, () => CT.paving(roadRes as 'old'), 1, 0.7);
  const gAlley = CT.groundMat('al' + alley, () => CT.paving(alley), 1, 0.8), gWalk = CT.groundMat('walk' + (year < 1950), () => CT.sidewalkTex(year < 1950), 0, 0.5);
  const gGrass = CT.groundMat('yard', () => CT.grassTex('yard'), 0, 0.6), gLot = CT.groundMat('lot' + era, () => CT.lotTex(era), 0, 0.6);
  const Y_ROAD = -0.5, Y_BASE = -0.62, Y_FLAT = -0.46;
  {
    B('streets', 'lot', gLot, false).poly(gridBox(NEAR.e0, NEAR.n0, NEAR.e1, NEAR.n1), Y_BASE, WHITE, flatUV(96));
    // the ballpark's own block is paved wherever the park does not cover it
    // red clay pavers inside the property line from 2008: the Clark plaza and Gate D by 2008-10, the corner by 2010-14
    // (research/catalog/facade-old.md; the corner is paved with the rest from 2008, an assumption)
    if (year >= 2008) B('streets', 'apronBrick', CT.groundMat(year >= 2017 ? 'apronBrick17' : 'apronBrick', year >= 2017 ? CT.brickPavers17 : () => CT.brickPavers(), 0, 0.5), false).poly(PARK_BLOCK, -0.45, WHITE, flatUV(64));
    // to 1929: light, even stone screenings, rolled. No photograph shows this ground, so the surface is an assumption; what is
    // documented is that it was open space, kept for shops never built and used for automobiles (research/catalog/early-outside.md)
    else B('streets', 'apron', CT.groundMat('apron4' + (year < 1930 ? 0 : year < 1960 ? 1 : 2), () => CT.paving(year < 1930 ? 'screenings' : year < 1960 ? 'gravel' : 'alleyConc'), 0, 0.5), false).poly(PARK_BLOCK, -0.45, K(year < 1930 ? 0xf2eee4 : year < 1960 ? 0xe6e8ee : 0xd0cec8), flatUV(64)); // 1951 aerial: near-white open ground from the stand to the Addison kerb, three times as light as the street; held 1930-59, an assumption
    if (year < 1923) B('streets', 'flatstrip1', CT.groundMat('cinder', () => CT.paving('cinder'), 3, 0.6), false).poly([[-225.5, 364.5], [-225.5, -108], [-172, -108], [-172, 364.5]].map(q => fromGrid(q[0], q[1])), Y_FLAT + 0.04, K(0xd6d0c4), flatUV(64));
    // the model stops at the edge of the surrounding blocks and stands on a plain base, like a site model
    const base = B('streets', 'plain', undefined, false), bk = K(0x23272c), c4 = gridBox(NEAR.e0 + 0.75, NEAR.n0 + 0.75, NEAR.e1 - 0.75, NEAR.n1 - 0.75); // just inside the cut, so the cut never grazes these faces
    for (let w = 0; w < 4; w++) { const a = c4[w], b = c4[(w + 1) % 4]; base.wall(b, a, -22, Y_BASE, 0, 1, 0, 1, bk); }
  }

  // ------------------------------------------------------------------ streets, sidewalks and markings
  const paint = B('streets', 'roadPaint', roadPaint(), false);
  {
    // Addison is smooth, light and shining after rain in the 1914 game-day photograph (early-outside.md 1.1), so asphalt, not
    // brick; held to 1929. The other main streets keep the brick (assumed).
    const gAdd = year < 1930 ? CT.groundMat('rdold', () => CT.paving('old'), 2, 0.7) : gMain, addK = year >= 1930 && year < 1960 ? K(0xa6a7aa) : WHITE; // dark asphalt in the 1951 and 1958 aerials; held from 1930, an assumption
    const rd = (r: Road) => (year < 1930 && /Addison/.test(r.name) ? B('streets', 'addisonOld', gAdd, false) : r.service ? B('streets', 'alley', gAlley, false) : clarkCars && /Clark/.test(r.name) ? B('streets', 'clarkBrick', gBrick, false) : r.main ? B('streets', 'main', gMain, false) : B('streets', 'res', gRes, false));
    for (const s of net.segs) {
      const m: P2 = [(s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2], clark = /Clark/.test(s.r.name);
      if (!clark && !inNear(s.a, 30) && !inNear(s.b, 30) && !inNear(m)) continue;
      const L = dist(s.a, s.b), w = s.r.hw, tx = (s.b[0] - s.a[0]) / L, ty = (s.b[1] - s.a[1]) / L, x = w * 0.5, y = s.r.service ? Y_ROAD - 0.04 : Y_ROAD;
      const a: P2 = [s.a[0] - tx * x, s.a[1] - ty * x], b: P2 = [s.b[0] + tx * x, s.b[1] + ty * x];
      ring(rd(s.r), [[a[0] - ty * w, y, -(a[1] + tx * w)], [b[0] - ty * w, y, -(b[1] + tx * w)], [b[0] + ty * w, y, -(b[1] - tx * w)], [a[0] + ty * w, y, -(a[1] - tx * w)]], /Addison/.test(s.r.name) ? addK : WHITE, 64);
    }
    // oil, cracks, patches and gutter grime on the asphalt (streetwear.ts); none on brick or macadam
    /** Beside the park since 2015 the roadway ends at the new curb: the wear stops there too, or it shows through the walk from the air. */
    const toCurb = (pc: typeof net.pieces[number]) => { for (const sg of [1, -1]) { const o = parkCurb(year, pc, sg); if (o == null) continue; const k = -sg * (pc.r.hw - o) / 2, mv = (q: P2): P2 => [q[0] + pc.n[0] * k, q[1] + pc.n[1] * k]; return { ...pc, a: mv(pc.a), b: mv(pc.b), r: { ...pc.r, hw: (pc.r.hw + o) / 2 } }; } return pc; };
    if (year >= 1930) { const w = B('streets', 'wear', wearMat(), false); for (const pc of net.pieces) if (!pc.r.service && pc.inNear && inNear(pc.m, 0) && !(clarkCars && /Clark/.test(pc.r.name))) wear(w, toCurb(pc), Y_ROAD + 0.012, year >= 2018 && /Clark|Addison/.test(pc.r.name)); } // both read as one even pale surface with a few manholes in June 2022
    // Seminary Avenue beside the park's west wall, a street until it was vacated in 2014
    if (year <= 2014) B('streets', 'res', gRes, false).poly(gridBox(-306, -150, -226, 372), Y_ROAD, WHITE, flatUV(64));

    // the park-side sidewalks are red pavers: Waveland and Sheffield from the 2006 bleacher rebuild (2006-07 street-wall
    // photographs), Clark and Addison from 2015 (handoff 3C.6; research/catalog/facade-old.md)
    const pavers = B('streets', 'walkBrick', CT.groundMat(year >= 2017 ? 'walkBrick17' : 'walkBrick', year >= 2017 ? CT.brickPavers17 : () => CT.brickPavers(), 1, 0.5), false);
    const parkSide = (pc: Piece, sg: number, d: number) => pointInPoly([pc.m[0] + pc.n[0] * sg * d, pc.m[1] + pc.n[1] * sg * d], PARK_BLOCK);
    // Sheffield's and Waveland's walks are redder than the plaza's bricks, and paler in the sun (June 2022 aerial, 198-207 164 140)
    const paversE = year >= 2017 ? B('streets', 'walkBrickE', CT.groundMat('walkBrick', () => CT.brickPavers(), 1, 0.5), false) : pavers, paverK = year >= 2017 ? new THREE.Color(1.5, 1.42, 1.34) : WHITE;
    /** Clark's east side along Gallagher Way, 2017 on: the plaza's own pavers up to the curb (plazaGround.ts). */
    const gwSide = (pc: Piece, sg: number) => { const [e, n] = toGrid(pc.m); return year >= 2017 && /Clark/.test(pc.r.name) && n > -138 && n < WAVE_S && toGrid([pc.m[0] + pc.n[0] * sg * 10, pc.m[1] + pc.n[1] * sg * 10])[0] > e; };
    const parkWalk = (pc: Piece, sg: number, d: number) => parkSide(pc, sg, d)
      && (/Waveland|Sheffield/.test(pc.r.name) ? year >= 2006 : /Clark|Addison/.test(pc.r.name) ? year >= 2015 : false);
    // No grass on the park side of Waveland and Sheffield from 1923: the Tribune's photograph of the bombed ticket booths (October 1923,
    // research/img/p2/early/) shows scored concrete right up to Sheffield's wall, and a 2003 photograph from the 'L' the same from
    // wall to curb with no tree. Waveland is taken to match it (assumption). The grass of c.1900-14 is held to 1922.
    const walk = B('streets', 'walk', gWalk, false), grass = B('streets', 'grass', gGrass, false), conc = K(0xcfcdc6), curbK = K(year < 1950 ? 0xb9b4a8 : 0xc4c2bc), green = K(year < 1930 ? 0xd8d0a8 : 0xe2d6b4);
    /** No verge before the office on Waveland nor before the firehouse across from it: paved from wall to curb (17 June 2022 aerial). */
    const paved = (q: P2) => (q[1] < 366 ? q[0] < -226 && q[0] > -420 : q[0] > -245 && q[0] < -150);
    for (const pc of net.pieces) {
      const r = pc.r; if (r.service || !pc.inNear || !inNear(pc.m, 60)) continue;
      for (const sg of [1, -1]) {
        if (!pc.open[sg > 0 ? 0 : 1]) continue;
        const at = (q: P2, d: number, y: number) => [q[0] + pc.n[0] * sg * d, y, -(q[1] + pc.n[1] * sg * d)];
        const out = parkCurb(year, pc, sg), oa = out == null ? 0 : parkCurb(year, pc, sg, pc.a)! - out, ob = out == null ? 0 : parkCurb(year, pc, sg, pc.b)! - out; // the new curb is not parallel to the street everywhere
        const band = (gb: GB, d0: number, y0: number, d1: number, y1: number, k: THREE.Color, want = [0, 1, 0]) => { const f = (d: number, o: number) => (d < r.hw + r.walk ? d + o : d); ring(gb, [at(pc.a, f(d0, oa), y0), at(pc.b, f(d0, ob), y0), at(pc.b, f(d1, ob), y1), at(pc.a, f(d1, oa), y1)], k, 20, want); };
        const bare = year >= 1923 && /Waveland|Sheffield/.test(r.name) && (out != null || parkSide(pc, sg, r.hw + r.walk + 4)) || (year >= 2018 && /Waveland/.test(r.name) && paved(toGrid([pc.m[0] + pc.n[0] * sg * (r.hw + r.walk), pc.m[1] + pc.n[1] * sg * (r.hw + r.walk)])));
        const gw = gwSide(pc, sg), pw = r.green && !bare && !gw ? Math.min(8, r.walk * 0.42) : 0, d0 = out ?? r.hw, d1 = d0 + (out != null ? 2.2 /* a broad pale curb (June 2022 aerial) */ : 0.6), d2 = d1 + pw, east = /Sheffield|Waveland/.test(r.name), pvG = east ? paversE : pavers, pvK = east ? paverK : WHITE, d3 = r.hw + r.walk;
        band(walk, d0, Y_ROAD, d0, 0, curbK, [-pc.n[0] * sg, 0.2, pc.n[1] * sg]); band(walk, d0, 0, d1, 0, curbK);
        if (pw) band(grass, d1, 0, d2, 0, green);
        // The verge on Sheffield's far side stands inside a low rail of dark pipe, knee high, along the curb and along the walk with a
        // rail across at each opening (6 August 1977, Library of Congress afc1981004.b71991, research/img/realism-new/loc1977-17 to
        // -26.jpg). Drawn 1970-85: any year but 1977 is an assumption, and so is where the openings come.
        if (pw && year >= 1970 && year <= 1985 && /Sheffield/.test(r.name)) {
          const [e, n] = toGrid([pc.m[0] + pc.n[0] * sg * d1, pc.m[1] + pc.n[1] * sg * d1]);
          if (e > SHEFFIELD_E && n > ADDISON_N + 34 && n < 366) verge(B('streets', 'plain'), pc.a, pc.b, pc.n, sg, d1 + 0.5, d2 - 0.25);
        }
        if (!gw) { if (out != null || parkWalk(pc, sg, d3 + 4)) band(pvG, d2, 0, d3, 0, pvK); else band(walk, d2, 0, d3, 0, conc); }
        // the run-off beyond the sidewalk lies over the park's apron on the park side: brick with it from 2008
        if (gw) { const e = (q: P2, o: number): P2 => [q[0] + pc.n[0] * sg * (d3 + o), q[1] + pc.n[1] * sg * (d3 + o)], a = e(pc.a, 0), b = e(pc.b, 0); gwRim.push((pc.t[0] * pc.n[1] - pc.t[1] * pc.n[0]) * sg > 0 ? [b, a] : [a, b]); }
        else if (year >= 2008 && parkSide(pc, sg, d3 + 4)) band(pvG, d3, 0, d3 + 13, Y_BASE, pvK);
        else band(r.green && !bare ? grass : walk, d3, 0, d3 + 13, Y_BASE, r.green && !bare ? green : conc);
      }
    }
    // the park's own corner at Clark and Addison, where the two sidewalks end short of each other: paved with them
    {
      const kite = [[-178, -219], [-185.9, -222.1], [-181.4, -230], [-178.6, -232.2], [-175, -232.2]].map(q => fromGrid(q[0], q[1])), gb = year >= 2015 ? pavers : walk, k = year >= 2015 ? WHITE : conc;
      gb.poly(kite, -0.015, k, flatUV(20)); for (let i = 1; i < 4; i++) gb.wall(kite[i], kite[i + 1], Y_ROAD, -0.015, 0, dist(kite[i], kite[i + 1]) / 20, 0, 0.03, curbK);
    }
    // 2015 on: the corners where the new curbs meet, in the same brick, the curb turning on about 14 ft (2022 aerial, 2021 photograph
    // of the bleacher gate)
    if (year >= 2015) {
      const [E, N] = CURB15, A = ADDISON_N + 22, R = 14, arc = (e: number, n: number, a0: number): P2[] => Array.from({ length: 9 }, (_, i) => { const a = a0 + (i / 8) * Math.PI / 2; return [e + R * Math.cos(a), n + R * Math.sin(a)] as P2; });
      const corner = (pts: P2[], c0: number, c1: number) => { const p = pts.map(q => fromGrid(q[0], q[1])); pavers.poly(p, -0.02, WHITE, flatUV(20)); for (let i = c0; i < c1; i++) curbs.wall(p[i], p[i + 1], Y_ROAD, -0.02, 0, dist(p[i], p[i + 1]) / 20, 0, 0.03, curbK); };
      const curbs = walk;
      corner([[364, 367], [E, 367], ...arc(E - R, N - R, 0), [364, N]], 1, 11);
      corner([[364, A], ...arc(E - R, A + R, -Math.PI / 2), [E, -196], [364, -196]], 0, 10);
    }
    // paint: centre lines, parking and bicycle lanes, crosswalks
    const white = K(0xe6e4dc), yellow = K(0xd9a521), py = Y_ROAD + 0.03;
    const line = (pc: Piece, off: number, wd: number, k: THREE.Color, f0 = 0, f1 = 1) => {
      const a: P2 = [pc.a[0] + (pc.b[0] - pc.a[0]) * f0, pc.a[1] + (pc.b[1] - pc.a[1]) * f0], b: P2 = [pc.a[0] + (pc.b[0] - pc.a[0]) * f1, pc.a[1] + (pc.b[1] - pc.a[1]) * f1];
      const o = (q: P2, d: number) => [q[0] + pc.n[0] * d, py, -(q[1] + pc.n[1] * d)]; ring(paint, [o(a, off - wd / 2), o(b, off - wd / 2), o(b, off + wd / 2), o(a, off + wd / 2)], k, 8);
    };
    // Clark between the plaza and the hotel (June 2022, research/img/p2/zachary/2022_Hotel_Zachary_Chicago.jpg): a double yellow line from Addison to
    // the pylon, then only worn yellow dashes; a row of short white dashes on the hotel's side of it; no lane lines. Held from 2018 on, and
    // the dashes on to Waveland, by assumption.
    if (year >= 2018) {
      const seg = (n0: number, n1: number, off: number, wd: number, k: THREE.Color) => { const a = fromGrid(clarkE(n0), n0), b = fromGrid(clarkE(n1), n1), L = dist(a, b), nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L, V = (q: P2, d: number) => [q[0] + nx * d, py, -(q[1] + ny * d)]; ring(paint, [V(a, off - wd / 2), V(a, off + wd / 2), V(b, off + wd / 2), V(b, off - wd / 2)], k, 8); };
      for (const off of [-0.45, 0.45]) { seg(-212, -122, off, 0.35, yellow); seg(-122, -14, off, 0.35, yellow); } for (let n = -5; n < 340; n += 19.1) seg(n, n + 4.4, 0, 0.35, K(0xb09a62)); for (let n = -99; n < -31; n += 7) seg(n, n + 2.2, -4, 0.35, white);
    }
    // Addison from Clark to Sheffield (17 June 2022, public/photos/aerial-clark-addison-2022.jpg): only worn yellow dashes about 4.5 ft long every
    // 23.5 ft on the crown, and one white line on the south side. No lane lines can be made out in November 2025 either (2025_addison-sheffield-corner-
    // sportsbook_4921.jpg). Held from 2018, an assumption.
    if (year >= 2018) {
      const flat = (e0: number, e1: number, n: number, wd: number, k: THREE.Color) => { const V = (e: number, m: number) => { const q = fromGrid(e, m); return [q[0], py, -q[1]]; }; ring(paint, [V(e0, n - wd / 2), V(e1, n - wd / 2), V(e1, n + wd / 2), V(e0, n + wd / 2)], k, 8); };
      for (let e = 30 - 23.6 * 7; e < 355; e += 23.6) flat(e - 2.25, e + 2.25, -252.5, 0.5, K(0xd6ae4a));
      flat(106, 137, -263.5, 0.4, white);
    }
    const bare = (name: string, q: P2) => year >= 2018 && (besideHotel(name, q) || (/Addison/.test(name) && q[0] > -194 && q[0] < 390));
    // Centre lines. The 1951 aerial (research/img/neighborhood/loc_1951_aerial_grogan_full.jpg) shows one continuous white line
    // along Addison, streetcar tracks and no line on Clark, and no line on Sheffield or Waveland. So before 1971: Addison a solid
    // white line, Sheffield and Racine none (both held from 1951 over 1935-70, an assumption), Clark after the streetcars a dashed
    // white line (no photograph). The 1935 start and the double yellow from 1971 are assumptions; no photograph dates them.
    if (year >= 1935) for (const pc of net.pieces) {
      const r = pc.r; if (!r.main || !pc.clear || !pc.inNear || narrowed(year, pc) || bare(r.name, toGrid(pc.m))) continue; // no paint on the narrowed block (2022 aerial)
      const tracks = /Clark/.test(r.name) && year <= FEATURES.streetcar.to!;
      if (!tracks) {
        if (year >= 1971) { line(pc, -0.45, 0.35, yellow); line(pc, 0.45, 0.35, yellow); }
        else if (/Addison/.test(r.name)) line(pc, 0, 0.45, white);
        else if (/Clark/.test(r.name)) line(pc, 0, 0.45, white, 0.1, 0.6);
      }
      if (year >= 1985) for (const sg of [1, -1]) { line(pc, sg * (r.hw - 8), 0.35, white); if (year >= 2012 && !/Racine/.test(r.name)) line(pc, sg * (r.hw - 13), 0.35, white); }
    }
    if (year >= 1935) for (const nd of net.nodes) {
      if (!inNear(nd.p, -40)) continue;
      const r = nd.r, t = nd.t, n: P2 = [-t[1], t[0]], c0 = nd.other + 5, at = (d: number, o: number) => [nd.p[0] + t[0] * d + n[0] * o, py, -(nd.p[1] + t[1] * d + n[1] * o)];
      const bar = (d0: number, d1: number, o0: number, o1: number) => ring(paint, [at(d0, o0), at(d1, o0), at(d1, o1), at(d0, o1)], white, 8);
      // Crosswalks: before 1990 two bars only where two main streets cross (the 1951 aerial shows them across Addison at Clark and
      // nothing at Waveland and Kenmore); zebras on the main streets from 1990 and two bars elsewhere (no photograph dates either), but at Clark and Addison two plain
      // lines to 2010 (2007 photograph research/img/p2/facade-old/2007_clark_addison_overall_highsm64239.jpg; how long after is an assumption)
      const X0 = toGrid(nd.p), corner = Math.hypot(X0[0] + 194, X0[1] + 254) < 90 && year <= 2010;
      // a zebra also across Waveland's mouth at Clark (aerial-clark-addison-2022.jpg, 17 June 2022; held back to 2018, an assumption)
      const mouth = year >= 2018 && /Waveland/.test(r.name) && Math.hypot(X0[0] + 260, X0[1] - 435) < 110;
      if (year >= 1990 && (r.main || mouth) && !corner) { for (let o = -r.hw + 2; o < r.hw - 3; o += 4.2) bar(c0, c0 + 9, o, o + 2); }
      else if (year >= 1990 || nd.main) { bar(c0, c0 + 0.6, -r.hw + 1, r.hw - 1); bar(c0 + 8, c0 + 8.6, -r.hw + 1, r.hw - 1); }
      if (year >= 1960) bar(c0 + 13, c0 + 14.2, year >= 1971 ? 0.8 : 0.3, r.hw - 1); // stop bar on the approach side (from 1960, an assumption)
    }
  }

  // ------------------------------------------------------------------ buildings
  const heights = new Map<number, number>();
  const soot = year < 1920 ? 0.94 : year < 1962 ? 0.8 : year < 1985 ? 0.9 : 1;
  // Flat roofs: 1951 aerial (research/img/neighborhood/loc_1951_aerial_grogan_full.jpg): two in three are pale gravel, near white
  // in the sun, the rest dark tar. White and silver membranes join them later (2022 aerial, public/photos/aerial-from-center-field-
  // 2022.jpg); the years 1975 and 2005 for that, and the 1951 mix before 1951, are assumptions.
  // before 1975: about six flat roofs in eight are pale gravel in the 1951 aerial, nearly as light as the open ground; held back to 1914 and on to 1974, an assumption
  const ROOFS = (year < 1975 ? [0xc9c4b8, 0x57544f, 0xbfb9ad, 0xcfcabf, 0xc4beb2, 0x7d7870, 0xb8b2a6, 0xc2bcb0] : [0xb0aba0, 0x57544f, 0xa39e94, 0xbab5aa, 0x4d4a46, 0x938e85, 0x6f6b63, 0xaaa59a]).concat(year >= 1975 ? [0x9c9e9c, 0x4a4846, 0xa9aaa6] : [], year >= 2005 ? [0xc9cac6, 0xd6d7d2, 0xb7b9b6] : []);
  const FRAME_PAINT = [0xe8e4d8, 0xd9d2bc, 0xc9ccc0, 0xb7a98c, 0xa7b0a4, 0xe0d8c4, 0x8f8676, 0xd8c9a0];
  /** Height of the parapet over the roof, feet, where it is known. */
  const PARAPET: Record<number, number> = { 1265761908: 1.3, 8260487461: 0, 8260487462: 0, 210328639: 0 /* the parapet is the frame's */ };
  /** The brick of each building already standing: its tint and its lot, for what is built on to it. */
  const lots = new Map<number, [THREE.Color, number]>();
  interface Spec { key: string; id: number; p: P2[]; storeys: number; feat: string; style: Style; face?: 'red' | 'brown' | 'stone' | 'buff'; color?: number; hip?: boolean; gable?: boolean; paint?: number; roofK?: number; pitch?: number; /** no chimneys, porches or made-up roof plant: the roof is known */ bare?: boolean; coping?: number; /** darker or lighter than its lot of brick */ tone?: number; /** the building whose lot of brick it shares */ like?: number }
  /** Feet from the middle of a wall to the sidewalk in front of it. */
  const yardOf = (a: P2, b: P2) => { const q = nearest(net, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); return q.r ? q.d - q.r.hw - q.r.walk : 99; };
  /** The roofs across from the bleachers, where the stands are: no made-up decks there. */
  const club = (q: P2) => { const [e, n] = toGrid(q); return (n > 430 && n < 620 && e > -270 && e < 430) || (e > 450 && e < 640 && n > -60 && n < 450); };
  const emit = (s: Spec) => {
    const A = analyse(net, s.key, s.p), p0 = A.p, lot = s.like ?? s.id, h0 = hash(lot * 1.7), h1 = hash(lot * 3.1 + 7), h2 = hash(lot * 5.3 + 2);
    const n = LEVELS[s.id] ?? Math.max(1, Math.round(s.storeys)), modern = s.style === 'glass' || s.style === 'nbrick' || s.style === 'panel' || s.style === 'mid';
    const base = s.style === 'flat' || s.style === 'inst' || s.style === 'frame' || KNOWN[s.id] ? 3 : 0, h = s.storeys * 11.5 + 3, sh = (h - base) / n;
    const par = s.style === 'frame' || s.hip || s.gable ? 0 : s.style === 'plain' ? 1.2 : PARAPET[s.id] ?? (modern ? 3.4 : 2.6), top = h + par, y0 = -0.7;
    const t = (s.tone ?? 0.82 + 0.32 * h0) * (modern ? 1 : soot), tint = s.tone && s.bare ? new THREE.Color(t * 0.8, t * 1.0, t * 1.02) : new THREE.Color(t, t * (0.95 + 0.09 * h1), t * (0.90 + 0.13 * h2)); // every building its own lot of brick; which is darker is made up
    const wallK = s.style === 'frame' ? K(s.paint ?? FRAME_PAINT[Math.floor(h1 * FRAME_PAINT.length)]).multiplyScalar(soot) : s.style === 'plain' ? K(s.color ?? 0xb9b4a8).multiplyScalar(0.95 * (year < 1962 ? 0.92 : 1)) : tint;
    const atlas = B(s.feat, 'atlasOld'), rows = CT.OLD.rows, stripsRow = CT.OLD.strips;
    let up = 0, gr = 0, strip = -1, baseStrip = -1;
    if (s.style === 'shop') gr = h0 < 0.5 ? CT.OLD.shopA : CT.OLD.shopB;
    else if (s.style === 'ware' && s.id !== WARE) { up = gr = CT.OLD.ware; strip = 0; }
    else if (s.style === 'inst') { up = gr = s.face === 'brown' ? CT.OLD.instTan : CT.OLD.inst; strip = 1; baseStrip = 4; }
    // the flats, the frame houses and the floors over the shops are built and shaded in houses.ts
    const hw = B(s.feat, 'house') as Walls, own = s.style === 'flat' || s.style === 'shop' || s.style === 'frame' || !!KNOWN[s.id], wall = BRICK[lot] ?? (s.id === 210328639 ? WALL.metal : s.style === 'frame' ? WALL.board : WALL[(s.style === 'shop' && s.face === 'stone' ? 'buff' : s.face ?? 'red')]), bld = 0.05 + 0.9 * hash(lot * 0.913 + 3), hk = s.style === 'frame' ? wallK : tint;
    lots.set(s.id, [tint, bld]);
    const yard = p0.map((q, i) => yardOf(q, p0[(i + 1) % p0.length])), plan = own ? layout(p0, A.face, yard, s.id, s.style === 'flat' && !s.hip && !s.gable && !FLAT_FRONT.has(s.id)) : null, p = plan?.p ?? p0;
    const side = (a: P2, b: P2, y1: number, i: number) => { // party, side and rear walls: common brick, or boards on a frame house, its windows here and there
      // 3621-25 N Sheffield: the front's stone turns the corner as far as the side wall proper (1977, loc1977-17)
      const m = s.style === 'frame' ? WALL.board : s.id === 210329839 || s.id === 210329869 ? WALL.red /* 3617, 3619: brick behind the stone (first-base-grandstand-2012.jpg, June 2022 aerial) */ : (modern && KNOWN[s.id]) || (s.bare && s.style === 'flat') || (s.id === 210329877 && toGrid(a)[0] < 457 && toGrid(b)[0] < 457) ? wall : WALL.common; let y = base; if (base) hw.panel(a, b, y0, base, OPEN.none, s.style === 'frame' ? WALL.base : m, s.style === 'frame' ? tint : hk, bld);
      for (let f = 0; f < n; f++, y += sh) hw.panel(a, b, f || base ? y : y0, y + sh, dist(a, b) < 5 ? OPEN.none : OPEN.side, m, hk, bld, hash(s.id + i * 7.3 + f * 1.9)); if (y1 > y) hw.panel(a, b, y, y1, OPEN.none, m, hk, bld);
    };
    const doors: [number, number, number][] = []; // middle and half width
    /** A door's surround in the wall from a to b, and the steps up to it unless it is at the sidewalk. */
    const doorway = (a: P2, b: P2, grade: boolean) => {
          const w = dist(a, b), tx = (b[0] - a[0]) / w, ty = (b[1] - a[1]) / w, at = (q: number, o = 0): P2 => [a[0] + tx * (w / 2 + q) + ty * o, a[1] + ty * (w / 2 + q) - tx * o], yd = grade ? y0 : base, hx = Math.min(2.1, w * 0.5 - 0.6), tm = s.style === 'frame' ? WALL.board : WALL.trim, tk = s.style === 'frame' ? wallK : tint;
          if (grade) { const q = at(0); doors.push([q[0], q[1], hx + 0.8]); }
          if (hx > 0.8) {
            for (const sg of [-1, 1]) hw.block(at(sg * (hx + 0.4) - 0.4), at(sg * (hx + 0.4) + 0.4), 0.4, yd, yd + 9.1, tm, tk, bld);
            hw.run([at(-hx - 0.95), at(hx + 0.95)], [[0, yd + 9], [0.5, yd + 9], [0.55, yd + 9.8], [0.95, yd + 10.1], [0.95, yd + 10.4], [0, yd + 10.6]], tm, tk, bld);
            if (!grade) {
              const N = 6, rise = (base - y0 - 0.2) / N, tread = 0.92, land = 1.2, sw = hx + 0.5, wood = s.style === 'frame', sm = wood ? WALL.board : WALL.base, sk = wood ? K(0x9a958a).multiplyScalar(soot) : tint, iron = K(0x1b1d1c), rl = B(s.feat, 'plain');
              for (let q = 0; q < N; q++) hw.block(at(-sw), at(sw), land + (N - 1 - q) * tread, y0, y0 + 0.2 + (q + 1) * rise, sm, sk, bld);
              for (const sg of [-1, 1]) { // a hand rail each side, on thin posts
                const foot = at(sg * sw, land + (N - 1) * tread), head = at(sg * sw, land), yf = y0 + 0.2 + rise, ang = Math.atan2(-(tx), ty);
                for (let q = 0; q <= 5; q++) { const f = q / 5, o: P2 = [foot[0] + (head[0] - foot[0]) * f, foot[1] + (head[1] - foot[1]) * f]; rl.box(o[0], o[1], yf + (base - yf) * f - 0.1, 0.09, 3.0, 0.09, ang, iron); }
                const e = 0.07, wx = tx * e, wy = ty * e, A3 = (q: P2, y: number, g: number) => [q[0] + wx * g, y, -(q[1] + wy * g)];
                for (const g of [-1, 1]) { const q = [A3(foot, yf + 2.85, g), A3(head, base + 2.85, g), A3(foot, yf + 3.0, g), A3(head, base + 3.0, g)]; if (g * sg < 0 === true) rl.quad(q[0], q[1], q[2], q[3], [0, 0, 0.2, 0.02], iron); else rl.quad(q[1], q[0], q[3], q[2], [0, 0, 0.2, 0.02], iron); }
                rl.quad(A3(foot, yf + 3.0, -1), A3(foot, yf + 3.0, 1), A3(head, base + 3.0, -1), A3(head, base + 3.0, 1), [0, 0, 0.02, 0.2], iron); rl.quad(A3(foot, yf + 3.0, 1), A3(foot, yf + 3.0, -1), A3(head, base + 3.0, 1), A3(head, base + 3.0, -1), [0, 0, 0.02, 0.2], iron);
              }
            }
          }
        };
    if (plan) for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length], bays = plan.sides[i]; if (!bays && s.id !== ELIZA && s.id !== WARE) { side(a, b, top, i); continue; }
      const L = dist(a, b), shop = s.style === 'shop' && L >= 5; let x = 0;
      const known = L > 15 ? KNOWN[s.id]?.(year, Math.abs(toGrid(b)[0] - toGrid(a)[0]) > Math.abs(toGrid(b)[1] - toGrid(a)[1])) : undefined;
      if (known) { // a front drawn from its own photographs: floor by floor from the ground, each a row of [feet, opening, wall]; low: the basement
        const at = (q: number): P2 => [a[0] + (b[0] - a[0]) * q / L, a[1] + (b[1] - a[1]) * q / L];
        const grade = yardOf(a, b) < 6.5;
        for (let f = 0; f < n; f++) { const row = known.floors[Math.min(f, known.floors.length - 1)], sum = row.reduce((t, q) => t + q[0], 0); let q0 = 0;
          row.forEach(([w, o, m], j) => { const q1 = q0 + w / sum * L, c = at(q0), d = at(q1), door = o === OPEN.door, walk = door && grade; hw.panel(c, d, f ? base + f * sh : walk ? y0 : base, base + (f + 1) * sh, o, m ?? wall, tint, bld, hash(s.id * 1.3 + j * 11.9 + f * 5.3), q0);
            if (!f && !walk) hw.panel(c, d, y0, base, door || w < 5 ? OPEN.none : known.low[0], known.low[1], tint, bld, hash(s.id + j), q0); if (door) doorway(c, d, grade); q0 = q1; }); }
        if (par) hw.panel(a, b, h, top, OPEN.none, known.top ?? wall, tint, bld); continue;
      }
      if (!bays) continue;
      if (shop) { const [v0, v1] = CT.rowV(gr, rows); atlas.wall(a, b, y0, base + sh, 0, Math.max(0.5, Math.round(L / 12) / 2), v0, v1, tint); } // the shop front, from the atlas
      bays.forEach((c, j) => {
        const grade = c.door && (yardOf(c.a, c.b) < 6.5 || base === 0), sd = (f: number) => hash(s.id * 1.3 + i * 3.7 + j * 11.9 + f * 5.3);
        for (let f = shop ? 1 : 0; f < n; f++) { const ya = f ? base + f * sh : grade ? y0 : base; hw.panel(c.a, c.b, ya, base + (f + 1) * sh, f ? c.up : c.gr, wall, hk, bld, sd(f), x); }
        if (base && !grade) hw.panel(c.a, c.b, y0, base, c.low, WALL.base, tint, bld, sd(9), x);
        if (par) hw.panel(c.a, c.b, h, top, OPEN.none, wall, hk, bld, 0.5, x);
        if (c.door && !shop) doorway(c.a, c.b, grade);
        x += dist(c.a, c.b);
      });
    }
    // along each unbroken front: the ledge over the basement, broken where a door stands at the sidewalk, and the cornice
    const open = (line: P2[]) => { // the parts of a front between its doors at the sidewalk
      const parts: P2[][] = [[line[0]]]; for (let i = 0; i < line.length - 1; i++) { const a = line[i], L = dist(a, line[i + 1]) || 1; for (const d of doors) { const t = ((d[0] - a[0]) * (line[i + 1][0] - a[0]) + (d[1] - a[1]) * (line[i + 1][1] - a[1])) / L; const q = (x: number): P2 => [a[0] + (line[i + 1][0] - a[0]) * x / L, a[1] + (line[i + 1][1] - a[1]) * x / L]; if (t > 0 && t < L && dist(q(t), [d[0], d[1]]) < 0.5) { parts[parts.length - 1].push(q(Math.max(0.01, t - d[2]))); parts.push([q(Math.min(L - 0.01, t + d[2]))]); } } parts[parts.length - 1].push(line[i + 1]); }
      return parts; };
    if (plan && (s.style === 'flat' || s.style === 'shop')) for (const line of fronts(plan)) {
      if (base) for (const part of open(line)) hw.run(part, [[0, base - 0.25], [0.22, base - 0.25], [0.22, base], [0, base + 0.12]], WALL.trim, tint, bld);
      if (!par) continue;
      if (wall === WALL.stone || wall === WALL.brown) { const mk = wall === WALL.stone ? WALL.trim : WALL.metal; hw.run(line, [[0, h - 0.9], [0.18, h - 0.8], [0.18, h + 0.4], [0.35, h + 0.5]], mk, tint, bld); hw.run(line, [[0.35, h + 0.5], [1.15, h + 0.75], [1.35, h + 1.3], [1.4, h + 1.6], [0, h + 1.85]], mk, tint, bld); }
      else { if (lot !== 826048746) /* 1040-42 W Waveland: plain brick up to the coping, diamonds in it */ hw.run(line, [[0, h - 0.6], [0.16, h - 0.5], [0.16, h - 0.1], [0.36, h], [0.36, h + 0.5], [0, h + 0.62]], WALL.trim, tint, bld); hw.run(line, [[0, top - 0.75], [0.2, top - 0.7], [0.2, top + 0.02], [0, top + 0.02]], WALL.trim, tint, bld); }
    }
    // a building of today (modern.ts): bays of equal width, shops or wide windows at the sidewalk, a coping
    const anew = modern && !plan;
    if (anew) {
      const mw = B(s.feat, 'modern') as Walls, sk = { nbrick: SKIN.dark, panel: SKIN.precast, glass: SKIN.fascia, mid: SKIN.buff }[s.style as 'nbrick'], big = A.area > 9000, bw = s.style === 'glass' ? 22 : s.style === 'panel' ? 14 : big ? 15.5 : 12.5, cope = s.style === 'nbrick' || s.style === 'glass' ? SKIN.black : SKIN.trim;
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length], L = dist(a, b); if (L < 0.05) continue; const street = A.face[i], m = Math.max(1, Math.round(L / bw)), at = (q: number): P2 => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
        for (let j = 0; j < m; j++) {
          const qa = at(j / m), qb = at((j + 1) / m), x = L * j / m, small = L / m < 5.5, hs = hash(s.id * 0.7 + i * 5.3 + j * 1.9);
          for (let f = 0; f < n; f++) {
            const kind = small ? PANE.none : !f ? street ? (big || A.shop || s.feat === 'newBuild' ? PANE.shop : PANE.loft) : hs < 0.6 ? PANE.none : PANE.sash : s.style === 'glass' ? PANE.curtain : s.style === 'mid' || (big ? j % 5 !== 2 : j % 2 === 0) ? PANE.loft : PANE.sash;
            mw.panel(qa, qb, f ? base + f * sh : y0, base + (f + 1) * sh, kind, sk, tint, bld, hash(s.id * 1.3 + i * 3.7 + j * 11.9 + f * 5.3), x);
          }
          mw.panel(qa, qb, h, top, PANE.none, sk, tint, bld, 0.5, x);
          if (street && big && s.style !== 'glass' && j % 2 === 0 && L > 40) mw.block(at((x - (j ? 0.8 : 0)) / L), at((x + (j ? 0.8 : 1.6)) / L), 0.5, y0, h, sk, tint, bld);
        }
      }
      if (s.style !== 'glass' && n > 1) mw.run(p, [[0, base + sh - 0.8], [0.6, base + sh - 0.75], [0.6, base + sh], [0, base + sh + 0.15]], SKIN.trim, tint, bld, true);
      mw.run(p, [[0, top - 0.6], [0.3, top - 0.6], [0.3, top + 0.12], [-1.1, top + 0.12], [-1.1, h]], cope, tint, bld, true);
    }
    let run = h0 * 3;
    if (!plan && !anew) for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length], L = dist(a, b); if (L < 0.05) continue;
      if (s.style === 'plain') { B(s.feat, 'plain').wall(a, b, y0, top, run, run + L / 14, 0, top / 14, wallK); run += L / 14; continue; }
      const faced = A.face[i] || s.style === 'frame' || s.style === 'inst' || s.style === 'ware';
      if (!faced || L < 5) {
        // party, side and rear walls in common brick, one window row per storey
        side(a, b, top, i); continue;
      }
      const reps = Math.max(0.5, Math.round(L / 12) / 2), k = s.style === 'frame' ? wallK : tint;
      const street = A.face[i];
      for (let f = 0; f < n; f++) {
        const row = f === 0 && street ? gr : up, [v0, v1] = CT.rowV(row, rows);
        const ya = f === 0 ? (baseStrip >= 0 ? base : y0) : base + f * sh, yb = base + (f + 1) * sh;
        atlas.wall(a, b, ya, yb, 0, reps, f === 0 && baseStrip < 0 ? v0 : v0, v1, k);
      }
      if (baseStrip >= 0) { const [v0, v1] = CT.rowV(stripsRow, rows, baseStrip); atlas.wall(a, b, y0, base, 0, reps, v0, v1, k); }
      if (par > 0 && strip >= 0) { const [v0, v1] = CT.rowV(stripsRow, rows, strip); atlas.wall(a, b, h, top, 0, reps, v0, v1, k); }
    }
    // roof
    const o = obb(p0);
    if (s.style === 'frame' || s.hip || s.gable) {
      // 210329942's slopes are grey in the 2022 centre-field aerial; held for the earlier years, an assumption
      const rise = s.hip ? o.hs * (s.pitch ?? 0.62) : s.gable ? o.hs * (s.pitch ?? 1.35) : o.hs * 0.95, inset = s.hip ? o.hs : 0, sk = K(s.roofK ?? (s.id === 210329942 ? 0x77736c : s.hip && s.style !== 'frame' ? [0x6a3f33, 0x4a4744][s.id % 2] : SURVEY[s.id] ? [0x7d7a74, 0x6a655f, 0x8c8983, 0x5d5852][Math.floor(h2 * 4)] /* grey shingles, mid to pale, in the 1951 and 2022 aerials */ : [0x4a4744, 0x5a4a3c, 0x3d4a42, 0x55524e][Math.floor(h2 * 4)]));
      const P = (ka: number, kb: number, y: number) => [o.c[0] + o.ax[0] * ka + o.bx[0] * kb, y, o.c[1] + o.ax[1] * ka + o.bx[1] * kb];
      const T3 = (q: number[]) => [q[0], q[1], -q[2]], ov = 1.2, sg = B(s.feat, 'shingle'), r1 = P(-(o.hl - inset), 0, h + rise), r2 = P(o.hl - inset, 0, h + rise), L2 = (o.hl * 2) / 12;
      const c00 = P(-o.hl - ov, -o.hs - ov, h - 0.6), c01 = P(-o.hl - ov, o.hs + ov, h - 0.6), c10 = P(o.hl + ov, -o.hs - ov, h - 0.6), c11 = P(o.hl + ov, o.hs + ov, h - 0.6);
      ring(sg, [T3(c00), T3(c10), T3(r2), T3(r1)], sk, 1, [0, 1, 0], [0, 0, L2, 0, L2, 2, 0, 2]); ring(sg, [T3(c11), T3(c01), T3(r1), T3(r2)], sk, 1, [0, 1, 0], [0, 0, L2, 0, L2, 2, 0, 2]);
      if (inset) { sg.tri(c01, c00, r1, sk, [0, 0, 2, 0, 1, 2]); sg.tri(c10, c11, r2, sk, [0, 0, 2, 0, 1, 2]); }
      else if (own) for (const e of [-1, 1]) {
        const q = [1, -1].map(j => P(e * o.hl, j * o.hs, h)).map(c => [c[0], c[2]] as P2), dx = q[1][0] - q[0][0], dy = q[1][1] - q[0][1], out = (dy * o.ax[0] - dx * o.ax[1]) * e > 0; // the foot of the gable, its outer side on the right
        hw.gable(out ? q[0] : q[1], out ? q[1] : q[0], h, h + rise * o.hs / (o.hs + ov), s.style === 'frame' ? WALL.board : wall, hk, bld);
      }
      else { const gk = s.style === 'frame' ? wallK : K(FACE_K[s.face ?? 'red']).multiply(tint), pl = B(s.feat, 'plain'); pl.tri(P(-o.hl, o.hs, h), P(-o.hl, -o.hs, h), P(-o.hl, 0, h + rise * o.hs / (o.hs + ov)), gk); pl.tri(P(o.hl, -o.hs, h), P(o.hl, o.hs, h), P(o.hl, 0, h + rise * o.hs / (o.hs + ov)), gk); }
      // The frame houses on Kenmore and Waveland carry a cross gable on the long slope, a third of the way back from the street (1951 aerial;
      // aerial-from-center-field-2022.jpg). Seen on their south sides only; which houses have none is made up
      if (own && !inset && (s.style === 'frame' || s.gable) && s.id < 7e8 && A.front >= 0 && o.hl > 16 && o.hs > 7 && hash(lot * 2.9) < 0.75) {
        const f0 = A.p[A.front], f1 = A.p[(A.front + 1) % A.p.length], toF = Math.sign(((f0[0] + f1[0]) / 2 - o.c[0]) * o.ax[0] + ((f0[1] + f1[1]) / 2 - o.c[1]) * o.ax[1]) || 1, sd = -Math.sign(o.bx[0] * GN[0] + o.bx[1] * GN[1]) || 1;
        const sl = (rise + 0.6) / (o.hs + ov), hw2 = Math.min(7, o.hs * 0.62), gr = Math.min(hw2 * Math.max(0.95, sl), rise * 0.8), ka = toF * o.hl * 0.28, kf = (o.hs + 0.3) * sd, ko = (o.hs + 1.5) * sd, ki = (o.hs + ov - (gr + 1.2) / sl) * sd, kc = (o.hs + ov - 0.4 / sl) * sd;
        for (const j of [-1, 1]) ring(sg, [T3(P(ka + j * (hw2 + 0.9), ko, h - 0.2)), T3(P(ka, ko, h + gr + 0.6)), T3(P(ka, ki, h + gr + 0.6)), T3(P(ka + j * (hw2 + 0.9), kc, h - 0.2))], sk, 1, [0, 1, 0], [0, 0, 0, 1, 1, 1, 1, 0]);
        const w = [1, -1].map(j => P(ka + j * hw2, kf, h)).map(c => [c[0], c[2]] as P2), nx = w[1][1] - w[0][1], ny = -(w[1][0] - w[0][0]), ok = (nx * o.bx[0] + ny * o.bx[1]) * sd > 0, a = ok ? w[0] : w[1], b = ok ? w[1] : w[0], m = s.style === 'frame' ? WALL.board : wall;
        hw.gable(a, b, h - 0.3, h + gr, m, hk, bld); hw.panel(a, b, h - 1.2, h - 0.3, OPEN.none, m, hk, bld);
      }
      B(s.feat, 'plain').poly(p, h - 0.2, K(0x55504a), flatUV(20));
      // 3701 N Kenmore's chimney stands on the slope away from the park, clear of the 1951 roof boards; its place is generic
      const ck = s.id === W2_ID ? Math.sign(o.bx[0] * GN[0] + o.bx[1] * GN[1]) : 1;
      if (h1 < 0.8 && s.id !== ELIZA) B(s.feat, 'plain').box(o.c[0] + o.ax[0] * o.hl * 0.3 + o.bx[0] * o.hs * 0.35 * ck, o.c[1] + o.ax[1] * o.hl * 0.3 + o.bx[1] * o.hs * 0.35 * ck, h, 2, rise + 3, 2, 0, K(0x7a4a3a).multiplyScalar(soot));
    } else {
      // By 2022 most old flat roofs round the park wear pale membranes (public/photos/aerial-from-center-field-2022.jpg). When each was
      // re-covered is not known: from 2006 on is an assumption, and which roof has which tone is generic.
      const rk = modern ? K([0xb9bbb8, 0xa9aba8, 0xc9cac6][s.id % 3]) : K(s.roofK ?? (year >= 2006 && h2 < 0.75 ? [0xc4c4bf, 0xadaea9, 0xd2d2cd, 0x9c9b95][Math.floor(h2 / 0.75 * 4)] : ROOFS[Math.floor(h2 * ROOFS.length)]));
      B(s.feat, 'roof', undefined, false).poly(p, h, rk, flatUV(48));
      if (par > 0 && !anew) { // the parapet: its inner face and a coping of pale tile or stone (1951 aerial)
        const m = p.length, off = 1.1, q = p.map((b, i): P2 => {
          const a = p[(i + m - 1) % m], c = p[(i + 1) % m], l1 = dist(a, b) || 1, l2 = dist(b, c) || 1, n1 = [-(b[1] - a[1]) / l1, (b[0] - a[0]) / l1], n2 = [-(c[1] - b[1]) / l2, (c[0] - b[0]) / l2], k = Math.max(0.4, 1 + n1[0] * n2[0] + n1[1] * n2[1]);
          return [b[0] + (n1[0] + n2[0]) / k * off, b[1] + (n1[1] + n2[1]) / k * off]; });
        const cb = B(s.feat, 'plain'), ck = K(s.coping ?? (modern ? 0x8b8d8d : 0xb5ac9c)).multiplyScalar(modern ? 1 : soot), y1 = top + 0.12;
        for (let i = 0; i < m; i++) { const j = (i + 1) % m; if (dist(p[i], p[j]) < 0.3) continue;
          cb.quad([p[i][0], y1, -p[i][1]], [p[j][0], y1, -p[j][1]], [q[i][0], y1, -q[i][1]], [q[j][0], y1, -q[j][1]], [0, 0, dist(p[i], p[j]) / 14, 0.1], ck);
          if (s.style === 'plain' || s.coping) cb.wall(q[j], q[i], h, y1, 0, 1, 0, 0.2, s.coping ? ck : wallK); else hw.panel(q[j], q[i], h, y1, OPEN.none, modern ? wall : WALL.common, tint, bld); }
      }
      const inside = (k: number, f: number): P2 => { const q = p[Math.floor(k * p.length) % p.length]; return [A.c[0] + (q[0] - A.c[0]) * f, A.c[1] + (q[1] - A.c[1]) * f]; };
      const pl = B(s.feat, 'plain');
      // one stack to about 25 ft of party wall, alternately on the two long sides (1951 aerial: rows of them along the walls)
      const chim = (c: number): P2 => { const m = Math.max(1, Math.ceil(A.area / 1500)), a = ((Math.floor(c / 2) + 0.5 + 0.3 * (hash(s.id + c * 3.3) - 0.5)) / m - 0.5) * o.hl * 1.7, b = (c % 2 ? 1 : -1) * (o.hs - 2.4); return [o.c[0] + o.ax[0] * a + o.bx[0] * b, o.c[1] + o.ax[1] * a + o.bx[1] * b]; };
      if (!modern && !s.bare && s.style !== 'plain' && A.area > 600) { // chimneys
        for (let c = 0; c < Math.min(6, 1 + Math.floor(A.area / 750)); c++) { const w = p.length, q = A.area > 750 && w === 4 ? chim(c) : inside(h1 + c * 0.47, 0.74); if (pointInPoly(q, p)) hw.run(gridBoxAt(q, 1), [[0, h], [0, h + 4.7], [0.2, h + 4.9], [0.2, h + 5.5], [-0.35, h + 5.5], [-0.35, h + 5]], WALL.common, tint, bld, true); }
        if (A.area > 2600) { const q = inside(h2, 0.3); if (pointInPoly(q, p) && nearestEdge(q, p) > 8) pl.box(q[0], q[1], h, 8, 7, 6, ANG_E, K(0x8f8676).multiplyScalar(soot)); } // stair bulkhead
        else if (h0 > 0.55) { const q = inside(h0, 0.25); pl.box(q[0], q[1], h, 5, 1.2, 3.5, ANG_E, K(0xaab4b8)); } // skylight
      }
      if (s.style !== 'plain' && !s.bare) roofKit(pl, { p, ...o, y: h, area: A.area, year, modern, id: s.id, clear: q => nearestEdge(q, p), home: s.style === 'flat' || s.style === 'shop' || s.style === 'mid', deck: !club(A.c) });
      // open timber back porches
      if (s.style === 'flat' && !s.bare && A.rear >= 0 && n >= 2 && A.area > 900) {
        const a = p0[A.rear], b = p0[(A.rear + 1) % p0.length], L = dist(a, b);
        const tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L, nx = ty, ny = -tx, w = Math.min(L * 0.8, 26), m0 = (L - w) / 2, dp = 7.5;
        // none where a neighbour stands: until 28 Dec 2026 one ran through the front of 1038 W Waveland
        const free = [0.02, 0.35, 0.65, 0.98].every(f => [2.5, dp].every(o => { const q: P2 = [a[0] + tx * (m0 + w * f) + nx * o, a[1] + ty * (m0 + w * f) + ny * o]; return !data.buildings.some(x => x.id !== s.id && Math.abs(x.p[0][0] - q[0]) < 400 && pointInPoly(q, x.p)); }));
        if (L > 14 && free) {
          const q0: P2 = [a[0] + tx * m0, a[1] + ty * m0], q1: P2 = [a[0] + tx * (m0 + w), a[1] + ty * (m0 + w)], q2: P2 = [q1[0] + nx * dp, q1[1] + ny * dp], q3: P2 = [q0[0] + nx * dp, q0[1] + ny * dp];
          const po = B(s.feat, 'porch'), ht = base + n * sh, wk = K(year < 1950 ? 0x9a958a : 0xb4b6b2), u = w / 12;
          po.wall(q3, q2, y0 + 0.4, ht, 0, u, -(base - y0) / sh, n, wk); po.wall(q0, q3, y0 + 0.4, ht, 0, dp / 12, -(base - y0) / sh, n, wk); po.wall(q2, q1, y0 + 0.4, ht, 0, dp / 12, -(base - y0) / sh, n, wk);
          for (let f = 0; f <= n; f++) pl.poly([q0, q1, q2, q3], base + f * sh - (f === n ? 0.6 : 0.2), K(f === n ? 0x55524e : 0x8a8a84), flatUV(12));
        }
      }
    }
    return h;
  };

  // ---- Hotel Zachary, 2018 on (L.9) ------------------------------------------------------------------------------------
  // Built in zachary.ts; its planted roofs and its way of hanging signs serve the buildings of 2022 and after too.
  const ZACH = 424621447;
  MIRROR.value = year;
  const zGreen = () => { // the planted roofs: sedum in flower, yellow-green in both June 2022 aerials, here and at Addison & Clark
    const m = canvasMat('zach-green3', 240, 240, c => { c.fillStyle = '#8f8c42'; c.fillRect(0, 0, 240, 240); for (let k = 0; k < 34; k++) { c.fillStyle = ['rgba(92,104,44,0.45)', 'rgba(150,120,72,0.4)', 'rgba(172,164,84,0.4)'][k % 3]; c.beginPath(); c.ellipse(240 * hash(k * 3.1), 240 * hash(k * 5.3 + 2), 10 + 26 * hash(k * 1.7), 7 + 15 * hash(k * 2.3), 3 * hash(k), 0, 7); c.fill(); } for (let k = 0; k < 900; k++) { c.fillStyle = ['#a09a4a', '#6d7a38', '#8c7f4e'][k % 3]; c.fillRect(240 * hash(k * 1.3), 240 * hash(k * 2.7 + 5), 3, 3); } }) as THREE.MeshStandardMaterial;
    if (m.map!.wrapS !== THREE.RepeatWrapping) { m.map!.wrapS = m.map!.wrapT = THREE.RepeatWrapping; m.map!.needsUpdate = true; m.vertexColors = true; m.needsUpdate = true; }
    return m;
  };
  // a sign quad standing 0.4 ft off the wall from a to b (canvas left at a, which is on the viewer's left from outside)
  const zSign = (gb: GB, a: P2, b: P2, y0: number, y1: number) => {
    const L = dist(a, b), nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L, o = 0.4;
    gb.wall([a[0] + nx * o, a[1] + ny * o], [b[0] + nx * o, b[1] + ny * o], y0, y1, 0, 1, 0, 1, WHITE);
  };

  const kit: Kit = { B, G: fromGrid, ang: ANG_E, year, sign: (key, w, h, draw) => canvasMat('sg-' + key, Math.round(w * 24), Math.round(h * 24), draw, 0, true), green: zGreen, glass: railGlass, put: zSign, roofs: (p, y, a, id) => roofKit(B('newBuild', 'plain'), { p, ...obb(p), y, area: a, year, modern: true, id, clear: q => nearestEdge(q, p) }) };
  if (year === 2022) steelFrame(kit); // June 2022; no photograph shows the site between September 2021 and then
  for (const b of data.buildings) {
    const feat = classify(b);
    if (SKIP.has(b.id) || (BUILT[b.id] ?? FEATURES[feat].from) > year) continue;
    if (b.p.length < 3) continue;
    const a = area(b.p), A = analyse(net, 'b' + b.id, b.p);
    if ((b.id === 210329811 || b.id === 445947685 || b.id === 210328599) && year < 1978) continue; // the corner of Clark and Addison was built otherwise: see LOST
    if (b.id === ZACH) { heights.set(b.id, hotelZachary(kit, A.p)); continue; }
    if (feat === 'gallagher') { heights.set(b.id, 78); continue; } // built whole, in office.ts
    if (b.id === 445947686) { heights.set(b.id, addisonClark(kit)); continue; }
    if (b.id === 1265638381) { heights.set(b.id, sportsbook(kit)); continue; }
    if (b.id === 210328599 && year >= 2022) { emit({ key: 'b' + b.id, id: b.id, p: b.p, storeys: 1.83, feat, style: 'shop', face: 'buff', roofK: 0xe2e1db, coping: 0xcfcec8, bare: true }); heights.set(b.id, 24); continue; } // two storeys under a white roof in the 2022 aerial; three in 2018 (clark.md), held to 2021
    if (b.id === 210329811 && year >= 2022) { heights.set(b.id, emit({ key: 'b' + b.id, id: b.id, p: b.p, storeys: STOREYS[b.id] || b.levels || 2, feat, style: 'shop', face: 'buff', roofK: 0xbdb7a8, coping: 0xb9b4a6, bare: true })); continue; } // Sports World: a flat, stained pale roof with nothing on it but the board (June 2022 aerial)
    if (feat === 'caretaker') {
      // One tall storey of dark red-brown brick on a pale base, about 19 ft to its pale coping, a row of tall windows along the west and two to the
      // south, under a flat dark roof (17 June 2022 aerial, measured on the mapped outline). The same shape is held for every earlier year, an assumption.
      const h = emit({ key: 'b' + b.id, id: b.id, p: b.p, storeys: 1.28, feat, style: 'flat', face: 'red', roofK: 0x7b7a78, coping: 0xa79d8f, tone: 0.66, bare: true }); heights.set(b.id, h);
      if (year >= 2015) { // the roof's machines: a fat pale duct along the ballpark's side, an upright box and a small unit; back to the house's return in 2015 by assumption
        const pl = B(feat, 'plain'), up = (e: number, n: number, y: number, w: number, hh: number, d: number, k: number) => { const q = fromGrid(e, n); pl.box(q[0], q[1], y, w, hh, d, ANG_E, K(k)); };
        const pipe: P2[] = [[-208, 296], [-205.5, 303], [-202.5, 313], [-199.6, 323]];
        for (let i = 0; i < 3; i++) for (let j = 0; j < 7; j++) { const f = j / 7, e = pipe[i][0] + (pipe[i + 1][0] - pipe[i][0]) * f, n = pipe[i][1] + (pipe[i + 1][1] - pipe[i][1]) * f; up(e, n, h + 0.5, j % 2 ? 2.9 : 3.3, j % 2 ? 2.9 : 3.2, 1.55, 0xaeb4b6); }
        up(-201.8, 336, h, 2.4, 6.4, 2.4, 0xa3a8a8); up(-212, 341, h, 3.2, 2.4, 2.6, 0x8a8c8a);
      }
      continue;
    }
    let lv = STOREYS[b.id] || b.levels || (a < 500 ? 1 : 2 + (hash(b.id) > 0.45 ? 1 : 0));
    if (b.id === 31136054 && year < 1985) lv = 1; // the corner tavern is one storey in the 1951 aerial; the upper floor and deck came later
    if (b.id === 31136054 && year >= 2007) lv = 3; // three storeys of buff brick on Waveland in the 2007 and 2018 photographs (research/catalog/bars.md)
    const hh = hash(b.id * 2.3 + 1), o = obb(A.p), boxy = A.area > o.rect * 0.82;
    // The city's build year, for a building no photograph has dated. Before it, from 1930, an older house or a two-storey block is held on the lot;
    // before 1930 the lot is empty. What stood there is not known: an assumption, the same as in far.ts.
    const sv = LOOK[b.id] || BUILT[b.id] || STOREYS[b.id] || b.name ? undefined : SURVEY[b.id], early = !!sv && year < sv[0];
    if (early && sv[0] >= 1912 && year < 1930) continue;
    if (early && sv[0] >= 1912) lv = 2;
    let style: Style, face: Spec['face'] = hh < 0.34 ? 'red' : hh < 0.56 ? 'brown' : hh < 0.82 ? 'stone' : 'buff', hip = false, gable = false, color: number | undefined, paint: number | undefined;
    if (feat === 'hotel') style = 'nbrick';
    else if (feat === 'newBuild') style = b.id % 2 ? 'panel' : 'glass'; // Addison & Clark and the sportsbook are built in blocks.ts
    else if (b.id === 210331426) { style = 'mid'; } // Sports Corner: cream banded masonry (2010 and 2016 photographs)
    else if (b.id === 210328639) { style = 'panel'; } // 1044 W Waveland (W6, "BRIXEN IVY"): a cream precast frame with full-width recessed balconies (June 2006 photograph research/img/p2/outfield/ov_169954834.jpg)
    else if ((BUILT[b.id] ?? 0) >= 1990 && !LOOK[b.id]) style = 'nbrick';
    else if (b.id === 210328543) { style = 'inst'; face = 'brown'; } // the firehouse: two storeys of dark tan-brown brick with limestone trim under a flat roof (2017 photograph research/img/p2/outfield/ov_34097114982.jpg)
    else if (LOOK[b.id]) { const k = LOOK[b.id]; style = k.style ?? 'flat'; face = k.face ?? face; hip = !!k.hip; gable = !!k.gable; }
    else if (b.id === 210331414) { style = 'ware'; } // the 'L' station house
    else if (early && sv[0] >= 1952 && a < 2500) style = 'frame'; // the houses the 1951 aerial shows along Kenmore, on today's outlines
    else if (sv && !early && sv[0] >= 1990) style = 'nbrick';
    else if (sv && sv[0] < 1900 && !A.shop && A.front >= 0 && a < 2000 && lv <= 3 && boxy && !/retail|commercial/.test(b.kind)) { style = 'frame'; lv = Math.min(lv, 2); } // two floors, and the third under the gable (1951, 2022 aerials)
    else if (b.id === 210328673 || b.id === 210328679) { style = 'frame'; lv = 2; } // west of Clark on Addison: dark gabled houses in the 1951 aerial, held in every year, an assumption
    else if (lv >= 5) style = 'ware';
    else if (a < 520 || A.front < 0) { style = 'plain'; color = year < 1925 ? [0x6b5d4c, 0x7a6a56, 0x5a5046][b.id % 3] : [0x8f6a55, 0xa39a8a, 0x77695a, 0xb0a898, 0x96735c][b.id % 5]; }
    else if (A.shop || /retail|commercial/.test(b.kind) || (b.name && lv <= 3 && A.front >= 0)) { style = 'shop'; if (face === 'stone') face = 'buff'; }
    else if (!sv && a < 1500 && lv <= 2 && boxy && hash(b.id * 0.77) < 0.6) style = 'frame';
    else style = 'flat';
    if (b.id === W2_ID && year >= 2006) { style = 'frame'; hip = true; paint = W2_SIDING; } // sided from 2006 (2006-08, 2022 photographs)
    if (b.id === 31136054 && year >= 2007) face = 'buff'; // Murphy's: buff brick on Waveland (2007, 2018 photographs)
    if (b.id === 445947685) face = year < 2018 ? 'buff' : 'brown'; // E2: tan brick in 2010, brown in 2018 (research/catalog/clark.md E2); the gabled front of 1935 is in LOST
    if (b.id === 210329929 && year >= 1970 && year < 1979) face = 'brown'; // 3639 N Sheffield: dark red-brown in May 1970 (cubs-reds-1970.jpg), light c.1954, buff by 1988; brown to 1978, the midpoint, an assumption
    if (b.id === 826048746) { // 1040-42 W Waveland: the block behind its parapet, and in front the two bays, stopping at the eaves of their gables (2012)
      heights.set(b.id, emit({ key: 'b' + b.id + 'm', id: b.id, p: G(-86.7, 456.4, -37.4, 534), storeys: lv, feat, style, face }));
      emit({ key: 'b' + b.id + 'w', id: 8260487461, like: b.id, p: G(-86.7, 446.5, -70.9, 456.9), storeys: 3.26, feat, style, face, bare: true }); emit({ key: 'b' + b.id + 'e', id: 8260487462, like: b.id, p: G(-52.9, 447.3, -37.4, 456.9), storeys: 3.26, feat, style, face, bare: true }); continue;
    }
    // Kenmore north of Waveland in the June 2022 aerial: two pale blue-grey sided houses under grey gables, and between them and the corner house
    // three pale storeys under a white roof; held back to 2010, an assumption
    if (year >= 2010 && (b.id === 210330002 || b.id === 210330013)) { style = 'frame'; lv = 2.3; paint = 0xb4c0c6; }
    if (year >= 2010 && b.id === 210329985) { style = 'flat'; face = 'stone'; hip = gable = false; }
    // By June 2022 3643-45 N Sheffield stands three storeys high under a flat roof, and 3649 is a brick building with a flat front
    // (aerial-from-center-field-2022.jpg); both from 2016, midway from the 2010 photograph, an assumption
    if (year >= 2016 && b.id === 210329942) { style = 'flat'; face = 'brown'; hip = gable = false; lv = 3.1; }
    if (year >= 2016 && b.id === 210329956) { style = 'flat'; face = 'red'; hip = gable = false; lv = 3.6; }
    if (WAVE_RED.has(b.id)) face = 'red'; // 1038, 1048 and 1050 W Waveland are red brick (2012)
    // 1044 and, from 2010, 1050 W Waveland: the map's outline takes in their open porches, which are built below; the walls stand behind them
    const wp = b.id === 210328639 ? G(-110.6, 469, -88.3, 549.2) : b.id === 158622288 && year >= WAVELAND_FROM ? G(-159, 458.2, -137.5, 555.2) : b.p;
    heights.set(b.id, emit({ key: 'b' + b.id + (wp === b.p ? '' : 'm') /* analyse() remembers outlines by key */, id: b.id, p: wp, storeys: lv, feat, style, face, hip, gable, color, paint, bare: year >= 2010 && b.id === 210329985 ? true : undefined, roofK: year >= 2010 ? ROOF_2022[b.id] : undefined }));
  }
  // ---- fronts of the buildings across Waveland and Sheffield (research/catalog/outfield.md B6, B12, B15) ----
  {
    const aE = Math.atan2(GE[1], GE[0]), soot1 = year < 1962 ? 0.85 : 1;
    const bld = (id: number) => { const b = data.buildings.find(x => x.id === id); return b && year >= (BUILT[id] ?? FEATURES[classify(b)].from) ? b : null; };
    const P3g = (e: number, n: number, y: number) => { const q = fromGrid(e, n); return [q[0], y, q[1]]; };
    // W5, 1040-42 W Waveland: the map's footprint already has the two projecting end bays and the recessed centre. Over each bay a
    // pediment gable, its apex about at the parapet top (1978 photograph research/img/p2/interior/1978_lf-bleachers-rooftops_
    // 780819a.jpg); drawn as a gable running back over the bay, its apex 2 ft under the parapet (measured 2012, 2025). Brick with light
    // trim along the slopes; the gable faces painted red from 2006, under brown shingles (2006 and 2010 photographs, catalog B12), which
    // are held for the years before (an assumption: the 1978 photograph shows only the trim).
    const w5 = bld(826048746), P3a = (e: number, n: number, y: number) => { const q = fromGrid(e, n); return [q[0], y, -q[1]]; };
    if (w5) {
      const pl = B(classify(w5), 'plain'), h = STOREYS[826048746] * 11.5 + 3, y0 = h - 3.4, ya = h + 0.6; // eaves and apex as measured in 2012 and 2025, 2 ft under the parapet
      const faceK = year >= 2006 ? K(0x6e3438) : K(0x6a3328).multiplyScalar(soot1), roofK = K(0x5a4434), trimK = (year >= 2006 ? K(0x5a4434) : K(0xcfc6b2)).multiplyScalar(soot1), sg5 = B(classify(w5), 'shingle');
      for (const [e0, e1, n0] of [[-88, -69.6, 446], [-54.2, -36.1, 446.8]]) {
        const em = (e0 + e1) / 2, nf = n0 - 0.3, nb = n0 + 10.4;
        pl.tri(P3g(e0, nf, y0), P3g(e1, nf, y0), P3g(em, nf, ya), faceK);
        pl.tri(P3g(e1, nb, y0), P3g(e0, nb, y0), P3g(em, nb, ya), faceK);
        for (const [ea, eb] of [[e0 - 0.4, em], [em, e1 + 0.4]]) {
          const yA = ea < em ? y0 - 0.3 : ya + 0.2, yB = ea < em ? ya + 0.2 : y0 - 0.3;
          sg5.tri(P3g(ea, nf - 0.4, yA), P3g(eb, nf - 0.4, yB), P3g(eb, nb, yB), roofK, [0, 0, 0, 0.8, 0.8, 0.8]); sg5.tri(P3g(ea, nf - 0.4, yA), P3g(eb, nb, yB), P3g(ea, nb, yA), roofK, [0, 0, 0.8, 0.8, 0.8, 0]);
          pl.tri(P3g(ea, nf - 0.45, yA - 0.7), P3g(eb, nf - 0.45, yB - 0.7), P3g(eb, nf - 0.45, yB), trimK); pl.tri(P3g(ea, nf - 0.45, yA - 0.7), P3g(eb, nf - 0.45, yB), P3g(ea, nf - 0.45, yA), trimK);
        }
      }
      // between the gables a pale course level with their eaves, and over it three white diamonds set in the brick (2012; 2025)
      { const q = fromGrid(-61.9, 456.25); pl.box(q[0], q[1], y0 + 0.2, 18, 0.7, 0.5, aE, K(0xcfc8ba).multiplyScalar(soot1)); }
      for (const e of [-67.8, -61.9, -56]) { const r = 1.05, y = h - 0.4, k = K(0xe2dccf).multiplyScalar(soot1), n = 456.25; pl.tri(P3g(e - r, n, y), P3g(e + r, n, y), P3g(e, n, y + r), k); pl.tri(P3g(e + r, n, y), P3g(e - r, n, y), P3g(e, n, y - r), k); }
    }
    if (w5) { // the openings of the recess and the awnings of the second floor (2012, from the upper deck). The recess is held for all years;
      // the awnings are drawn from 2010, their first year not known, an assumption
      const pl = B(classify(w5), 'plain'), N = 456.4, whiteK = K(0xe4e2da).multiplyScalar(soot1), stoneK = K(0xbfb09c).multiplyScalar(soot1), pane = K(0x1b2124);
      const bx = (e0: number, e1: number, y0: number, y1: number, o: number, k: THREE.Color) => { const q = fromGrid((e0 + e1) / 2, N - o / 2); pl.box(q[0], q[1], y0, e1 - e0, y1 - y0, o, aE, k); };
      const win = (e0: number, e1: number, y0: number, y1: number, k: THREE.Color, t: number) => { bx(e0, e1, y0, y1, 0.14, k); const m = (e0 + e1) / 2; for (const [a, b] of [[e0 + t, m - t / 2], [m + t / 2, e1 - t]]) bx(a, b, y0 + t, y1 - t, 0.18, pane); };
      win(-70.6, -66.6, 36.2, 39.8, whiteK, 0.4); bx(-70, -67.6, 33.6, 35.4, 0.9, K(0xb9b8b0)); // a small white pair, an air conditioner under it
      win(-63.4, -58, 29.8, 34, K(0x6b625a), 0.3); bx(-64.4, -57, 34, 34.8, 0.4, stoneK); bx(-64, -57.4, 29.2, 29.8, 0.4, stoneK); // a pair in stone, between two floors
      win(-70.6, -67, 24.2, 28.6, whiteK, 0.35); bx(-55.6, -53.4, 22.6, 28.2, 0.2, pane);
      if (year >= WAVELAND_FROM) for (const [e0, e1, n0] of [[-50.6, -39.8, 447.3], [-84.2, -73.4, 446.5]]) for (let i = 0; i < 3; i++) {
        const w = (e1 - e0) / 3, a = e0 + i * w + 0.15, b = a + w - 0.3; for (let j = 0; j < 5; j++) { const c = a + (b - a) * j / 5, d = a + (b - a) * (j + 1) / 5, k = K(j % 2 ? 0xe9edf0 : 0xa9c0d2); pl.quad(P3a(c, n0 - 2.2, 25.4), P3a(d, n0 - 2.2, 25.4), P3a(c, n0 - 0.1, 27.4), P3a(d, n0 - 0.1, 27.4), [0, 0, 0.3, 0.3], k); pl.quad(P3a(d, n0 - 2.2, 25.36), P3a(c, n0 - 2.2, 25.36), P3a(d, n0 - 0.1, 27.36), P3a(c, n0 - 0.1, 27.36), [0, 0, 0.3, 0.3], k); }
      }
    }
    // W6, 1044 W Waveland: a frame of pale precast, every floor behind it open the width of the front, a rough pier up its west side
    // (2012 from the upper deck, 2022, 2025; June 2006, ov_169954834.jpg). The entrance is hidden in all of them: its place is a guess
    const w6 = bld(210328639);
    if (w6) {
      const hw = B(classify(w6), 'house') as Walls, pl = B(classify(w6), 'plain'), [tn, lot] = lots.get(210328639) ?? [WHITE, 0.5], cr = K(0xcfc7b4), fl = K(0x8d887c);
      const bx = (e0: number, e1: number, n0: number, n1: number, y0: number, y1: number, k: THREE.Color) => { const q = fromGrid((e0 + e1) / 2, (n0 + n1) / 2); pl.box(q[0], q[1], y0, e1 - e0, y1 - y0, n1 - n0, aE, k); };
      hw.block(fromGrid(-111.6, 470), fromGrid(-109.4, 470), 7.2, -0.7, 48.6, WALL.trim, tn, lot); hw.block(fromGrid(-91, 470), fromGrid(-88.2, 470), 7, -0.7, 48.5, WALL.cream, tn, lot);
      for (const [y0, y1] of [[40.8, 45.8], [29.2, 32.8], [15.8, 19.4]]) { hw.block(fromGrid(-109.4, 464.2), fromGrid(-91, 464.2), 0.9, y0, y1, WALL.cream, tn, lot); bx(-109.4, -91, 463.4, 464.5, y0 + 0.03, y1 - 0.02, cr); }
      for (const [a, b] of [[-109.4, -97.4], [-92, -91]]) { hw.block(fromGrid(a, 464.2), fromGrid(b, 464.2), 0.9, -0.7, 6.2, WALL.cream, tn, lot); bx(a, b, 463.4, 464.5, -0.7, 6.18, cr); }
      for (const y of [3, 16.1, 29.3, 42.4]) bx(-109.4, -91, y === 3 ? 465 : 464.2, 469.2, y === 3 ? -0.7 : y - 0.8, y, fl);
      for (let i = 0; i < 5; i++) bx(-97.2, -92.2, 460.4 + i * 0.95, 465, -0.7, -0.1 + i * 0.62, fl);
      bx(-113.7, -111.6, 466, 480, -0.7, 45, K(0xc6b9a0)); // the set-back wall between it and 1048
    }
    // W8, 1050 W Waveland: open brick porches with pale bands, three floors of them, the top one open to the corners under its awning
    // (2012, from the upper deck; read again in 2017, ov_34097114982.jpg). Drawn from 2010, an assumption
    const w8 = year >= WAVELAND_FROM ? bld(158622288) : null;
    if (w8) {
      const hw = B(classify(w8), 'house') as Walls, pl = B(classify(w8), 'plain'), [tn, lot] = lots.get(158622288) ?? [WHITE, 0.5], cr = K(0xcdc3b0), bk = K(0x8f5946), dk = K(0x1c2326), fl = K(0x8d887c), W0 = -155, E0 = -137.2, S = 450.5, N = 458.4;
      const bx = (e0: number, e1: number, n0: number, n1: number, y0: number, y1: number, k: THREE.Color) => { const q = fromGrid((e0 + e1) / 2, (n0 + n1) / 2); pl.box(q[0], q[1], y0, e1 - e0, y1 - y0, n1 - n0, aE, k); };
      const pier = (e0: number, e1: number, n0: number, n1: number, y0: number, y1: number) => { hw.block(fromGrid(e0, n1), fromGrid(e1, n1), n1 - n0, y0, y1, WALL.salmon, tn, lot); hw.panel(fromGrid(e1, n0), fromGrid(e1, n1), y0, y1, OPEN.none, WALL.salmon, tn, lot); hw.panel(fromGrid(e0, n1), fromGrid(e0, n0), y0, y1, OPEN.none, WALL.salmon, tn, lot); };
      const along = (y0: number, y1: number, k: 'brick' | 'pale', o = 0) => { // round the three open sides
        if (k === 'pale') { bx(W0 - o, E0 + o, S - o, S + 1, y0, y1, cr); for (const e of [W0 - o, E0 - 1]) bx(e, e + 1 + o, S + 1, N, y0, y1, cr); }
        else { hw.block(fromGrid(W0, S + 0.9), fromGrid(E0, S + 0.9), 0.9, y0, y1, WALL.salmon, tn, lot); hw.block(fromGrid(E0 - 0.9, S), fromGrid(E0 - 0.9, N), 0.9, y0, y1, WALL.salmon, tn, lot); hw.block(fromGrid(W0 + 0.9, N), fromGrid(W0 + 0.9, S), 0.9, y0, y1, WALL.salmon, tn, lot);
          bx(W0 + 0.8, E0 - 0.8, S + 0.8, S + 1, y0, y1 - 0.02, bk); for (const e of [W0 + 0.85, E0 - 1.05]) bx(e, e + 0.2, S + 0.9, N, y0, y1 - 0.02, bk); } };
      pier(W0, W0 + 1.7, S, S + 1.7, -0.7, 34.5); pier(E0 - 1.7, E0, S, S + 1.7, -0.7, 34.5);
      for (const f of [31, 20.6, 9.8]) { along(f, f + 1.3, 'pale', 0.35); along(f + 1.3, f + 2.6, 'brick'); along(f + 2.6, f + 3.4, 'pale', 0.3); bx(W0 + 0.9, E0 - 0.9, S + 0.9, N, f, f + 0.6, fl); }
      along(-0.7, 2, 'brick'); along(44.2, 46.6, 'brick'); bx(W0 + 0.9, E0 - 0.9, S + 0.9, N, 44.2, 44.8, fl);
      for (const e of [W0 + 0.4, E0 - 0.9]) { bx(e, e + 0.5, S + 0.3, S + 0.8, 34.5, 44.3, K(0xdedbd2)); bx(e, e + 0.5, N - 0.6, N - 0.1, 34.5, 44.3, K(0xdedbd2)); }
      for (const f of [31.6, 21.2, 10.4]) { for (const [a, b, h] of [[-152.6, -149.8, 7.6], [-147.4, -140, 7.6]]) { bx(a - 0.3, b + 0.3, N - 0.32, N - 0.1, f, f + h + 0.3, K(0xb9b2a4)); bx(a, b, N - 0.38, N - 0.1, f + 0.1, f + h, dk); } bx(-143.9, -143.5, N - 0.44, N - 0.1, f, f + 7.6, K(0xb9b2a4)); } // glazed doors behind: their sizes are a guess
    }
    // S10, 3621-25 N Sheffield, as on 6 August 1977 (Library of Congress afc1981004.b71991, frames 17-26): rough stone, a course over
    // each floor of the two bays, and between them a porch of five round columns under a stone entablature. Held for all years, an
    // assumption; the 1970 photograph shows the same front and the railed ledge over the porch. Sizes are read to about 1 ft.
    const s10 = bld(210329877);
    if (s10) {
      const pl = B(classify(s10), 'plain'), stK = K(0xb3ac9d).multiplyScalar(soot1), dkK = K(0x8f897c).multiplyScalar(soot1), ironK = K(0x2a2a29), fl = (STOREYS[210329877] * 11.5) / 3, y1 = 3 + fl, y2 = y1 + fl;
      const bx = (e: number, n: number, y: number, de: number, hh: number, dn: number, k: THREE.Color) => { const q = fromGrid(e, n); pl.box(q[0], q[1], y, de, hh, dn, aE, k); };
      for (const n of [1.5, 35]) for (const y of [y1 - 0.4, y2 - 0.4]) bx(449.85, n, y, 0.5, 0.7, n < 9 ? 15.4 : 14.4, stK);
      bx(451.6, 18.5, -0.7, 4.8, 3.7, 19, dkK); // the porch floor
      for (let i = 0; i < 5; i++) bx(448.7 - i * 0.95, 18.5, -0.7, 0.96, 3.1 - i * 0.62, 8, dkK); // the steps up to it
      for (const n of [14, 23]) bx(446.8, n, -0.7, 4.6, 3.2, 1, stK);
      for (let i = 0; i < 5; i++) { const q = fromGrid(450.3, 10.7 + i * 3.9), c = new THREE.CylinderGeometry(0.62, 0.74, 8.7, 12); c.translate(q[0], 3.4 + 4.35, -q[1]); pl.add(c, stK); bx(450.3, 10.7 + i * 3.9, 3, 1.8, 0.45, 1.8, stK); bx(450.3, 10.7 + i * 3.9, 12, 1.7, 0.6, 1.7, stK); }
      bx(451.6, 18.5, 12.6, 4.9, 1.7, 19, stK); bx(451.4, 18.5, 14.3, 5.7, 0.4, 19.4, dkK);
      // the iron fire escape: a landing at each upper floor, railed, and the stair between them. First seen in 1977; held after it
      if (year >= 1977) {
        const rail = (n0: number, n1: number, y: number) => {
          bx(448, (n0 + n1) / 2, y, 3.4, 0.14, n1 - n0, ironK);
          for (const yy of [1.5, 3]) { bx(446.4, (n0 + n1) / 2, y + yy, 0.12, 0.12, n1 - n0, ironK); for (const n of [n0, n1]) bx(448, n, y + yy, 3.3, 0.12, 0.12, ironK); }
          for (let n = n0; n <= n1 + 0.01; n += (n1 - n0) / 6) bx(446.4, n, y, 0.12, 3, 0.12, ironK);
          for (const n of [n0 + 2, n1 - 2]) bx(448.6, n, y - 1, 2.4, 0.15, 0.15, ironK);
        };
        rail(-1, 27, y1 + 0.9); rail(13, 27, y2 + 0.6);
        for (let i = 0; i < 15; i++) { const t = (i + 0.5) / 15; bx(447.4, 2 + 12 * t, y1 + 0.9 + (fl - 0.3) * t, 2, 0.12, 0.75, ironK); for (const e of [446.4, 448.4]) bx(e, 2 + 12 * t, y1 + 0.7 + (fl - 0.3) * t, 0.12, 0.85, 0.85, ironK); }
      }
      // the parking sign painted on the brick side wall, facing the lot, its words as read in 1977. The top of the dark field is out of
      // the frames. Held while the lot is open, an assumption: no later photograph shows this wall
      if (year >= 1977 && year <= 2005) {
        const m = canvasMat('dollarSigns77', 832, 736, (c, W) => {
          c.clearRect(0, 0, W, 736); c.fillStyle = '#34322f'; c.fillRect(0, 0, W, 320); c.fillRect(260, 592, W - 420, 120); c.fillStyle = '#d9d5ca'; c.fillRect(0, 320, W, 272);
          c.textBaseline = 'middle'; const t = (x: string, cx: number, y: number, w: number, font: string, k: string) => { c.font = font; c.fillStyle = k; c.textAlign = 'center'; c.fillText(x, cx, y, w); };
          const A = 'Arial, Helvetica, sans-serif', lt = '#e4e0d6', dk = '#2b2926';
          t('PARKING', W / 2, 118, 780, `900 180px ${A}`, lt); t('Reserved Parking', 240, 264, 430, `italic 700 62px ${A}`, lt); t('421-4136', 630, 240, 250, `700 50px ${A}`, lt); t('282-7366', 630, 290, 250, `700 50px ${A}`, lt);
          t('POSITIVELY NOT RESPONSIBLE for', W / 2, 364, 780, `700 54px ${A}`, dk); t('THEFT or DAMAGE', W / 2, 424, 540, `700 56px ${A}`, dk);
          t('WEEKLY-MONTHLY PARKING Available', W / 2, 478, 780, `italic 700 44px ${A}`, dk); t('Cars without CURRENT PIONEER Stickers', W / 2, 522, 780, `italic 700 38px ${A}`, dk); t('WILL BE TOWED', 470, 566, 380, `italic 700 44px ${A}`, dk);
          t('DOLLAR SIGNS INC.', 460, 650, 340, `700 42px ${A}`, lt);
        }, 0, true) as THREE.MeshStandardMaterial;
        const q = fromGrid(463.2, -7.36), nr = fromGrid(0, -1), w = new THREE.Mesh(new THREE.PlaneGeometry(13, 11.5), m);
        w.position.set(q[0] + nr[0] * 0.05, 12.6 + 5.75, -(q[1] + nr[1] * 0.05)); w.rotation.y = Math.atan2(nr[0], -nr[1]); w.userData.feature = 'parking'; g.add(w);
      }
    }
    // S4, 3643-45 N Sheffield: the footprint's two projecting ends are bay towers; they rise above the eaves under small hipped
    // caps (2009 photograph research/img/p2/outfield/ov_3614953812.jpg; tile-roofed bays in 1914, catalog B15). Tower tops about
    // 6 ft above the eaves and caps about 4 ft high are estimates.
    const s4 = bld(210329942);
    if (s4 && year < 2016) { // by June 2022 a flat roof with a terrace and a stand (aerial-from-center-field-2022.jpg); from 2016, midway, an assumption
      const pl = B(classify(s4), 'plain'), h = 1.7 * 11.5 + 3, yt = h + 5.5, brickK = K(0x6e3b2e).multiplyScalar(soot1), capK = K(0x4a3a32), winK = K(0x23262a);
      for (const [n0, n1] of [[201, 215], [241, 255]]) {
        const nm = (n0 + n1) / 2, e0 = 447, e1 = 459, c = fromGrid((e0 + e1) / 2, nm);
        pl.box(c[0], c[1], h - 1, e1 - e0, yt - h + 1, n1 - n0, aE, brickK);
        const wq = fromGrid(e0 - 0.06, nm); pl.box(wq[0], wq[1], h + 0.6, 0.1, 3.6, 6, aE, winK);
        // hipped cap: eaves 0.8 ft out, a short ridge along the front
        const o = 0.8, ea = e0 - o, eb = e1 + o, na = n0 - o, nb = n1 + o, yc = yt + 4, ri = (nb - na) / 2 - 2;
        const r1 = P3g((ea + eb) / 2, nm - ri / 2, yc), r2 = P3g((ea + eb) / 2, nm + ri / 2, yc);
        const A = P3g(ea, na, yt), Bq = P3g(eb, na, yt), C = P3g(eb, nb, yt), D = P3g(ea, nb, yt);
        pl.tri(A, D, r2, capK); pl.tri(A, r2, r1, capK); pl.tri(C, Bq, r1, capK); pl.tri(C, r1, r2, capK); pl.tri(Bq, A, r1, capK); pl.tri(D, C, r2, capK);
      }
    }
  }
  // ground that later development was built on: open lots until then (cinders, then marked stalls)
  /** Clark beside the park and south to the warehouse has no street trees in the 1951 aerial; held 1930-69, an assumption. */
  const clarkBare = (q: P2) => { const [e, n] = toGrid(q); return year >= 1930 && year < 1970 && n > -560 && n < 330 && Math.abs(e - clarkE(n)) < 48; };
  const LOT_PALE = K(0xdedad0); // the open lots at Clark and Addison are near white in the 1951 aerial; held 1930-59, an assumption
  if (year >= 1930) for (const b of data.buildings) {
    const feat = classify(b); if ((feat !== 'newBuild' && feat !== 'hotel') || (BUILT[b.id] ?? FEATURES[feat].from) <= year || year > 2015 || b.p.length < 3) continue;
    const A = analyse(net, 'b' + b.id, b.p); if (pointInPoly(A.c, PARK_BLOCK)) continue;
    if (year >= 1960) B('parking', 'flatstalls3', CT.groundMat('stalls', CT.stallTex, 3, 0.6), false).poly(A.p, Y_FLAT, WHITE, (q: P2): P2 => { const e = toGrid(q); return [e[0] / 54, e[1] / 60]; });
    else B('parking', 'flatgravel3', CT.groundMat('gravel', () => CT.paving('gravel'), 3, 0.6), false).poly(A.p, Y_FLAT, LOT_PALE, flatUV(64));
  }
  // Addison & Clark, ground broken 4 Aug 2016 (research/catalog/clark.md E5): an excavated, fenced site in 2016; in 2018 the
  // shell stands to full height in yellow sheathing, a scaffold frame on its roof (13 Jul 2018, research/img/p2/clark/
  // 42488204465.jpg). 2017 holds the 2018 state, an assumption. Finished from 2019.
  if (year >= 2016 && year <= 2018) {
    const b = data.buildings.find(x => x.id === 445947686);
    if (b) {
      if (year === 2016) {
        B('newBuild', 'flatdig3', CT.groundMat('dig', () => CT.paving('alleyDirt'), 3, 0.6), false).poly(b.p, Y_FLAT, K(0xd9c9b0), flatUV(64));
        const fz = B('newBuild', 'plain'), fk = K(0x2c3f31);
        for (let i = 0; i < b.p.length; i++) { const a = b.p[i], q = b.p[(i + 1) % b.p.length], L = dist(a, q); fz.wall(a, q, Y_BASE, 8, 0, L / 14, 0, 0.6, fk); fz.wall(q, a, Y_BASE, 8, 0, L / 14, 0, 0.6, fk); }
      } else {
        // yellow sheathing boards, 4 by 8 ft, with dark printed marks, as on the corner of it that the photograph shows. One tile is a bay
        // of 24 ft by a storey of 13 with an unglazed window opening: the openings are an assumption (that corner has none)
        const sheath = canvasMat('sheathing2', 768, 416, (c, W, H) => {
          c.fillStyle = '#b3a531'; c.fillRect(0, 0, W, H);
          for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { c.fillStyle = `rgba(${j ? 60 : 255},${j ? 55 : 240},${j ? 10 : 150},${0.03 + 0.07 * hash(i * 5.1 + j * 2.7)})`; c.fillRect(i * 128, j * 208, 128, 208); }
          c.fillStyle = 'rgba(58,52,18,0.55)'; for (let x = 20; x < W; x += 64) for (let y = 26; y < H; y += 52) { c.fillRect(x, y, 22, 5); c.fillRect(x + 7, y + 9, 9, 5); }
          c.fillStyle = '#7d7230'; for (let x = 0; x < W; x += 128) c.fillRect(x, 0, 3, H); c.fillRect(0, 0, W, 3); c.fillRect(0, 256, W, 3);
          for (const x of [96, 448]) { c.fillStyle = '#6c6430'; c.fillRect(x - 6, 74, 236, 222); c.fillStyle = '#17191b'; c.fillRect(x, 80, 224, 210); c.fillStyle = '#5c5f5e'; for (const f of [0, 0.5, 0.97]) c.fillRect(x + 224 * f - (f ? 4 : 0), 80, 7, 210); c.fillStyle = '#3b3d3d'; c.fillRect(x, 270, 224, 20); }
        }) as THREE.MeshStandardMaterial;
        if (sheath.map && sheath.map.wrapS !== THREE.RepeatWrapping) { sheath.map.wrapS = sheath.map.wrapT = THREE.RepeatWrapping; sheath.map.needsUpdate = true; }
        // its plan and heights are those of the finished building, read from the 2022 aerials (blocks.ts)
        const h = AC_TOP, sh = B('newBuild', 'sheath2', sheath);
        for (const [ring, y0, y1] of [[AC_FOOT, -0.7, AC_POD], [AC_ARM, AC_POD, AC_ARM_TOP], [AC_UP, AC_POD, h]] as [P2[], number, number][]) {
          const r = ring.map(q => fromGrid(q[0], q[1])), nf = Math.max(1, Math.round((y1 - y0) / 13));
          for (let i = 0; i < r.length; i++) { const a = r[i], q = r[(i + 1) % r.length]; sh.wall(a, q, y0, y1, 0, Math.max(1, Math.round(dist(a, q) / 24)), 0, nf, WHITE); }
          B('newBuild', 'plain').poly(r, y1, K(0x6a6560), flatUV(20));
        }
        // on the roof the photograph has a scaffold frame of three lifts, about 8 ft square, with a short pale boom slanting up out of it, and
        // no tower crane (one was drawn here until December 2026, a misreading). Its place on the roof is an assumption.
        const st = B('newBuild', 'steel'), sc = fromGrid(110, -318), dk = K(0x4a5560), au: P2 = [Math.cos(ANG_E), Math.sin(ANG_E)];
        for (const sx of [-4, 4]) for (const sy of [-4, 4]) st.box(sc[0] + au[0] * sx - au[1] * sy, sc[1] + au[1] * sx + au[0] * sy, h, 0.3, 18, 0.3, ANG_E, dk);
        for (const y of [6, 12, 18]) for (const s of [-4, 4]) { st.box(sc[0] - au[1] * s, sc[1] + au[0] * s, h + y, 8.3, 0.25, 0.25, ANG_E, dk); st.box(sc[0] + au[0] * s, sc[1] + au[1] * s, h + y, 0.25, 0.25, 8.3, ANG_E, dk); }
        for (let i = 0; i < 10; i++) { const d = -7 + i * 2.2; st.box(sc[0] + au[0] * d, sc[1] + au[1] * d, h + 15 + i * 1.1, 2.6, 1.2, 1.1, ANG_E, K(0xd9d6cc)); }
      }
    }
  }
  // Clark's east side south of Addison until the 2016 clearance (1935, 2010 photographs): two- to four-storey shops and bars on
  // narrow lots (Bar Louie, iO, Salt & Pepper, Goose Island, Mullen's, Red Ivy in the 2000s)
  // not beside the storage warehouse while it stood: the 1951 aerial shows other buildings there (LOST)
  if (year <= 2015) for (let k = year <= 1980 ? 8 : 0; k < 13; k++) {
    const n0 = -371 - k * 23, n1 = n0 - 23 + 1.5, d = 42 + hash(k * 7.7) * 8;
    const p = ([[clarkE(n0) + 35, n0], [clarkE(n0) + 35 + d, n0], [clarkE(n1) + 35 + d, n1], [clarkE(n1) + 35, n1]] as P2[]).map(([e, n]) => fromGrid(e, n));
    emit({ key: 'cr' + k, id: 7700 + k * 13, p, storeys: [2, 3, 2, 4, 3, 2, 2, 3, 4, 2, 3, 2, 3][k], feat: 'blockOld', style: 'shop', face: (['brown', 'red', 'buff', 'red', 'stone', 'brown'] as const)[k % 6] });
  }
  // truss billboards on the corner roofs, c.1995-2018. Each face carries words only from a dated photograph, held to the next one
  // seen; before the first photograph the face is plain (research/catalog/clark.md W8, bars.md Sports World):
  //  Cubby Bear, facing north: Coors Light "WE HAVE REFRESHMENT DOWN COLD." 2010 (research/img/p2/gallagher/4515957620.jpg);
  //   Apple "Behind the Mac" 2016-18 (research/img/p2/clark/29521809218.jpg; 2017-18 held).
  //  Sports World, two faces photographed the same day in 2007: north, toward Addison, Comcast "Keep your phone number. Just pay
  //   less to use it." (research/img/p2/gallagher/957963902.jpg; a US Cellular board above it stands on a taller frame further
  //   back and is not drawn); west, toward Clark, Jack Daniel's "OLD No 7 BRAND" (research/img/p2/flickr/957941254.jpg).
  //   West face xfinity "Go Cubs" in July 2018 (research/img/p2/clark/42488204465.jpg). The north face after 2007 is held.
  if (year >= 1995 && year <= 2018) {
    const cubby = year >= 2016 ? 'apple' : year >= 2010 ? 'coors' : '', swN = year >= 2007 ? 'comcast' : '', swW = year >= 2018 ? 'xfinity' : year >= 2007 ? 'jd' : '';
    const stl = B('blockOld', 'steel'), sk = K(0x5a4a40);
    const board = (e: number, n: number, y0: number, along: P2, face: string) => {
      const q = fromGrid(e, n), out: P2 = [-along[1], along[0]], ang = Math.atan2(along[1], along[0]);
      for (const dx of [-18, 0, 18]) { const c: P2 = [q[0] + along[0] * dx, q[1] + along[1] * dx]; stl.box(c[0], c[1], 26, 1.2, y0 + 14 - 26, 1.2, ang, sk); }
      stl.box(q[0], q[1], y0 - 1, 50, 1, 4, ang, sk);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(48, 14), billboardMat(face));
      m.position.set(q[0] + out[0] * 0.8, y0 + 7, -(q[1] + out[1] * 0.8)); m.rotation.y = Math.atan2(out[0], -out[1]); m.userData.feature = 'blockOld'; g.add(m);
      const bk = new THREE.Mesh(new THREE.PlaneGeometry(48, 14), canvasMat('bbBack', 8, 8, c => { c.fillStyle = '#3a3634'; c.fillRect(0, 0, 8, 8); })); bk.position.set(q[0] + out[0] * 0.4, y0 + 7, -(q[1] + out[1] * 0.4)); bk.rotation.y = Math.atan2(-out[0], out[1]); bk.userData.feature = 'blockOld'; g.add(bk);
    };
    board(-250, -350, 40, GE, cubby);
    board(-85, -312, 46, GE, swN);
    board(-118, -311, 46, GN, swW); // along GN, so it faces west
    // 1031-35 W Addison: a third truss frame on its roof, its face a dark picture, nothing legible, in July 2018 (research/img/
    // p2/clark/42488204465.jpg). Drawn in 2018 only: no other photograph shows this roof.
    if (year === 2018) board(-20, -312, 50, GN, 'dark');
  }
  // The same corner in June 2022 (public/photos/aerial-clark-addison-2022.jpg; heights from its solved camera, about 4 ft either way):
  // Sports World's frame is a single board along Addison, its dark back seen from the south; 1031-35 W Addison is a white patched
  // roof about 24 ft up with two tan units, a dark block with a white roof behind its west end, and a board across its east end
  // that faces north-west. Of its words only BETMGM and $1,000 can be read in the enlarged photograph; the other lines are left out, and
  // from 2023 the face is held dark. Sports World's board shows only its brown back. Held to 2025, an assumption.
  if (year >= 2019) {
    const pl = B('blockOld', 'plain'), stl = B('blockOld', 'steel'), sk = K(0x4a4a4a), at = (e: number, n: number, y: number, w: number, h: number, d: number, k: THREE.Color) => { const q = fromGrid(e, n); pl.box(q[0], q[1], y, w, h, d, ANG_E, k); };
    const frame = (e0: number, n0: number, e1: number, n1: number, foot: number, pic: THREE.Color, rim: THREE.Color) => { const L = Math.hypot(e1 - e0, n1 - n0), ew = Math.abs(e1 - e0) > Math.abs(n1 - n0); for (let i = 0; i <= 3; i++) { const q = fromGrid(e0 + (e1 - e0) * i / 3, n0 + (n1 - n0) * i / 3); stl.box(q[0], q[1], foot, 0.8, 46 - foot, 0.8, ANG_E, sk); } const c = [(e0 + e1) / 2, (n0 + n1) / 2]; at(c[0], c[1], 31, ew ? L : 0.8, 14.5, ew ? 0.8 : L, pic); for (const y of [30, 45.6]) at(c[0], c[1], y, ew ? L + 1 : 1.6, 0.5, ew ? 1.6 : L + 1, rim); at(c[0], c[1], 29.4, ew ? L : 3.4, 0.2, ew ? 3.4 : L, sk); };
    frame(-134, -302, -88, -302, 24, K(0x4d4037), K(0x3b5f94));
    if (year >= 2022) {
      for (const [e, n] of [[-26, -298], [10, -311]]) at(e, n, 24, 9, 5, 6, K(0xc2b69c));
      at(-29.2, -320.5, 20, 27.5, 19.5, 20, K(0x2e3032)); at(-29.2, -320.5, 39.5, 27.9, 0.3, 20.4, K(0xe2e3df)); at(-31, -324, 39.8, 1.2, 1.8, 1.2, K(0x9a9e9f));
      at(-45.4, -301, 24, 0.9, 5.2, 16, K(0xc9c9c4)); at(-30, -291, 24, 26, 5.2, 0.9, K(0xc9c9c4)); // the higher parapet round the north-west corner
      // the board: 34 by 21 ft, its foot 30 ft up, on dark steel
      const a = fromGrid(66, -293), b = fromGrid(38, -312), L = dist(a, b), nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L, bk = (q: P2, d: number): P2 => [q[0] - nx * d, q[1] - ny * d], ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const face = year === 2022 ? canvasMat('betmgm22', 816, 504, (c, w, h) => { c.fillStyle = '#37322d'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#e9e4d6'; c.font = '800 92px Arial, sans-serif'; c.fillText('BETMGM', w * 0.5, h * 0.2); c.fillStyle = '#c9a45a'; c.font = '900 210px Arial, sans-serif'; c.fillText('$1,000', w * 0.5, h * 0.56, w * 0.88); }) : undefined;
      (face ? B('blockOld', 'betmgm22', face) : pl).wall(a, b, 30, 50.5, 0, 1, 0, 1, face ? K(0xffffff) : K(0x37322d)); const mid: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m1 = bk(mid, 0.5), m2 = bk(mid, 2.4);
      pl.box(m1[0], m1[1], 29.8, L, 20.9, 0.8, ang, sk); pl.box(m2[0], m2[1], 29.2, L, 0.3, 3.2, ang, sk);
      for (let i = 0; i < 4; i++) { const f = 0.06 + i * 0.293, q = bk([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], 1.2), r = bk(q, 5); stl.box(q[0], q[1], 24, 0.8, 26, 0.8, ang, sk); stl.box(r[0], r[1], 24, 0.6, 14, 0.6, ang, sk); }
    }
  }
  // The pole billboard in the lot on the east side of Clark north of the corner shop (2007: research/img/p2/clark/957976020.jpg,
  // and beyond the shop in research/img/p2/flickr/957966722.jpg): one steel column, a 48 by 14 ft face with a catwalk, turned to
  // face south-south-west, toward the Clark sidewalk and down the street (seen face-on from the sidewalk, obliquely from the south); Bud Light with a Cubs panel, Always Worth It, and the Clear Channel plate. Drawn from 2007 to 2014, when the
  // lot was cleared for the plaza works (the end year is an assumption).
  if (year >= 2007 && year <= 2014) {
    const stl = B('parking', 'steel'), sk = K(0x3c3d3f), q = fromGrid(-385, 215), f0 = fromGrid(-0.45, -0.89), L = Math.hypot(f0[0], f0[1]), fN: P2 = [f0[0] / L, f0[1] / L], along: P2 = [fN[1], -fN[0]];
    const col = new THREE.CylinderGeometry(1.2, 1.4, 34, 12); col.translate(q[0], 17, -q[1]); stl.add(col, sk);
    stl.box(q[0], q[1], 32.6, 49, 0.4, 3.2, Math.atan2(along[1], along[0]), sk); stl.box(q[0] - fN[0] * 1.2, q[1] - fN[1] * 1.2, 33, 46, 14, 1, Math.atan2(along[1], along[0]), sk);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(48, 14), billboardMat('budlight')); m.position.set(q[0] + fN[0] * 0.2, 40.2, -(q[1] + fN[1] * 0.2)); m.rotation.y = Math.atan2(fN[0], -fN[1]); m.userData.feature = 'parking'; g.add(m);
    const pt = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.2), canvasMat('clearChannel', 256, 34, c => { c.fillStyle = '#f2f2ee'; c.fillRect(0, 0, 256, 34); c.fillStyle = '#1a1a1a'; c.font = '700 22px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CLEAR CHANNEL', 128, 18); }));
    pt.position.set(q[0] + fN[0] * 1.7, 32.2, -(q[1] + fN[1] * 1.7)); pt.rotation.y = Math.atan2(fN[0], -fN[1]); pt.userData.feature = 'parking'; g.add(pt);
  }
  /** A mansard round an obb footprint: sloping faces from the outer edge (`out` beyond the walls) at yLow up to an inner
   *  edge (`inset` inside them) at yHigh, a flat top, and optional trim on the outer edge, the hips and ribs every `ribEvery`
   *  feet. Returns the four sides (outward normal, tangent, half-length) and the slope angle. */
  const mansardRoof = (gb: GB, o: ReturnType<typeof obb>, yLow: number, yHigh: number, out: number, inset: number, k: THREE.Color, topK: THREE.Color, trimK?: THREE.Color, ribEvery = 0) => {
    const P3 = (q: P2, y: number) => [q[0], y, -q[1]], at = (n: P2, a: number, t: P2, b: number): P2 => [o.c[0] + n[0] * a + t[0] * b, o.c[1] + n[1] * a + t[1] * b];
    const neg = (q: P2): P2 => [-q[0], -q[1]], rise = yHigh - yLow, run = out + inset, beta = Math.atan2(rise, run);
    const sides: { n: P2; t: P2; hn: number; ht: number }[] = [{ n: o.ax, t: o.bx, hn: o.hl, ht: o.hs }, { n: neg(o.ax), t: neg(o.bx), hn: o.hl, ht: o.hs }, { n: o.bx, t: neg(o.ax), hn: o.hs, ht: o.hl }, { n: neg(o.bx), t: o.ax, hn: o.hs, ht: o.hl }];
    for (const s of sides) {
      const b0 = at(s.n, s.hn + out, s.t, -(s.ht + out)), b1 = at(s.n, s.hn + out, s.t, s.ht + out), t0 = at(s.n, s.hn - inset, s.t, -(s.ht - inset)), t1 = at(s.n, s.hn - inset, s.t, s.ht - inset);
      gb.quad(P3(b0, yLow), P3(b1, yLow), P3(t0, yHigh), P3(t1, yHigh), [0, 0, 1, 1], k);
      if (!trimK) continue;
      const ang = Math.atan2(s.t[1], s.t[0]), e = at(s.n, s.hn + out, s.t, 0); gb.box(e[0], e[1], yLow - 0.9, 2 * (s.ht + out) + 0.3, 0.9, 0.3, ang, trimK);
      const lift = (q: P2, y: number, d: number) => [q[0] + s.n[0] * Math.sin(beta) * d, y + Math.cos(beta) * d, -(q[1] + s.n[1] * Math.sin(beta) * d)];
      const rib = (tb: number, tt: number) => { // tb, tt: tangent positions at the bottom and top edges
        const a0 = at(s.n, s.hn + out, s.t, tb - 0.4), a1 = at(s.n, s.hn + out, s.t, tb + 0.4), c0 = at(s.n, s.hn - inset, s.t, tt - 0.4), c1 = at(s.n, s.hn - inset, s.t, tt + 0.4);
        gb.quad(lift(a0, yLow, 0.12), lift(a1, yLow, 0.12), lift(c0, yHigh, 0.12), lift(c1, yHigh, 0.12), [0, 0, 1, 1], trimK);
      };
      rib(-(s.ht + out) + 0.4, -(s.ht - inset) + 0.4); rib(s.ht + out - 0.4, s.ht - inset - 0.4);
      if (ribEvery > 0) { const m = Math.floor((s.ht - inset) * 2 / ribEvery); for (let j = 1; j < m + 1; j++) { const tk = -(s.ht - inset) + j * (s.ht - inset) * 2 / (m + 1); rib(tk, tk); } }
      gb.box(at(s.n, s.hn - inset, s.t, 0)[0], at(s.n, s.hn - inset, s.t, 0)[1], yHigh - 0.1, 2 * (s.ht - inset), 0.35, 0.5, ang, trimK);
    }
    gb.box(o.c[0], o.c[1], yHigh - 0.3, (o.hl - inset) * 2, 0.3, (o.hs - inset) * 2, Math.atan2(o.ax[1], o.ax[0]), topK);
    return { sides, beta };
  };
  // The parking lot at the north-west corner of Clark and Addison in 1951 and 1958: a small kiosk with a polygonal roof near the
  // corner (1951 aerial; 1958 aerial research/img/p2/facade-old/1958_aerial_clark_addison_14892326362.jpg; research/catalog/
  // clark.md). Drawn as an octagon about 12 ft across, 8.5 ft to the eaves, a window band, a low pointed roof; its place in the
  // lot, about 10 ft back from both sidewalks, is estimated. Held from 1951 to 1960, before the lot changed in 1961.
  if (year >= 1951 && year <= 1960) {
    const pl = B('parking', 'plain'), q = fromGrid(-273, -202), part = (ge: THREE.BufferGeometry, y: number, k: number) => { ge.translate(q[0], y, -q[1]); pl.add(ge, K(k)); };
    part(new THREE.CylinderGeometry(6, 6, 8.5, 8), 4.25, 0xd5cfbf); part(new THREE.CylinderGeometry(6.06, 6.06, 2.6, 8), 5.4, 0x2a2e30);
    part(new THREE.ConeGeometry(7.2, 4.4, 8), 8.5 + 2.2, 0x4a4844); part(new THREE.CylinderGeometry(0.15, 0.15, 1.6, 6), 13.5, 0x4a4844);
  }
  // the white panel painted on the front part of the west wall of the three-storey block at 119 E, its lettering not legible and left out (1951
  // aerial); held 1938-59, an assumption
  if (year >= 1938 && year <= 1959) B('addisonRow', 'signLBlock', canvasMat('lBlockPanel', 256, 160, (c, W, H) => {
    c.fillStyle = '#ddd9cc'; c.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(70,62,54,${0.05 + 0.1 * hash(i * 3.3)})`; c.fillRect(hash(i) * W, hash(i * 1.7) * H, 2 + 8 * hash(i * 2.1), 6 + 30 * hash(i * 4.7)); }
  })).wall(fromGrid(118.85, -293), fromGrid(118.85, -319), 18.5, 34, 0, 1, 0, 1, WHITE);
  LOST.forEach((l, i) => {
    if (year < l.from || year > l.to || year < FEATURES[l.feature].from) return;
    const feat = l.feature === 'seminary' && year > 1914 ? 'frameHouse' : l.feature;
    const s7 = l.feature === 'sheffieldFlats' && l.face === 'buff'; // 3633: a dark brown front c.1954 and in 1970, buff by 1988; brown to 1979, the midpoint, an assumption
    emit({ key: 'L' + i, id: 9000 + i * 37, p: l.p, storeys: l.storeys, feat, style: l.style ?? 'plain', face: s7 && year <= 1979 ? 'brown' : l.face ?? (['red', 'brown', 'stone', 'buff'] as const)[i % 4], hip: l.roof === 'hip', gable: l.roof === 'gable', bare: l.style === 'ware', color: l.color, roofK: l.roofK, pitch: l.pitch });
    const o = obb(l.p);
    if (l.feature === 'seminary' && year <= 1914) {
      // April and May 1914 photographs (research/img/p2/early/1914_outfield-april_wpout.jpg, 1914_leftfield-may_wplfm.jpg;
      // research/catalog/early.md 2): Eliza Hall has three dormers on each long slope of its hip roof, 10.3 ft wide
      // and 17.3 ft apart, each a pair of windows under a small hip roof of the same slate, one more seen on each end, and a wide chimney with a
      // stack at each end on the ridge (weeghman-left-field-1914.jpg, scaled from the 63 ft front). The open
      // porch of April was torn off when the fence was moved back (Tribune via the oldFence note); the model shows the park
      // from 28 April, so it draws what the May photograph shows in front of the hall: a one-storey block about 32 ft wide,
      // centred, with a pale cornice and windows. The president's house has a cross-gable on each long side and tall
      // chimneys. Same eaves and pitch as the hip roof drawn by emit().
      const h = l.storeys * 11.5 + 3, rise = o.hs * (l.pitch ?? 0.62), ov = 1.2, ang = Math.atan2(o.ax[1], o.ax[0]), pl = B(feat, 'plain');
      const at = (ka: number, kb: number): P2 => [o.c[0] + o.ax[0] * ka + o.bx[0] * kb, o.c[1] + o.ax[1] * ka + o.bx[1] * kb];
      const P3 = (ka: number, kb: number, y: number) => { const q = at(ka, kb); return [q[0], y, q[1]]; };
      const roofAt = (kb: number) => h + rise - (rise + 0.6) * Math.abs(kb) / (o.hs + ov);
      const trimK = K(0xd9d5c8), slateK = K(l.roofK ?? 0x9da1a2), chimK = K(0x5e3f36).multiplyScalar(soot), south = o.bx[1] < 0 ? 1 : -1;
      // a small gable roof over a box from kb0 (at the main slope) to kb1 (its front), wa wide, eaves at yt, apex at ya
      const gableRoof = (ka: number, kb0: number, kb1: number, wa: number, yt: number, ya: number, face: THREE.Color, roofK: THREE.Color) => {
        pl.tri(P3(ka - wa / 2, kb1, yt), P3(ka + wa / 2, kb1, yt), P3(ka, kb1, ya), face);
        for (const sd of [-1, 1]) { const e0 = P3(ka + sd * (wa / 2 + 0.3), kb1 + Math.sign(kb1 - kb0) * 0.3, yt - 0.2), e1 = P3(ka + sd * (wa / 2 + 0.3), kb0, yt - 0.2), a0 = P3(ka, kb1 + Math.sign(kb1 - kb0) * 0.3, ya + 0.1), a1 = P3(ka, kb0, ya + 0.1); pl.tri(e0, e1, a1, roofK); pl.tri(e0, a1, a0, roofK); }
      };
      if (i === 0) {
        const glass = K(0x23262a);
        // a dormer on the slope facing (dir, sg), its middle at t along the eave; r: from the middle of the house to that eave
        const dormer = (end: boolean, sg: number, t: number, r: number) => {
          const Q = (d: number, w: number, y: number) => end ? P3(sg * d, t + w, y) : P3(t + w, sg * d, y), slope = (rise + 0.6) / (o.hs + ov), eave = r + ov;
          const kf = eave - 3.6, y0 = h - 0.6 + 3.6 * slope, y1 = y0 + 3.5, ya = y1 + 5.3, back = (y: number) => eave - (y - h + 0.6) / slope - 0.4;
          const mid = (kf + back(y1)) / 2, dep = kf - back(y1), c = Q(mid, 0, 0), turn = ang + (end ? Math.PI / 2 : 0);
          pl.box(c[0], c[2], y0 - 1, 10.3, y1 - y0 + 1, dep, turn, slateK); for (const w of [-2.4, 2.4]) { const g = Q(kf + 0.06, w, 0); pl.box(g[0], g[2], y0 + 0.1, 3.9, 3.2, 0.12, turn, trimK); const g2 = Q(kf + 0.1, w, 0); pl.box(g2[0], g2[2], y0 + 0.35, 3.4, 1.3, 0.12, turn, glass); pl.box(g2[0], g2[2], y0 + 1.8, 3.4, 1.3, 0.12, turn, glass); }
          const e0 = Q(kf + 0.8, -6.2, y1), e1 = Q(kf + 0.8, 6.2, y1), ap = Q(kf - 4, 0, ya), rb = Q(back(ya), 0, ya), b0 = Q(back(y1), -6.2, y1), b1 = Q(back(y1), 6.2, y1);
          for (const [p0, p1, p2] of [[e0, e1, ap], [e0, ap, rb], [e0, rb, b0], [e1, rb, ap], [e1, b1, rb], [e0, b1, e1], [e0, b0, b1]]) { pl.tri(p0, p1, p2, slateK); pl.tri(p0, p2, p1, slateK); }
        };
        for (const sg of [-1, 1]) { for (const t of [-17.3, 0, 17.3]) dormer(false, sg, t, o.hs); dormer(true, sg, 0, o.hl); }
        const c = at(0, 0); pl.box(c[0], c[1], h + rise - 3, 10.5, 5.7, 3, ang, chimK);
        for (const ka of [-3.7, 3.7]) { const q = at(ka, 0); pl.box(q[0], q[1], h + rise - 3, 3, 7, 3.2, ang, chimK); pl.box(q[0], q[1], h + rise + 3.1, 3.6, 0.8, 3.8, ang, chimK); }
        // the arch over the landing window in the middle of the field side
        { const N = 8, wy = 25.4, rr = 3.2, F = (x: number, y: number) => P3(x, south * (o.hs + 0.06), y); for (let q = 0; q < N; q++) { const u0 = Math.PI * q / N, u1 = Math.PI * (q + 1) / N; const A3 = F(0, wy), B3 = F(rr * Math.cos(u0), wy + rr * Math.sin(u0)), C3 = F(rr * Math.cos(u1), wy + rr * Math.sin(u1)); pl.tri(A3, B3, C3, glass); pl.tri(A3, C3, B3, glass); } }
        // the one-storey block on the field side: red brick like the hall, a pale cornice, three windows
        const pc = at(0, south * (o.hs + 4.5)); pl.box(pc[0], pc[1], 0, 32, 11.4, 9, ang, K(l.color).multiplyScalar(soot));
        pl.box(pc[0], pc[1], 11.4, 33, 1, 10, ang, trimK);
        for (const ka of [-10, 0, 10]) { const q = at(ka, south * (o.hs + 9.05)); pl.box(q[0], q[1], 3.5, 3.4, 5, 0.1, ang, K(0x23262a)); }
      } else {
        for (const sg of [-1, 1]) {
          const kb1 = sg * (o.hs + 0.6), ya = h + rise * 0.95, w = 16;
          pl.tri(P3(-w / 2, kb1, h - 0.6), P3(w / 2, kb1, h - 0.6), P3(0, kb1, ya), K(0x6a4334).multiplyScalar(soot));
          gableRoof(0, sg * o.hs * 0.2, kb1, w, h - 0.6, ya, K(0x6a4334).multiplyScalar(soot), K(l.roofK ?? 0x3f3d3b));
        }
        for (const ka of [-o.hl * 0.45, o.hl * 0.45]) { const q = at(ka, o.hs * 0.15); pl.box(q[0], q[1], h + rise - 6, 3, 15, 3, ang, chimK); }
      }
    }
    // S7, 3633 N Sheffield: a shaped (stepped) gable over the middle of the front in 1914, c.1954 and still a peaked top in 1970;
    // a flat top by 1988 (research/catalog/outfield.md B9). In May 1970 (cubs-reds-1970.jpg) the peak is a low pyramid about 11 ft
    // across and 5 ft high over the middle of the front; drawn so from 1970 to 1979, the midpoint, an assumption. The earlier steps (a centre
    // about 8 ft wide rising about 6 ft over the parapet, shoulders 3 ft lower) are estimates; the brick is the dark front of
    // c.1954, with stone copings.
    if (l.feature === 'sheffieldFlats' && Math.abs(toGrid(o.c)[1] - 125.5) < 3 && year <= 1979) {
      const pl = B(feat, 'plain'), top = l.storeys * 11.5 + 3 + 2.6, aE = Math.atan2(GE[1], GE[0]), bk = K(0x6e4a3a).multiplyScalar(soot), ck = K(0xcfc8b6).multiplyScalar(soot);
      if (year >= 1970) {
        const c = fromGrid(454, 123.5), peak = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4); peak.rotateY(Math.PI / 4); peak.scale(9, 4.2, 11.4); peak.rotateY(aE); peak.translate(c[0], top + 0.7 + 2.1, -c[1]);
        pl.box(c[0], c[1], top - 2.6, 9.6, 3.4, 12, aE, bk); pl.add(peak, K(0x5a4640).multiplyScalar(soot));
      } else for (const [dn, w, hh] of [[0, 8, 6], [-6, 4, 3], [6, 4, 3]]) {
        const c = fromGrid(449.5, 125.5 + dn); pl.box(c[0], c[1], top - 0.5, 1, hh + 0.5, w, aE, bk); pl.box(c[0], c[1], top + hh, 1.5, 0.45, w + 0.4, aE, ck);
      }
    }
    if (l.feature === 'gasStation' && l.roof === 'gable') { // Addison (1951): no canopy; three pumps on an island and a sign on a pole at the kerb, its face not legible
      const pl = B(feat, 'plain'); { const q = fromGrid(227.5, -302.5); pl.box(q[0], q[1], -0.4, 15, 0.5, 3.2, ANG_E, K(0xc9c5ba)); }
      for (const e of [222, 227.5, 233]) { const q = fromGrid(e, -302.5); pl.box(q[0], q[1], 0, 1.7, 5.6, 1.4, ANG_E, K(0xe4e1d8)); pl.box(q[0], q[1], 5.6, 1.3, 1.3, 0.5, ANG_E, K(0xf2f0ea)); }
      const q = fromGrid(230, -281); B(feat, 'steel').box(q[0], q[1], -0.4, 0.5, 19, 0.5, ANG_E, K(0x8a8780)); pl.box(q[0], q[1], 14.5, 0.5, 5.2, 4.6, ANG_E, K(0xe9e6dc));
    } else if (l.feature === 'gasStation') { // canopy over the pump island, toward the street
      const q = nearest(net, o.c), dl = q.d || 1, dx = (q.c[0] - o.c[0]) / dl, dy = (q.c[1] - o.c[1]) / dl, c: P2 = [o.c[0] + dx * (o.hs + 14), o.c[1] + dy * (o.hs + 14)], ang = Math.atan2(o.ax[1], o.ax[0]);
      const pl = B(feat, 'plain'); pl.box(c[0], c[1], 12, o.hl * 1.5, 1.2, 20, ang, K(0xe9e6dc)); pl.box(c[0], c[1], -0.5, 2.5, 12.5, 2.5, ang, K(0xd9d6cc));
      for (const k of [-7, 7]) pl.box(c[0] + o.ax[0] * k, c[1] + o.ax[1] * k, -0.4, 1.6, 5.2, 1.6, ang, K(0xb33a2c));
      B(feat, 'flatlot', CT.groundMat('rd' + roadRes, () => CT.paving(roadRes as 'old'), 3, 0.7), false).poly(gridRect(c[0] - GE[0] * 45 - GN[0] * 32, c[1] - GE[1] * 45 - GN[1] * 32, 90, 64), Y_FLAT, WHITE, flatUV(64));
    }
    if (l.feature === 'mcdonalds') {
      // McDonald's, 1980-2015, as photographed in 2006-09 (research/img/p2/clark/3703236272.jpg, 2009, from across Clark;
      // research/img/p2/flickr/957966722.jpg, 2007, up Clark; research/img/p2/clark/169916610.jpg, 2006): a big red shingle
      // mansard with yellow trim at its foot, on its hips and in ribs across each face, white McDonald's letters on the Clark
      // face; white walls with a red band and dark windows; a red-and-white striped awning over the windows at the north end of
      // the Clark front and a patio behind a red rail, with white red-banded pillars at its corners. Its footprint and flat
      // roof are from the c.2002 orthophoto. The 2006-09 fabric is held for every year it stands, an assumption.
      // The pylon at the kerb north of it (2006, 2007): a red pole, a red box sign McDonald's over BILLIONS AND BILLIONS SERVED
      // in yellow, the golden arches on top and a DRIVE-THRU panel under it; about 45 ft to the top of the arches (scaled from
      // the davit lamps beside it). The changeable promotion panel lower on the pole is left off.
      const pl = B(feat, 'plain'), red = K(0xcf2a2b), yel = K(0xf2c21b);
      const { sides, beta } = mansardRoof(pl, o, 9.6, 18, 3, 3, red, K(0xd9d6cc), yel, 18);
      const q = nearest(net, o.c), dl = q.d || 1, toC: P2 = [(q.c[0] - o.c[0]) / dl, (q.c[1] - o.c[1]) / dl];
      const front = sides.reduce((b, s) => s.n[0] * toC[0] + s.n[1] * toC[1] > b.n[0] * toC[0] + b.n[1] * toC[1] ? s : b);
      const tN: P2 = toGrid(front.t)[1] > 0 ? front.t : [-front.t[0], -front.t[1]], th = Math.atan2(front.n[0], -front.n[1]);
      const at = (s: { n: P2; t: P2 }, a: number, b: number): P2 => [o.c[0] + s.n[0] * a + s.t[0] * b, o.c[1] + s.n[1] * a + s.t[1] * b];
      const wallM = canvasMat('mcdWall', 256, 192, (c, w, h) => {
        c.fillStyle = '#f3f1ea'; c.fillRect(0, 0, w, h); const g0 = c.createLinearGradient(0, 30, 0, 150); g0.addColorStop(0, '#2b3238'); g0.addColorStop(1, '#151a1e');
        c.fillStyle = g0; c.fillRect(44, 22, 168, 118); c.fillStyle = '#c8262a'; c.fillRect(0, 140, w, 14); c.fillRect(44, 22, 168, 6); c.fillRect(124, 22, 8, 118);
        c.fillStyle = 'rgba(255,255,255,0.07)'; c.fillRect(48, 30, 70, 10);
      });
      const wt = (wallM as THREE.MeshStandardMaterial).map!; wt.wrapS = THREE.RepeatWrapping; wt.needsUpdate = true;
      const wb = B(feat, 'mcdWall', wallM);
      for (const s of sides) wb.wall(at(s, s.hn + 0.08, -s.ht), at(s, s.hn + 0.08, s.ht), 0, 9.7, 0, Math.max(1, Math.round(s.ht * 2 / 12)), 0, 1, WHITE);
      // the letters on the Clark face, a little over half way up the slope
      const f = 0.52, lp = at(front, front.hn + 3 - 6 * f + Math.sin(beta) * 0.2, 0), letters = new THREE.Mesh(new THREE.PlaneGeometry(27, 3.6), canvasMat('mcdLetters', 1024, 136, (c, w, h) => {
        c.clearRect(0, 0, w, h); c.font = '700 118px Arial, Helvetica, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = 9; c.strokeStyle = '#3a1a14'; c.strokeText("McDonald's", w / 2, h / 2 + 4, w * 0.96); c.fillStyle = '#ffffff'; c.fillText("McDonald's", w / 2, h / 2 + 4, w * 0.96);
      }, 0, true));
      letters.position.set(lp[0], 9.6 + 8.4 * f + Math.cos(beta) * 0.2, -lp[1]); letters.rotation.set(-(Math.PI / 2 - beta), th, 0, 'YXZ'); letters.userData.feature = feat; g.add(letters);
      // striped awning and patio at the north end of the Clark front
      const sN = tN === front.t ? 1 : -1, aC = sN * front.ht * 0.35, aL = front.ht * 1.1;
      const stripes = canvasMat('mcdAwn', 64, 16, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#d0262b'; c.fillRect(0, 0, w / 2, h); });
      const st = (stripes as THREE.MeshStandardMaterial).map!; st.wrapS = THREE.RepeatWrapping; st.needsUpdate = true;
      const awnTop = new THREE.PlaneGeometry(aL, 3.9), awnVal = new THREE.PlaneGeometry(aL, 1.1);
      for (const ge of [awnTop, awnVal]) { const uv = ge.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, uv.getX(k) * aL / 1.6); }
      const ab = 0.42, ac = at(front, front.hn + 1.8, aC), av = at(front, front.hn + 3.6, aC);
      const m1 = new THREE.Mesh(awnTop, stripes); m1.position.set(ac[0], 9.2 - 1.8 * Math.tan(ab), -ac[1]); m1.rotation.set(-(Math.PI / 2 - ab), th, 0, 'YXZ');
      const m2 = new THREE.Mesh(awnVal, stripes); m2.position.set(av[0], 9.2 - 3.6 * Math.tan(ab) - 0.55, -av[1]); m2.rotation.y = th;
      for (const m of [m1, m2]) { (m.material as THREE.Material).side = THREE.DoubleSide; m.userData.feature = feat; m.castShadow = true; g.add(m); }
      const railK = K(0xc0201e), white = K(0xf2f0ea), ang = Math.atan2(front.t[1], front.t[0]), r0 = aC - aL / 2, r1 = aC + aL / 2, rd = front.hn + Math.min(9, Math.max(3, q.d - front.hn - ((q.r?.hw ?? 23) + 10.4) - 1.4)); // the patio ends at the sidewalk
      const rm = at(front, rd, aC); pl.box(rm[0], rm[1], 3.0, aL, 0.25, 0.25, ang, railK); pl.box(rm[0], rm[1], 0.9, aL, 0.15, 0.15, ang, railK);
      for (let k = 0; k <= Math.round(aL / 0.6); k++) { const pk = at(front, rd, r0 + aL * k / Math.round(aL / 0.6)); pl.box(pk[0], pk[1], 0, 0.12, 3.1, 0.12, ang, railK); }
      for (const tk of [r0 - 1.4, r1 + 1.4]) { const pp = at(front, rd, tk); pl.box(pp[0], pp[1], 0, 2.4, 7.6, 2.4, ang, white); pl.box(pp[0], pp[1], 6.1, 2.5, 0.7, 2.5, ang, railK); pl.box(pp[0], pp[1], 7.6, 2.7, 0.3, 2.7, ang, white); }
      // the pylon
      const road = q.r, yP = 30, py: P2 = [q.c[0] + tN[0] * (front.ht + 25) - toC[0] * ((road?.hw ?? 23) + 3), q.c[1] + tN[1] * (front.ht + 25) - toC[1] * ((road?.hw ?? 23) + 3)];
      const pth = Math.atan2(tN[0], -tN[1]), poleC = new THREE.CylinderGeometry(0.85, 0.95, yP + 0.5, 12); poleC.translate(py[0], (yP + 0.5) / 2, -py[1]); pl.add(poleC, K(0xc62b22));
      const boxSign = (w: number, hh: number, d: number, y0: number, m: THREE.Material, edge: THREE.Material) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), [edge, edge, edge, edge, m, m]); b.position.set(py[0], y0 + hh / 2, -py[1]); b.rotation.y = pth; b.userData.feature = feat; b.castShadow = true; g.add(b);
      };
      boxSign(18.5, 6.7, 2.2, yP, canvasMat('mcdPylon', 512, 186, (c, w, h) => {
        c.fillStyle = '#d42a1f'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillStyle = '#ffffff'; c.font = '700 92px Arial, Helvetica, sans-serif'; c.fillText("McDonald's", w / 2, 74, w * 0.92);
        c.fillStyle = '#f6c516'; c.font = '700 26px Arial, Helvetica, sans-serif'; c.fillText('BILLIONS AND BILLIONS SERVED', w / 2, 150, w * 0.9);
      }), flatMat(0xb8241b));
      boxSign(6.2, 1.7, 0.5, yP - 3.6, canvasMat('mcdDrive', 256, 70, (c, w, h) => { c.fillStyle = '#c8262a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.font = '700 44px Arial, Helvetica, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DRIVE-THRU', w / 2, h / 2 + 2, w * 0.92); }), flatMat(0xc8262a));
      const arch = (cx: number) => {
        const sh = new THREE.Shape(); const N = 14;
        for (let k = 0; k <= N; k++) { const x = -4 + 8 * k / N; sh[k ? 'lineTo' : 'moveTo'](cx + x, 13.6 * (1 - (x / 4) ** 2)); }
        for (let k = N; k >= 0; k--) { const x = -2.5 + 5 * k / N; sh.lineTo(cx + x, 11.6 * (1 - (x / 2.5) ** 2)); }
        return new THREE.ExtrudeGeometry(sh, { depth: 1.2, bevelEnabled: false });
      };
      for (const cx of [-3.4, 3.4]) { const ge = arch(cx); ge.translate(0, 0, -0.6); const m = new THREE.Mesh(ge, flatMat(0xf6c516)); m.position.set(py[0], yP + 6.7, -py[1]); m.rotation.y = pth; m.userData.feature = feat; m.castShadow = true; g.add(m); }
    }
    if (l.feature === 'lotShops' && o.hl <= 40) {
      // the shop at the lot's Clark side, 2007 (research/img/p2/flickr/957966722.jpg): cream walls on a tan brick base under a
      // grey-green shingle mansard in two stages, a sloping skirt and a taller shingled upper block; at the kerb in front of it
      // a white two-post sign, CHICAGO / CUBS / PARKING and RED LOT / ENTRANCE in white on dark green (a line of small print
      // under them is not legible and is left plain). Held for every year the shop is drawn, an assumption.
      const pl = B(feat, 'plain'), sh = K(0x6d8d77);
      mansardRoof(pl, o, 9.4, 12.9, 2, 2, sh, K(0x5f7766));
      mansardRoof(pl, { ...o, hl: o.hl - 4, hs: o.hs - 4 }, 12.6, 19.5, 0, 0.8, sh, K(0x8a8f8a));
      const q = nearest(net, o.c), dl = q.d || 1, toC: P2 = [(q.c[0] - o.c[0]) / dl, (q.c[1] - o.c[1]) / dl];
      let tS: P2 = [toC[1], -toC[0]]; if (toGrid(tS)[1] > 0) tS = [-tS[0], -tS[1]];
      const off = (q.r?.hw ?? 23) + 10.4 + 1.5, sp: P2 = [q.c[0] - toC[0] * off + tS[0] * 30, q.c[1] - toC[1] * off + tS[1] * 30];
      const ang = Math.atan2(toC[1], toC[0]), white = K(0xeeece4);
      for (const k of [-2.6, 2.6]) pl.box(sp[0] + toC[0] * k, sp[1] + toC[1] * k, 0, 0.5, 14.2, 0.5, ang, white);
      pl.box(sp[0], sp[1], 13.9, 6.2, 0.5, 0.6, ang, white);
      const m = canvasMat('cubsRedLot', 200, 240, (c, w, h) => {
        c.fillStyle = '#123f2c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f2f0e8'; c.lineWidth = 4; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = '700 30px Arial, Helvetica, sans-serif'; c.fillText('CHICAGO', w / 2, 38, w - 24); c.fillText('CUBS', w / 2, 74, w - 24); c.fillText('PARKING', w / 2, 110, w - 24);
        c.fillRect(24, 132, w - 48, 3); c.font = '700 26px Arial, Helvetica, sans-serif'; c.fillText('RED LOT', w / 2, 158, w - 24); c.fillText('ENTRANCE', w / 2, 190, w - 24); c.fillRect(60, 212, w - 120, 4);
      });
      for (const sg of [1, -1]) { const pm = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 5.5), m); pm.position.set(sp[0] + tS[0] * 0.3 * sg, 8.2 + 2.75, -(sp[1] + tS[1] * 0.3 * sg)); pm.rotation.y = Math.atan2(tS[0] * sg, -tS[1] * sg); pm.userData.feature = feat; g.add(pm); }
      pl.box(sp[0], sp[1], 8.0, 4.9, 5.9, 0.5, ang, K(0x123f2c));
    }
    if (l.feature === 'lotShops' && o.hl > 40) B(feat, 'plain').box(o.c[0], o.c[1], 14.6, o.hl * 2 + 2, 0.5, o.hs * 2 + 2, Math.atan2(o.ax[1], o.ax[0]), K(0x4a4845)); // the car wash's dark flat roof (c.2002 orthophoto)
    if (l.style === 'ware') {
      // the signs painted at the west end of the south wall in the 1951 aerial, 27 to 52 ft up: CUBS PARK / STORAGE CO. in light letters
      // on the brick, over a light panel lettered MOVING / STORAGE in dark; a third line on the panel is not legible and is left plain.
      // Over the front a pale cornice; across the east end a penthouse with a white board on its west face, no word on it legible
      const m = canvasMat('cubsStorage3', 512, 450, (c, W, H) => {
        c.fillStyle = '#3a2c26'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillStyle = '#e9e2cc'; c.font = '700 100px Arial, Helvetica, sans-serif'; c.fillText('CUBS PARK', W / 2, 58, W * 0.94); c.fillText('STORAGE CO.', W / 2, 162, W * 0.94);
        c.fillStyle = '#ded8c6'; c.fillRect(8, 226, W - 16, 216); c.fillStyle = '#2a2622'; c.font = '700 58px Arial, Helvetica, sans-serif';
        c.fillText('MOVING', W / 2, 272, W * 0.7); c.fillText('STORAGE', W / 2, 340, W * 0.7);
      }), a = l.p[0], b = l.p[1], sgb = B(feat, 'signCubsStorage', m), wt = B(feat, 'house') as Walls, wk = new THREE.Color(0.92 * soot, 0.88 * soot, 0.84 * soot);
      const nx = (b[1] - a[1]), ny = -(b[0] - a[0]), L = Math.hypot(nx, ny), on = (k: number, off: number): P2 => [a[0] + nx / L * off + (b[0] - a[0]) * k, a[1] + ny / L * off + (b[1] - a[1]) * k];
      sgb.wall(on(0.035, 0.12), on(0.36, 0.12), 27.5, 51.7, 0, 1, 0, 1, WHITE);
      wt.run([l.p[3], l.p[0]], [[0, 52.6], [0.7, 53], [0.7, 54], [0, 54.3]], WALL.trim, wk, 0.4); wt.run(l.p, [[0, 58], [0.3, 58], [0.3, 58.7], [0, 58.7]], WALL.trim, wk, 0.4, true);
      const pent = [[55, -502], [72, -500.5], [67.5, -466.5], [52.5, -466]].map(([e, n]) => fromGrid(e, n)), h = l.storeys * 11.5 + 3;
      pent.forEach((q, i) => wt.panel(q, pent[(i + 1) % 4], h, 69, OPEN.none, WALL.common, wk, 0.4)); B(feat, 'roof', undefined, false).poly(pent, 69, K(0xc9c4b8), flatUV(48));
      B(feat, 'plain').quad([fromGrid(52.7, -470)[0] - 0.4, 60.5, -fromGrid(52.7, -470)[1]], [fromGrid(54.6, -498)[0] - 0.4, 60.5, -fromGrid(54.6, -498)[1]], [fromGrid(52.7, -470)[0] - 0.4, 67.5, -fromGrid(52.7, -470)[1]], [fromGrid(54.6, -498)[0] - 0.4, 67.5, -fromGrid(54.6, -498)[1]], [0, 0, 1, 0.5], K(0xe6e2d6));
    }
  });

  /** A flat panel centred at c (map feet), its face turned toward the map direction nrm, bottom at y0; with a dark back. */
  const plate = (feat: string, c: P2, nrm: P2, y0: number, w: number, hh: number, m: THREE.Material, back = true) => {
    const th = Math.atan2(nrm[0], -nrm[1]), f = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), m);
    f.position.set(c[0] + nrm[0] * 0.08, y0 + hh / 2, -(c[1] + nrm[1] * 0.08)); f.rotation.y = th; f.userData.feature = feat; g.add(f);
    if (back) { const k = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), canvasMat('bbBack', 8, 8, x => { x.fillStyle = '#3a3634'; x.fillRect(0, 0, 8, 8); })); k.position.set(c[0] - nrm[0] * 0.08, y0 + hh / 2, -(c[1] - nrm[1] * 0.08)); k.rotation.y = th + Math.PI; k.userData.feature = feat; g.add(k); }
  };
  /** A roof billboard on a steel frame facing nrm, legs standing on the roof at yRoof. */
  const roofBoard = (feat: string, c: P2, nrm: P2, yRoof: number, y0: number, w: number, hh: number, m: THREE.Material) => {
    plate(feat, c, nrm, y0, w, hh, m);
    const stl = B(feat, 'steel'), sk = K(0x4a4440), ang = Math.atan2(nrm[1], nrm[0]) + Math.PI / 2, per: P2 = [-nrm[1], nrm[0]];
    for (let k = 0; k < 4; k++) { const o = (k / 3 - 0.5) * (w - 2), q: P2 = [c[0] + per[0] * o - nrm[0] * 1.2, c[1] + per[1] * o - nrm[1] * 1.2]; stl.box(q[0], q[1], yRoof, 0.8, y0 + hh - yRoof, 0.8, ang, sk); stl.box(q[0] - nrm[0] * 4, q[1] - nrm[1] * 4, yRoof, 0.6, (y0 + hh - yRoof) * 0.7, 0.6, ang, sk); }
    const b0: P2 = [c[0] - nrm[0] * 1.2, c[1] - nrm[1] * 1.2]; stl.box(b0[0], b0[1], y0 - 0.6, w, 0.6, 0.6, ang, sk); stl.box(b0[0], b0[1], y0 + hh * 0.5, w, 0.5, 0.5, ang, sk);
  };
  // ---- storefronts photographed round the park --------------------------------------------------------------------------
  // Only what a dated photograph shows, with its wording as read (research/catalog/bars.md and bars.json, clark.md); a
  // building with no photographed front keeps the generic one, whose sign boards carry no words.
  {
    const bld = new Map(data.buildings.map(b => [b.id, b]));
    /** The street face of a building whose outward normal is nearest `dir`; `at(k)` runs from the viewer's left end (0) to the right (1). */
    const faceOf = (id: number, dir: P2) => {
      const b = bld.get(id); if (!b || !heights.has(id)) return null;
      const A = analyse(net, 'b' + id, b.p); let best = -1, bs = -Infinity;
      for (let i = 0; i < A.p.length; i++) {
        const a = A.p[i], c = A.p[(i + 1) % A.p.length], L = dist(a, c); if (L < 6) continue;
        const sc = ((c[1] - a[1]) * dir[0] - (c[0] - a[0]) * dir[1]) / L * 1000 + L; if (sc > bs) { bs = sc; best = i; }
      }
      if (best < 0) return null;
      const a = A.p[best], c = A.p[(best + 1) % A.p.length], L = dist(a, c), t: P2 = [(c[0] - a[0]) / L, (c[1] - a[1]) / L], n: P2 = [t[1], -t[0]];
      return { L, n, at: (k: number, out = 0): P2 => [a[0] + t[0] * L * k + n[0] * out, a[1] + t[1] * L * k + n[1] * out], h: heights.get(id)! };
    };
    type Face = NonNullable<ReturnType<typeof faceOf>>;
    const flatMats = new Map<string, THREE.Material>();
    const flat = (col: string) => { let m = flatMats.get(col); if (!m) flatMats.set(col, m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.8, side: THREE.DoubleSide })); return m; };
    const words = (key: string, w: number, h: number, bg: string, lines: [string, string, number][], glow = 0) => canvasMat('sf' + key, w, h, (c, W, H) => {
      c.fillStyle = bg; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle';
      lines.forEach(([t, col, size], i) => { c.fillStyle = col; c.font = `700 ${size}px Arial, Helvetica, sans-serif`; c.fillText(t, W / 2, H * (i + 0.5) / lines.length, W * 0.92); });
    }, glow);
    /** A canvas awning: sloped top and a lettered valance, `w` wide, centred at k, its top on the wall at yTop. */
    const awning = (feat: string, f: Face, k: number, w: number, yTop: number, col: string, text = '', fg = '#ffffff', depth = 3.6) => {
      const c = f.at(k), th = Math.atan2(f.n[0], -f.n[1]), beta = 0.5, drop = depth * Math.tan(beta);
      const top = new THREE.Mesh(new THREE.PlaneGeometry(w, depth / Math.cos(beta)), flat(col));
      top.position.set(c[0] + f.n[0] * depth / 2, yTop - drop / 2, -(c[1] + f.n[1] * depth / 2)); top.rotation.set(-(Math.PI / 2 - beta), th, 0, 'YXZ');
      const val = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.1), text ? words('awn' + col + text, 512, 40, col, [[text, fg, 26]]) : flat(col));
      val.position.set(c[0] + f.n[0] * depth, yTop - drop - 0.55, -(c[1] + f.n[1] * depth)); val.rotation.y = th;
      for (const m of [top, val]) { m.userData.feature = feat; m.castShadow = true; g.add(m); }
    };
    /** A blade sign standing out square from the wall at k, `w` deep and `hh` tall, bottom at y0; the canvas reads on both sides. */
    const blade = (feat: string, f: Face, k: number, y0: number, w: number, hh: number, m: THREE.Material, edge = '#2a2a2a', thick = 0.45, endM?: THREE.Material) => {
      const c = f.at(k, w / 2 + 0.6), e = flat(edge), b = new THREE.Mesh(new THREE.BoxGeometry(w, hh, thick), [endM ?? e, e, e, e, m, m]);
      b.position.set(c[0], y0 + hh / 2, -c[1]); b.rotation.y = Math.atan2(f.n[1], f.n[0]); b.userData.feature = feat; b.castShadow = true; g.add(b);
    };
    /** A panel across the whole face, bottom at y0, its texture repeated every tw by th feet. */
    const tiled = (feat: string, f: Face, y0: number, hh: number, m: THREE.Material, tw: number, th: number) => {
      const w = f.L * 0.98, c = f.at(0.5, 0.14), geo = new THREE.PlaneGeometry(w, hh), uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tw, uv.getY(i) * hh / th);
      const t = (m as THREE.MeshStandardMaterial).map; if (t && t.wrapS !== THREE.RepeatWrapping) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; }
      const mesh = new THREE.Mesh(geo, m); mesh.position.set(c[0], y0 + hh / 2, -c[1]); mesh.rotation.y = Math.atan2(f.n[0], -f.n[1]); mesh.userData.feature = feat; g.add(mesh);
    };
    /** Plain shop windows in frames of one colour, one 12 ft bay per repeat: hides the generic front's painted awnings where
     *  a photograph shows the real ground floor without them. */
    const glassFront = (frame: string) => canvasMat('glassFront' + frame, 128, 112, (c, w, h) => {
      c.fillStyle = frame; c.fillRect(0, 0, w, h);
      for (const x0 of [8, 68]) { const gr = c.createLinearGradient(x0, 18, x0 + 52, 96); gr.addColorStop(0, '#2c343b'); gr.addColorStop(0.55, '#161b20'); gr.addColorStop(1, '#232a30'); c.fillStyle = gr; c.fillRect(x0, 18, 52, 78); }
      c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(8, 18, 52, 6); c.fillRect(68, 18, 52, 6);
    });
    const N: P2 = [GN[0], GN[1]], E: P2 = [GE[0], GE[1]], Wf: P2 = [-GE[0], -GE[1]], Sf: P2 = [-GN[0], -GN[1]];

    // Murphy's Bleachers, the south-east corner of Waveland and Sheffield (2007 photograph research/img/p2/outfield/
    // ov_957989232.jpg, 2010 research/img/p2/flickr/4515904168.jpg, 2018 research/img/p2/clark/42488111515.jpg): buff brick,
    // three storeys on Waveland over a red-brick corner block; on the corner a bronze-green relief panel, raised letters
    // MURPHY'S / BLEACHERS, over a green awning; a picket-fenced patio along Waveland. 2007: blue awnings along Waveland;
    // 2018: a green fascia MURPHY'S BLEACHERS over the Waveland door, a green awning at the third floor's east end. Held to 2025.
    if (year >= 2007) {
      const sh = faceOf(31136054, Wf), wv = faceOf(31136054, N);
      if (sh) {
        plate('blockOld', sh.at(0.24), sh.n, 0, 13, 9.6, flat('#8a3f2e'), false); plate('blockOld', sh.at(0.24), sh.n, 9.6, 13, 13.4, flat('#94452f'), false); // the red corner block
        plate('blockOld', sh.at(0.24, 0.1), sh.n, 12.4, 11, 4.4, canvasMat('murphyRelief', 512, 200, (c, w, h) => {
          c.fillStyle = '#3d5442'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8fa486'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12);
          c.fillStyle = '#6f8a6a'; c.beginPath(); c.arc(w * 0.82, h / 2, h * 0.32, 0, 7); c.fill(); c.strokeStyle = '#a9bb9c'; c.lineWidth = 4; c.stroke();
          c.fillStyle = '#b8c6a8'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 62px Georgia, serif'; c.fillText("MURPHY'S", w * 0.4, h * 0.33, w * 0.62); c.fillText('BLEACHERS', w * 0.4, h * 0.7, w * 0.66);
        }), false);
        awning('blockOld', sh, 0.24, 14, 10.5, '#2c6a49');
      }
      if (wv) {
        if (year < 2018) for (const k of [0.3, 0.5, 0.7]) awning('blockOld', wv, k, 15, 10.5, '#25508f');
        else { plate('blockOld', wv.at(0.62), wv.n, 9.2, 12, 1.4, words('murphyFascia', 512, 60, '#2c6a49', [["MURPHY'S BLEACHERS", '#ffffff', 38]]), false); awning('blockOld', wv, 0.07, 12, 30.5, '#2c6a49'); }
        const fence = canvasMat('patioPickets', 128, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#4a3527'; c.fillRect(0, h * 0.2, w, 5); c.fillRect(0, h * 0.75, w, 5); for (let x = 2; x < w; x += 16) c.fillRect(x, 4, 9, h - 4); }, 0, true);
        const pm = new THREE.Mesh(new THREE.PlaneGeometry(wv.L * 0.72, 3.6), fence); (pm.material as THREE.Material).side = THREE.DoubleSide;
        const pc = wv.at(0.5, 8); pm.position.set(pc[0], 1.8, -pc[1]); pm.rotation.y = Math.atan2(wv.n[0], -wv.n[1]); pm.userData.feature = 'blockOld';
        const tex = (fence as THREE.MeshStandardMaterial).map!; tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(wv.L * 0.72 / 4, 1); g.add(pm);
      }
    }
    // The Cubby Bear, Clark and Addison (2010 research/img/p2/gallagher/4515957620.jpg, 2016 research/img/p2/clark/
    // 29521809218.jpg): a dark sign band between the floors carrying an orange LED scroller, WELCOME TO THE WORLD FAMOUS CUBBY
    // BEAR, on Clark; one diamond logo on each face up between the second-floor windows, toward the far end of the face: a green
    // diamond with a white border and yellow points, a blue ribbon with red edges, white letters THE / CUBBY BEAR / CHICAGO
    // (a small EST. line under it is not legible, so it is left off); a white panel PRIVATE PARTY ROOMS / 773-327-1662 under
    // each diamond in 2010, gone by 2016 (2015 is the assumed last year). Stone tablets by the coping either side of the
    // corner: GUS G LOUKAS on Clark, SOPHIA LOUKAS on Addison. Held to 2025.
    if (year >= 2010) {
      const diamond = canvasMat('cubbyDiamond2', 320, 256, (c, w, h) => {
        c.clearRect(0, 0, w, h); const cx = w / 2, cy = h / 2;
        const d = (r: number, col: string) => { c.fillStyle = col; c.beginPath(); c.moveTo(cx, cy - r); c.lineTo(cx + r, cy); c.lineTo(cx, cy + r); c.lineTo(cx - r, cy); c.fill(); };
        d(126, '#f4f1e6'); d(114, '#1d5a3a');
        c.fillStyle = '#e8c23a'; for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(cx, cy + sg * 112); c.lineTo(cx + 22, cy + sg * 90); c.lineTo(cx - 22, cy + sg * 90); c.fill(); }
        c.fillStyle = '#c8202e'; c.beginPath(); c.moveTo(4, cy - 30); c.lineTo(w - 4, cy - 30); c.lineTo(w - 16, cy); c.lineTo(w - 4, cy + 30); c.lineTo(4, cy + 30); c.lineTo(16, cy); c.fill();
        c.fillStyle = '#21408f'; c.fillRect(14, cy - 24, w - 28, 48);
        c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = '800 38px Georgia, serif'; c.fillText('CUBBY BEAR', cx, cy + 1, w - 44);
        c.font = '700 22px Georgia, serif'; c.fillStyle = '#f2e7c4'; c.fillText('THE', cx, cy - 52); c.fillStyle = '#ffffff'; c.fillText('CHICAGO', cx, cy + 52, 120);
      }, 0.25, true);
      for (const dir of [E, N]) {
        const f = faceOf(210328542, dir); if (!f) continue;
        { const q = f.at(0.5, 0.25), tq: P2 = [-f.n[1], f.n[0]]; B('blockOld', 'plain').box(q[0], q[1], f.h + 1.9, f.L + 0.6, 1.4, 1.1, Math.atan2(tq[1], tq[0]), K(0x7c989b)); } // green sheet-metal coping (2010, 2016)
        plate('blockOld', f.at(0.5), f.n, 11.6, f.L * 0.96, 2.6, flat('#1c1d20'), false);
        tiled('blockOld', f, 0.2, 11.4, glassFront('#1e3529'), 12, 11.4); // dark-framed windows, no awnings, in both photographs
        const kd = dir === E ? 0.3 : 0.62; // Clark: south of the corner; Addison: west of it (viewer's left to right)
        plate('blockOld', f.at(kd, 0.15), f.n, 17.6, 7, 5.6, diamond, false);
        if (year < 2016) plate('blockOld', f.at(kd, 0.15), f.n, 15.2, 5.2, 1.6, canvasMat('cubbyParty', 256, 80, (c, w, h) => { c.fillStyle = '#f4f4f0'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 26px Arial, sans-serif'; c.fillStyle = '#1a1a1a'; c.fillText('PRIVATE PARTY ROOMS', w / 2, h * 0.3, w * 0.92); c.fillStyle = '#c8202e'; c.fillText('773-327-1662', w / 2, h * 0.72, w * 0.8); }), false);
        if (dir === E) plate('blockOld', f.at(0.5, 0.15), f.n, 12.0, 16, 1.8, words('cubbyLED', 1024, 64, '#060606', [['WELCOME TO THE WORLD FAMOUS CUBBY BEAR', '#ff6a2a', 40]], 1.2), false);
        const tab = dir === E ? 'GUS G LOUKAS' : 'SOPHIA LOUKAS';
        plate('blockOld', f.at(dir === E ? 0.86 : 0.14, 0.1), f.n, 25.5, 8, 1.4, words('loukas' + tab, 512, 80, '#cfc6b0', [[tab, '#5a5247', 44]]), false);
      }
      // 1065 W Addison, the dark-brick building west of the corner (same photographs): three storeys, a projecting box sign
      // with the Cubby Bear diamond (here a yellow diamond, red ribbon) over a white changeable-letter board, blank in 2010.
      const fa = faceOf(210328663, N);
      if (fa) blade('blockOld', fa, 0.15, 14, 4.2, 7, canvasMat('cubbyBlade', 160, 256, (c, w, h) => {
        c.fillStyle = '#1f4a33'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4f2ea'; c.fillRect(10, h * 0.62, w - 20, h * 0.34);
        const cx = w / 2, cy = h * 0.31; c.fillStyle = '#e3b62e'; c.beginPath(); c.moveTo(cx, cy - 66); c.lineTo(cx + 66, cy); c.lineTo(cx, cy + 66); c.lineTo(cx - 66, cy); c.fill();
        c.fillStyle = '#c8202e'; c.fillRect(8, cy - 16, w - 16, 32); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 22px Georgia, serif'; c.fillText('CUBBY BEAR', cx, cy + 1, w - 24);
      }), '#1f4a33');
    }
    // Sports World, 3555 N Clark at Addison (2007 research/img/p2/flickr/957941254.jpg, 2010 research/img/p2/clark/
    // 4515963344.jpg, 2018 research/img/p2/clark/42488204465.jpg): a windowless upper wall of brown split-face block, awnings
    // on Clark and Addison; bright blue in 2007-10 (SPORTS WORLD, SOUVENIRS & GIFT SHOP), navy by 2018 (FAN APPAREL / SOUVENIRS,
    // SPORTS WORLD, SHIRTS HATS / JERSEYS on Clark). Blue held to 2017 and navy to 2025: assumptions.
    if (year >= 2007) {
      // 16 x 8 in blocks: the 256 px tile is four blocks by eight courses, 5.33 ft square
      const block = canvasMat('splitFace2', 256, 256, (c, w, h) => { c.fillStyle = '#5a4a42'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 * 32; x < w + 64; x += 64) { const v = 0.9 + 0.18 * (((x * 37 + y * 101) % 97) / 97); c.fillStyle = `rgb(${Math.round(118 * v)},${Math.round(99 * v)},${Math.round(88 * v)})`; c.fillRect(x - 31, y + 1, 62, 30); } });
      for (const dir of [Wf, N]) {
        const f = faceOf(210329811, dir); if (!f) continue;
        tiled('blockOld', f, 11.5, f.h - 11.5, block, 5.33, 5.33);
        tiled('blockOld', f, 0.2, 10.6, glassFront('#1b2436'), 12, 10.6);
        if (dir === Wf) {
          if (year < 2018) { awning('blockOld', f, 0.27, f.L * 0.44, 11, '#1478c8', 'SPORTS WORLD'); awning('blockOld', f, 0.73, f.L * 0.44, 11, '#1478c8', 'SOUVENIRS & GIFT SHOP'); }
          else { awning('blockOld', f, 0.18, f.L * 0.3, 11, '#14254a', 'FAN APPAREL · SOUVENIRS'); awning('blockOld', f, 0.5, f.L * 0.3, 11, '#14254a', 'SPORTS WORLD'); awning('blockOld', f, 0.82, f.L * 0.3, 11, '#14254a', 'SHIRTS HATS · JERSEYS'); }
        } else awning('blockOld', f, 0.5, f.L * 0.8, 11, year < 2018 ? '#1478c8' : '#14254a'); // Addison: no photograph reads its valance, so it is left plain
      }
    }
    // 3700 N Clark, the north-west corner of Waveland: rockit BURGER BAR with a red awning lettered 3700 N. CLARK in 2018
    // (research/img/p2/clark/42488124325.jpg; sign colours not recorded, so dark with white letters is an assumption); Raising
    // Cane's from March 2021, red awnings lettered Cane's and ONE LOVE, 3700 N. Clark St. on the valance, a red oval sign
    // (2022 research/img/p2/flickr/51816013980.jpg). Held to 2025.
    if (year >= 2018) for (const dir of [E, Sf]) {
      const f = faceOf(210329969, dir); if (!f) continue;
      if (year <= 2020) {
        if (dir === E) { plate('blockOld', f.at(0.4, 0.1), f.n, 11.8, 14, 2, words('rockit', 512, 72, '#1a1a1a', [['rockit BURGER BAR', '#ffffff', 44]]), false); awning('blockOld', f, 0.4, 16, 11, '#b3242a', '3700 N. CLARK'); }
      } else {
        awning('blockOld', f, 0.35, Math.min(18, f.L * 0.4), 11, '#c1272d', "Cane's"); awning('blockOld', f, 0.75, Math.min(18, f.L * 0.4), 11, '#c1272d', dir === E ? '3700 N. Clark St.' : 'ONE LOVE');
        if (dir === E) plate('blockOld', f.at(0.1, 2.5), f.n, 13, 4.2, 2.8, canvasMat('canesOval', 256, 170, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#c1272d'; c.beginPath(); c.ellipse(w / 2, h / 2, w / 2 - 3, h / 2 - 3, 0, 0, 7); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'italic 700 70px Georgia, serif'; c.fillText("Cane's", w / 2, h / 2, w * 0.8); }, 0.4, true), false);
      }
    }
    /** A unit map direction from a direction on the street grid. */
    const gdir = (e: number, n: number): P2 => { const q = fromGrid(e, n), L = Math.hypot(q[0], q[1]); return [q[0] / L, q[1] / L]; };
    // 3700 N Clark: a square corner tower toward the crossing, its top storey above the parapet with three narrow upper windows on
    // each face, under a pyramid roof with a finial, about 40 ft to the top; buff brick (2018 research/img/p2/clark/
    // 42488124325.jpg; the pointed roof is also seen far up Clark in 2007, research/img/p2/flickr/957966722.jpg). Drawn for every
    // year the building stands, an assumption before 2007. The upper windows are arched in the photograph; drawn square-headed.
    {
      const f = faceOf(210329969, E);
      if (f) {
        const pl = B('blockOld', 'plain'), cn = fromGrid(-634, 450), ob = gdir(0.865, -0.502), c: P2 = [cn[0] - ob[0] * 6.2, cn[1] - ob[1] * 6.2];
        const ang = Math.atan2(ob[0], -ob[1]), yT = f.h + 2.6 + 4.6, bk = K(0xb39668).multiplyScalar(soot), rf = K(0x4c4a47), win = K(0x1d2226), W = 12.5;
        pl.box(c[0], c[1], f.h - 3, W, yT - f.h + 3, W, ang, bk); pl.box(c[0], c[1], yT - 0.3, W + 1.6, 0.6, W + 1.6, ang, K(0xcdbf9f).multiplyScalar(soot));
        const tq: P2 = [Math.cos(ang), Math.sin(ang)], nq: P2 = [-tq[1], tq[0]];
        for (const [nx, tx] of [[nq, tq], [tq, nq], [[-nq[0], -nq[1]], tq], [[-tq[0], -tq[1]], nq]] as [P2, P2][]) for (const k of [-3.2, 0, 3.2]) {
          const w: P2 = [c[0] + nx[0] * (W / 2 + 0.04) + tx[0] * k, c[1] + nx[1] * (W / 2 + 0.04) + tx[1] * k]; pl.box(w[0], w[1], f.h + 0.4, 0.1, 5.2, 1.7, Math.atan2(nx[1], nx[0]), win);
        }
        const yA = yT + 9.5, h2 = W / 2 + 1.1, corner = (i: number, j: number) => [c[0] + tq[0] * h2 * i + nq[0] * h2 * j, yT + 0.3, c[1] + tq[1] * h2 * i + nq[1] * h2 * j];
        const apex = [c[0], yA, c[1]], ring = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)];
        for (let k = 0; k < 4; k++) pl.tri(ring[k], ring[(k + 1) % 4], apex, rf);
        pl.box(c[0], c[1], yA - 0.3, 0.3, 2.4, 0.3, ang, rf);
      }
    }
    // 3662 N Clark (research/catalog/bars.md; the address is probable): a projecting Quizno's / SUBS sign, Quizno's in white on
    // blue over SUBS in white on red, 2007 (research/img/p2/flickr/957966722.jpg). Held to 2025, an assumption.
    if (year >= 2007) {
      const f = faceOf(158622322, gdir(0.867, 0.498));
      if (f) blade('blockOld', f, 0.5, 12.5, 5, 2.8, canvasMat('quiznos', 200, 112, (c, w, h) => {
        c.fillStyle = '#1d3f8c'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8202e'; c.fillRect(w * 0.45, h * 0.64, w * 0.55, h * 0.36);
        c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'italic 700 42px Georgia, serif'; c.fillText("Quizno's", w / 2, h * 0.34, w * 0.92);
        c.font = '700 26px Arial, Helvetica, sans-serif'; c.fillText('SUBS', w * 0.72, h * 0.83);
      }));
    }
    // E2, south of Sports World on Clark (research/catalog/clark.md E2): in 1935 a one-storey front of light stucco with three
    // stepped, curved gables between capped piers (research/img/p2/flickr/33922350116.jpg); tan brick in 2010, brown in 2018
    // (the face colour is set with the building). The gables are drawn from 1914 to 1977 on
    // the building the 1951 aerial shows south of the corner store (E2_OLD, above); both years are assumptions.
    if (year <= 1977) {
      const a = fromGrid(E2_OLD[3][0], E2_OLD[3][1]), c = fromGrid(E2_OLD[0][0], E2_OLD[0][1]), L = dist(a, c), t: P2 = [(c[0] - a[0]) / L, (c[1] - a[1]) / L], nn: P2 = [t[1], -t[0]];
      const f = { L, n: nn, h: 12.8, at: (k: number, out = 0): P2 => [a[0] + t[0] * L * k + nn[0] * out, a[1] + t[1] * L * k + nn[1] * out] };
      {
        const pl = B('blockOld', 'plain'), st = K(0xd9d2bf).multiplyScalar(soot), y0 = f.h + 2.4, th = Math.atan2(f.n[0], -f.n[1]); // turns the shape's x onto the face
        for (const [k, w, r] of [[1 / 6, 7.4, 3.4], [0.5, 8.2, 5.4], [5 / 6, 7.4, 3.4]]) {
          const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); for (let j = 0; j <= 12; j++) { const x = -w / 2 + w * j / 12; sh.lineTo(x, r * Math.sqrt(Math.max(0, 1 - (2 * x / w) ** 2))); } sh.lineTo(w / 2, 0);
          const ge = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false, curveSegments: 4 }); ge.deleteAttribute('uv'); ge.translate(0, 0, -0.5); ge.rotateY(th); const q = f.at(k, 0.1); ge.translate(q[0], y0, -q[1]); pl.add(ge, st);
        }
        for (const k of [0, 1 / 3, 2 / 3, 1]) { const q = f.at(Math.min(0.97, Math.max(0.03, k)), 0.2); pl.box(q[0], q[1], f.h, 1.3, 2.4 + (k % 1 ? 4.6 : 3), 1.3, Math.atan2(f.n[0], -f.n[1]), st); }
      }
    }
    // Sports Corner, the north-east corner of Addison and Sheffield, its cream banded building standing by June 2010
    // (research/img/p2/flickr/5023378415.jpg): navy awnings lettered SPORTS CORNER (2016 research/img/p2/flickr/
    // 23967798635.jpg, 2021 research/img/p2/streetwalls/2021_addison_sheffield_street.jpg), held to 2025; a tall navy pylon at
    // the corner, bronze-framed, SPORTS CORNER stacked in cream letters on its broad faces and turned sideways on its end, under a
    // cream cap whose wording is not legible (left plain). The pylon is in the April 2012 photograph (research/img/p2/flickr/
    // 7096630231.jpg) and in 2016 and 2021; held to 2025.
    if (year >= 2016) for (const dir of [Wf, Sf]) { const f = faceOf(210331426, dir); if (f) awning('blockOld', f, 0.5, Math.min(24, f.L * 0.6), 11, '#16264d', 'SPORTS CORNER'); }
    if (year >= 2012) {
      const f = faceOf(210331426, Sf);
      if (f) {
        const navy = '#1c2a6b', cream = '#eadfbd', bronze = '#7a5a3c';
        const stack = canvasMat('scStack', 96, 768, (c, w, h) => {
          c.fillStyle = bronze; c.fillRect(0, 0, w, h); c.fillStyle = navy; c.fillRect(8, 8, w - 16, h - 16);
          c.fillStyle = cream; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 52px Georgia, serif';
          'SPORTS CORNER'.split('').forEach((ch, i) => { if (ch !== ' ') c.fillText(ch, w / 2, 40 + i * 53.5); });
        }, 0.15);
        const side = canvasMat('scSide', 64, 768, (c, w, h) => {
          c.fillStyle = bronze; c.fillRect(0, 0, w, h); c.fillStyle = navy; c.fillRect(6, 6, w - 12, h - 12);
          c.save(); c.translate(w / 2, h / 2); c.rotate(Math.PI / 2); c.fillStyle = cream; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 40px Georgia, serif'; c.fillText('SPORTS CORNER', 0, 0, h - 40); c.restore();
        }, 0.15);
        blade('blockOld', f, 0.03, 12, 2.4, 23, stack, bronze, 2.0, side);
        const q = f.at(0.03, 1.8), cap = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.2, 3.0), flat(cream));
        cap.position.set(q[0], 36.1, -q[1]); cap.rotation.y = Math.atan2(f.n[1], f.n[0]); cap.userData.feature = 'blockOld'; g.add(cap);
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.7, 12, 0.7), flat('#2a2622')); post.position.set(q[0], 6, -q[1]); post.userData.feature = 'blockOld'; g.add(post);
      }
    }
    // Sluggers, 3540 N Clark: green awnings (2010 research/img/p2/clark/4515963344.jpg); its blade sign is not legible there.
    if (year >= 2010) { const f = faceOf(210329767, E); if (f) for (const k of [0.25, 0.75]) awning('blockOld', f, k, f.L * 0.4, 11, '#2b6145'); }
  }
  const W: P2 = [-GE[0], -GE[1]], S: P2 = [-GN[0], -GN[1]]; // facing west (Sheffield fronts) and south (Waveland fronts)

  // the roof billboard on 3631 N Sheffield, one face after another (photographs of 1914, 1929, c.1954, 1970, 1988, 1994,
  // 2008, 2009, 2010). The year each face went up is not known: each is held until the next one seen.
  if (year >= 1915 && year <= 2024) {
    const c = fromGrid(468, 93), yR = S8_H;
    type Face = [number, number, number, number, (c: CanvasRenderingContext2D, w: number, h: number) => void];
    const txt = (c: CanvasRenderingContext2D, t: string, x: number, y: number, size: number, col: string, font = 'Georgia, serif', align: CanvasTextAlign = 'center', maxW?: number) => { c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.font = font.includes('px') ? font : `bold ${size}px ${font}`; c.fillText(t, x, y, maxW); };
    const bottle = (c: CanvasRenderingContext2D, x: number, y: number, h: number) => { c.fillStyle = '#e9edf2'; c.fillRect(x - h * 0.09, y + h * 0.3, h * 0.18, h * 0.7); c.fillRect(x - h * 0.04, y, h * 0.08, h * 0.32); c.fillStyle = '#1b3f8f'; c.fillRect(x - h * 0.07, y + h * 0.5, h * 0.14, h * 0.22); };
    const face: Face = year < 1929 ? [25, 10, 43, 0, (c, w, h) => { c.fillStyle = '#efece0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#15171a'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); txt(c, 'BISMARCK', w / 2, h * 0.27, h * 0.24, '#15171a'); txt(c, 'GARDEN', w / 2, h * 0.55, h * 0.24, '#15171a'); txt(c, 'BROADWAY AND GRACE STS.', w / 2, h * 0.82, h * 0.11, '#15171a'); }]
      : year < 1954 ? [30, 12, 43.5, 1, (c, w, h) => { c.fillStyle = '#f1ede0'; c.fillRect(0, 0, w, h); c.fillStyle = '#8f1d1d'; c.fillRect(0, h * 0.86, w, h * 0.14); txt(c, 'ATLAS SPECIAL', w / 2, h * 0.45, h * 0.36, '#8f1d1d', 'Georgia, serif', 'center', w * 0.92); }]
      : year < 1970 ? [24, 8, 45.5, 2, (c, w, h) => { c.fillStyle = '#f6f4ee'; c.fillRect(0, 0, w, h); txt(c, 'FOX HEAD', w / 2, h * 0.52, h * 0.62, '#c0161c', 'Arial Black, Arial, sans-serif', 'center', w * 0.9); }]
      // 1970 (cubs-reds-1970.jpg): about 26 by 14 ft; a pull ring hangs on the rim of a wide glass, the red-brown Schlitz panel tilts up to the right
      : year < 1988 ? [26, 14, 44, 8, (c, w, h) => { c.fillStyle = '#f6f4ee'; c.fillRect(0, 0, w, h);
          const gx = w * 0.3, rx = w * 0.225, gy = h * 0.52; c.fillStyle = '#b9bcc0'; c.beginPath(); c.moveTo(gx - rx, gy); c.lineTo(gx - rx * 0.96, h); c.lineTo(gx + rx * 0.96, h); c.lineTo(gx + rx, gy); c.fill();
          c.fillStyle = '#dcdee0'; c.fillRect(gx - rx * 0.86, gy, rx * 0.16, h - gy); c.fillStyle = '#d5d2cc'; c.strokeStyle = '#6d6a6a'; c.lineWidth = h * 0.014; c.beginPath(); c.ellipse(gx, gy, rx, h * 0.045, 0, 0, 7); c.fill(); c.stroke();
          c.fillStyle = '#3a3230'; c.beginPath(); c.ellipse(gx + w * 0.005, h * 0.735, w * 0.058, h * 0.095, 0, 0, 7); c.fill(); c.fillStyle = '#d7d4d0'; c.beginPath(); c.arc(gx - w * 0.018, h * 0.705, h * 0.026, 0, 7); c.arc(gx + w * 0.022, h * 0.765, h * 0.022, 0, 7); c.fill();
          c.strokeStyle = '#55504e'; c.lineWidth = h * 0.03; c.beginPath(); c.ellipse(w * 0.09, h * 0.17, w * 0.055, h * 0.1, 0, 0, 7); c.stroke(); c.lineWidth = h * 0.05; c.beginPath(); c.moveTo(w * 0.135, h * 0.25); c.quadraticCurveTo(w * 0.22, h * 0.3, w * 0.26, h * 0.5); c.stroke();
          c.save(); c.beginPath(); c.moveTo(gx - rx * 0.5, h); c.lineTo(gx + rx * 0.9, h * 0.9); c.lineTo(gx + rx * 0.9, h); c.fillStyle = '#6a231b'; c.fill(); c.restore();
          txt(c, 'Grab for the gusto in life.', w * 0.16, h * 0.17, h * 0.14, '#2a2622', 'bold ' + Math.round(h * 0.14) + 'px Georgia, serif', 'left', w * 0.8);
          c.fillStyle = '#6a231b'; c.beginPath(); c.moveTo(w * 0.645, h * 0.54); c.lineTo(w * 0.94, h * 0.4); c.lineTo(w * 0.94, h * 0.82); c.lineTo(w * 0.645, h * 0.95); c.fill();
          c.save(); c.translate(w * 0.793, h * 0.68); c.transform(1, -0.24, 0, 1, 0, 0); txt(c, 'Schlitz', 0, 0, h * 0.27, '#f6f4ee', 'italic 800 ' + Math.round(h * 0.27) + 'px Georgia, serif', 'center', w * 0.26); c.restore(); }]
      : year < 2008 ? [30, 17, 43, 4, (c, w, h) => { c.fillStyle = '#121212'; c.fillRect(0, 0, w, h); c.fillStyle = '#fafaf6'; c.strokeStyle = '#c9a646'; c.lineWidth = h * 0.025; c.beginPath(); c.ellipse(w / 2, h * 0.47, w * 0.4, h * 0.33, 0, 0, 7); c.fill(); c.stroke(); txt(c, 'TORCO', w / 2, h * 0.48, h * 0.3, '#121212', 'Arial Black, Arial, sans-serif'); c.fillStyle = '#e8e6e0'; c.fillRect(w * 0.42, h * 0.88, w * 0.16, h * 0.08); txt(c, 'WHITECO', w / 2, h * 0.92, h * 0.05, '#121212', 'Arial, sans-serif'); }]
      // 2010 (research/img/p2/outfield/ov_4515300643.jpg): a white Miller Lite board, a gold glass and the "Lite" oval at right,
      // and four lines of large blue capitals at left too blurred to read, so that part is left plain. Held to 2024 (assumed).
      : year >= 2010 ? [30, 17, 43, 7, (c, w, h) => { c.fillStyle = '#eef0f2'; c.fillRect(0, 0, w, h);
          const gx = w * 0.64, g3 = c.createLinearGradient(gx - w * 0.05, 0, gx + w * 0.05, 0); g3.addColorStop(0, '#b88a2c'); g3.addColorStop(0.5, '#e8c46a'); g3.addColorStop(1, '#b07e22'); c.fillStyle = g3;
          c.beginPath(); c.moveTo(gx - w * 0.055, h * 0.12); c.lineTo(gx + w * 0.055, h * 0.12); c.lineTo(gx + w * 0.04, h * 0.92); c.lineTo(gx - w * 0.04, h * 0.92); c.closePath(); c.fill();
          c.fillStyle = '#ffffff'; c.strokeStyle = '#1b3f8f'; c.lineWidth = h * 0.03; c.beginPath(); c.ellipse(w * 0.8, h * 0.5, w * 0.13, h * 0.32, -0.5, 0, 7); c.fill(); c.stroke();
          c.save(); c.translate(w * 0.8, h * 0.5); c.rotate(-0.5); txt(c, 'Lite', 0, 0, h * 0.22, '#1b3f8f', 'italic bold ' + Math.round(h * 0.22) + 'px Georgia, serif'); c.restore(); }]
      : [30, 17, 43, year === 2008 ? 5 : 6, (c, w, h) => { const g2 = c.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, '#1f4fae'); g2.addColorStop(1, '#0f2f78'); c.fillStyle = g2; c.fillRect(0, 0, w, h); bottle(c, w * 0.13, h * 0.1, h * 0.82); if (year === 2008) { txt(c, 'PARCHED or PERCHED', w * 0.6, h * 0.35, h * 0.13, '#ffffff', 'Arial Black, Arial, sans-serif', 'center', w * 0.72); txt(c, 'CHOOSE GREAT TASTE', w * 0.6, h * 0.65, h * 0.12, '#ffffff', 'Arial Black, Arial, sans-serif', 'center', w * 0.72); } else { txt(c, 'GREAT TASTE', w * 0.6, h * 0.35, h * 0.15, '#ffffff', 'Arial Black, Arial, sans-serif', 'center', w * 0.72); txt(c, 'NOW PLAYING', w * 0.6, h * 0.65, h * 0.15, '#ffffff', 'Arial Black, Arial, sans-serif', 'center', w * 0.72); } }];
    const [bw, bh, y0, k, draw] = face;
    roofBoard('sheffieldFlats', c, W, yR, y0, bw, bh, canvasMat('s8board' + k, 1024, Math.round(1024 * bh / bw), draw, 0.12));
  }
  // EAMUS CATULI! and the AC counter on 3633's parapet, left half (2008, 2009, 2011 photographs; not there in April 1994):
  // years since the last division title, the last pennant and the last World Series, counted at the end of the season before
  if (year >= 2005 && year <= 2024) {
    const since = (titles: number[]) => { const y = year - 1, last = Math.max(...titles.filter(t => t <= y)); return y - last; };
    const dd = (n: number) => String(n).padStart(2, '0');
    const ac = 'AC' + dd(since([1984, 1989, 2003, 2007, 2008, 2016, 2017, 2020])) + dd(since([1945, 2016])) + dd(since([1908, 2016]));
    const q = fromGrid(448.6, 131);
    plate('sheffieldFlats', q, W, S7_H + 2.8, 11.5, 4, canvasMat('ac' + ac, 576, 200, (c, w, h) => { c.fillStyle = '#16245e'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c8202e'; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 118px "Courier New", monospace'; c.fillText(ac, w / 2, h / 2 + 4, w - 40); }, 0.2));
    plate('sheffieldFlats', fromGrid(449.2, 131), W, S7_H + 7.4, 7, 4.5, canvasMat('eamus', 320, 206, (c, w, h) => { c.fillStyle = '#1f4fae'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 70px Georgia, serif'; c.fillText('EAMUS', w / 2, h * 0.3, w - 20); c.fillText('CATULI!', w / 2, h * 0.72, w - 20); }, 0.15));
    const stl = B('sheffieldFlats', 'steel'); for (const n of [128.5, 133.5]) { const p = fromGrid(450.4, n); stl.box(p[0], p[1], S7_H + 2.6, 0.4, 9.3, 0.4, ANG_E, K(0x3a3a3a)); }
  }
  // 3701 N Kenmore: a corner turret at the Kenmore end (to 2021; see below); the roof slope facing the park painted as a sign (red with the
  // Budweiser script, 2006-08 photographs; start year assumed 1994), then Horseshoe Casino (2009, from text, no photograph), held to
  // 2015. In 2016 the red slope reads "ADVERTISE HERE" in white capitals on two lines (research/img/p2/interior/2016_lf-board-
  // wintrust_img2431.jpg; research/catalog/outfield.md), held to 2021. From 2022 the slope is the light purple-blue the 2022 aerial
  // shows (public/photos/aerial-from-center-field-2022.jpg), with no words: no photograph reads it (catalog B3).
  {
    const b = data.buildings.find(x => x.id === W2_ID), h = (STOREYS[W2_ID] ?? 2.4) * 11.5 + 3;
    if (b && year >= (BUILT[W2_ID] ?? FEATURES.blockOld.from)) {
      const o = obb(analyse(net, 'b' + W2_ID, b.p).p), rise = o.hs * 0.62, ov = 1.2;
      const sb = -Math.sign(o.bx[0] * GN[0] + o.bx[1] * GN[1]) || -1; // the slope facing the park (south)
      const flip = o.ax[0] * GE[0] + o.ax[1] * GE[1] < 0; // so the text runs west to east, as seen from the park
      const at = (ka: number, kb: number): P2 => [o.c[0] + o.ax[0] * ka + o.bx[0] * kb, o.c[1] + o.ax[1] * ka + o.bx[1] * kb];
      const bud = year >= 1994 && year <= 2008, ad: [string, string, string, string] | null = bud ? ['bud', '#a90c0a', '#ffffff', 'Budweiser'] : year >= 2009 && year <= 2015 ? ['horseshoe', '#5a1418', '#f3e3b0', 'HORSESHOE CASINO'] : year >= 2016 && year <= 2021 ? ['advert', '#a90c0a', '#ffffff', 'ADVERTISE|HERE'] : year >= 2022 ? ['roof2022', '#8fa6cf', '#ffffff', ''] : null;
      if (ad) {
        const [key, bg, fg, word] = ad, Lb = o.hl + ov, Lr = o.hl - o.hs, D = o.hs + ov, lift = 0.25;
        const corners: [number, number, number, number, number][] = [[-Lb, sb * D, h - 0.6, 0, 0], [Lb, sb * D, h - 0.6, 1, 0], [Lr, 0, h + rise, (Lr + Lb) / (2 * Lb), 1], [-Lr, 0, h + rise, (Lb - Lr) / (2 * Lb), 1]];
        const pos: number[] = [], uv: number[] = [];
        for (const i of [0, 1, 2, 0, 2, 3]) { const [ka, kb, y, u, v] = corners[i], q = at(ka, kb); pos.push(q[0], y + lift, -q[1]); uv.push(flip ? 1 - u : u, v); }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
        const m = canvasMat('w2' + key, 1024, 256, (c, w, hh) => { c.fillStyle = bg; c.fillRect(0, 0, w, hh); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
          if (key === 'bud') { c.font = 'italic bold 150px Georgia, serif'; c.fillText(word, w / 2, hh * 0.56, w * 0.6); c.font = 'bold 120px Georgia, serif'; c.fillText('B', w * 0.12, hh * 0.5); c.beginPath(); c.ellipse(w * 0.87, hh * 0.5, 64, 80, 0, 0, 7); c.lineWidth = 8; c.strokeStyle = fg; c.stroke(); }
          else if (word.includes('|')) { c.font = 'bold 92px Arial, sans-serif'; word.split('|').forEach((t, i) => c.fillText(t, w / 2, hh * (0.32 + 0.4 * i), w * 0.62)); }
          else if (word) { c.font = 'bold 96px Arial, sans-serif'; c.fillText(word, w / 2, hh * 0.55, w * 0.7); } });
        (m as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
        const mesh = new THREE.Mesh(geo, m); mesh.userData.feature = 'blockOld'; g.add(mesh);
      }
      // Two boards leaning along the slope that faces the park, clear of the roof (1951 aerial, research/img/p2/facade-old/
      // 1951_aerial_grandstand_grogan.jpg at 365,178 of 1024): a plain pale one in the middle, and east of it a larger one with a
      // white frame round a grey field. The lettering cannot be read there, so they carry none. No photograph found shows this roof
      // between 1951 and the painted slope of 1994: holding them to 1993 is an assumption. Sizes are shares of the front in the aerial.
      if (year >= 1951 && year < 1994) {
        const roofY = (ka: number, kb: number) => h + rise * Math.max(-0.05, Math.min(1 - Math.abs(kb) / o.hs, (o.hl - Math.abs(ka)) / o.hs));
        const east = flip ? -1 : 1, stl = B('blockOld', 'steel'), sk = K(0x4a4440), rot = Math.atan2(o.ax[1], o.ax[0]);
        for (const [e0, e1, t0, t1, up, framed] of [[-0.62, -0.04, 0.34, 0.92, 2.6, false], [0.02, 0.86, 0.06, 1.02, 1.6, true]] as [number, number, number, number, number, boolean][]) {
          const pt = (e: number, t: number): [number, number, number] => [east * e * o.hl, sb * o.hs * (1 - t), h + rise * t + up], c4 = [pt(e0, t0), pt(e1, t0), pt(e1, t1), pt(e0, t1)], uvs = [[0, 0], [1, 0], [1, 1], [0, 1]];
          const pos: number[] = [], uv: number[] = []; for (const i of [0, 1, 2, 0, 2, 3]) { const q = at(c4[i][0], c4[i][1]); pos.push(q[0], c4[i][2], -q[1]); uv.push(...uvs[i]); }
          const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
          const m = canvasMat('w2board' + (framed ? 'F' : 'P'), 128, 64, (c, w, hh) => { c.fillStyle = '#dcd9cf'; c.fillRect(0, 0, w, hh); if (framed) { c.fillStyle = '#85857f'; c.fillRect(w * 0.08, hh * 0.13, w * 0.84, hh * 0.74); } });
          (m as THREE.MeshStandardMaterial).side = THREE.DoubleSide; const mesh = new THREE.Mesh(geo, m); mesh.userData.feature = 'blockOld'; g.add(mesh);
          for (const u of [0.04, 0.35, 0.65, 0.96]) for (const v of [0.08, 0.92]) { const [ka, kb, y] = pt(e0 + (e1 - e0) * u, t0 + (t1 - t0) * v), q = at(ka, kb), y0 = roofY(ka, kb); if (y - y0 > 0.3) stl.box(q[0], q[1], y0 - 0.2, 0.4, y - y0 + 0.1, 0.4, rot, sk); }
        }
      }
      // The turret, from the 2006-08 photographs (research/img/p2/outfield/ov_957133331.jpg, ov_169955121.jpg, ov_2393743488.jpg)
      // and the 1951 aerial (research/img/p2/streetwalls/1951_aerial_waveland.jpg): an eight-sided tower engaged at the corner,
      // its flat faces square to the walls, a window on each floor of the face that looks out from the corner (ov_957133331 shows
      // none on the faces either side of it) and a band at each floor, under a spire that
      // starts at the eaves. Measured off ov_957133331 and ov_2393743488: the spire is about 1.4 times as tall as it is wide at
      // its base and a little over half the tower's height, so about 17.5 ft, and a little wider than the tower. (The real roof
      // is a steep gable; the model's hip roof is lower, so the spire is not sized from it.) Before 2006 the tower is brick like the house: the 1951
      // aerial reads both the same tone as the brick building next door.
      // Spire: before 1994 light grey (the 1951 aerial reads it lighter than every roof around it; its colour is unknown); red
      // with the Budweiser roof from 1994 (photographed 2006-08; the start year is assumed), held to 2012.
      // In 2016 the turret still stands, its spire pale grey-white (research/img/p2/interior/2016_lf-board-wintrust_img2431.jpg);
      // the 2022 aerial (public/photos/aerial-from-center-field-2022.jpg) shows the house without it. Held to 2021: the year it
      // came down is an assumption. The red spire of 1994-2008 is held to 2015.
      if (year < 2022) {
        const R = 6.5, ins = 0.6 * R, wx = flip ? 1 : -1, tc = at(wx * (o.hl - ins), sb * (o.hs - ins)), rot = Math.atan2(o.ax[1], o.ax[0]);
        const sided = year >= 2006, Ht = h + 0.7, sh = (h - 3) / 2, red = year >= 1994 && year < 2016;
        // which of the eight faces looks out from the corner: face i of the cylinder faces the field direction i*45deg + rot - 90deg
        const out: P2 = [wx * o.ax[0] + sb * o.bx[0], wx * o.ax[1] + sb * o.bx[1]], iOut = ((Math.round((Math.atan2(out[1], out[0]) - rot + Math.PI / 2) / (Math.PI / 4)) % 8) + 8) % 8;
        const body = canvasMat('turret' + (sided ? 'S' : 'B') + iOut, 512, 256, (c, w, hh) => {
          const Y = (ft: number) => hh * (1 - (ft + 0.7) / Ht), fw = w / 8, px = fw / (2 * R * Math.sin(Math.PI / 8)); // px per foot across a face
          const trim = sided ? '#f4f2ec' : '#c9c2b0';
          c.fillStyle = sided ? '#' + W2_SIDING.toString(16).padStart(6, '0') : '#6e4a3c'; c.fillRect(0, 0, w, hh);
          c.fillStyle = sided ? 'rgba(0,0,0,0.08)' : 'rgba(40,24,18,0.22)'; for (let y = 0; y < hh; y += sided ? 3 : 2) c.fillRect(0, y, w, sided ? 1 : 0.6); // clapboard or brick courses
          if (!sided) { c.fillStyle = '#7d766b'; c.fillRect(0, Y(3), w, hh - Y(3)); } // stone base under the brick, as on the house
          for (let i = 0; i < 8; i++) {
            const x0 = i * fw, ww = 2.4 * px, xa = x0 + fw / 2 - ww / 2;
            if (sided) { c.fillStyle = trim; c.fillRect(x0, 0, 2, Y(3)); c.fillRect(x0 + fw - 2, 0, 2, Y(3)); } // corner boards
            if (i === iOut) for (let f = 0; f < 2; f++) { // window heights as in the house's own rows (contextTextures.ts, frame row)
              const fl = 3 + f * sh, ya = Y(fl + sh * 8.4 / 11.5), yb = Y(fl + sh * 2.8 / 11.5);
              c.fillStyle = trim; c.fillRect(xa - 3, ya - 3, ww + 6, yb - ya + 6);
              c.fillStyle = '#26303a'; c.fillRect(xa, ya, ww, yb - ya); c.fillStyle = '#4d5d68'; c.fillRect(xa, ya, ww, (yb - ya) * 0.42);
              c.fillStyle = trim; c.fillRect(xa, (ya + yb) / 2 - 1.5, ww, 3);
            }
          }
          c.fillStyle = trim; c.fillRect(0, Y(3 + sh) - 2, w, 4); c.fillRect(0, 0, w, Y(h - 0.9)); // floor band and eaves band
        });
        const flat = (b: THREE.BufferGeometry) => { const q = b.toNonIndexed(); q.computeVertexNormals(); return q; }; // eight flat faces, each with its own shade
        const tb = new THREE.Mesh(flat(new THREE.CylinderGeometry(R, R, Ht, 8, 1, true, -Math.PI / 8)), body);
        tb.rotation.y = rot; tb.position.set(tc[0], Ht / 2 - 0.7, -tc[1]); tb.userData.feature = 'blockOld'; g.add(tb);
        const cH = 17.5, cone = new THREE.Mesh(flat(new THREE.ConeGeometry(R + 0.6, cH, 8, 1, false, -Math.PI / 8)), canvasMat(red ? 'tred' : 'tlight', 512, 256, (c, w, hh) => {
          // painted sheet metal: a rib down each corner, a few laps across, and the weather (ov_2393743488)
          c.fillStyle = red ? '#a90c0a' : '#a3a5a2'; c.fillRect(0, 0, w, hh);
          for (let i = 0; i < 260; i++) { const a = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, b = Math.abs(Math.sin(i * 78.233) * 12345.678) % 1; c.fillStyle = i % 2 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.05)'; c.fillRect(a * w, b * hh, 3 + a * 5, 14 + b * 40); }
          for (let y = 1; y < 6; y++) { c.fillStyle = 'rgba(0,0,0,0.20)'; c.fillRect(0, hh * y / 6, w, 1.5); c.fillStyle = 'rgba(255,255,255,0.10)'; c.fillRect(0, hh * y / 6 - 1.5, w, 1.5); }
          for (let i = 0; i <= 8; i++) { const x = i * w / 8; c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(x - 3, 0, 6, hh); c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(x - 1, 0, 2, hh); }
        }));
        cone.rotation.y = rot; cone.position.set(tc[0], h + cH / 2, -tc[1]); cone.userData.feature = 'blockOld'; g.add(cone);
      }
    }
  }

  // Engine Co. 78 on Waveland: a big red-framed apparatus door under "CITY OF CHICAGO FIRE DEPARTMENT" and a red awning (2017 photograph)
  if (year >= (BUILT[210328543] ?? 1915)) {
    const fb = data.buildings.find(x => x.id === 210328543);
    if (fb) {
      const ge = fb.p.map(toGrid), n0 = Math.min(...ge.map(q => q[1])) - 0.15, ec = (Math.min(...ge.map(q => q[0])) + Math.max(...ge.map(q => q[0]))) / 2;
      plate('blockOld', fromGrid(ec, n0), S, 0, 14, 14.5, canvasMat('fdDoor' + (year >= 2022), 256, 264, (c, w, h) => { c.fillStyle = '#a3201c'; c.fillRect(0, 0, w, h); c.fillStyle = year >= 2022 ? '#b3261f' : '#2c2e30'; /* a red door in June 2022 */ c.fillRect(18, 18, w - 36, h - 18); c.fillStyle = year >= 2022 ? '#8d1c18' : '#3d4144'; for (let y = 30; y < h; y += 26) c.fillRect(18, y, w - 36, 3); c.fillStyle = '#9fb3bf'; c.fillRect(30, 50, w - 60, 30); }), false);
      plate('blockOld', fromGrid(ec, n0 - 0.05), S, 16.5, 24, 1.8, canvasMat('fdName', 1024, 77, (c, w, h) => { c.fillStyle = '#d8cfb8'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2622'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 50px Georgia, serif'; c.fillText('CITY OF CHICAGO FIRE DEPARTMENT', w / 2, h / 2 + 2, w - 30); }), false);
      if (year >= 1990) { const aw = fromGrid(ec, n0 - 1.6); B('blockOld', 'plain').box(aw[0], aw[1], 14.6, 15, 0.5, 3.2, ANG_E, K(0xa3201c)); }
    }
  }
  // 3639 N Sheffield: a corner turret with a tall pyramidal slate roof and finial (1914, 1951, c.1954). Gone in May 1970
  // (cubs-reds-1970.jpg): a flat top with a low cresting of small posts. Held to 1969, the year before it is seen gone, an assumption;
  // the cresting goes with the brown front, to 1978
  if (year >= 1970 && year < 1979) {
    const h = heights.get(210329929), b = data.buildings.find(x => x.id === 210329929);
    if (b && h) {
      const ge = b.p.map(toGrid), e0 = Math.min(...ge.map(q => q[0])), n0 = Math.min(...ge.map(q => q[1])), n1 = Math.max(...ge.map(q => q[1])), pl = B('blockOld', 'plain'), k = K(0xa79c90).multiplyScalar(0.8);
      for (let n = n0 + 1; n < n1; n += 3.2) { const c = fromGrid(e0 + 0.9, n); pl.box(c[0], c[1], h + 2.4, 0.5, 1.3, 0.5, ANG_E, k); }
    }
  }
  // the water tank over the roofs behind 3621-25: dark wood under a pointed roof on four legs (May 1970, the only photograph of it; its
  // distance is a guess and its years, 1962-79, an assumption)
  if (year >= 1962 && year < 1980) {
    const c = fromGrid(530, 15.1), pl = B('blockOld', 'plain'), wood = K(0x3d342e), y0 = heights.get(210329877) ?? 39.8;
    const tub = new THREE.CylinderGeometry(3, 3.1, 6.6, 14), cap = new THREE.ConeGeometry(3.4, 2.4, 14); tub.translate(c[0], 48.6 + 3.3, -c[1]); cap.translate(c[0], 55.2 + 1.2, -c[1]); pl.add(tub, wood); pl.add(cap, K(0x2f2b29));
    pl.box(c[0], c[1], 48.2, 6.4, 0.5, 6.4, ANG_E, wood);
    for (const a of [-1, 1]) for (const d of [-1, 1]) { const q = fromGrid(530 + a * 2.4, 15.1 + d * 2.4); pl.box(q[0], q[1], y0, 0.6, 48.4 - y0, 0.6, ANG_E, wood); }
  }
  if (year < 1970) {
    const b = data.buildings.find(x => x.id === 210329929), h = heights.get(210329929);
    if (b && h) {
      const ge = b.p.map(toGrid), e0 = Math.min(...ge.map(q => q[0])), n1 = Math.max(...ge.map(q => q[1])), c = fromGrid(e0 + 5.5, n1 - 5.5);
      B('blockOld', 'plain').box(c[0], c[1], h - 1, 11.5, 8, 11.5, ANG_E, K(year < 1950 ? 0xb9ad94 : 0xc4baa4));
      const cone = new THREE.Mesh(new THREE.ConeGeometry(8.6, 15, 4), canvasMat('tslate', 4, 4, x => { x.fillStyle = '#4f5254'; x.fillRect(0, 0, 4, 4); }));
      cone.position.set(c[0], h + 7 + 7.5, -c[1]); cone.rotation.y = ANG_E + Math.PI / 4; cone.userData.feature = 'blockOld'; g.add(cone);
      B('blockOld', 'steel').box(c[0], c[1], h + 21.5, 0.3, 3, 0.3, ANG_E, K(0x3a3a3a));
    }
  }
  // the people on the roofs: the stands' own spectators (seating.ts), about as full as the park is; which seats are taken is made up
  const roofCrowd = new Crowd(year), roofShare = 0.45 + 0.5 * (game.share ?? 0.7); roofCrowd.avoid = viewSpots(year); roofCrowd.clear = 5;
  /** A line of people from a to b facing `to`, their hips at y; `stand` for those on their feet. */
  const roofRow = (a: P2, b: P2, y: number, to: P2, seed: number, stand: number, gap = 1.8) => {
    const L = dist(a, b), n = Math.floor(L / gap), rot = Math.atan2(to[0], -to[1]);
    for (let i = 0; i < n; i++) {
      const h = hash(seed * 31.7 + i * 3.9), up = hash(h * 61.3) < stand; if (hash(seed * 7.3 + Math.floor(i / 3) * 5.1) * 0.5 + hash(h * 17.9) * 0.5 > roofShare) continue;
      const t = (i + 0.5 + (hash(h * 9.7) - 0.5) * 0.3) / n; roofCrowd.add(a[0] + (b[0] - a[0]) * t, y + (up ? 2.95 : 1.4), -(a[1] + (b[1] - a[1]) * t), rot + (hash(h * 91.7) - 0.5) * 0.6, h, up);
    }
  };
  // before the clubs, people simply climbed onto the flat roofs on game days (1914 photographs on Sheffield; 1978 on 1032 W Waveland)
  if (year < 1988) {
    const fronts: [P2, P2, number][] = [];
    for (const b of data.buildings) {
      const ge = b.p.map(toGrid), ce = ge.reduce((a, q) => a + q[0], 0) / ge.length, cn = ge.reduce((a, q) => a + q[1], 0) / ge.length, h = heights.get(b.id);
      if (!h || (STOREYS[b.id] ?? b.levels) < 2.5) continue;
      if (ce > 445 && ce < 560 && cn > 130 && cn < 300) { const e = Math.min(...ge.map(q => q[0])) + 3; fronts.push([fromGrid(e, Math.min(...ge.map(q => q[1])) + 3), fromGrid(e, Math.max(...ge.map(q => q[1])) - 3), h]); }
    }
    if (year >= 1905) for (const [n0, n1, , st] of SHEF) fronts.push([fromGrid(452, n0 + 3), fromGrid(452, n1 - 3), st * 11.5 + 3]);
    fronts.forEach(([a, b2, h], i) => {
      if (hash(i * 3.7 + 1) > (year < 1930 ? 0.75 : 0.5)) return;
      const L = dist(a, b2), f0 = 0.15 + hash(i * 5.1) * 0.3, f1 = Math.min(0.95, f0 + 0.3 + hash(i * 2.3) * 0.3);
      const m: P2 = [(a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2], k = dist(m, PARK); // looking across the street at the park
      if (L > 4) roofRow([a[0] + (b2[0] - a[0]) * f0, a[1] + (b2[1] - a[1]) * f0], [a[0] + (b2[0] - a[0]) * f1, a[1] + (b2[1] - a[1]) * f1], h, [(PARK[0] - m[0]) / k, (PARK[1] - m[1]) / k], i + 3, 0.7, 2.3);
    });
  }

  // ------------------------------------------------------------------ rooftop grandstands on Waveland and Sheffield
  if (year >= FEATURES.rooftops.from) {
    const roofs: { p: P2[]; base: number; rows?: number; id?: number; /** its own seats: colors by block, then the floor and the stairs between blocks */ seats?: number[]; floor?: number; aisles?: number; rise?: number; deep?: number }[] = data.rooftops.filter(r => year >= (STAND_FROM[r.id] ?? 9999) && !(year >= WAVELAND_FROM && WAVELAND_ROOFS.has(r.id)))
      .map(r => ({ p: r.p, base: -1, id: r.id, rows: year <= (DECK_UNTIL[r.id] ?? 0) ? 0 : year <= (ROWS[r.id]?.[0] ?? 0) ? ROWS[r.id][1] : undefined }));
    // the outline over 3617 and 3619 is two stands, one on each house (first-base-grandstand-2012.jpg)
    { const i = roofs.findIndex(r => r.id === 451958290); if (i >= 0) { const [a, , , , , b, c, d] = roofs[i].p, cut = (f: number): [P2, P2] => [[a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], [d[0] + (c[0] - d[0]) * f, d[1] + (c[1] - d[1]) * f]], [n0, n1] = cut(0.475), [s0, s1] = cut(0.525);
      roofs[i].p = [a, n0, n1, d]; roofs.push({ ...roofs[i], p: [s0, b, c, s1] }); } }
    // the first two formal clubs, on buildings since demolished (Apr 1994 photograph): 3633 a railed deck with folding chairs
    // until a stand in the 2000s; 3627 a small bleacher of six to eight rows of blue seats on a low frame
    if (year >= 1988 && year <= 2024) roofs.push({ p: G(459, 116, 519, 137), base: S7_H, rows: year <= 2003 ? 0 : undefined });
    if (year >= 1993 && year <= 2024) roofs.push({ p: G(459, 49, 519, 70), base: S9_H, rows: year <= 2003 ? 7 : undefined, id: 3627 });
    // W5 (1040-42 W Waveland), which the map gives no rooftop outline: about seven rows of blue seats by 2006; none in the 2012 photograph
    // (Wrigley_Field_left_field_rooftops_2012) or since. Ended at 2009, with the change of the rest of the row, an assumption
    const w5 = data.buildings.find(b => b.id === 826048746); if (w5 && year >= 2004 && year < WAVELAND_FROM) roofs.push({ p: w5.p, base: -1, rows: 7 });
    // Sheffield roofs the map has no outline for, all carrying stands or decks in the 2010 photograph
    if (year >= 2005) for (const [e0, n0, e1, n1, id] of [year >= 2016 ? [468, 262, 492, 282, 3649] : [456, 263, 482, 283], year >= 2016 ? [475, 208, 512, 248, 3645] : [500, 204, 526, 252], [458, 173, 482, 198, 3639], [458, 140, 484, 168]]) roofs.push({ p: G(e0, n0, e1, n1), base: -1, id }); // 3639: S5
    // What the June 2022 aerial (public/photos/aerial-from-center-field-2022.jpg) shows roof by roof: 3617-19 bare silver benches in three
    // blocks; 3621-25 silver benches in two; 3627 folding chairs in blue, white and orange on a pale floor; 3633, 3637 and 3639 dark green
    // benches on tan boards; 3643-45 and 3649 silver. The corner of Kenmore carries a wide, nearly flat platform with blue benches and black
    // chairs. From 2017 (3643-45 and 3649 from 2016), midway between the photographs, an assumption.
    if (year >= 2017) {
      const silver = [0xd2d6d9], green = [0x2f4a40];
      roofs.push({ p: G(458, -4, 490, 38), base: heights.get(210329877) ?? -1, id: 210329877, seats: silver, floor: 0x55595a, aisles: 1 });
      for (const r of roofs) {
        const n = toGrid(cen(r.p))[1], e = toGrid(cen(r.p))[0];
        if (r.id === 451958290) Object.assign(r, { seats: silver, floor: 0x3d4a45, aisles: 2 });
        else if (r.id === 3627) Object.assign(r, { seats: [0x2f55a0, 0xe6e6e2, 0xc8622c], floor: 0xb9b4a8, aisles: 2 });
        else if (r.id === 3645 || r.id === 3649) Object.assign(r, { seats: silver, floor: 0x8f9496, aisles: 1 });
        else if (e > 440 && n > 112 && n < 200) Object.assign(r, { seats: green, floor: 0xa08c70, aisles: 1 });
        else if (r.id === 451958288) Object.assign(r, { p: G(239, 447, 296, 500), rows: 13, rise: 0.9, deep: 48, seats: [0x3d5f9a, 0x2b2d30, 0x3d5f9a], floor: 0x9a9d9c, aisles: 2 });
      }
    }
    const seatG = K(0x2c4a40); // dark green seats at 3617-19 (2012 and June 2022)
    const al = B('rooftops', 'bleacher'), tr = B('rooftops', 'truss'), rl = B('rooftops', 'railing'), pl = B('rooftops', 'plain');
    // seats: bare aluminium, blue from 2006 (2006-2024 photographs); frames grey, green-painted on Sheffield from 2008
    // Every other stand has benches on boards too, as those of 2022 do: drawn as solid steps before, they filled the Rooftop view with one
    // flat color. The bench shape in earlier years is an assumption; the colors are the ones the stands had.
    for (const r of roofs) if (!r.seats && r.rows !== 0 && r.id !== 451958290) Object.assign(r, { seats: [year >= 2006 ? 0x3d63a6 : 0xc4c8ca], floor: 0x8f9496, aisles: 0 });
    const alu = K(0xc4c8ca), seatK = year >= 2006 ? K(0x3d63a6) : alu, steelW = K(year < 2004 ? 0x6a5a4a : 0x8d9396), steelS = year >= 2008 ? K(0x2f5a44) : steelW;
    roofs.forEach((r, ri) => {
      const c = cen(r.p); const host = data.buildings.find(b => pointInPoly(c, b.p));
      const base = (r.base > 0 ? r.base : host ? heights.get(host.id) ?? 38 : 38) + 2.6;
      // seating steps up away from the park, along whichever grid axis points away
      const gc = toGrid(c), gp = toGrid(PARK), east = Math.abs(gc[0] - gp[0]) > Math.abs(gc[1] - gp[1]), sgn = Math.sign(east ? gc[0] - gp[0] : gc[1] - gp[1]) || 1;
      const dir: P2 = east ? [GE[0] * sgn, GE[1] * sgn] : [GN[0] * sgn, GN[1] * sgn], per: P2 = [-dir[1], dir[0]], steel = east ? steelS : steelW;
      const pd = r.p.map(q => q[0] * dir[0] + q[1] * dir[1]), pp = r.p.map(q => q[0] * per[0] + q[1] * per[1]);
      const lo = Math.min(...pd), hi = Math.min(Math.max(...pd), lo + (r.deep ?? 34)), q0 = Math.min(...pp), q1 = Math.max(...pp), wd = q1 - q0;
      const P = (d: number, q: number): P2 => [dir[0] * d + per[0] * q, dir[1] * d + per[1] * q], T = (d: number, q: number, y: number) => { const z = P(d, q); return [z[0], y, -z[1]]; };
      if (r.rows === 0) {
        // a railed deck: floor, rails on three sides, people standing and sitting in folding chairs near the front
        const dk = base - 2.4, back = Math.min(hi, lo + 26);
        ring(pl, [T(lo, q0, dk), T(back, q0, dk), T(back, q1, dk), T(lo, q1, dk)], K(0x8a7a66), 12);
        rl.wall(P(lo, q0), P(lo, q1), dk, dk + 3.6, 0, wd / 4, 0, 1, alu);
        for (const q of [q0, q1]) rl.wall(P(lo, q), P(back, q), dk, dk + 3.6, 0, (back - lo) / 4, 0, 1, alu);
        roofRow(P(lo + 2.5, q0 + 2), P(lo + 2.5, q1 - 2), dk, [-dir[0], -dir[1]], ri * 5 + 1, 0.6, 2.2); roofRow(P(lo + 7, q0 + 3), P(lo + 7, q1 - 3), dk, [-dir[0], -dir[1]], ri * 5 + 2, 0.9, 3);
        return;
      }
      const N = r.rows ?? Math.max(4, Math.min(11, Math.round((hi - lo - 4) / 2.7))), tread = Math.min(2.9, (hi - lo - 4) / N), rise = r.rise ?? 1.45, deck = base + 1.6;
      ring(al, [T(lo, q0, deck), T(lo + 4, q0, deck), T(lo + 4, q1, deck), T(lo, q1, deck)], alu, 4);
      for (let i = 0; i < N; i++) {
        const d0 = lo + 4 + i * tread, d1 = d0 + tread, y = deck + (i + 1) * rise;
        if (r.seats) { // boards to stand on, and on them a bench or a row of chairs to each block
          const nb = (r.aisles ?? 0) + 1, bw = (wd - (nb - 1) * 3) / nb, yf = y - rise + 0.03, ys = yf + 1.4;
          ring(pl, [T(d0, q0, yf), T(d1, q0, yf), T(d1, q1, yf), T(d0, q1, yf)], K(r.floor!), 4);
          for (let j = 0; j < nb; j++) { const a = q0 + j * (bw + 3), b = a + bw, k = K(r.seats[(j + Math.floor(i / 4)) % r.seats.length]), s0 = d0 + tread * 0.42, s1 = s0 + 1;
            ring(al, [T(s0, a, ys), T(s1, a, ys), T(s1, b, ys), T(s0, b, ys)], k, 4); ring(al, [T(s0, a, ys - 0.35), T(s0, b, ys - 0.35), T(s0, b, ys), T(s0, a, ys)], k, 4, [-dir[0], 0.01, dir[1]]);
            roofRow(P(d0 + tread * 0.6, a + 0.6), P(d0 + tread * 0.6, b - 0.6), yf, [-dir[0], -dir[1]], ri * 17 + i * 1.3 + j * 3.1 + 40, 0); }
          if (i) ring(al, [T(d0, q0, yf - rise), T(d0, q1, yf - rise), T(d0, q1, yf), T(d0, q0, yf)], K(0x8d9396), 4, [-dir[0], 0.01, dir[1]]);
          continue;
        }
        ring(al, [T(d0, q0, y), T(d1, q0, y), T(d1, q1, y), T(d0, q1, y)], r.id === 451958290 ? seatG : seatK, 4);
        ring(al, [T(d0, q0, y - rise), T(d0, q1, y - rise), T(d0, q1, y), T(d0, q0, y)], K(0x8d9396), 4, [-dir[0], 0.01, dir[1]]);
        roofRow(P(d0 + tread * 0.55, q0 + 1), P(d0 + tread * 0.55, q1 - 1), y - 1.4, [-dir[0], -dir[1]], ri * 17 + i * 1.3 + 40, 0);
      }
      const topY = deck + N * rise, hb = lo + 4 + N * tread;
      if (r.seats) { /* the stairs are the gaps between the blocks */ } else if (r.id === 451958290 && year >= 2017) { // two stairs between three blocks and no boxes in June 2022 (Wrigley_Field_NE.jpg); from 2017, the midpoint, an assumption
        for (const f of [1 / 3, 2 / 3]) { const q = q0 + wd * f; for (let i = 0; i < N; i++) ring(pl, [T(lo + 4 + i * tread, q - 1.4, deck + (i + 1) * rise + 0.12), T(lo + 4 + (i + 1) * tread, q - 1.4, deck + (i + 1) * rise + 0.12), T(lo + 4 + (i + 1) * tread, q + 1.4, deck + (i + 1) * rise + 0.12), T(lo + 4 + i * tread, q + 1.4, deck + (i + 1) * rise + 0.12)], K(0xb3a486), 4); }
      } else if (r.id === 451958290) { // over the middle of the top row a flat-roofed box with a deep green fascia lettered along it, yellow stairs below (same photograph)
        const q = (q0 + q1) / 2, w = wd * 0.28, y = topY + 4.2, e0 = hb - 5, e1 = hb + 4, gr = K(0x35654f), pc = [P(e0, q - w), P(e0, q + w), P(e1, q + w), P(e1, q - w)];
        for (let k = 0; k < 4; k++) pl.wall(pc[k], pc[(k + 1) % 4], y, y + 2.6, 0, 1, 0, 1, gr);
        for (const h of [y, y + 2.6]) ring(pl, pc.map(z => [z[0], h, -z[1]] as [number, number, number]), gr, 8);
        for (const [d, z] of [[e0 + 0.4, q - w + 0.4], [e0 + 0.4, q + w - 0.4], [e1 - 0.4, q - w + 0.4], [e1 - 0.4, q + w - 0.4]]) pl.box(...P(d, z), topY - (d < hb ? 2.9 : 0), 0.35, y - topY + (d < hb ? 2.9 : 0), 0.35, 0, gr);
        for (let i = 0; i < N; i++) ring(pl, [T(lo + 4 + i * tread, q - 1.6, deck + (i + 1) * rise + 0.12), T(lo + 4 + (i + 1) * tread, q - 1.6, deck + (i + 1) * rise + 0.12), T(lo + 4 + (i + 1) * tread, q + 1.6, deck + (i + 1) * rise + 0.12), T(lo + 4 + i * tread, q + 1.6, deck + (i + 1) * rise + 0.12)], K(0xc9a83e), 4);
        plate('rooftops', P(e0 - 0.2, q), [-dir[0], -dir[1]], y + 0.2, w * 2 - 0.6, 2.2, canvasMat('rnBox', 1024, 88, (c, W, H) => { c.fillStyle = '#35654f'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8efe9'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${Math.round(H * 0.72)}px Arial, sans-serif`; c.fillText('wrigleyrooftops.com', W / 2, H / 2 + 2, W * 0.9); }, 0.1));
      }
      // steel frame under the seats, open at the sides and back
      tr.wall(P(hb, q0), P(hb, q1), base - 2.6, topY, 0, Math.max(1, Math.round(wd / 9)), 0, Math.max(1, Math.round((topY - base) / 8)), steel);
      for (const q of [q0, q1]) ring(tr, [T(lo + 4, q, base - 2.6), T(hb, q, base - 2.6), T(hb, q, topY), T(lo + 4, q, deck)], steel, 1, [0, 0, 1], [0, 0, 3, 0, 3, 2, 0, 0.3]);
      rl.wall(P(lo, q0), P(lo, q1), deck, deck + 3.6, 0, wd / 4, 0, 1, alu); rl.wall(P(hb, q0), P(hb, q1), topY, topY + 3.6, 0, wd / 4, 0, 1, alu);
      for (const q of [q0, q1]) { rl.wall(P(lo, q), P(lo + 4, q), deck, deck + 3.6, 0, 1, 0, 1, alu); }
      // roof-deck floor; a club's name on a banner along the front rail from the first photograph that reads it (ROOF_NAMES), else a plain board at the back
      ring(pl, [T(lo, q0, base - 2.4), T(hi, q0, base - 2.4), T(hi, q1, base - 2.4), T(lo, q1, base - 2.4)], K(0x6b6862), 12);
      const name = r.id ? ROOF_NAMES[r.id]?.filter(x => year >= x[3]).pop() : undefined;
      if (name) {
        const [txt, bg, fg, , carved] = name, bw = Math.min(wd - 3, txt.length * 1.5 + 4);
        // a carved name sits on the building's own front, just under its roofline; the roof outline is set back from it
        const front = carved && host ? Math.min(...host.p.map(q => q[0] * dir[0] + q[1] * dir[1])) : lo, top = base - 2.6;
        plate('rooftops', P(front - 0.25, (q0 + q1) / 2), [-dir[0], -dir[1]], carved ? top - 3.6 : deck + 0.3, bw, 3, canvasMat('rn' + txt + (carved ? 'C' : ''), 1024, Math.round(1024 * 3 / bw), (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = carved ? `600 ${Math.round(h * 0.5)}px Georgia, "Times New Roman", serif` : `800 ${Math.round(h * 0.62)}px Arial, sans-serif`; c.fillText(txt, w / 2, h / 2 + 2, w - 24); }, carved ? 0 : 0.15));
      } else if (ri % 3 === 0) pl.wall(P(hb + 0.3, q0), P(hb + 0.3, q1), topY + 3.6, topY + 6.4, 0, 1, 0, 1, K([0x1f3f7a, 0x2f5a44][ri % 2]));
    });
  }

  if (year >= WAVELAND_FROM) { // the five clubs across from the left-field bleachers, each from its own photographs
    waveland({ year, at: fromGrid, ang: ANG_E, B, rail: clear => B('rooftops', 'railGlass' + clear, railGlass(clear), false), plate: (c, nrm, y0, w, h, m, back) => plate('rooftops', c, nrm, y0, w, h, m, back), sign: canvasMat, row: roofRow });
  }

  roofCrowd.flush(g, year < 1988 ? 'blockOld' : 'rooftops');

  // ------------------------------------------------------------------ elevated railway east of Sheffield
  {
    const steelK = K(year < 1962 ? 0x2f2c29 : year < 1990 ? 0x55585a : 0x7d8386), st = B('elevated', 'steel'), ties = B('elevated', 'ties');
    const ways = data.rails.filter(r => r.bridge && r.p.length > 1).map(r => r.p.map(toGrid));
    const RAIL = 23;
    for (const r of data.rails) {
      if (!r.bridge || r.p.length < 2) continue;
      ribbon(ties, r.p, 4.7, RAIL, 12);
      for (let i = 0; i < r.p.length - 1; i++) { const a = r.p[i], b = r.p[i + 1], L = dist(a, b); if (L < 1) continue; st.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, RAIL - 4.6, L + 0.4, 4.4, 5.6, Math.atan2(b[1] - a[1], b[0] - a[0]), steelK); }
    }
    const eAt = (w: P2[], n: number): number | null => { for (let i = 0; i < w.length - 1; i++) { const a = w[i], b = w[i + 1]; if ((a[1] - n) * (b[1] - n) <= 0 && Math.abs(b[1] - a[1]) > 1) return a[0] + (b[0] - a[0]) * (n - a[1]) / (b[1] - a[1]); } return null; };
    const all = ways.flat(), nMin = Math.min(...all.map(q => q[1])), nMax = Math.max(...all.map(q => q[1]));
    for (let n = nMin + 10; n < nMax; n += 50) {
      const es = ways.map(w => eAt(w, n)).filter((e): e is number => e !== null); if (!es.length) continue;
      const e0 = Math.min(...es) - 5, e1 = Math.max(...es) + 5, c = fromGrid((e0 + e1) / 2, n);
      st.box(c[0], c[1], RAIL - 7.8, e1 - e0, 3.2, 2, ANG_E, steelK);
      for (const e of e1 - e0 > 40 ? [e0 + 1.2, (e0 + e1) / 2, e1 - 1.2] : [e0 + 1.2, e1 - 1.2]) { const q = fromGrid(e, n); st.box(q[0], q[1], -0.6, 1.7, RAIL - 7.2, 1.7, ANG_E, steelK); }
    }
    // Addison station: side platforms until the 1994 rebuild, an island platform after
    const island = year >= 1994, deckK = K(island ? 0xa9a8a2 : 0x6a5a48), canK = K(island ? 0x8d9396 : 0x3d4a42), pl = B('elevated', 'plain');
    for (const [e, w] of island ? [[593.5, 17]] : [[559.5, 9], [628.5, 9]]) {
      const c = fromGrid(e, -130), cc = fromGrid(e, island ? -120 : -150);
      pl.box(c[0], c[1], RAIL + 2.9, w, 0.9, island ? 400 : 300, ANG_E, deckK);
      pl.box(cc[0], cc[1], RAIL + 13.5, w + 3, 0.7, island ? 250 : 150, ANG_E, canK);
      for (let n = -240; n <= 0; n += 30) { if (!island && (n < -225 || n > -75)) continue; const q = fromGrid(e, n); st.box(q[0], q[1], RAIL + 3.8, 0.6, 9.8, 0.6, ANG_E, steelK); }
    }
    // trains, in the colours of the day, running on a timetable (city.ts trains): right-hand running, northbound on the east track
    // of the pair beside the platforms, every three minutes each way on a game day, half a minute at Addison. The headway and the
    // dwell are assumptions; the cars and their colours are as the static trains were drawn.
    const liv = year < 1950 ? 'lWood' : year < 1976 ? 'lGreen' : year < 1993 ? 'lBicent' : 'lSteel', carsN = year < 1950 ? 3 : year < 1976 ? 4 : 6;
    const tracks = joinTracks(data.rails.filter(r => r.bridge).map(r => r.p), q => toGrid(q)[1]);
    const eNear = (w: P2[], n: number) => eAt(w.map(toGrid), n);
    const pick = (want: number) => tracks.map(w => ({ w, e: eNear(w, -130) })).filter(x => x.e !== null).sort((a, b) => Math.abs(a.e! - want) - Math.abs(b.e! - want))[0]?.w;
    const nb = pick(island ? 607 : 619), sb = pick(island ? 580 : 569);
    if (nb && sb && nb !== sb) {
      const bodyG = new GB(); bodyG.box(0, 0, 1.5, 47.5, 9.4, 9.3, 0, WHITE, CT.VEH_UV);
      const frameG = new GB(); frameG.box(0, 0, 0.3, 40, 1.3, 7, 0, K(0x1c1c1c));
      const bodyGeo = bodyG.build(), frameGeo = frameG.build(), bodyM = CT.vehicleMat(liv), frameM = CT.mat('steel');
      const car = () => { const o = new THREE.Group(); const b = new THREE.Mesh(bodyGeo, bodyM), f = new THREE.Mesh(frameGeo, frameM); b.castShadow = true; o.add(b, f); o.traverse(m => { m.userData.feature = 'elevated'; }); return o; };
      const platEnd = island ? 200 : 150, nbPath = new Path(nb), sbPath = new Path(sb.slice().reverse());
      const tr = trains(g, [
        { path: nbPath, stop: nbPath.project(fromGrid(eNear(nb, -130 + platEnd - 8)!, -130 + platEnd - 8)), headway: 180, offset: 0, cars: carsN, pitch: 49.5, car, y: RAIL },
        { path: sbPath, stop: sbPath.project(fromGrid(eNear(sb, -130 - platEnd + 8)!, -130 - platEnd + 8)), headway: 180, offset: 95, cars: carsN, pitch: 49.5, car, y: RAIL },
      ]);
      cityTicks.push(tr.tick); trainArrivals = g.userData.trainsIn = tr.arrivals; g.userData.station = fromGrid((eNear(nb, -130)! + eNear(sb, -130)!) / 2, -130);
    }
  }

  // ------------------------------------------------------------------ west of the park: railroad, coal yard, parking, plaza
  const flatLayer = (feature: string, p: P2[], key: string, map: () => THREE.CanvasTexture, uv: (q: P2) => P2, k = WHITE, layer = 3, y = Y_FLAT) => B(feature, 'flat' + key + layer, CT.groundMat(key, map, layer, 0.6), false).poly(p, y, k, uv);
  const gridUV = (fe: number, fn: number) => (q: P2): P2 => { const e = toGrid(q); return [e[0] / fe, e[1] / fn]; };
  const gp = (q: number[][]): P2[] => q.map(([e, n]) => fromGrid(e, n));
  /** How much of Clark's sidewalks the terracotta boxes at the curb take (2018 on). */
  const boxes = (name: string) => (year >= 2018 && /Clark/.test(name) ? 2.6 : 0);
  /** East edge of Clark's east sidewalk for a grid north. */
  const clarkEdge = (n: number) => clarkE(n) + 34;
  // the whole triangle between the park's west wall, Waveland and Clark, and its parts
  const TRI: P2[] = gp([[-226, WAVE_S], [clarkEdge(WAVE_S), WAVE_S], [clarkEdge(60), 60], [clarkEdge(-122), -122], [-226, -138]]);
  const TRI_N: P2[] = gp([[-226, WAVE_S], [clarkEdge(WAVE_S), WAVE_S], [clarkEdge(60), 60], [-226, 60]]); // marked stalls in the c.2002 orthophoto
  const TRI_S: P2[] = gp([[-226, 60], [clarkEdge(60), 60], [clarkEdge(-122), -122], [-226, -138]]); // open concrete toward the Clark/Addison corner
  const YARD: P2[] = gp([[-306, WAVE_S], [clarkEdge(WAVE_S), WAVE_S], [clarkEdge(0), 0], [-306, 0]]); // west of the Seminary Avenue strip
  const DEE: P2[] = gp([[-416, -218], [clarkE(-218) - 34, -218], [clarkE(-122) - 34, -122], [clarkE(112) - 34, 112], [-552, 112], [-552, 38], [-473, -87], [-419, -181]]); // west side of Clark at Addison, east of the diagonal alley (c.2002 orthophoto)
  const lotCars: P2[][] = [];
  const stalls = (feature: string, p: P2[]) => { flatLayer(feature, p, 'stalls', CT.stallTex, gridUV(54, 60)); lotCars.push(p); };
  for (const [feat, from, to, p] of LOTS) if (year >= from && year <= to) stalls(year > FEATURES.parking.to! ? 'streets' : feat, p);

  // open ground south of Addison in the 1951 aerial, pale and unmarked: the corner of Clark, and round the filling station
  if (year >= 1914 && year < 1978) { const lay = (q: number[][], ft: string) => flatLayer(ft, gp(q), 'gravel', () => CT.paving('gravel'), flatUV(64), LOT_PALE, 3);
    lay([[-112, -340], [-46, -340], [-46, -290], [-140, -290]], 'blockOld'); if (year >= 1930 && year <= 1975) lay([[160, -425], [257, -425], [257, -341], [362, -341], [362, -290], [160, -290]], 'gasStation'); }

  // Chicago & Evanston / Milwaukee Road double track in the Seminary Avenue strip, 1885 to about 1973
  const trackBed = () => B('railroad', 'trackbed', CT.groundMat('track', CT.trackTex, 5, 1.5), false);
  if (year <= FEATURES.railroad.to!) for (const r of RAILS_G) ribbon(trackBed(), smooth(gp(r), 6), 5.2, Y_FLAT + 0.05, 8);
  // streetcar tracks and trolley wire in Clark Street until September 1957. The two tracks lie in a strip of light granite setts
  // about 18 ft wide; the contact wires hang from span wires strung kerb to kerb at about 21 ft, every 100 ft or so, between plain
  // poles at the kerb (1935 photograph research/img/p2/flickr/33922350116.jpg)
  const streetcar = clarkCars, spanPoles: Place[] = [];
  if (streetcar) {
    const rails = B('streetcar', 'paint'), k = K(0x2a2826), wire: number[] = [], sett = B('streetcar', 'setts', CT.groundMat('setts', () => CT.paving('setts'), 3, 1.2), false);
    for (const pc of net.pieces) if (/Clark/.test(pc.r.name) && pc.inNear) {
      const w = (q: P2, d: number) => [q[0] + pc.n[0] * d, Y_ROAD + 0.02, -(q[1] + pc.n[1] * d)];
      ring(sett, [w(pc.a, -9.2), w(pc.b, -9.2), w(pc.b, 9.2), w(pc.a, 9.2)], WHITE, 64);
      const s0 = pc.s - pc.L / 2, sp = Math.ceil(s0 / 100) * 100;
      if (sp >= s0 + pc.L || !inNear(pc.m, -10)) continue;
      const c: P2 = [pc.a[0] + pc.t[0] * (sp - s0), pc.a[1] + pc.t[1] * (sp - s0)], d = pc.r.hw + 1.2;
      const ends = [[c[0] - pc.n[0] * d, c[1] - pc.n[1] * d], [c[0] + pc.n[0] * d, c[1] + pc.n[1] * d]] as P2[];
      wire.push(ends[0][0], 21.8, -ends[0][1], ends[1][0], 21.8, -ends[1][1]);
      for (const q of ends) if (!inOther(net, q, pc.r.name, 4)) spanPoles.push({ u: q[0], v: q[1], ang: 0 });
    }
    for (const pc of net.pieces) if (/Clark/.test(pc.r.name) && pc.inNear) for (const o of [-7.55, -2.85, 2.85, 7.55]) {
      const w = (q: P2, d: number) => [q[0] + pc.n[0] * (o + d), Y_ROAD + 0.04, -(q[1] + pc.n[1] * (o + d))];
      ring(rails, [w(pc.a, -0.2), w(pc.b, -0.2), w(pc.b, 0.2), w(pc.a, 0.2)], k, 8);
      if (o === -7.55 || o === 2.85) wire.push(pc.a[0] + pc.n[0] * (o + 2.35), 21.4, -(pc.a[1] + pc.n[1] * (o + 2.35)), pc.b[0] + pc.n[0] * (o + 2.35), 21.4, -(pc.b[1] + pc.n[1] * (o + 2.35)));
    }
    const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wire, 3));
    const wl = new THREE.LineSegments(wg, wireMat); wl.userData.feature = 'streetcar'; wl.raycast = () => {}; g.add(wl);
  }

  if (year <= 1961) {
    // coal yard. 1894 Sanborn: one large single-storey frame shed (9,480 sq ft) between the tracks and Clark. From 1920 to 1961:
    // concrete silos in a row beside the siding, a tipple and its hoist house south of them, and a board fence on Clark (1951 aerial).
    flatLayer('coalYard', YARD, 'cinder', () => CT.paving('cinder'), flatUV(64), K(0x8f8a82));
    // 1951 aerial (Grogan), positions by a camera fitted to the stand's columns, good to about 6 ft: the old street beside the park
    // is dark cinder up to the wall. From about n 45 south to Clark a white kerb wall, rounded at its north end, stands 10 ft out
    // from the stand with a pale walk behind it, cars angled against it. Held 1930-61, an assumption before 1951.
    if (year >= 1930) {
      const ck = K(0xb4b0a9);
      flatLayer('coalYard', gp([[-306, 366], [-306, 0], [-262, 0], [-228, 45], [-218, 45], [-218, 87], [-216, 126], [-211, 203], [-204, 280], [-194, 356], [-194, 366]]), 'cinder', () => CT.paving('cinder'), flatUV(64), ck, 3, Y_FLAT + 0.03);
      const kb = B('coalYard', 'plain'), kk = K(0xdedbd0), line = gp([[-217, 45], [-221, 44.4], [-224.6, 42], [-227, 38], [-228, 32], [-228, -60], [-229, -78]]);
      for (let i = 0; i < line.length - 1; i++) { const a = line[i], b = line[i + 1], L = dist(a, b); kb.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Y_BASE, L + 0.5, 2.6, 0.9, Math.atan2(b[1] - a[1], b[0] - a[0]), kk); }
    }
    const wood = B('coalYard', 'plank'), coal = B('coalYard', 'coal'), sh = B('coalYard', 'shingle');
    const piles: number[][] = [];
    if (year < 1920) {
      const shed = gp([[-309, 209], [-396, 160], [-390, 149], [-309, 16]]), k = K(0x8a7c6a), h = 15;
      for (let i = 0; i < shed.length; i++) { const a = shed[i], b = shed[(i + 1) % shed.length]; wood.wall(a, b, Y_BASE, h, 0, dist(a, b) / 14, 0, h / 14, k); wood.wall(b, a, Y_BASE, h, 0, dist(a, b) / 14, 0, h / 14, k); }
      sh.poly(shed, h, K(0x4d443b), flatUV(8));
      for (const [e, n, r] of [[-330, 250, 13], [-370, 300, 15], [-335, 320, 12], [-420, 335, 13]]) piles.push([...fromGrid(e, n), r]);
      // dark capitals "COAL" on a light board above this roof, seen over the last row of the stand on the third-base side (1915
      // panorama, research/catalog/early-outside.md 1.1); its size, its place on the shed and the other years are assumptions
      plate('coalYard', fromGrid(-308.4, 122), GE, 15.4, 24, 6.4, canvasMat('coalBoard', 512, 136, (c, w, h) => { c.fillStyle = '#d6d0bf'; c.fillRect(0, 0, w, h); c.fillStyle = '#25231f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 112px Arial, sans-serif'; c.fillText('COAL', w / 2, h * 0.54, w * 0.86); }));
      put(instances(wagonGeo(), CT.mat('props'), [[-345, 275, 1.9], [-395, 318, -0.6], [-325, 345, 1.5]].map(([e, n, ang]) => { const q = fromGrid(e, n); return { u: q[0], v: q[1], ang }; }), 'coalYard'));
    } else {
      const silo = B('coalYard', 'silo'), corr = B('coalYard', 'corr'), st = B('coalYard', 'steel'), ck = K(0xf2eee4);
      for (let i = 0; i < 5; i++) {
        const [u, v] = fromGrid(-352 + i * 4, 136 + i * 25.5);
        const s = new THREE.CylinderGeometry(12, 12, 68, 20, 1, true); s.rotateY(i); s.translate(u, 34, -v); silo.add(s, ck);
        const cap = new THREE.ConeGeometry(12.4, 3, 20); cap.translate(u, 69.5, -v); const cu = cap.attributes.uv as THREE.BufferAttribute; for (let j = 0; j < cu.count; j++) cu.setY(j, 0.9 + cu.getY(j) * 0.1); silo.add(cap, K(0xd9d5ca));
      }
      // hoist house with a flat roof, and the open steel headframe that lifted coal to the silo tops
      const hh = fromGrid(-346, 106), hf = fromGrid(-322, 112);
      corr.box(hh[0], hh[1], Y_BASE, 34, 24, 24, ANG_E, K(0xb9b4a8)); sh.box(hh[0], hh[1], 24 + Y_BASE, 36, 1, 26, ANG_E, K(0x3d3833));
      for (const [de, dn] of [[-6, -6], [6, -6], [6, 6], [-6, 6]]) { const q = fromGrid(-322 + de, 112 + dn); st.box(q[0], q[1], Y_BASE, 1.1, 74, 1.1, ANG_E, K(0x2a2826)); }
      for (const y of [18, 36, 54, 72]) st.box(hf[0], hf[1], y, 13, 0.9, 13, ANG_E, K(0x2a2826));
      { const a = fromGrid(-322, 112), b = fromGrid(-346, 150); st.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 68, dist(a, b), 3.5, 5, Math.atan2(b[1] - a[1], b[0] - a[0]), K(0x4a4642)); } // gallery to the silo tops
      for (const [e, n, r] of [[-322, 300, 13], [-352, 330, 12], [-330, 258, 10]]) piles.push([...fromGrid(e, n), r]);
      // siding beside the silos, with hoppers and a boxcar
      const spur = smooth(gp(SIDING_G), 6); ribbon(trackBed(), spur, 5.2, Y_FLAT + 0.05, 8);
      // a cut of boxcars standing on the track nearest the park, its last car at the Clark crossing (1951 aerial); held 1946-57, an assumption
      const cut = year >= 1946 && year <= 1957;
      if (cut) { const tr = smooth(gp(RAILS_G[1]), 6).filter(q => { const n = toGrid(q)[1]; return n > -16 && n < 170; }).sort((a, b) => toGrid(a)[1] - toGrid(b)[1]); let run = 0, next = 21;
        for (let j = 1; j < tr.length && next < 180; j++) { const a = tr[j - 1], b = tr[j], L = dist(a, b); while (run + L >= next && next < 180) { const f = (next - run) / L, ang = Math.atan2(b[1] - a[1], b[0] - a[0]), u = a[0] + (b[0] - a[0]) * f, v = a[1] + (b[1] - a[1]) * f;
          B('railroad', 'vehboxcar', CT.vehicleMat('boxcar')).box(u, v, 2.9, 40, 10, 9.4, ang, new THREE.Color(0.42, 1.15, 1.6) /* over the red paint of the texture: a dusty grey-brown, as dark as the ground in the 1951 aerial */, CT.VEH_UV); B('railroad', 'steel').box(u, v, 0.3, 30, 2.6, 6.5, ang, K(0x1a1918)); next += 43; } run += L; } }
      (cut ? [0.25, 0.4] : [0.25, 0.4, 0.72]).forEach((t, i) => {
        const j = Math.floor(t * spur.length), q = spur[j], q2 = spur[j + 1], ang = Math.atan2(q2[1] - q[1], q2[0] - q[0]), kind = i === 2 ? 'boxcar' : 'hopper';
        B('railroad', 'veh' + kind, CT.vehicleMat(kind)).box(q[0], q[1], 2.9, kind === 'boxcar' ? 40 : 34, kind === 'boxcar' ? 10 : 8.2, 9.4, ang, WHITE, CT.VEH_UV);
        B('railroad', 'steel').box(q[0], q[1], 0.3, 30, 2.6, 6.5, ang, K(0x1a1918));
      });
      // board fence along Clark. 1951 aerial (research/img/neighborhood/loc_1951_aerial_grogan_full.jpg, the fence at the
      // bottom left): a long light board whose lettering is too faint to read, then at the south end, by the tracks, a dark
      // panel with white "SAHARA" over a smaller "COAL". Held from 1951 to the yard's end in 1961; before 1951 no photograph
      // reads the fence, so it is plain boards. The panel's colour is unknown (black-and-white photo): a dark neutral.
      // The street face is wall(b, a): canvas left is the north end as seen from Clark. The yard side is plain planks.
      const fenceMat = year >= 1951 ? canvasMat('fenceSahara', 2048, 96, (c, w, h) => {
        c.fillStyle = '#e6dfc6'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(60,50,40,0.18)'; for (let x = 0; x < w; x += 11) c.fillRect(x, 0, 1.5, h);
        const p0 = w * 0.66; c.fillStyle = '#2d302c'; c.fillRect(p0, 4, w - p0 - 6, h - 8);
        c.fillStyle = '#f1eee4'; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
        // the word fills about three quarters of the panel, with the small COAL under its last letters (as in the aerial)
        c.font = '900 50px Arial, sans-serif'; const x0 = p0 + 40, sx = 520 / c.measureText('SAHARA').width; c.save(); c.translate(x0, 0); c.scale(sx, 1);
        c.fillText('SAHARA', 0, h * 0.64); c.restore();
        c.font = '800 24px Arial, sans-serif'; c.textAlign = 'right'; c.fillText('COAL', x0 + 520, h * 0.9);
      }) : canvasMat('fencePlain', 512, 24, (c, w, h) => { c.fillStyle = '#e6dfc6'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(60,50,40,0.18)'; for (let x = 0; x < w; x += 11) c.fillRect(x, 0, 1.5, h); });
      const fence = B('coalYard', year >= 1951 ? 'signSAHARA' : 'fencePlain', fenceMat), N = 6;
      for (let i = 0; i < N; i++) { const n0 = 4 + i * 34, a = fromGrid(clarkEdge(n0), n0), b = fromGrid(clarkEdge(n0 + 34), n0 + 34); fence.wall(b, a, Y_BASE, 9.5, 1 - (i + 1) / N, 1 - i / N, 0, 1, WHITE); const ya = fromGrid(clarkEdge(n0) + 0.4, n0), yb = fromGrid(clarkEdge(n0 + 34) + 0.4, n0 + 34); wood.wall(ya, yb, Y_BASE, 9.5, 0, 34 / 14, 0, 9.5 / 14, K(0x8a7c6a)); } // planks are double-sided: set 5 in. into the yard so they don't show through the street face
    }
    piles.forEach(([u, v, r], i) => {
      const pile = new THREE.ConeGeometry(r, r * 0.5, 11, 2); const pp = pile.attributes.position as THREE.BufferAttribute;
      for (let j = 0; j < pp.count; j++) { const kk = 0.85 + 0.35 * hash(j * 3.7 + i * 11); pp.setXYZ(j, pp.getX(j) * kk * 1.25, pp.getY(j) * (0.8 + 0.3 * hash(j + i)), pp.getZ(j) * kk); }
      const uvA = pile.attributes.uv as THREE.BufferAttribute; for (let j = 0; j < uvA.count; j++) uvA.setXY(j, uvA.getX(j) * 4, uvA.getY(j) * 2);
      pile.rotateY(i * 1.3); pile.translate(u, r * 0.25 - 0.5, -v); coal.add(pile, WHITE);
    });
  } else if (year <= 2014) {
    // c.2002-07 (USGS orthophoto; 2007 photographs): stalls the length of the triangle, narrowing to a tip about 113 ft short of
    // the marquee; a concrete walkway along the park wall behind a low wall and pipe rail; south of the tip, sidewalk and the
    // corner forecourt; a black picket fence along the Clark edge near the tip, and a concrete pier at it
    void TRI_N; void TRI_S;
    // From n≈167 to Waveland a safety-yellow pipe rail about 2.75 ft high runs at e≈-300: marked stalls east of it, and west of it,
    // to the Clark sidewalk, open unmarked asphalt where cars park loose (2007 photograph research/img/p2/flickr/957116069.jpg;
    // research/catalog/gallagher.md). Held back to 1990, an assumption.
    if (year >= 1990) {
      stalls('parking', gp([[-238, WAVE_S], [-300, WAVE_S], [-300, 167], [clarkEdge(167), 167], [clarkEdge(60), 60], [-238, 60]]));
      const open = gp([[-300, WAVE_S], [clarkEdge(WAVE_S), WAVE_S], [clarkEdge(167), 167], [-300, 167]]);
      flatLayer('parking', open, 'openLot', () => CT.paving('mid'), flatUV(64), K(0xd2d0ca)); lotCars.push(open);
      const yr = B('parking', 'plain'), yk = K(0xe0b81c), m = fromGrid(-300, (167 + WAVE_S) / 2);
      yr.box(m[0], m[1], Y_BASE + 2.55, 0.25, 0.25, WAVE_S - 167, ANG_E, yk);
      for (let n = 167; n <= WAVE_S + 0.1; n += (WAVE_S - 167) / Math.round((WAVE_S - 167) / 8)) { const q = fromGrid(-300, n); yr.box(q[0], q[1], Y_BASE, 0.3, 2.8, 0.3, ANG_E, yk); }
    } else stalls('parking', gp([[-238, WAVE_S], [clarkEdge(WAVE_S), WAVE_S], [clarkEdge(60), 60], [-238, 60]]));
    stalls('parking', gp([[-238, 60], [clarkEdge(60), 60], [clarkEdge(-100), -100], [-238, -100]]));
    flatLayer('parking', gp([[-226, WAVE_S], [-238, WAVE_S], [-238, -100], [clarkEdge(-100), -100], [clarkEdge(-122), -122], [-226, -138]]), 'walk', () => CT.paving('alleyConc'), flatUV(64), K(0xe0ddd5), 4, Y_FLAT + 0.03);
    const lw = B('parking', 'plain'), rl = B('parking', 'railing'), wk = K(0xc9c5bb), fk = K(0x202020);
    for (const [n0, n1] of [[-100, 60], [60, 292]]) { const a = fromGrid(-238, n0), b = fromGrid(-238, n1), L = dist(a, b); lw.wall(a, b, Y_BASE, 2, 0, L / 14, 0, 0.14, wk); lw.wall(b, a, Y_BASE, 2, 0, L / 14, 0, 0.14, wk); rl.wall(a, b, 2, 3.6, 0, L / 6, 0, 1, fk); }
    { const a = fromGrid(clarkEdge(-100) + 1, -100), b = fromGrid(clarkEdge(-40) + 1, -40), L = dist(a, b); rl.wall(a, b, Y_BASE, 3.5, 0, L / 3, 0, 1, fk); rl.wall(fromGrid(clarkEdge(-100) + 1, -100), fromGrid(-238, -100), Y_BASE, 3.5, 0, 4, 0, 1, fk); }
    { const q = fromGrid(-240, -101); lw.box(q[0], q[1], Y_BASE, 3, 4.5, 3, ANG_E, K(0xbdb8ad)); }
  } else if (year <= 2016) {
    // 2015-16 site: pale compacted gravel (October 2015 research/img/1988-2025/Wrigley_Field's_Triangle_Plaza_Bldg_Under_Construction.JPG;
    // 2016 research/img/p2/gallagher/28696202281.jpg; #d6cdb8, research/catalog/gallagher.md row 10)
    flatLayer('gallagher', TRI, 'gravel', () => CT.paving('gravel'), flatUV(64), WHITE);
    const OFFICE = (data.buildings.find(b => b.id === 445947684)?.p ?? []) as P2[];
    // An 8 ft chain-link fence on concrete jersey barriers about 2.7 ft high along Clark and Waveland: its screen camouflage
    // green in 2015 (2015 photographs research/img/p2/gallagher/16953356151.jpg and the October 2015 one above), navy with
    // "#LETSGO" panels in 2016 (28696202281.jpg; the barriers held into 2016, an assumption)
    const fz = B('gallagher', 'plain'), fk = K(year >= 2016 ? 0x23304a : 0x3d4f3e), jk = K(0xc9c5bc);
    const runs: [P2, P2][] = [[fromGrid(-226, WAVE_S - 2), fromGrid(clarkEdge(WAVE_S - 2) + 2, WAVE_S - 2)], [fromGrid(clarkEdge(WAVE_S - 2) + 2, WAVE_S - 2), fromGrid(clarkEdge(-120) + 2, -120)]];
    runs.forEach(([a, b], ri) => {
      const L = dist(a, b), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), t: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], out: P2 = [t[1], -t[0]];
      for (let s = 0; s + 12.4 <= L; s += 12.5) { const q: P2 = [a[0] + t[0] * (s + 6.2), a[1] + t[1] * (s + 6.2)]; fz.box(q[0], q[1], Y_BASE, 12.3, 1, 2, ang, jk); fz.box(q[0], q[1], Y_BASE + 1, 12.3, 1.7, 0.8, ang, jk); }
      fz.wall(a, b, Y_BASE + 2.7, 10.5, 0, L / 14, 0, 0.6, fk); fz.wall(b, a, Y_BASE + 2.7, 10.5, 0, L / 14, 0, 0.6, fk);
      if (ri === 1 && year >= 2016) for (const s of [40, 150, 260, 370]) if (s < L - 8) plate('gallagher', [a[0] + t[0] * s + out[0] * 0.3, a[1] + t[1] * s + out[1] * 0.3], out, 4.6, 10, 3.6, signMat('letsgo', 400, 144, '#1d2a47', [['#LETSGO', '#ffffff', 92]]), false);
      // the green gate sign on the Clark fence (October 2015 photograph)
      if (ri === 1 && year === 2015) plate('gallagher', [a[0] + t[0] * 160 + out[0] * 0.3, a[1] + t[1] * 160 + out[1] * 0.3], out, 4.6, 4.6, 3, signMat('gateFK', 240, 156, '#1d5a48', [['GATE F \u2192', '#ffffff', 46], ['\u2190 GATE K', '#ffffff', 46]]), false);
    });
    // The office's steel frame, standing by October 2015, on the building's footprint, whose south face curves (OpenStreetMap
    // way 445947684; the curve shows in the October 2015 photograph). Five levels as photographed; floors about 14 ft.
    const st = B('gallagher', 'steel'), sk = K(0x4a3a30);
    const beam = (A: P2, Bq: P2, y: number) => { st.box((A[0] + Bq[0]) / 2, (A[1] + Bq[1]) / 2, y, dist(A, Bq), 1.2, 1.2, Math.atan2(Bq[1] - A[1], Bq[0] - A[0]), sk); };
    for (let i = 0; i < OFFICE.length; i++) {
      const A = OFFICE[i], Bq = OFFICE[(i + 1) % OFFICE.length], L = dist(A, Bq);
      for (let f = 1; f <= 5; f++) beam(A, Bq, f * 14 - 1.2);
      for (let k = 0; k < Math.max(1, Math.round(L / 28)); k++) { const s = k / Math.max(1, Math.round(L / 28)); st.box(A[0] + (Bq[0] - A[0]) * s, A[1] + (Bq[1] - A[1]) * s, Y_BASE, 1.2, 70, 1.2, ANG_E, sk); }
    }
    for (let e = -500; e <= -256; e += 30) for (let n = 222; n <= 386; n += 30) {
      const q = fromGrid(e, n); if (![[0, 0], [5, 5], [-5, 5], [5, -5], [-5, -5]].every(([de, dn]) => pointInPoly(fromGrid(e + de, n + dn), OFFICE))) continue;
      st.box(q[0], q[1], Y_BASE, 1.2, 70, 1.2, ANG_E, sk); for (let f = 1; f <= 5; f++) { beam(q, fromGrid(e + 30, n), f * 14 - 1.2); beam(q, fromGrid(e, n + 30), f * 14 - 1.2); }
    }
    // A crane on the site each season, its place an assumption: 2015 a dark crawler crane's boom (16953356151.jpg), 2016 a
    // red truck crane by the park wall (28696202281.jpg).
    {
      const [e, n, yaw, Lb, pitch, bodyK] = year >= 2016 ? [-246, 40, Math.PI * 0.62, 70, 1.05, 0xb3261f] : [-330, 120, Math.PI * 0.8, 100, 1.25, 0x5b5d60];
      const q = fromGrid(e, n), ang = ANG_N + yaw, cr = B('gallagher', 'plain'), ck = K(bodyK);
      cr.box(q[0], q[1], Y_BASE + 1.5, 30, 4, 8.5, ANG_N, K(0x3a3b3d)); cr.box(q[0] + GN[0] * 13, q[1] + GN[1] * 13, Y_BASE + 2, 6, 7, 8.5, ANG_N, ck); cr.box(q[0], q[1], 5.5, 10, 4, 7, ang, ck);
      const bm = new THREE.BoxGeometry(Lb, 1.8, 1.8); bm.translate(Lb / 2, 0, 0); bm.rotateZ(pitch); bm.rotateY(ang); bm.translate(q[0], 8.5, -q[1]); cr.add(bm, year >= 2016 ? ck : K(0x1d1e20));
    }
  } else {
    // the floor, the beds, the pylon, the stage and the masts (plazaGround.ts)
    { const L = streetWallLength(), heads = plazaGround({ year, B: B as Parameters<typeof plazaGround>[0]['B'], at: fromGrid, grid: toGrid, tri: TRI, rim: gwRim, pier: k => bayLine(k) / 56 * L, base: Y_BASE, flat: Y_FLAT, put: q => { if (q) put(q); }, clumps, plate: (p, nrm, y0, w, h, m) => plate('gallagher', p, nrm, y0, w, h, m, false), pylon: gwPylonMat }), gl = lampGlows(heads, 0xfff0dc, 8); if (gl) g.add(gl); } // that the masts are lit at night is an assumption
    gallagherOffice({ year, B: B as Parameters<typeof gallagherOffice>[0]['B'], at: fromGrid, plate: (c, nrm, y0, w, h, key) => plate('gallagher', c, nrm, y0, w, h, officeSign(key), false), green: zGreen,
      trees: ps => { for (const m of treeMeshes('round', ps, 'gallagher', season(game.date))) put(m); } });
    // the clocks on the glass tower at Clark and Waveland: white marks and hands on the glass itself (2018), on its plaza and street faces
    for (const k of CLOCKS) { const c = fromGrid(k.c[0], k.c[1]), a = fromGrid(0, 0), d = fromGrid(k.n[0], k.n[1]); plate('gallagher', c, [d[0] - a[0], d[1] - a[1]], k.y - 6.1, 12.2, 12.2, clockMat(), false); }
    // the video board on the plaza face and the "Gallagher" name on the penthouse band (2018, 2022)
    { const { c: bc, nrm } = boardAt(), c = fromGrid(bc[0], bc[1]), nr = fromGrid(nrm[0], nrm[1]), m = new THREE.Mesh(new THREE.PlaneGeometry(48.3, 26), plazaBoardMat(year)), ry = Math.atan2(nr[0], -nr[1]); m.position.set(c[0] + nr[0] * 0.1, 47.8, -(c[1] + nr[1] * 0.1)); m.rotation.y = ry; m.userData.feature = 'gallagher'; g.add(m);
      B('gallagher', 'steel').box(c[0] - nr[0] * 0.75, c[1] - nr[1] * 0.75, 34.2, 49.3, 27.2, 1.4, Math.atan2(nr[0], -nr[1]), K(0x1c1d1f)); }
    // Ernie Banks on the plaza from 2018, facing south, on a dark plinth about 4.6 ft high (42488187655, its camera solved) lettered ERNIE BANKS / "MR. CUB" over a
    // small DEDICATED MARCH 31, 2008 (photograph research/img/p2/gallagher/42488184315.jpg). In 2022 the four players' statues were
    // set in a row on the north side of the plaza (mlb.com, May 20, 2022: Fergie Jenkins's unveiled, beside Banks, Williams and
    // Santo); Ryne Sandberg joined on June 23, 2024. Their places are OpenStreetMap's, west to east: one without a name (Jenkins,
    // as the only one left), Banks, Williams, Santo, Sandberg, put on the north edge of the lawn, where the photograph of
    // September 2024 has Sandberg (research/img/p2/facade-new/2024_west-north-end-sandberg_54288845405.jpg), good to about 6 ft.
    const banks = { lines: ['ERNIE BANKS', '\u201cMR. CUB\u201d'], foot: 'DEDICATED MARCH 31, 2008', ph: 4.3, pw: 4.7, stone: 0x1e1916, ink: '#a9a49a' }; // dark brown granite, thin grey letters
    const stands = (who: Man, e: number, n: number, o: Parameters<typeof statue>[1], to: P2 = [0, -1]) => { const q = fromGrid(e, n), d = fromGrid(to[0], to[1]), z = fromGrid(0, 0), s = statue(who, o); s.position.set(q[0], Y_BASE, -q[1]); s.rotation.y = Math.atan2(d[0] - z[0], -(d[1] - z[1])); put(s); };
    // 2018-21 on a round of pale stone by Clark, looking down the street (42488187655, its camera fitted); on the lawn's north side before 28 Dec 2026
    if (year >= 2018 && year < 2022) stands('banks', BANKS.at[0], BANKS.at[1], banks, BANKS.to);
    if (year >= 2022) {
      const N = 215.2; stands('jenkins', -360, N, { ph: 4.6 }); // the lettering of his plinth is not photographed: left plain
      stands('banks', -345, N, banks); stands('williams', -316, N, { lines: ['\u201cSWEET SWINGING\u201d', 'BILLY WILLIAMS'] }); stands('santo', -301, N, { lines: ['RON SANTO'] });
      // Sandberg's wider plinth: the paragraph between is too small to read, and is not drawn
      if (year >= 2024) stands('sandberg', -286, N, { lines: ['RYNE SANDBERG', '\u201cRYNO\u201d'], foot: 'DEDICATED JUNE 23, 2024', ph: 4.6, pw: 6 });
      // the planter the plinths are set in: grey concrete, about 3 ft high, tall plumed grasses over low flowers, a pale bench along
      // its front (the same photograph, which shows its east end; carried along the row, and back to 2022, by assumption)
      const at = [-360, -345, -316, -301, ...(year >= 2024 ? [-286] : [])], ends = [-368, ...at.flatMap((e, i) => { const h = i === 4 ? 3 : i === 1 ? 1.95 : 2.4; return [e - h, e + h]; }), year >= 2024 ? -278 : -293], wallK = K(0x7d7d7a), pk = B('gallagher', 'plain');
      const grass = plumeMat(), cards: THREE.BufferGeometry[] = [];
      for (let i = 0; i < ends.length; i += 2) {
        const a = ends[i], b = ends[i + 1], w = b - a, q = fromGrid((a + b) / 2, N + 0.4); if (w < 0.5) continue; pk.box(q[0], q[1], Y_BASE, w, 3, 5, ANG_E, wallK); pk.box(q[0], q[1], Y_BASE + 3, w - 0.6, 0.35, 4.2, ANG_E, K(0x4f6137));
        if (w > 8) { const s = fromGrid((a + b) / 2, N - 3); pk.box(s[0], s[1], Y_BASE + 1.35, w - 3, 0.3, 1.5, ANG_E, K(0xbdb8ac)); }
        for (let k = 0, n = Math.round(w * 1.1); k < n; k++) { const h = hash(k * 3.7 + i), c = fromGrid(a + 0.8 + (w - 1.6) * (k + 0.5) / n, N + (hash(k * 5.1 + i) - 0.4) * 3), tall = 2.4 + h * 1.6; for (const r of [0, 1.05, 2.1]) { const p = new THREE.PlaneGeometry(tall * 0.75, tall); p.rotateY(r + h * 3); p.translate(c[0], Y_BASE + 3.2 + tall / 2, -c[1]); cards.push(p); } }
      }
      const m = new THREE.Mesh(mergeGeometries(cards)!, grass); m.castShadow = m.receiveShadow = true; m.userData.feature = 'gallagher'; put(m);
    }
    plazaThings({ year, B: B as Parameters<typeof plazaThings>[0]['B'], at: fromGrid, ground: Y_FLAT, put, ticks: cityTicks });
    // Toyota's container, the DRINKS bars, café tables and the drain along the wall are in plazaWest.ts, placed off the wall itself
  }
  // the Clark/Addison corner lot: pipe yard, then parking, then a restaurant and its lot, then the hotel
  if (year < 1930) flatLayer('pipeYard', DEE, 'dig', () => CT.paving('alleyDirt'), flatUV(64), K(0xc9bfae));
  else if (year <= 2015) { if (year >= 1960) flatLayer('parking', DEE, 'stalls', CT.stallTex, gridUV(54, 60)); else flatLayer('parking', DEE, 'gravel', () => CT.paving('gravel'), flatUV(64), LOT_PALE); lotCars.push(DEE); }
  else if (year <= 2017) flatLayer('hotel', DEE, 'dig', () => CT.paving('alleyDirt'), flatUV(64), K(0xd9c9b0));

  // ------------------------------------------------------------------ vehicles, trees, lamps and poles
  {
    const parkGap = (q: P2) => pointInPoly(q, PARK_BLOCK) ? 0 : nearestEdge(q, PARK_BLOCK);
    const inLots = (q: P2) => pointInPoly(q, TRI) || pointInPoly(q, DEE), inPark = (q: P2, pad = 0) => { const e = toGrid(q); return e[0] > -330 - pad && e[0] < SHEFFIELD_E + pad && e[1] > ADDISON_N - pad && e[1] < 405 + pad; };
    // Between the sidewalk and a gate the ground falls: the run-off laid behind every sidewalk drops 0.62 ft in 13, and the park's
    // apron lies under it at -0.45 (both above). People crossing it stood on the sidewalk's level, 5 in over the paving
    // (seen from near the ground at the marquee, 24 Dec 2026).
    const kerbs = net.pieces.filter(pc => !pc.r.service && pc.inNear && inNear(pc.m, 60) && parkGap(pc.m) < 140);
    const yardY = (q: P2) => { if (!pointInPoly(q, PARK_BLOCK)) return 0; let t = 1e9; for (const pc of kerbs) t = Math.min(t, segDist(q, pc.a, pc.b)[0] - pc.r.hw - pc.r.walk); return t <= 0 ? 0 : Math.max(-0.45, Y_BASE * t / 13); };
    // sellers on the corners (streetVendors.ts), each at the curb of the street it is asked for
    const sellers = streetVendors(g, year, (street, e, n, inland) => {
      const q = fromGrid(e, n); let best: Piece | null = null, bd = 1e9; for (const pc of net.pieces) { if (!street.test(pc.r.name) || pc.r.service) continue; const d = segDist(q, pc.a, pc.b)[0]; if (d < bd) { bd = d; best = pc; } }
      const pc = best!, k = Math.max(0, Math.min(pc.L, (q[0] - pc.a[0]) * pc.t[0] + (q[1] - pc.a[1]) * pc.t[1])), sg = (q[0] - pc.a[0]) * pc.n[0] + (q[1] - pc.a[1]) * pc.n[1] > 0 ? 1 : -1, o = pc.r.hw + 0.6 + inland;
      return { p: [pc.a[0] + pc.t[0] * k + pc.n[0] * sg * o, pc.a[1] + pc.t[1] * k + pc.n[1] * sg * o], out: [pc.n[0] * sg, pc.n[1] * sg], t: pc.t };
    }, fromGrid, LITE);

    // cars: parked at the curb, a few moving, and in the lots
    const share = year < 1918 ? 0.02 : year < 1925 ? 0.07 : year < 1932 ? 0.16 : year < 1946 ? 0.32 : year < 1958 ? 0.5 : 0.72;
    const fl = fleet(year), cols = carColors(year), cars = new Map<string, Place[]>();
    const cams = viewSpots(year); // no car parked right in front of a street view's camera
    // nor across the foreground of the Wrigleyville view, whose camera stands at the kerb and looks along the parked row
    const wv = viewAt('wrigleyville', year)!, wl = Math.hypot(wv.look[0] - wv.pos[0], wv.look[1] - wv.pos[1]);
    const inClark = (u: number, v: number) => { const x = u - wv.pos[0], y = v - wv.pos[1], d = Math.hypot(x, y); return d < 62 && x * (wv.look[0] - wv.pos[0]) + y * (wv.look[1] - wv.pos[1]) > 0.7 * d * wl; };
    const car = (u: number, v: number, ang: number, seed: number) => {
      if (cams.some(q => q.y < 12 && Math.hypot(q.x - u, q.z + v) < 27)) return;
      if (inClark(u, v)) return;
      if (sellers.road.some(q => dist(q, [u, v]) < 17)) return; // the pedicabs' place at the curb
      let pick = hash(seed * 1.31 + 4), style = fl[0][0]; for (const [s, w] of fl) { if (pick < w) { style = s; break; } pick -= w; }
      if (!cars.has(style)) cars.set(style, []); cars.get(style)!.push({ u, v, ang, y: Y_ROAD, color: cols[Math.floor(hash(seed * 2.77 + 1) * cols.length)] });
    };
    let seed = 0;
    for (const r of net.roads) {
      if (r.service) continue; let next = [8, 19];
      for (const pc of net.pieces) {
        if (pc.r !== r || !pc.inNear) continue; const d = dist(pc.m, PARK); if (d > 980) continue;
        const ang = Math.atan2(pc.t[1], pc.t[0]);
        [1, -1].forEach((sg, si) => {
          if (pc.s < next[si]) return; next[si] = pc.s + 21.5; seed++;
          // game day: from 1946 the kerbs round the park are parked solid (1951 aerial, both kerbs of Waveland and Sheffield,
          // research/img/neighborhood/loc_1951_aerial_crop_waveland.jpg and loc_1951_aerial_grogan_full.jpg; held to 2007, an
          // assumption); further out the usual share, half of it past about 300 ft
          // 1914-22: both kerbs of Addison by the park full, the cars facing with the traffic (1914 game-day photograph); cars and
          // carriages at Waveland's kerb (1914 outfield photograph), how many is an assumption
          const want = year < 1923 && d < 560 && /Addison|Waveland/.test(r.name) ? (/Addison/.test(r.name) ? 0.92 : 0.4) : d > 620 ? share * 0.5 : year >= 1946 ? Math.max(share, 0.95) : share;
          // from 2008 the park-side kerbs of Addison and Waveland are kept clear on game days: a TOW ZONE sign and buses at the
          // Addison kerb (2008, research/img/exterior/2008_addison_st_36298981171.jpg); Waveland beside the park with no car at
          // the park-side kerb and people across that half of the street (2009, research/img/1988-2025/Waveland_Avenue_2009.JPG)
          if (year >= 2008 && /Addison|Waveland/.test(r.name) && parkGap([pc.m[0] + pc.n[0] * sg * (r.hw + r.walk / 2), pc.m[1] + pc.n[1] * sg * (r.hw + r.walk / 2)]) < r.walk + 3) return;
          // none at either curb of the blocks narrowed in 2015: Waveland in 2018 (streetwalls/2018_waveland_east_from_lf_gate), both in the 2022 aerial
          if (narrowed(year, pc)) return;
          if (!pc.clear || !pc.open[si] || hash(seed * 7.7) > want) return;
          if (streetcar && /Clark/.test(r.name) && hash(seed) < 0.5) return;
          // parked with the traffic on its side: on the left of the piece (sg 1) facing back along it. The car model's front is
          // its -x end (props.ts carGeo), so the angle given points the tail
          const o = r.hw - (streetcar && /Clark/.test(r.name) ? 3.4 : 3.7); car(pc.m[0] + pc.n[0] * sg * o, pc.m[1] + pc.n[1] * sg * o, ang + (sg > 0 ? 0 : Math.PI), seed);
        });
      }
    }
    for (const lot of lotCars) {
      const gp = lot.map(toGrid), e0 = Math.floor(Math.min(...gp.map(q => q[0])) / 9) * 9, e1 = Math.max(...gp.map(q => q[0])), n0 = Math.floor(Math.min(...gp.map(q => q[1])) / 60) * 60, n1 = Math.max(...gp.map(q => q[1]));
      for (let n = n0; n < n1; n += 60) for (const [dn, flip] of [[9.5, 0], [50.5, 1]]) for (let e = e0 + 4.5; e < e1; e += 9) {
        const c = fromGrid(e, n + dn); seed++;
        if (hash(seed * 3.3) > share * 0.95 || ![[-3, -9], [3, -9], [3, 9], [-3, 9]].every(([de, dnn]) => pointInPoly(fromGrid(e + de, n + dn + dnn), lot))) continue;
        car(c[0], c[1], ANG_N + (flip ? Math.PI : 0), seed);
      }
    }
    // 1930-61: cars beside the park's west wall. To 1957 the places read off the 1951 aerial (grid feet, about 6 ft), noses to the kerb
    // wall; fewer before 1946, an assumption. From 1958 two full rows, after the 1958 aerial (Flickr 14892326362), which shows the whole
    // strip packed on a football Sunday; the rows' spacing is an assumption.
    if (year >= 1930 && year <= 1957) for (const [e, n] of [[-221, 88], [-226, 76], [-229, 57], [-237, 31], [-238, 19], [-238, 8], [-238, -2], [-239, -12], [-239, -22], [-239, -32], [-240, -42], [-240, -52], [-241, -62], [-241, -72], [-256, -45], [-256, -57], [-257, -69], [-217, 216], [-226, 203], [-233, 144], [-221, 134]]) { seed++; if (year < 1946 && hash(seed * 5.7) > share * 1.7) continue; const c = fromGrid(e, n); car(c[0], c[1], -0.58 + (hash(seed * 3.1) - 0.5) * 0.12, seed); }
    else if (year >= 1958 && year <= 1961) for (const [e, n0] of [[-239, -72], [-256, -66]]) for (let n = n0; n < 250; n += 9.6) { seed++; if (hash(seed * 5.7) > 0.93) continue; const c = fromGrid(e, n); car(c[0], c[1], -0.58 + (hash(seed * 3.1) - 0.5) * 0.1, seed); }
    // 1946-57: round the Addison filling station and on the corner of Clark, where the 1951 aerial has them (grid feet, about 6 ft)
    if (year >= 1946 && year <= 1957) for (const [e, n, turn] of [[-66, -309, 0.3], [-92, -326, 0.2], [209, -314, 1.2], [217, -316, 1.2], [266, -318, 1.5], [274, -318, 1.5], [287, -298, 0.1], [297, -311, 1.5], [306, -311, 1.5], [315, -311, 1.5], [324, -311, 1.5], [333, -311, 1.5], [342, -311, 1.5], [187, -380, 1.5], [196, -380, 1.5], [205, -380, 1.5], [214, -380, 1.5], [223, -380, 1.5], [178, -400, 1.5], [187, -401, 1.5], [196, -401, 1.5], [205, -401, 1.5], [214, -401, 1.5], [223, -401, 1.5]]) { seed++; const c = fromGrid(e, n); car(c[0], c[1], ANG_E + turn + (hash(seed * 3.1) - 0.5) * 0.16, seed); }
    // 1914-22: automobiles stand in the strip of nearly 60 ft kept free along Clark and Seminary ("an enormous space also has been
    // set aside for automobiles", 1914 press quoted by SABR); how many, and in what rows, is an assumption
    if (year < 1923) for (const [e, turn] of [[-214, 0], [-186, Math.PI]]) for (let n = -96; n < 340; n += 10.5) { seed++; if (hash(seed * 5.7) < 0.24 + 0.045 * (year - 1914) + (n < 120 ? 0.16 : 0)) { const c = fromGrid(e + 2 * hash(seed), n); car(c[0], c[1], ANG_E + turn + (hash(seed * 3.1) - 0.5) * 0.12, seed); } }
    // and in the open ground on the Addison side, two rows close behind the stand (1914 game-day photograph, early-outside.md 1.1)
    if (year < 1923) for (const [d, turn] of [[118, 0], [135, Math.PI]]) for (let s = 4; s < 262; s += 8.6) { seed++; if (hash(seed * 4.3) > 0.9) continue; const p = wing1(s + hash(seed) * 1.2, d - 2 * hash(seed * 1.9)), c = fromGrid(p[0] + PLATE_GRID[0], p[1] + PLATE_GRID[1]); car(c[0], c[1], ANG_N + TURN1 + turn + (hash(seed * 3.1) - 0.5) * 0.14, seed); }
    const near = (q: Place) => dist([q.u, q.v], PARK), eye = new THREE.Vector3();
    for (const [style, places] of cars) cars.set(style, places.sort((a, b) => near(a) - near(b)).slice(0, LITE ? 260 : 640));
    const seen = parkedCars(g, cars, LITE); cityTicks.push(() => seen(g.worldToLocal(eye.copy(viewer))));

    // people on the streets. A thin scatter all day (tier 0: people about, vendors, latecomers); and the crowd walking to the
    // gates, a fifth of it in each of five groups so that it can build and thin with the clock (walkShare): over the two hours
    // before the first pitch, down to stragglers as it is thrown, and again leaving after the last out. On the park-side walks
    // about one person per 2.5 ft of walk at the busiest, one per 10 ft across the street and within 250 ft, one per 35 ft out to
    // 600 ft; twice that by the corner gates (about one per foot, as the 2007 and 2009 photographs show at the gates); scaled by
    // how full the park is, and halved on a phone.
    //   2 June 2007, Waveland beside the bleachers: families walking in a stream along the park-side walk
    //   (research/img/exterior/2007_waveland_bleachers_070602.jpg). 2009, Waveland beside the park: people on both walks and across
    //   the park-side half of the street, vendors with signs (research/img/1988-2025/Waveland_Avenue_2009.JPG). 2008, Addison at the
    //   park: the walk packed from kerb to wall by the buses (research/img/exterior/2008_addison_st_36298981171.jpg). 1951 aerial, a
    //   game on: the walks nearly empty, every kerb parked (research/img/neighborhood/loc_1951_aerial_crop_waveland.jpg).
    //   The densities are read from the 2007-2009 photographs and held for every year (an assumption before 2007); the clothes
    //   are the stands' own (seating.ts palette). Ballhawks on Waveland are left out: no dated photograph of them has been found.
    {
      const tiers = Array.from({ length: 6 }, () => new Crowd(year)), spots = viewSpots(year), hawkers = sellers.at;
      for (const c of tiers) { c.avoid = spots; c.clear = 14; }
      const full = game.share ?? 0.7, kB = (0.2 + 0.8 * full) * (LITE ? 0.5 : 1), kA = (0.5 + 0.5 * full) * (LITE ? 0.5 : 1);
      const gates = [fromGrid(-205, -180), fromGrid(362, 365)]; // Clark & Addison (the marquee corner), Waveland & Sheffield
      let ph = year * 0.0173;
      const face = (t: P2, j: number) => Math.atan2(t[0], -t[1]) + (hash(j * 3.7) < 0.5 ? Math.PI : 0) + (hash(j * 5.3) - 0.5) * (hash(j * 7.1) < 0.15 ? 3 : 0.35);
      // nobody stands in anybody: 1.6 ft between centres, a little under a shoulder's width (two men in hats stood in one
      // another by a 1945 stall, and shoulders through shoulders at the 1920 wall: tester's pictures, 24 Dec 2026)
      const taken = new Map<number, P2[]>(), cellOf = (q: P2) => Math.floor(q[0] / 2) * 8192 + Math.floor(q[1] / 2);
      const room = (q: P2) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const s of taken.get(cellOf([q[0] + a * 2, q[1] + b * 2])) ?? []) if (dist(s, q) < 1.6) return false; return true; };
      const stood = (q: P2) => { const k = cellOf(q); let l = taken.get(k); if (!l) taken.set(k, l = []); l.push(q); };
      const drop = (pc: Piece, sg: number, n: number, o0: number, o1: number, y: number, tierOf: (j: number) => number) => {
        const r = pc.r, cnt = Math.floor(n) + (hash(ph * 1.37 + n) < n % 1 ? 1 : 0);
        for (let i = 0; i < cnt; i++) {
          ph += 0.7311; let q: P2 | null = null;
          for (let k = 0; k < 4 && !q; k++) { // a place nobody stands in: up to four tries
            const a = (hash(ph * 1.11 + k * 0.417) - 0.5) * pc.L, o = o1 > o0 ? o0 + hash(ph * 2.33 + k * 0.731) * (o1 - o0) : (o0 + o1) / 2;
            const c: P2 = [pc.m[0] + pc.t[0] * a + pc.n[0] * sg * o, pc.m[1] + pc.t[1] * a + pc.n[1] * sg * o]; if (room(c)) q = c;
          }
          if (!q || inOther(net, q, r.name, 1) || pointInPoly(q, PARK_BLOCK) || inLots(q) || hawkers.some(s => dist(s, q) < 9)) continue;
          stood(q); tiers[tierOf(ph)].add(q[0], y + 2.95, -q[1], face(pc.t, ph), ph, true, 0.05);
        }
      };
      for (const pc of net.pieces) {
        const r = pc.r; if (r.service || !pc.inNear) continue;
        const pw = r.green ? Math.min(8, r.walk * 0.42) : 0;
        [1, -1].forEach((sg, si) => {
          if (!pc.open[si]) return;
          // since 2015 the walk by the park lies between the new curb and the new wall
          const out = parkCurb(year, pc, sg), w0 = out != null ? out + 2 : r.hw + 0.6 + pw + 1.4 + boxes(r.name), w1 = out != null ? out + 9.5 : r.hw + r.walk - 1.2;
          const mid = (w0 + w1) / 2, probe: P2 = [pc.m[0] + pc.n[0] * sg * mid, pc.m[1] + pc.n[1] * sg * mid], gap = parkGap(probe);
          const side = gap < (out != null ? 34 : r.walk + 3), gate = gates.some(q => dist(probe, q) < 110) ? 2 : 1;
          // by the park the walk ends at its wall, the property line: keep a foot clear of it
          let top = w1; if (side) while (top > w0 && pointInPoly([pc.m[0] + pc.n[0] * sg * (top + 1.2), pc.m[1] + pc.n[1] * sg * (top + 1.2)], PARK_BLOCK)) top -= 1;
          const perB = side ? 2.5 : gap < 250 ? 10 : gap < 600 ? 35 : 0, perA = side ? 32 : gap < 250 ? 80 : gap < 600 ? 220 : 0;
          // standing and waiting, on the building side of the walk: the walkers (traffic.ts) carry the flow along it
          if (perB) drop(pc, sg, 0.4 * pc.L * gate * kB / perB, w0 + 0.6 * (top - w0), top, 0, j => 1 + Math.floor(hash(j * 9.9) * 5));
          if (perA) drop(pc, sg, pc.L * kA / perA, w0, top, 0, () => 0);
          // 2008 on: the walk-in crowd spills off the walk into the park-side half of Waveland, its kerb kept clear (2009 photograph)
          if (year >= 2008 && side && /Waveland/.test(r.name)) drop(pc, sg, pc.L * kB / 5, out != null ? -7 : 2, (out ?? r.hw) - 1.5, Y_ROAD, j => 1 + Math.floor(hash(j * 9.9) * 5));
        });
      }
      // 1914-22: the crowd waiting in the open ground between those cars and Addison, thickest toward Sheffield (the same
      // photograph); it comes and thins with the rest. How many: about one person to 17 sq ft at a full park, a reading of it
      if (year < 1923) for (let i = 0, n = 270 * kB; i < n; i++) {
        ph += 0.7311; const x = -70 + 345 * Math.pow(hash(ph * 1.7), 0.75), q = fromGrid(x + 66.1, -218 + 13 * hash(ph * 2.9) + 1.57); if (year === 1916 && Math.abs(x - 60) < 14 || hawkers.some(s => dist(s, q) < 7) || !room(q)) continue;
        stood(q);
        const to = fromGrid(x + 66.1 - 10, -160); tiers[1 + Math.floor(hash(ph * 9.9) * 5)].add(q[0], 2.93, -q[1], hash(ph * 5.1) < 0.6 ? Math.atan2(to[0] - q[0], to[1] - q[1]) + (hash(ph * 7.7) - 0.5) : hash(ph * 3.3) * 6.28, ph, true, 0.05);
      }
      // Gallagher Way on a game day (plaza.ts)
      for (const p of plazaPeople(year, full, LITE)) {
        const q = fromGrid(p.at[0], p.at[1]), o = fromGrid(0, 0), d = fromGrid(p.to[0], p.to[1]); ph += 0.7311; if (!room(q) || hawkers.some(s => dist(s, q) < 7)) continue; stood(q);
        tiers[p.stays ? 0 : 1 + Math.floor(hash(ph * 9.9) * 5)].add(q[0], p.seat ? Y_FLAT + p.seat + 0.42 : Y_FLAT + 2.95, -q[1], Math.atan2(d[0] - o[0], -(d[1] - o[1])), ph, !p.seat, p.k < 0.9 ? 0 : 0.22, p.k);
      }
      const walkers: THREE.Object3D[] = [];
      tiers.forEach((c, k) => { const grp = new THREE.Group(); grp.name = 'walkers'; grp.userData.walk = k - 1; c.flush(grp, 'streets'); g.add(grp); walkers.push(grp); });
      g.userData.walkers = walkers; g.userData.game = { start: game.start ?? 800, dur: game.dur ?? gameLength(year) };
    }
    g.userData.tick = (t: number, dt: number) => { for (const f of cityTicks) f(t, dt); };

    // ---- moving traffic and people on foot (traffic.ts) ----------------------------------------------------------------
    // Streets joined end to end by name and cut to the modelled area. Streetcars on Clark to September 1957 (FEATURES.streetcar),
    // the Clark bus after; the Addison bus from 1930. Cars in the era's shapes and colours (props.ts fleet, carColors). How
    // many and how fast are assumptions: about one car every 20 s each way on the main streets since the 1960s, far fewer before;
    // streetcars every 4 minutes, buses every 7, on a game day.
    {
      const bus = year < 1976 ? 'busGreen' : year < 2000 ? 'busWhite' : 'busModern';
      const byName = new Map<string, Road[]>(); for (const r of net.roads) if (!r.service) { if (!byName.has(r.name)) byName.set(r.name, []); byName.get(r.name)!.push(r); }
      const streetsIn: StreetIn[] = [];
      /** A north-south line moved east by `by` between two grid norths, the change made within the crossings. */
      const shifted = (p: P2[], by: number, n0: number, n1: number): P2[] => {
        const o: P2[] = []; p.forEach((a, i) => { const b = p[i + 1], k = b ? Math.max(1, Math.round(dist(a, b) / 6)) : 1; for (let j = 0; j < k; j++) { const f = j / k, g = toGrid(b ? [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f] : a), s = THREE.MathUtils.smoothstep; o.push(fromGrid(g[0] + by * s(g[1], n0 - 20, n0 + 20) * (1 - s(g[1], n1 - 18, n1 + 18)), g[1])); } });
        return o;
      };
      for (const [name, rs] of byName) for (const line of joinLines(rs.map(r => r.p))) for (const part of clipLine(line, toGrid, [NEAR.e0 + 6, NEAR.n0 + 6, NEAR.e1 - 6, NEAR.n1 - 6])) {
        const r = rs[0], pw = r.green ? Math.min(8, r.walk * 0.42) : 0;
        streetsIn.push({ name, p: part, hw: r.hw, w0: r.hw + 0.6 + pw + 1.4 + boxes(name), w1: r.hw + r.walk - 1.2, main: r.main,
          // since 2015 the cars on Sheffield keep to what is left of the roadway by the park, and people to the new walks
          lane: year >= 2015 && /Sheffield/.test(name) ? shifted(part, (CURB15[0] + SHEFFIELD_E + 20) / 2 - SHEFFIELD_E, ADDISON_N, 405)
            // a street that ends at Waveland opposite the new curb: its cars leave the model 12 ft short of the middle, clear of the walk
            : year >= 2015 && part.some(q => { const [e, n] = toGrid(q); return Math.abs(n - 405) < 4 && e > W15 && e < SHEFFIELD_E - 40; }) && !/Waveland/.test(name) ? part.map(q => { const [e, n] = toGrid(q); return n < 417 ? fromGrid(e, 417) : q; }) : undefined,
          walk: year < 2015 ? undefined : q => { const [e, n] = toGrid(q); return e > SHEFFIELD_E || n > 405 ? null : /Sheffield/.test(name) && n > ADDISON_N ? SHEFFIELD_E - CURB15[0] + 5.8 : /Waveland/.test(name) && e > W15 ? 405 - curb15N(e) + 5.4 : null; },
          curb: year < 2015 ? undefined : q => { const [e, n] = toGrid(q); return /Sheffield/.test(name) ? (e < SHEFFIELD_E && n > ADDISON_N && n < 405 ? SHEFFIELD_E - CURB15[0] : null) : /Waveland/.test(name) && n < 405 && e > W15 && e < SHEFFIELD_E ? 405 - curb15N(e) : null; } });
      }
      const era = year < 1920 ? 0.1 : year < 1930 ? 0.25 : year < 1946 ? 0.4 : year < 1960 ? 0.7 : 1;
      const shared = new Map<string, THREE.BufferGeometry[]>();
      const vehMake = (kind: string, len: number) => () => {
        let gs = shared.get(kind + len);
        if (!gs) { const a = new GB(); a.box(0, 0, 1, len, 9.6, 8.6, 0, WHITE, CT.VEH_UV); const b = new GB(); b.box(0, 0, 0, len - 8, 1.6, 7.6, 0, K(0x151515)); gs = [a.build(), b.build()]; shared.set(kind + len, gs); }
        const o = new THREE.Group(); const body = new THREE.Mesh(gs[0], CT.vehicleMat(kind)), fr = new THREE.Mesh(gs[1], CT.mat('steel')); body.castShadow = true; o.add(body, fr);
        o.traverse(m => { m.userData.feature = /car/.test(kind) ? 'streetcar' : 'streets'; m.raycast = () => {}; }); return o;
      };
      const transitSpecs: TransitSpec[] = [];
      if (streetcar) transitSpecs.push({ street: /Clark/, stopsAt: /Addison|Waveland|Cornelia/, offset: 5.2, headway: 240, first: 20, len: 46, wid: 8.6, dwell: 20, make: vehMake(year < 1947 ? 'carRed' : 'carGreen', 46), tram: true });
      else transitSpecs.push({ street: /Clark/, stopsAt: /Addison|Waveland|Cornelia/, offset: 0, headway: 420, first: 40, len: 40, wid: 8.6, dwell: 15, make: vehMake(bus, 40), tram: false });
      if (year >= 1930) transitSpecs.push({ street: /Addison/, stopsAt: /Clark|Sheffield/, offset: 0, headway: 420, first: 200, len: year < 1958 ? 33 : 40, wid: 8.6, dwell: 15, make: vehMake(year < 1958 ? 'busGreen' : bus, year < 1958 ? 33 : 40), tram: false });
      const fl = fleet(year), game0 = game.start ?? 800, dur = game.dur ?? gameLength(year);
      // the ways in: the place on the sidewalk, then the path from there through the gate (arrival.ts)
      const e2 = (x: number, y: number) => fromGrid(x + PLATE_GRID[0], y + PLATE_GRID[1]), mainIn = walkFor(year).gateway;
      const ways: P2[][] = year < 1923 ? [[fromGrid(-205, -180), ...mainIn], [e2(336, -98), e2(323, -98.6), e2(312, -72)], ...(year === 1914 ? [[e2(336, 162), e2(323.4, 162)]] : [])] : [[fromGrid(-205, -180), ...mainIn], [year >= 2015 ? fromGrid(374, 377) : fromGrid(362, 365)]];
      const traffic = buildTraffic(g, {
        year, lite: LITE, seed: year * 7 + 3, streets: streetsIn,
        rate: st => /Waveland/.test(st.name) ? (year >= 2008 ? 0 : 0.02 * era) : st.main ? 0.05 * era : 0.006 * era,
        // lights where two main streets cross from 1930, and at Clark and Waveland from 2018. They are drawn only where a photograph
        // shows them (below: Clark and Addison from 2000, Clark and Waveland from 2018); elsewhere they are not drawn but kept, as
        // the corner would otherwise jam on a game day. The 1930 start is an assumption; before it the crossings are taken in
        // turn, as at an all-way stop, and side streets always stop for the main one (assumptions)
        signal: (a, b) => (year >= 1930 && a.main && b.main) || (year >= 2018 && [a.name, b.name].some(n => /Clark/.test(n)) && [a.name, b.name].some(n => /Waveland/.test(n))),
        // with streetcars on Clark the cars keep between the 8 ft 7 in cars on the track (5.2 ft out) and the parked cars at the
        // kerb, which stand a little closer to it there (below)
        carLane: st => (/Clark/.test(st.name) && streetcar ? 13.3 : Math.max(5, st.hw - 14)),
        speed: st => (st.main ? 40 : 30) * (year < 1930 ? 0.75 : 1),
        cars: fl.map(([style, w]) => ({ style, len: CAR_LEN[style], wid: 6.4, weight: w })), colors: carColors(year),
        transit: transitSpecs,
        gates: ways.map(q => q[0]), inside: ways.map(q => q.slice(1)), ground: yardY, station: fromGrid(596, -226),
        also: sellers.also,
        flow: min => ({ k: walkShare(min, game0, dur), arriving: min < game0 + 20 }),
        share: game.share ?? 0.7, trainsIn: (a, b) => trainArrivals(a, b), people: LITE ? 450 : 1400,
      });
      cityTicks.push(t => traffic.tick(t, (g.userData.clock as number | undefined) ?? game0));
      g.userData.sim = traffic.sim;
    }

    // street trees: saplings in 1914, tall elms by mid-century, thinned by Dutch elm disease in the 1970s, replanted since
    const tScale = year < 1920 ? 0.42 : year < 1932 ? 0.7 : year < 1968 ? 1.08 : year < 1992 ? 0.72 : year < 2008 ? 0.88 : 1;
    const tDens = year < 1920 ? 0.55 : year < 1968 ? 0.85 : year < 1992 ? 0.45 : 0.8, vase = year < 1975;
    const trees: Place[] = [], tk = [0xffffff, 0xe6f0d8, 0xd8e8c8, 0xf2f2e0, 0xcfe0c0];
    const tree = (q: P2, sd: number, s = 1) => !clarkBare(q) && treesAt.push(q) && trees.push({ u: q[0], v: q[1], ang: sd * 2.4, s: tScale * s * (0.75 + 0.5 * hash(sd * 1.9)), y: -0.3, color: tk[Math.floor(hash(sd * 4.1) * tk.length)] });
    let ts = 0;
    for (const r of net.roads) {
      if (r.service) continue; const next = [10, 24];
      for (const pc of net.pieces) {
        if (pc.r !== r || !pc.inNear || !inNear(pc.m, -10)) continue;
        [1, -1].forEach((sg, si) => {
          if (pc.s < next[si]) return; next[si] = pc.s + (r.green ? 33 : 48); ts++;
          const q: P2 = [pc.m[0] + pc.n[0] * sg * (r.hw + 4.4), pc.m[1] + pc.n[1] * sg * (r.hw + 4.4)];
          if (!pc.open[si] || hash(ts * 5.1) > tDens * (r.green ? 1 : year >= 1995 ? 0.6 : 0.12) || inPark(q) || inLots(q) || inOther(net, q, r.name, 16)) return;
          if (year >= 1990) { const e = toGrid(q); if (e[1] > 415 && e[1] < 445 && e[0] > -235 && e[0] < 45) return; } // no trees before the rooftop buildings (2008 photograph)
          if (year >= 2006 && /Sheffield/.test(r.name)) { const e = toGrid(q); if (e[0] > 402 && e[1] > -80 && e[1] < 50) return; } // none on the far kerb before 3617-3625 (first-base-grandstand-2012.jpg, June 2022 aerial; held from the clubs' building in 2006)
          if (year >= 2018 && /Addison/.test(r.name)) { const e = toGrid(q); if (e[1] < -254 && e[0] > -194 && e[0] < 130) return; } // none on the south side near Clark (June 2022 aerial; held from 2018)
          if (year >= 2015) { const e = toGrid(q); if ((/Sheffield/.test(r.name) && e[0] > 402 && e[1] > 50 && e[1] < 335) || (/Waveland/.test(r.name) && e[1] > 405 && e[0] > -240 && e[0] < 200) || (/Kenmore/.test(r.name) && e[1] < 600 && e[1] > 420)) return; } // those are known22, below
          if (/Clark/.test(r.name)) { const e = toGrid(q); if (e[1] > -125 && e[1] < 370 && e[0] > clarkE(e[1])) return; if (year >= 2018 && e[1] > -200 && e[1] < 260) return; if (year >= 1985 && e[1] < -200 && e[1] > -420) return; } // none on the park's side of Clark (c.2002, 2007; lamps, planters and the trees in the brick beds only in 42488187655 and 43344242442, 2018, and 2024_west-curve-looking-north_8465), before the hotel (43344242442, and all along it in the June 2022 aerial) or south of Addison (2010, 2018)
          // the kerbs facing the outfield, 1932-67: thin trees topping out at the 2nd storey, one per ~50 ft (1951 aerial, c.1954 postcard)
          const eg = toGrid(q), facing = year >= 1932 && year < 1968 && ((eg[1] > 385 && eg[1] < 478 && eg[0] > -240 && eg[0] < 475) || (eg[0] > 392 && eg[0] < 478 && eg[1] > -262 && eg[1] < 478));
          if (facing && hash(ts * 3.7) > 0.42) return;
          tree(q, ts, facing ? 0.56 : 1);
        });
      }
    }
    // May 1970 (cubs-reds-1970.jpg): a full tree on the kerb before 3627, its top at 51 ft, a thinner one before the vacant side of 3621-25,
    // and crowns behind the roofs north of 3639. Kept for 1968-79, an assumption
    const known70: [number, number, number][] = year >= 1968 && year < 1980 ? [[440, 57, 51], [440, 1, 39], [540, 192, 50], [541, 213, 52], [538, 235, 50]] : [];
    // Street trees by the fitted camera of the June 2022 aerial (aerial-from-center-field-2022.jpg): grid feet and crown radius, good to about 6 ft;
    // a purple-leaved plum among them. Held from 2015 to 2025, an assumption
    if (year >= 2015) for (const [e, n, r, plum] of [[433, 80, 27], [436, 150, 11, 1], [433, 220, 18], [441, 256, 17], [425, 257, 12], [440, 310, 23], [434, -118, 15], [449, 312, 7], [141, 421, 18], [102, 430, 11], [-122, 417, 17], [57, 475, 26], [58, 532, 13], [22, 520, 13]]) { const q = fromGrid(e, n); treesAt.push(q); trees.push({ u: q[0], v: q[1], ang: n, s: r / 14.5, sy: 0.68 + 0.022 * r, y: -0.3, color: plum ? 0x7a4a58 : tk[1] }); }
    // four young trees in square pits in the open ground on Addison (1951 aerial, by the fitted camera); held 1946-57, an assumption
    if (year >= 1946 && year <= 1957) for (const [e, n] of [[199, -207], [235, -194], [270, -181], [283, -170]]) { const q = fromGrid(e, n); treesAt.push(q); trees.push({ u: q[0], v: q[1], ang: n, s: 0.42, y: -0.3, color: tk[1] }); B('streets', 'plain').box(q[0], q[1], -0.44, 5, 0.06, 5, ANG_E, K(0x4a4036)); }
    for (const [e, n, top] of known70) { const q = fromGrid(e, n); treesAt.push(q); trees.push({ u: q[0], v: q[1], ang: n, s: top / 40, y: -0.3, color: tk[1] }); }
    // two trees at the kerb by the lawn on Addison (October 1929 photograph, addisonLawn.ts)
    if (year >= LAWN_FROM && year <= LAWN_TO) LAWN_TREES.forEach(([q, size], i) => { treesAt.push(q); trees.push({ u: q[0], v: q[1], ang: i * 2.1, s: size, y: -0.05, color: tk[1] }); });
    // back-yard trees
    const cents = data.buildings.map(b => cen(b.p));
    for (let i = 0; i < 260; i++) {
      const q = fromGrid(NEAR.e0 + hash(i * 1.37) * (NEAR.e1 - NEAR.e0), NEAR.n0 + hash(i * 2.91 + 3) * (NEAR.n1 - NEAR.n0));
      if (hash(i * 7.3) > tDens * 0.9 || inPark(q, 45) || inLots(q) || nearest(net, q).d < 46 || nearest(net, q, undefined, true).d < 14 || cents.some(c => dist(c, q) < 30)) continue;
      const e = toGrid(q); if (e[0] > 545 && e[0] < 645) continue; // under the 'L'
      if (data.buildings.some(b => pointInPoly(q, b.p))) continue;
      tree(q, i + 900, 0.85);
    }
    // Narrow upright trees in the brick beds on the Clark edge: about 19 ft in the 2018 photograph (43344242442), 29 ft in the June 2022 aerial;
    // the growth between and after, and that they stood in 2017, are assumptions. Places in plazaGround.ts.
    if (year >= 2017) { const cols = COLUMNS.map(([e, n], i): Place => { const q = fromGrid(e, n); return { u: q[0], v: q[1], ang: i * 1.9, s: (year < 2022 ? 0.5 + 0.07 * Math.max(0, year - 2018) : 0.78 + 0.02 * (year - 2022)) * (0.93 + 0.14 * hash(n * 2.7)) * (i ? i === 1 ? 1.08 : 1 : 1.18), y: 2.9, color: tk[1] }; }); for (const m of treeMeshes('column', cols, 'gallagher', { ...season(game.date), wind: year === 2018 ? 0.4 : 0.1 })) put(m); }
    // three small trees on the office's roof terrace, behind the rail (2018 photograph; held after)
    if (year >= 2018) for (const [e, n, s] of [[-372, 293, 0.24], [-326, 294, 0.32], [-316, 296, 0.2]]) { const q = fromGrid(e, n); trees.push({ u: q[0], v: q[1], ang: e, s, y: 72, color: tk[2] }); }
    for (const m of treeMeshes(vase ? 'elm' : 'round', trees, 'streets', season(game.date))) put(m);

    // street lamps and line poles
    const lamps = new Map<LampKind, Place[]>(), poles: Place[] = [], globes = year >= 2005 && year <= 2017;
    // Black posts with one white globe along the park's kerb at Clark and Addison, about 50 ft apart: seen on 17 December 2005
    // (research/img/realism-new/flickr473079285.jpg), in 2007 (2007_clark_addison_overall_highsm64239.jpg, two on Clark and four on
    // Addison, placed where their bearings cross the kerb), June 2014 (flickr14688144454.jpg) and on 27 October 2016
    // (Wrigley_Field_at_dusk). None is drawn before 2005, 2017 is held, and how far they ran north on Clark and east on Addison is
    // an assumption. Until 27 Dec 2026 tall davits stood here, which the photographs show only on the far sides.
    if (globes) {
      const at: P2[] = []; for (let n = -208.3; n < -100; n += 43.5) at.push(fromGrid(clarkE(n) + 30.7, n)); for (let e = -149; e < SHEFFIELD_E - 34; e += 47) at.push(fromGrid(e, -227.5));
      lamps.set('globe', at.map(q => ({ u: q[0], v: q[1], ang: 0 })));
    }
    for (const r of net.roads) {
      const next = [20, r.service ? 1e9 : 75];
      for (const pc of net.pieces) {
        if (pc.r !== r || !pc.inNear || !inNear(pc.m, -10)) continue;
        [1, -1].forEach((sg, si) => {
          if (pc.s < next[si]) return;
          const o = r.service ? 6.3 : r.hw + 2.3, q: P2 = [pc.m[0] + pc.n[0] * sg * o, pc.m[1] + pc.n[1] * sg * o], ang = Math.atan2(-pc.n[1] * sg, -pc.n[0] * sg);
          if (r.service) { next[si] = pc.s + 115; if (!inOther(net, q, r.name, 20) && !inPark(q, 10) && !inLots(q)) poles.push({ u: q[0], v: q[1], ang, y: -0.6 }); return; }
          next[si] = pc.s + (r.main ? 105 : 150);
          if (!pc.open[si] || (inPark(q) && r.green)) return;
          // Clark and Addison from 2007: davit poles, then scroll-arm lamps between bare davits from 2018 (props.ts lampGeo). The 2011-15
          // colour holds the 2010 green, and 2017 the 2016 black, both assumptions; before 2007 the cobra heads are held.
          const ca = /Clark|Addison/.test(r.name), gq = toGrid(q);
          if (globes && ca && gq[1] > -240 && gq[1] < (/Clark/.test(r.name) ? -95 : -220) && gq[0] > clarkE(gq[1]) && gq[0] < SHEFFIELD_E - 20) return; // the globe posts' stretch
          if (year >= LAWN_FROM && year <= LAWN_TO && /Addison/.test(r.name) && gq[1] > -240 && gq[1] < -215 && gq[0] > 125 && gq[0] < 345) return; // no lamp on the kerb by the lawn in October 1929, only wooden poles (addisonLawn.ts)
          if (year >= 2018 && (besideHotel(r.name, gq) || (/Addison/.test(r.name) && gq[0] > -194 && gq[0] < 150))) return; // measured, below
          const kind: LampKind = year < 1956 ? 'post' : ca && year >= 2018 ? 'scroll' : ca && year >= 2016 ? 'davitB' : ca && year >= 2007 ? 'davitG' : year >= 2008 && r.main ? 'acorn' : year < 2000 ? 'cobraRod' : 'cobra';
          if (!lamps.has(kind)) lamps.set(kind, []); lamps.get(kind)!.push({ u: q[0], v: q[1], ang });
          if (kind === 'acorn' || kind === 'scroll') { const k2: LampKind = kind === 'scroll' ? 'davitN' : 'cobra', q2: P2 = [q[0] + pc.t[0] * 52, q[1] + pc.t[1] * 52]; if (!inOther(net, q2, r.name, 6)) { if (!lamps.has(k2)) lamps.set(k2, []); lamps.get(k2)!.push({ u: q2[0], v: q2[1], ang }); } }
          if (year < 1936 && r.green) { const q3: P2 = [q[0] + pc.t[0] * 60, q[1] + pc.t[1] * 60]; if (!inOther(net, q3, r.name, 8)) poles.push({ u: q3[0], v: q3[1], ang, y: 0 }); }
        });
      }
    }
    // Beside the plaza and the hotel the scroll-arm lamps are where the June 2022 aerial has them, about 95 ft apart on the plaza's side and 88 on
    // the hotel's, with nothing between them; two of them agree with 2018 (43344242442). From the fourth of each row north, and the first of
    // the plaza's, the spacing is carried on by assumption.
    if (year >= 2018) {
      const list = lamps.get('scroll') ?? []; lamps.set('scroll', list);
      for (const [side, at] of [[-1, [[-245, -122], [-285.8, -35], [-334.5, 41.6], [-381.5, 126], [-428, 211], [-475, 296]]], [1, [[-296.7, -140], [-335, -62], [-377.9, 16.4], [-421, 93], [-464, 170], [-507, 247]]]] as [number, P2[]][]) for (const [e, n] of at) { const q = fromGrid(e, n), a = fromGrid(0, 0), b = fromGrid(0.8692 * side, 0.4945 * side); list.push({ u: q[0], v: q[1], ang: Math.atan2(b[1] - a[1], b[0] - a[0]) }); }
    }
    // On Addison beside the park the same aerial has one on the north sidewalk and two on the south, nothing between; east of e 150 they are generic
    if (year >= 2018) for (const [e, n, to] of [[-62, -226, -1], [50.7, -268, 1], [125.8, -269.5, 1]]) { const q = fromGrid(e, n), a = fromGrid(0, 0), b = fromGrid(0, to); lamps.get('scroll')!.push({ u: q[0], v: q[1], ang: Math.atan2(b[1] - a[1], b[0] - a[0]) }); }
    if (year >= 2018) put(lampBanners(lamps.get('scroll') ?? [], year));
    for (const [kind, places] of lamps) put(instances(lampGeo(kind), CT.mat('props'), places, 'streets'));
    // terracotta planters on the Clark curb about every 24 ft, from the marquee corner to Waveland (45819183211, summer 2018 by
    // the pylon it shows; 2019 research/img/p2/facade-new/2019_marquee-corner-from-clark_47996783347.jpg; 2022; 2024): on the
    // sidewalk just behind the curb, and none where a lamp stands. They stood in the gutter, in the parked cars, until 26 Dec 2026.
    if (year >= 2018) {
      // a box on a wider foot with a rolled lip, about 5 by 2.7 ft and 2.8 ft high (2019), gold flowers in 2018, red ones after
      // From 2024 (public/photos/west-facade-gallagher-way-2024.jpg, along Gallagher Way) they stand some 11 ft apart, browner, with
      // sunk panels and tall fountain grass over small-leaved green; that they also changed south of the plaza is an assumption.
      const now = year >= 2024, pk = B('gallagher', 'plain'), CA = ANG_E + Math.atan(0.569), posts = [...lamps.values()].flat(), clay = K(now ? 0x8e6656 : 0xa9674a), dark = K(now ? 0x7a5648 : 0xa9674a), wv: P2 = [Math.cos(CA), Math.sin(CA)];
      for (let n = -212; n <= 340; n += now ? 11 : 21) {
        const q = fromGrid(clarkE(n) + 28.9, n); if (posts.some(p => dist([p.u, p.v], q) < 4.6) || treesAt.some(t => dist(t, q) < 4.2) || (now && hash(n * 0.77) < 0.14)) continue;
        pk.box(q[0], q[1], Y_BASE, 2.7, 0.75, 5, CA, clay); pk.box(q[0], q[1], Y_BASE + 0.75, 2.4, 1.8, 4.7, CA, dark); pk.box(q[0], q[1], Y_BASE + 2.5, 2.8, 0.32, 5.1, CA, clay); pk.box(q[0], q[1], Y_BASE + 2.82, 2.3, 0.08, 4.6, CA, K(0x3b3f26));
        if (now) for (const t of [-2.2, 0, 2.2]) pk.box(q[0] - wv[1] * t, q[1] + wv[0] * t, Y_BASE + 0.75, 2.52, 1.78, 0.36, CA, clay); // the panels' frames
        for (let i = 0; i < 8; i++) { const h = hash(n * 3.1 + i * 7.7), t = -1.8 + (i % 4) * 1.2 + (h - 0.5) * 0.3, x = i < 4 ? -0.55 : 0.55, tall = now && (i === 1 || i === 2 || i === 6); clumps.push({ u: q[0] - wv[1] * t + wv[0] * x * (tall ? 0.4 : 1), v: q[1] + wv[0] * t + wv[1] * x * (tall ? 0.4 : 1), y: Y_BASE + 2.8, kind: tall ? PLANT.fountain : now ? PLANT.mixed : year === 2018 ? PLANT.gold : PLANT.red, w: tall ? 3.4 + h : 1.7 + h * 0.4, h: tall ? 2.6 + h * 0.8 : 0.95 + h * 0.4, rot: h * 6 }); }
      }
    }
    if (clumps.length) { const m = new THREE.Mesh(plantCards(clumps), plantMat(canvasMat('bedPlants12', ...PLANT_SHEET, drawPlants, 0, true) as THREE.MeshStandardMaterial)); m.receiveShadow = true; m.userData.feature = 'gallagher'; put(m); }
    { // the lamps' glow after dark
      // Their colour: plain bulbs, then mercury vapour (blue-white, 1950s-60s), orange sodium from the 1970s (Chicago Public Library,
      // "Streetlights: photos from the archives") until the city's white LEDs, begun in September 2017 (City of Chicago press release).
      // The years here are 1976 and 2018; when these blocks were changed is not known. The acorn lanterns of 2008 on are held white: an assumption.
      const byColor = new Map<number, THREE.Vector3[]>(), up = new THREE.Vector3(0, 1, 0);
      const hue = (k: LampKind) => k === 'acorn' || k === 'globe' ? 0xfff0dc : year < 1956 ? 0xffdca8 : year < 1976 ? 0xd4e8e2 : year < 2018 ? 0xffa856 : 0xfff0dc;
      for (const [kind, places] of lamps) for (const p of places) { let heads = byColor.get(hue(kind)); if (!heads) byColor.set(hue(kind), heads = []); heads.push(new THREE.Vector3(LAMP_HEAD[kind][0], LAMP_HEAD[kind][1], 0).applyAxisAngle(up, p.ang).add(new THREE.Vector3(p.u, p.y ?? 0, -p.v))); }
      for (const [color, heads] of byColor) { const gl = lampGlows(heads, color, 9); if (gl) g.add(gl); }
    }
    if (year >= LAWN_FROM && year <= LAWN_TO) { put(addisonLawn()); for (const q of LAWN_POLES) poles.push({ u: q[0], v: q[1], ang: Math.PI / 2, y: 0 }); }
    put(instances(poleGeo('utility'), CT.mat('props'), poles, 'streets')); put(instances(poleGeo('trolley'), CT.mat('props'), spanPoles, 'streetcar'));

    // Traffic signals. Clark and Addison: a pole at each corner with a mast arm over the far side of the crossing for the
    // traffic coming the other way, two heads on the arm and heads on the pole, black heads with back plates (2006 research/img/
    // p2/clark/169916610.jpg; 2010 research/img/p2/gallagher/4515957620.jpg, the south-west pole with its arm over Clark and a
    // green ADDISON sign; 2014 research/img/p2/clark/13719418594.jpg for the heads). The arm there is short, some 10 ft, a head at its tip and one by the pole, and the
    // pole slim (2007_clark_addison_overall_highsm64239.jpg); it reached half across the street and hid the marquee until 27 Dec 2026. Poles dark Chicago green to 2014, black from
    // 2015 (research/catalog/clark.md, street by era). Drawn from 2000, the start of the era the green poles belong to: the first
    // photograph is 2006 and nothing earlier shows the corner's signals, so earlier years have none. Clark and Waveland from
    // 2018, black, with a green Waveland / 3700 N sign over Clark (research/img/p2/clark/42488124325.jpg), held to 2025. Clark's
    // heads show green, the cross street's red. The ADDISON sign is drawn from 2005: W ADDISON ST over 3600 N on
    // a plate about 3 ft wide at the top of the pole (17 December 2005, flickr473079285.jpg; there again in October 2016). The lamps change with the street simulation's cycle (traffic.ts light): green 30 s,
    // amber 3.5 s, 2 s all red, each way in turn; the timings are assumptions. Without the simulation Clark shows green.
    {
      const legsAt = (X: P2) => {
        const out: { t: P2; r: Road }[] = [];
        for (const r of net.roads) if (!r.service) r.p.forEach((q, i) => {
          if (dist(q, X) > 2) return;
          for (const dI of [-1, 1]) {
            let j = i + dI; while (r.p[j] && dist(r.p[j], X) < 20) j += dI; const o = r.p[j]; if (!o) continue;
            const L = dist(o, X), t: P2 = [(o[0] - X[0]) / L, (o[1] - X[1]) / L];
            if (!out.some(l => l.t[0] * t[0] + l.t[1] * t[1] > 0.98)) out.push({ t, r });
          }
        });
        return out;
      };
      const pl = B('streets', 'plain'), headK = K(0x121314);
      const lens = [K(0x3a1512), K(0x3a2c10), K(0x0f2e1c)], on = [K(0xff3a22), K(0xffb020), K(0x3dffa0)];
      const cyl = (u: number, v: number, y0: number, hh: number, r0: number, r1: number, k: THREE.Color) => { const c = new THREE.CylinderGeometry(r1, r0, hh, 10); c.translate(u, y0 + hh / 2, -v); pl.add(c, k); };
      /** Lit lamps, one mesh per crossing, street faced and lamp (0 red, 1 amber, 2 green), shown by the light's state. */
      const lamps = new Map<string, GB>(), centres: P2[] = [];
      /** A three-lamp head, its lenses facing f (toward the traffic on `street`), bottom at y0: with a back plate, or the smaller bare one
       *  on the poles at Clark and Addison with the walk signal under it (2007 photograph: head about 1 by 3 ft, the hand's box 2 ft down). */
      const head = (p: P2, y0: number, f: P2, street: string, xi: number, bare = false) => {
        const ang = Math.atan2(f[0], -f[1]), z = bare ? 0.82 : 1, face = (k: number, y: number, w: number, d: THREE.Color, l: THREE.Color) => {
          const q: P2 = [p[0] + f[0] * 0.5 * z, p[1] + f[1] * 0.5 * z], key = xi + '|' + street + '|' + k;
          pl.box(q[0], q[1], y, w, w, 0.12, ang, d);
          if (!lamps.has(key)) lamps.set(key, new GB());
          lamps.get(key)!.box(q[0] + f[0] * 0.04, q[1] + f[1] * 0.04, y, w, w, 0.12, ang, l);
        };
        pl.box(p[0], p[1], y0, 1.15 * z, 3.7 * z, 0.95 * z, ang, headK); if (!bare) pl.box(p[0] - f[0] * 0.55, p[1] - f[1] * 0.55, y0 - 0.45, 2.1, 4.6, 0.08, ang, headK);
        for (let k = 0; k < 3; k++) face(k, y0 + (2.72 - k * 1.2) * z, 0.78 * z, lens[k], on[k]);
        if (bare) { pl.box(p[0], p[1], y0 - 2.1, 1.4, 1.75, 0.7, ang, headK); for (let k = 0; k < 3; k++) face(k, y0 - 1.6, 0.7, K(0x2a1d18), K(k === 2 ? 0xf2f4f6 : 0xff5a22)); }
      };
      const signals = (Xg: P2, poleK: THREE.Color, sign: (A: { t: P2; r: Road }) => string[] | null, corner: boolean) => {
        const xi = centres.length; centres.push(fromGrid(Xg[0], Xg[1]));
        const X = fromGrid(Xg[0], Xg[1]), legs = legsAt(X); if (legs.length < 3) return;
        const best = (w: P2) => legs.reduce((b, l) => l.t[0] * w[0] + l.t[1] * w[1] > b.t[0] * w[0] + b.t[1] * w[1] ? l : b);
        for (const A of legs) {
          const d: P2 = [-A.t[0], -A.t[1]], O = best(d), R = best([d[1], -d[0]]);
          if (O === R || O === A || R === A || O.t[0] * d[0] + O.t[1] * d[1] < 0.7) continue;
          const s = Math.abs(O.t[0] * R.t[1] - O.t[1] * R.t[0]) || 1, Q: P2 = [X[0] + (O.t[0] * (R.r.hw + 3) + R.t[0] * (O.r.hw + 3)) / s, X[1] + (O.t[1] * (R.r.hw + 3) + R.t[1] * (O.r.hw + 3)) / s];
          // Clark and Addison is measured on the 2007 photograph: the park corner's pole, 18.7 ft high, stands a little north of where the
          // kerbs would meet, its arm reaches 27 ft over Clark with heads at 24 and 8 ft and their lower edge 15.4 ft up. That camera
          // looks across the north-west corner and shows no mast on it; none is drawn there to 2015, an assumption for the other years.
          if (corner && year <= 2015 && dist(Q, [-257.1, -208.1]) < 12) continue;
          const P: P2 = corner && dist(Q, [-196.2, -206.1]) < 12 ? [-196.2, -206.1] : Q, a: P2 = [-R.t[0], -R.t[1]], L = corner ? 27 : (O.r.hw * 1.4 + 3) / s;
          cyl(P[0], P[1], 0, 1.6, 0.62, 0.5, poleK); cyl(P[0], P[1], 0, corner ? 18.7 : 17.6, 0.36, 0.2, poleK);
          const ac: P2 = [P[0] + a[0] * L / 2, P[1] + a[1] * L / 2]; pl.box(ac[0], ac[1], 16.7, L, 0.26, 0.26, Math.atan2(a[1], a[0]), poleK);
          for (const k of corner ? [24, 8.2] : [L - 1.2, L * 0.55]) head([P[0] + a[0] * k, P[1] + a[1] * k], corner ? 15.4 : 13.6, A.t, A.r.name, xi);
          head([P[0] + A.t[0] * 0.95, P[1] + A.t[1] * 0.95], corner ? 11.2 : 8.8, A.t, A.r.name, xi, corner);
          head([P[0] + R.t[0] * 0.95, P[1] + R.t[1] * 0.95], corner ? 11.2 : 8.8, R.t, R.r.name, xi, corner);
          const words = sign(A); if (!words) continue;
          const sc: P2 = [P[0] + a[0] * (corner ? 0.4 : L * 0.3), P[1] + a[1] * (corner ? 0.4 : L * 0.3)], th = Math.atan2(A.t[0], -A.t[1]);
          const [pw, ph, py] = corner ? [3, 1.5, 18.1] : [6.4, 1.6, 16.3], m = canvasMat('streetName2' + words.join('|'), corner ? 256 : 384, corner ? 128 : 96, (c, w, h) => {
            c.fillStyle = '#0d6b3c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f4f4f0'; c.lineWidth = 4; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#ffffff'; c.textBaseline = 'middle';
            if (corner) { c.textAlign = 'center'; c.font = '700 34px "Arial Narrow", Arial, sans-serif'; c.fillText(words[0], w / 2, h * 0.36, w - 30); c.font = '700 28px "Arial Narrow", Arial, sans-serif'; c.fillText(words[1], w / 2, h * 0.7); return; }
            c.font = '700 54px Arial, Helvetica, sans-serif'; c.textAlign = words.length > 1 ? 'left' : 'center'; c.fillText(words[0], words.length > 1 ? 22 : w / 2, h / 2 + 2, w * 0.62);
            if (words[1]) { c.font = '700 28px Arial, Helvetica, sans-serif'; c.textAlign = 'right'; c.fillText(words[1], w - 20, h / 2 + 2); }
          });
          for (const [sg, mm] of [[1, m], [-1, flatMat(0x0d6b3c)]] as const) {
            const pm = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), mm); pm.position.set(sc[0] + A.t[0] * (corner ? 0.36 + 0.03 * sg : 0.3 * sg), py, -(sc[1] + A.t[1] * (corner ? 0.36 + 0.03 * sg : 0.3 * sg))); pm.rotation.y = th + (sg < 0 ? Math.PI : 0); pm.userData.feature = 'streets'; g.add(pm);
          }
        }
      };
      const fromSouth = (A: { t: P2 }) => toGrid(A.t)[1] < -0.5; // the leg south of the crossing, whose traffic comes north
      if (year >= 2000) signals([-194, -254], K(year >= 2015 ? 0x17191b : 0x1a2521), A => year >= 2005 && /Clark/.test(A.r.name) && !fromSouth(A) ? ['W ADDISON ST', '3600 N'] : null, true);
      if (year >= 2018) signals([-572, 407], K(0x17191b), A => /Clark/.test(A.r.name) && fromSouth(A) ? ['Waveland', '3700 N'] : null, false);
      const sim = g.userData.sim as Traffic['sim'] | undefined, shown: { m: THREE.Mesh; k: number; ix: Traffic['sim']['ixs'][number] | undefined; name: string }[] = [];
      for (const [key, gb] of lamps) {
        const [xi, name, k] = key.split('|'), m = new THREE.Mesh(gb.build(), litLensMat()); m.userData.feature = 'streets'; m.raycast = () => {}; g.add(m);
        const ix = sim?.ixs.find(x => x.sig && dist(x.c, centres[+xi]) < 40 && (x.a.name === name || x.b.name === name));
        shown.push({ m, k: +k, ix, name }); m.visible = (+k === 2) === /Clark/.test(name);
      }
      if (sim && shown.length) cityTicks.push(() => {
        for (const q of shown) if (q.ix) { const [st] = sim.light(q.ix, q.ix.a.name === q.name ? q.ix.a : q.ix.b, sim.t); q.m.visible = 'RYG'.indexOf(st) === q.k; }
      });

      // The park's corner of the crossing in 2005-15, from the 2007 photograph (2007_clark_addison_overall_highsm64239.jpg) with the
      // nights and days of December 2005 and 2006 agreeing: a cream frame on two legs, about 10 by 2.4 by 1 ft, with a green arched
      // panel saying gate F and a notice board between the legs, turned halfway between the two streets; a red hydrant with a yellow
      // band; the bus stop's blue-headed sign; a dark litter bin; two more sign posts, seen only from behind. The frame is gone by
      // June 2014 (flickr14688144454.jpg): 2008-13 is held, and so is the rest from 2008 to 2015. The board's print is drawn as lines.
      if (year >= 2005 && year <= 2015) {
        const plate = (p: P2, y0: number, w: number, hh: number, f: P2, out: number, m: THREE.Material) => { const pm = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), m); pm.position.set(p[0] + f[0] * out, y0 + hh / 2, -(p[1] + f[1] * out)); pm.rotation.y = Math.atan2(f[0], -f[1]); pm.userData.feature = 'streets'; g.add(pm); };
        const neg = (f: P2): P2 => [-f[0], -f[1]];
        if (year <= 2013) {
          const a = 145 * Math.PI / 180, f: P2 = [Math.cos(a), Math.sin(a)], w: P2 = [f[1], -f[0]], wa = Math.atan2(w[1], w[0]), G0: P2 = [-191.4, -196.4], cream = K(0xe9e6da);
          for (const sg of [-1, 1]) pl.box(G0[0] + w[0] * 0.93 * sg, G0[1] + w[1] * 0.93 * sg, 0, 0.54, 7.4, 1, wa, cream);
          const sh = new THREE.Shape(); sh.moveTo(-1.2, 0); sh.lineTo(1.2, 0); sh.lineTo(1.2, 2.15); sh.quadraticCurveTo(1.17, 2.32, 1, 2.38); sh.quadraticCurveTo(0, 2.86, -1, 2.38); sh.quadraticCurveTo(-1.17, 2.32, -1.2, 2.15); sh.closePath();
          const top = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false, curveSegments: 8 }); top.translate(0, 7.35, -0.5); top.rotateY(Math.atan2(f[0], -f[1])); top.translate(G0[0], 0, -G0[1]); pl.add(top, cream);
          const gate = canvasMat('gateFpylon', 224, 264, (c, cw, ch) => {
            c.clearRect(0, 0, cw, ch); c.fillStyle = '#1c4f48'; c.beginPath(); c.moveTo(0, ch); c.lineTo(0, 46); c.quadraticCurveTo(cw / 2, -34, cw, 46); c.lineTo(cw, ch); c.closePath(); c.fill();
            c.fillStyle = '#f0ead2'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = '700 58px "Gill Sans", "Trebuchet MS", Arial, sans-serif'; c.fillText('gate', cw / 2, 88); c.font = '700 168px "Gill Sans", "Trebuchet MS", Arial, sans-serif'; c.fillText('F', cw / 2, 228);
          }, 0, true), board = canvasMat('gateFboard', 128, 256, (c, cw, ch) => {
            c.fillStyle = '#5b6468'; c.fillRect(0, 0, cw, ch); c.fillStyle = '#c9cdc8'; c.fillRect(8, 8, cw - 16, ch * 0.5); c.strokeStyle = '#3c7a5c'; c.lineWidth = 9; c.beginPath(); c.moveTo(74, 30); c.lineTo(74, 86); c.quadraticCurveTo(80, 116, 112, 112); c.stroke();
            c.fillStyle = '#7f8789'; for (let i = 0; i < 6; i++) c.fillRect(14, 24 + i * 17, 34 + (i % 3) * 7, 4); c.fillStyle = '#b98a5e'; c.fillRect(12, ch * 0.57, 40, 30); c.fillStyle = '#c9cdc8'; c.fillRect(60, ch * 0.56, 58, ch * 0.38); c.fillRect(12, ch * 0.73, 40, ch * 0.21);
          });
          pl.box(G0[0], G0[1], 2, 1.36, 3.15, 0.3, wa, K(0x4c5557));
          for (const q of [f, neg(f)]) { plate(G0, 7.5, 2.12, 2.45, q, 0.52, gate); plate(G0, 2.08, 1.3, 3, q, 0.165, board); }
        }
        const HY: P2 = [-189.3, -213.9], red = K(0xb0202c);
        cyl(HY[0], HY[1], 0, 0.2, 0.48, 0.48, red); cyl(HY[0], HY[1], 0.2, 1.35, 0.36, 0.34, red); cyl(HY[0], HY[1], 1.4, 0.16, 0.44, 0.44, K(0xd8b52a)); cyl(HY[0], HY[1], 1.55, 0.45, 0.4, 0.14, red); cyl(HY[0], HY[1], 2, 0.16, 0.1, 0.1, red); pl.box(HY[0], HY[1], 0.95, 1.1, 0.32, 0.32, 0.6, red);
        const bin: P2 = fromGrid(-126, -226.5); cyl(bin[0], bin[1], 0, 3, 0.78, 1, K(0x343c3a)); cyl(bin[0], bin[1], 2.9, 0.14, 1.08, 1.08, K(0x2a302f)); cyl(bin[0], bin[1], 2.95, 0.12, 0.9, 0.9, K(0x101211));
        // the bus sign faces the traffic coming east along Addison
        const west: P2 = [-GE[0], -GE[1]], BS: P2 = fromGrid(-162, -227.5); cyl(BS[0], BS[1], 0, 9.6, 0.09, 0.09, K(0x5b6163));
        const bus = canvasMat('busStop05', 128, 156, (c, cw, ch) => { c.fillStyle = '#eceeeb'; c.fillRect(0, 0, cw, ch); c.fillStyle = '#1f4f9c'; c.fillRect(0, 0, cw, ch * 0.3); c.fillStyle = '#dfe6f0'; c.fillRect(18, 16, 62, 7); c.fillStyle = '#9aa0a2'; for (let i = 0; i < 5; i++) c.fillRect(16, ch * 0.4 + i * 17, 60 + (i % 2) * 26, 6); });
        plate(BS, 7.4, 1.75, 2.1, west, 0.12, bus); plate(BS, 7.4, 1.75, 2.1, neg(west), -0.1, flatMat(0xb9bdbc));
        for (const [e, w, h, y1] of [[-140, 1.6, 1.9, 9.7], [-120, 2.6, 1.7, 10.4]]) { const q = fromGrid(e, -227.5); cyl(q[0], q[1], 0, y1, 0.08, 0.08, K(0x6b7173)); plate(q, y1 - h, w, h, west, 0.1, flatMat(0xa3a8a8)); plate(q, y1 - h, w, h, neg(west), -0.12 + 0.2, flatMat(0xe8e9e4)); }
      }

      // The south-east corner of Clark and Addison in 2010 (research/img/p2/clark/4515963344.jpg, looking south from Sports
      // World's door): at the kerb a black post with a round foot and a white sign, TURNING TRAFFIC MUST YIELD TO PEDESTRIANS,
      // and beyond it a grey pole with the CTA stop sign for the 22 Clark bus (the cta mark, 22 / Clark; its small print is not
      // legible and is drawn as grey lines). Both face north. Held to 2025.
      if (year >= 2010) {
        const X = fromGrid(-194, -254), S = legsAt(X).find(l => /Clark/.test(l.r.name) && toGrid(l.t)[1] < 0);
        if (S) {
          let nE: P2 = [S.t[1], -S.t[0]]; if (toGrid(nE)[0] < 0) nE = [-nE[0], -nE[1]];
          const at = (k: number): P2 => [X[0] + S.t[0] * k + nE[0] * (S.r.hw + 1.8), X[1] + S.t[1] * k + nE[1] * (S.r.hw + 1.8)], f: P2 = [-S.t[0], -S.t[1]], th = Math.atan2(f[0], -f[1]);
          const panel = (p: P2, y0: number, w: number, hh: number, m: THREE.Material) => {
            for (const [sg, mm] of [[1, m], [-1, flatMat(0xc9cbc8)]] as const) { const pm = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), mm); pm.position.set(p[0] + f[0] * 0.16 * sg, y0 + hh / 2, -(p[1] + f[1] * 0.16 * sg)); pm.rotation.y = th + (sg < 0 ? Math.PI : 0); pm.userData.feature = 'streets'; g.add(pm); }
          };
          const y = at(34), cta = at(42);
          cyl(y[0], y[1], 0, 0.25, 0.75, 0.7, K(0x151515)); cyl(y[0], y[1], 0, 10.2, 0.13, 0.13, K(0x151515));
          panel(y, 7.4, 2.1, 2.7, canvasMat('yieldPeds', 168, 216, (c, w, h) => {
            c.fillStyle = '#f6f6f2'; c.fillRect(0, 0, w, h); c.strokeStyle = '#111'; c.lineWidth = 5; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle';
            ([['TURNING', 22, 34], ['TRAFFIC', 22, 66], ['MUST', 34, 104], ['YIELD TO', 22, 142], ['PEDESTRIANS', 20, 176]] as const).forEach(([t, s, yy]) => { c.font = `700 ${s}px Arial, Helvetica, sans-serif`; c.fillText(t, w / 2, yy, w - 24); });
          }));
          cyl(cta[0], cta[1], 0, 10.6, 0.17, 0.17, K(0x8d9294));
          panel(cta, 7.6, 1.5, 2.4, canvasMat('cta22', 120, 192, (c, w, h) => {
            c.fillStyle = '#f7f7f4'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d5fae'; c.fillRect(8, 8, 40, 30); c.fillRect(0, h - 14, w, 14);
            c.fillStyle = '#ffffff'; c.font = '700 18px Arial, Helvetica, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('cta', 28, 24);
            c.fillStyle = '#111111'; c.textAlign = 'left'; c.font = '700 30px Arial, Helvetica, sans-serif'; c.fillText('22', 10, 62); c.font = '700 22px Arial, Helvetica, sans-serif'; c.fillText('Clark', 10, 90);
            c.fillStyle = '#9a9c9a'; for (let k = 0; k < 6; k++) c.fillRect(10, 112 + k * 10, k % 2 ? 70 : 96, 4);
          }));
        }
      }
    }
  }

  for (const b of buckets.values()) if (!b.gb.empty) add(b.feat, b.gb.build(), b.m, b.cast);
  return g;
}

const wireMat = new THREE.LineBasicMaterial({ color: 0x1c1c1c, transparent: true, opacity: 0.7 });
/** Unlit vertex-coloured material for the lamps of traffic signals that are on. */
let litLens: THREE.Material | null = null;
const litLensMat = () => litLens ??= new THREE.MeshBasicMaterial({ vertexColors: true });
/** A plain one-colour material, shared by colour. */
const flatMats0 = new Map<number, THREE.Material>();
const flatMat = (hex: number) => { let m = flatMats0.get(hex); if (!m) flatMats0.set(hex, m = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.85 })); return m; };
const canvasMats = registerCache(new Map<string, THREE.Material>());
function canvasMat(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, glow = 0, alpha = false): THREE.Material {
  let m = canvasMats.get(key); if (m) { renew((m as THREE.MeshStandardMaterial).map, draw); return m; }
  const t = painted(w, h, draw); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, transparent: alpha, alphaTest: alpha ? 0.4 : 0, ...(glow ? { emissive: 0xffffff, emissiveMap: t, emissiveIntensity: glow } : {}) });
  if (glow) nightGlow(m as THREE.MeshStandardMaterial, glow, glow * 2, 'emissiveIntensity', 'street');
  canvasMats.set(key, m); return m;
}
/** The tower clock: white dot markers and hands on dark glass, no numerals (2018 photograph). */
/** A clump of tall ornamental grass, green blades under straw-coloured plumes (the plaza's planters, September 2024). */
const plumeMat = () => Object.assign(canvasMat('plumes', 192, 256, (c, w, h) => {
  c.clearRect(0, 0, w, h); c.lineCap = 'round';
  for (let i = 0; i < 70; i++) { const x = w * (0.5 + (hash(i * 3.1) - 0.5) * 0.34), l = hash(i * 7.7), dx = (hash(i * 5.3) - 0.5) * w * 0.8, top = h * (0.34 + l * 0.3); c.strokeStyle = ['#5d7a35', '#6f8b42', '#4c662c', '#8b9350'][i % 4]; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, h); c.quadraticCurveTo(x + dx * 0.15, h * 0.6, x + dx, top); c.stroke(); }
  for (let i = 0; i < 20; i++) { const x = w * (0.5 + (hash(i * 9.1) - 0.5) * 0.3), dx = (hash(i * 2.3) - 0.5) * w * 0.52, top = h * (0.03 + hash(i * 4.9) * 0.16); c.strokeStyle = '#a59a62'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, h); c.quadraticCurveTo(x + dx * 0.2, h * 0.5, x + dx, top + h * 0.1); c.stroke(); c.strokeStyle = i % 2 ? '#cdb583' : '#bfa470'; c.lineWidth = 6.5; c.beginPath(); c.moveTo(x + dx * 0.93, top + h * 0.17); c.lineTo(x + dx, top); c.stroke(); }
}, 0, true), { side: THREE.DoubleSide, transparent: false, roughness: 1 });
const clockMat = () => canvasMat('clock2', 256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#ffffff'; const R = w * 5 / 12.2; // twelve white dots 5 ft from the middle, two thick hands (2018, when it read 10:37)
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; c.beginPath(); c.arc(w / 2 + Math.cos(a) * R, h / 2 + Math.sin(a) * R, 10, 0, 7); c.fill(); }
  c.strokeStyle = '#ffffff'; c.lineCap = 'round'; for (const [turn, l, t] of [[10.617 / 12, 0.55, 13], [37 / 60, 0.8, 11]]) { const a = turn * 2 * Math.PI; c.lineWidth = t; c.beginPath(); c.moveTo(w / 2, h / 2); c.lineTo(w / 2 + Math.sin(a) * R * l, h / 2 - Math.cos(a) * R * l); c.stroke(); } }, 0.6, true);
/** Gallagher's letters are a heavy slab serif. */
const SLAB = 'Rockwell, "Rockwell Nova", "Roboto Slab", Georgia, serif';
/** Sets a slab-serif line w wide, whatever the font turns out to be; its height in px, at most `cap`. */
function slab(c: CanvasRenderingContext2D, t: string, x: number, y: number, w: number, cap = 1e3) { c.font = `700 100px ${SLAB}`; const k = Math.min(cap, 100 * w / c.measureText(t).width); c.font = `700 ${k}px ${SLAB}`; c.fillText(t, x, y); return k; }
/** Gallagher's globe: an ellipse 1.64 times as wide as high, a heavy dark "G" filling its left side and foot, its crossbar a slab serif in
 *  the middle, the rest pale blue under white meridians (summer 2018: 42488187655, 43344242442). `flat`: in plain white line, as on the
 *  pylon's glass. `rx`: half its width. */
function gwGlobe(c: CanvasRenderingContext2D, x: number, y: number, rx: number, flat = false) {
  const el = (X: number, Y: number, a: number, b: number) => c.ellipse(X, Y, a, b, 0, 0, 2 * Math.PI);
  c.save(); c.translate(x, y); c.scale(rx, rx / 1.64);
  if (!flat) { const g = c.createLinearGradient(-0.3, 0.9, 0.7, -0.8); g.addColorStop(0, '#2f7fc0'); g.addColorStop(0.55, '#7db9e2'); g.addColorStop(1, '#d6ebf7'); c.fillStyle = g; c.beginPath(); el(0, 0, 1, 1); c.fill(); }
  c.save(); c.beginPath(); el(0, 0, 1, 1); c.clip();
  c.strokeStyle = '#ffffff'; c.lineWidth = flat ? 0.05 : 0.035; for (const k of [0.34, 0.76]) { c.beginPath(); el(0.12, 0, k, 1.02); c.stroke(); } for (const v of [-0.55, -0.02]) { c.beginPath(); c.ellipse(0.1, v - 0.5, 1.3, 0.55, 0, 0.1, Math.PI - 0.1); c.stroke(); }
  if (flat) c.fillStyle = '#ffffff'; else { const g = c.createLinearGradient(-1, -0.4, 0.6, 1); g.addColorStop(0, '#2a4d72'); g.addColorStop(0.4, '#10243c'); g.addColorStop(1, '#0c1a2c'); c.fillStyle = g; }
  c.beginPath(); el(0, 0, 1.01, 1.01); el(0.27, -0.13, 0.76, 0.75); c.fill('evenodd');
  c.fillRect(-0.12, -0.05, 0.86, 0.2); c.fillRect(-0.12, -0.05, 0.1, 0.36); c.fillRect(0.64, -0.05, 0.1, 0.36); c.fillRect(0.18, 0, 0.28, 1); c.restore();
  if (!flat) { c.strokeStyle = '#ffffff'; c.lineWidth = 0.06; c.beginPath(); el(0, 0, 0.97, 0.97); c.stroke(); } c.restore();
}
/** A plain painted sign: centred lines of bold sans-serif on a flat ground. */
const signMat = (key: string, w: number, h: number, bg: string, lines: [string, string, number][]) => canvasMat('gs' + key, w, h, (c, W, H) => {
  c.fillStyle = bg; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle';
  lines.forEach(([t, col, size], i) => { c.fillStyle = col; c.font = `700 ${size}px Arial, Helvetica, sans-serif`; c.fillText(t, W / 2, H * (i + 0.5) / lines.length, W * 0.92); });
});
/** The Gallagher Way pylon on Clark (research/catalog/gallagher.md row 5):
 *   the screen toward the park, 2018: black, the globe, and "Gallagher Way" down it in pale pink
 *     (research/img/p2/facade-new/2018_gallagher-way-pylon-zachary_43344242442.jpg);
 *   street face, 2024: black, "Advocate" up it in light grey over Advocate's cross (2024_west-from-clark_54299887611.jpg);
 *     and between times the Wintrust "CUBS / CHECKING" advertisement of the plaza board, not drawn
 *     (2018_plaza-office-banks-statue_42488187655.jpg); 2024 "CUBS WIN" with the roundel, letters stacked;
 *   the frosted top, every side: the globe outlined in white over "Gallagher / Way". */
const gwPylonMat = (kind: 'plaza' | 'advocate' | 'top' | 'led2024') => canvasMat('gwPy2' + kind, 256, kind === 'top' ? 448 : 1024, (c, w, h) => {
  c.textAlign = 'center'; c.textBaseline = 'middle';
  if (kind === 'top') {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#96b5b1'); g.addColorStop(1, '#6f928c'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    gwGlobe(c, w / 2, h * 0.36, w * 0.15, true); c.fillStyle = '#ffffff'; { const k = slab(c, 'Gallagher', w / 2, h * 0.52, w * 0.79); c.fillText('Way', w / 2, h * 0.52 + k * 1.02); }
  } else if (kind === 'plaza' || kind === 'advocate') {
    c.fillStyle = kind === 'plaza' ? '#23292f' : '#1c1d1f'; c.fillRect(0, 0, w, h);
    if (kind === 'plaza') { gwGlobe(c, w / 2, h * 0.09, w * 0.325); c.save(); c.translate(w / 2, h * 0.53); c.rotate(Math.PI / 2); c.fillStyle = '#ecc3ea'; slab(c, 'Gallagher Way', 0, 0, h * 0.62); c.restore(); }
    else { c.save(); c.translate(w / 2, h * 0.42); c.rotate(-Math.PI / 2); c.fillStyle = '#d3d5d7'; c.font = '600 120px Arial, sans-serif'; c.fillText('Advocate', 0, 0, h * 0.6); c.restore(); c.fillStyle = '#d3d5d7'; c.fillRect(w / 2 - 34, h * 0.85 - 10, 68, 20); c.fillRect(w / 2 - 10, h * 0.85 - 34, 20, 68); }
  } else {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a3a9e'); g.addColorStop(1, '#1f2f86'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    { c.fillStyle = '#ffffff'; c.font = '900 92px "Arial Black", Arial, sans-serif'; [...'CUBS'].forEach((t, i) => c.fillText(t, w / 2, h * (0.07 + i * 0.085))); cubsRoundel(c, w / 2, h * 0.5, w * 0.36); [...'WIN'].forEach((t, i) => c.fillText(t, w / 2, h * (0.67 + i * 0.1))); }
    c.fillStyle = 'rgba(0,0,0,0.16)'; for (let x = 0; x < w; x += 5) c.fillRect(x, 0, 1, h);
  }
}, kind === 'led2024' ? 0.9 : kind === 'plaza' ? 0.5 : 0);
/** "Gallagher Way" in white letters with the globe, on the office's terrace fascia from 2018 (42488187655). */
const gwFasciaMat = () => canvasMat('gwFascia2', 1024, 143, (c, w, h) => {
  c.clearRect(0, 0, w, h); gwGlobe(c, 114, 73, 106); c.fillStyle = '#ffffff'; c.strokeStyle = '#1a2233'; c.lineWidth = 5; c.textAlign = 'left'; c.textBaseline = 'middle';
  slab(c, 'Gallagher Way', 261, h / 2 + 4, 751, 126); c.strokeText('Gallagher Way', 261, h / 2 + 4); c.fillText('Gallagher Way', 261, h / 2 + 4);
}, 0.25, true);
/** The office's signs, as the summer 2018 photograph shows them (42488187655): white letters by the globe on the bronze band over the
 *  terrace and on the box on the roof, the Cubs' emblem in white outline (there in June 2017 too), STARBUCKS over the brick corner,
 *  CUBS STORE in blue at the park end of the shops, Jostens in white script and Budweiser in red neon. The store's stands in the 2022
 *  aerial; the others are held after 2018. */
const officeSign = (key: OfficeSign) => key === 'way' ? gwFasciaMat() : canvasMat('officeSign3-' + key, key === 'roundel' ? 256 : key === 'jostens' || key === 'budweiser' ? 512 : 1024, { gallagher: 196, roundel: 256, starbucks: 144, store: 112, jostens: 180, budweiser: 142 }[key], (c, w, h) => {
  c.clearRect(0, 0, w, h); c.textBaseline = 'middle'; c.textAlign = 'left';
  if (key === 'gallagher') { gwGlobe(c, 156, 98, 147); c.fillStyle = '#ffffff'; for (const [x, y] of [[-2.5, 0], [2.5, 0], [0, -2], [0, 2]]) slab(c, 'Gallagher', 350 + x, h / 2 + 4 + y, 662, 175); }
  else if (key === 'roundel') { c.strokeStyle = '#eef0f0'; c.lineWidth = 14; c.beginPath(); c.arc(128, 128, 118, 0, 7); c.stroke(); c.lineWidth = 26; c.beginPath(); c.arc(128, 128, 78, 0.62, 2 * Math.PI - 0.62); c.stroke(); c.fillStyle = '#eef0f0'; c.textAlign = 'center'; c.font = '900 62px Arial, sans-serif'; c.fillText('UBS', 146, 132, 104); }
  else if (key === 'starbucks') { c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = '700 112px Arial, sans-serif'; c.fillText('STARBUCKS', w / 2, h / 2 + 5, w * 0.65); }
  else if (key === 'store') { cubsRoundel(c, 62, h / 2, 48); c.fillStyle = '#2f63d8'; c.font = '700 92px Arial, sans-serif'; c.fillText('CUBS STORE', 135, h / 2 + 5, w - 150); }
  else { const red = key === 'budweiser'; c.textAlign = 'center'; c.font = `italic 700 ${red ? 118 : 150}px "Brush Script MT", "Snell Roundhand", cursive`; c.fillStyle = red ? '#e8202c' : '#ffffff'; c.fillText(red ? 'Budweiser' : 'Jostens', w / 2, h / 2 + 4, w * 0.92); }
}, key === 'starbucks' ? 0.5 : 0.7, true);
/** The plaza's video board. A screen whose picture changes by the minute, so it shows words only in the years a dated
 *  photograph reads it (research/catalog/facade-new.md section 10):
 *   2017: black, the Toyota emblem, red "TOYOTA", "OFFICIAL VEHICLE OF THE" and a Cubs roundel (June 2017,
 *         research/img/p2/facade-new/2017_plaza-office-videoboard_185029.jpg);
 *   2018: Wintrust "CHEER FOR YOUR TEAM WITH / CUBS / CHECKING", "OPEN AN ACCOUNT / ACROSS THE STREET AT / WINTRUST BANK"
 *         and a debit card (summer 2018, research/img/p2/facade-new/2018_plaza-office-banks-statue_42488187655.jpg).
 *   2022: on the right third the Cubs' emblem, "Community. / Confidence. / Competitive Spirit.", the globe and "Gallagher" on bright
 *         blue, a line under it too small to read; the rest a picture of the park and its crowd whose words run out of the photograph
 *         (Wrigley_Field_NE_(Gallagher_Way_1).jpg), painted here without them.
 *  2018's stands to 2021 and 2022's to 2025: the last ones seen, held. */
const plazaBoardMat = (year: number) => {
  const face = year === 2017 ? 2017 : year < 2022 ? 2018 : 2022;
  return canvasMat('plazaBoard' + face, 768, 444, (c, w, h) => {
    c.textBaseline = 'middle';
    if (face === 2017) {
      c.fillStyle = '#08090b'; c.fillRect(0, 0, w, h);
      // the emblem: three outline ellipses, a wide one round two crossing upright ones
      c.strokeStyle = '#f2f2f2'; c.lineWidth = 9; const ex = w / 2, ey = h * 0.29;
      for (const [rx, ry, dy] of [[78, 50, 0], [28, 50, 0], [58, 18, -26]]) { c.beginPath(); c.ellipse(ex, ey + dy, rx, ry, 0, 0, 7); c.stroke(); }
      c.fillStyle = '#e50b1e'; c.textAlign = 'center'; c.font = '900 60px Arial, sans-serif'; c.fillText('TOYOTA', w / 2, h * 0.55, w * 0.42);
      c.fillStyle = '#f2f2f2'; c.font = '700 34px Arial, sans-serif'; c.fillText('OFFICIAL VEHICLE OF THE', w / 2 - 26, h * 0.76, w * 0.62);
      cubsRoundel(c, w / 2 + w * 0.31 - 8, h * 0.76, 22);
    } else if (face === 2018) {
      // bright blue under two huge pale roundels, the words down the left, a darker band along the foot (42488187655, enlarged)
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2f63bd'); g.addColorStop(0.6, '#3b56ae'); g.addColorStop(1, '#3a4aa2'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(150,185,235,0.22)'; for (const [x, y, r, l] of [[w * 0.42, h * 0.5, 215, 34], [w * 0.42, h * 0.5, 130, 60], [w * 0.98, h * 0.3, 190, 40]]) { c.lineWidth = l; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); }
      c.fillStyle = '#1f3f97'; c.fillRect(0, h * 0.81, w, h * 0.19);
      // the card, tilted, running off the top right corner. Only some of its figures can be read, so its number is left as strokes
      c.save(); c.translate(w * 0.86, h * 0.2); c.rotate(-0.17); c.beginPath(); c.roundRect(-176, -104, 370, 212, 16); c.fillStyle = '#2a5cb4'; c.fill(); c.save(); c.clip(); c.globalAlpha = 0.75; cubsRoundel(c, 50, -4, 92); c.restore(); c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.stroke();
      c.fillStyle = '#ffffff'; c.textAlign = 'left'; c.font = '700 30px Georgia, serif'; c.fillText('WINTRUST', -160, -76, 128); c.fillStyle = '#d99a3a'; c.fillRect(-146, -26, 40, 32); c.fillStyle = '#dfe6f2'; for (let i = 0; i < 16; i++) c.fillRect(-140 + i * 13 + Math.floor(i / 4) * 12, 28, 8, 16); c.fillStyle = '#15171c'; c.fillRect(108, 34, 80, 56); c.fillStyle = '#e0261f'; c.beginPath(); c.arc(134, 58, 18, 0, 7); c.fill(); c.fillStyle = '#ef9a1e'; c.beginPath(); c.arc(158, 58, 18, 0, 7); c.fill(); c.restore();
      const word = (t: string, y: number, px: number, W: number, face: string, k: string) => { c.font = face.replace('$', String(px)); c.fillStyle = k; c.fillText(t, 30, y, W); };
      c.textAlign = 'left'; word('CHEER FOR YOUR TEAM WITH', h * 0.135, 32, w * 0.5, 'italic 700 $px Arial, sans-serif', '#ffffff');
      c.font = '900 162px "Arial Black", Arial, sans-serif'; c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = '#ffffff'; c.strokeText('CUBS', 28, h * 0.345, w * 0.57); c.lineWidth = 7; c.strokeStyle = '#d5142b'; c.strokeText('CUBS', 28, h * 0.345, w * 0.57); c.fillStyle = '#ee1c2e'; c.fillText('CUBS', 28, h * 0.345, w * 0.57);
      word('CHECKING', h * 0.61, 104, w * 0.68, '900 $px "Arial Black", Arial, sans-serif', '#f4dff0');
      word('OPEN AN ACCOUNT', h * 0.87, 26, w * 0.32, '700 $px Arial, sans-serif', '#ffffff'); word('ACROSS THE STREET AT', h * 0.94, 26, w * 0.32, '700 $px Arial, sans-serif', '#ffffff');
      c.font = '400 58px Georgia, serif'; c.fillText('WINTRUST', w * 0.4, h * 0.885, w * 0.3); c.fillRect(w * 0.41, h * 0.95, w * 0.2, 2); c.font = '700 18px Georgia, serif'; c.fillText('BANK', w * 0.63, h * 0.955);
    } else {
      const L = w * 0.635, sky = c.createLinearGradient(0, 0, 0, h * 0.5); sky.addColorStop(0, '#5b8fc6'); sky.addColorStop(1, '#c9d6e2'); c.fillStyle = sky; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(255,255,255,0.16)'; c.beginPath(); c.ellipse(L * hash(i * 1.7), h * (0.12 + 0.2 * hash(i * 2.9)), 50 + 60 * hash(i * 4.1), 12 + 16 * hash(i * 5.3), 0, 0, 7); c.fill(); }
      const poly = (k: string, p: number[]) => { c.fillStyle = k; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i] * L, p[i + 1] * h); c.fill(); };
      poly('#3c4246', [0.2, 0.52, 1, 0.3, 1, 0.37, 0.2, 0.56]); poly('#6d7175', [0.2, 0.56, 1, 0.37, 1, 0.5, 0.2, 0.62]); poly('#2f5b3a', [0, 0.6, 1, 0.5, 1, 0.56, 0, 0.66]); poly('#a77a55', [0, 0.66, 1, 0.56, 1, 0.6, 0, 0.7]); poly('#4a5a4c', [0, 0.7, 1, 0.6, 1, 1, 0, 1]);
      for (let i = 0; i < 420; i++) { const y = Math.sqrt(hash(i * 0.73)), r = 2 + 15 * y * y; c.fillStyle = ['#23408e', '#e8e8e4', '#2b4da0', '#b5303a', '#2a2d33', '#c99a7c'][i % 6]; c.beginPath(); c.arc(L * hash(i * 1.31), h * (0.68 + 0.36 * y), r, 0, 7); c.fill(); }
      const b = c.createLinearGradient(0, 0, 0, h); b.addColorStop(0, '#1583cf'); b.addColorStop(1, '#1488d6'); c.fillStyle = b; c.fillRect(L, 0, w - L, h); const m = (L + w) / 2, W = (w - L) * 0.86;
      cubsRoundel(c, m, h * 0.2, 46); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = '700 27px Arial, sans-serif'; ['Community.', 'Confidence.', 'Competitive Spirit.'].forEach((t, i) => c.fillText(t, m, h * (0.42 + 0.078 * i), W));
      gwGlobe(c, m, h * 0.755, 44); c.fillStyle = '#ffffff'; slab(c, 'Gallagher', m, h * 0.88, W * 0.8, 42);
    }
  }, 0.9);
};

/** Faces of the roof billboards on the Cubby Bear and Sports World (see the dated list where they are placed). Photographic
 *  boards are drawn plain: the photographed words, with the picture reduced to simple shapes. '' is a blank face. */
function billboardMat(face: string): THREE.Material {
  return canvasMat('bbFace2' + face, 768, 224, (c, w, h) => {
    c.textBaseline = 'middle'; c.textAlign = 'left';
    const T = (t: string, x: number, y: number, font: string, col: string, max?: number) => { c.font = font; c.fillStyle = col; c.fillText(t, x, y, max); };
    if (face === 'coors') {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3e6cb2'); g.addColorStop(0.55, '#a9c3e0'); g.addColorStop(1, '#e8eef4'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = '#f4f6f8'; c.beginPath(); c.moveTo(0, h * 0.5); [[0.08, 0.32], [0.16, 0.42], [0.27, 0.12], [0.37, 0.38], [0.47, 0.22], [0.58, 0.4], [0.7, 0.26], [0.8, 0.45], [1, 0.36], [1, 0.55], [0, 0.55]].forEach(([x, y]) => c.lineTo(x * w, y * h)); c.fill();
      c.fillStyle = 'rgba(90,110,140,0.35)'; c.beginPath(); c.moveTo(w * 0.27, h * 0.12); c.lineTo(w * 0.31, h * 0.55); c.lineTo(w * 0.22, h * 0.55); c.fill();
      T('WE HAVE REFRESHMENT', w * 0.05, h * 0.66, '900 44px Arial, sans-serif', '#111', w * 0.66); T('DOWN COLD.', w * 0.24, h * 0.84, '900 44px Arial, sans-serif', '#111');
      const cx = w * 0.8; const cg = c.createLinearGradient(cx - 28, 0, cx + 28, 0); cg.addColorStop(0, '#8d9399'); cg.addColorStop(0.5, '#eef0f2'); cg.addColorStop(1, '#7c838a'); c.fillStyle = cg; c.fillRect(cx - 28, 8, 56, h - 30);
      c.save(); c.translate(cx, h * 0.5); c.rotate(-Math.PI / 2); c.textAlign = 'center'; T('Coors Light', 0, 0, 'italic 800 30px Georgia, serif', '#c8102e'); c.restore();
    } else if (face === 'apple') {
      const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#9a9a98'); g.addColorStop(0.35, '#4a4a4a'); g.addColorStop(1, '#1c1c1c'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(w * 0.06, h * 0.1, w * 0.1, h * 0.6); c.fillRect(w * 0.18, h * 0.1, w * 0.06, h * 0.6);
      c.fillStyle = '#2a2a2a'; c.beginPath(); c.ellipse(w * 0.46, h * 0.38, 26, 30, 0, 0, 7); c.fill(); c.fillRect(w * 0.36, h * 0.5, w * 0.2, h * 0.5);
      c.fillStyle = '#8f9092'; c.fillRect(w * 0.4, h * 0.48, w * 0.12, h * 0.34); c.fillStyle = '#5d5e60'; c.fillRect(w * 0.3, h * 0.82, w * 0.36, 8);
      c.textAlign = 'right'; T('Behind the Mac', w * 0.96, h * 0.16, '600 26px Arial, sans-serif', '#ffffff');
    } else if (face === 'comcast') {
      c.fillStyle = '#121620'; c.fillRect(0, 0, w, h);
      c.save(); c.translate(w * 0.08, h * 0.45); c.rotate(-0.2); c.fillStyle = '#a7adb5'; c.fillRect(-16, -50, 32, 100); c.fillStyle = '#3b4652'; c.fillRect(-11, -40, 22, 30); c.restore();
      T('Keep your phone number.', w * 0.16, h * 0.3, '700 46px Arial, sans-serif', '#ffffff', w * 0.8); T('Just pay less to use it.', w * 0.16, h * 0.58, '700 46px Arial, sans-serif', '#ffffff', w * 0.8);
      T('Comcast Digital Voice® Home Phone Service', w * 0.16, h * 0.86, '600 18px Arial, sans-serif', '#dfe3ea'); c.textAlign = 'right'; T('comcast', w * 0.96, h * 0.86, '700 24px Arial, sans-serif', '#ffffff');
    } else if (face === 'jd') {
      c.fillStyle = '#111111'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#6b3a12'; c.fillRect(w * 0.07, h * 0.3, w * 0.09, h * 0.7); c.fillRect(w * 0.1, h * 0.04, w * 0.03, h * 0.28); c.fillStyle = '#151515'; c.fillRect(w * 0.075, h * 0.48, w * 0.08, h * 0.36); c.strokeStyle = '#e8e6e0'; c.lineWidth = 2; c.strokeRect(w * 0.08, h * 0.5, w * 0.07, h * 0.32);
      T('DRINKING RESPONSIBLY IS A BLACK AND WHITE ISSUE.', w * 0.21, h * 0.7, '700 17px Arial, sans-serif', '#e8e6e0', w * 0.5);
      c.strokeStyle = '#f2f0ea'; c.lineWidth = 5; c.beginPath(); c.arc(w * 0.86, h * 0.5, h * 0.44, 0, 7); c.stroke(); c.textAlign = 'center';
      T('OLD', w * 0.86, h * 0.22, '700 26px Georgia, serif', '#f2f0ea'); T('No.7', w * 0.86, h * 0.5, '700 66px Georgia, serif', '#f2f0ea'); T('BRAND', w * 0.86, h * 0.8, '700 24px Georgia, serif', '#f2f0ea');
    } else if (face === 'xfinity') {
      c.fillStyle = '#0c0c0e'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#b98a6c'; c.beginPath(); c.ellipse(w * 0.16, h * 0.72, w * 0.07, h * 0.34, -0.5, 0, 7); c.fill();
      c.save(); c.translate(w * 0.19, h * 0.45); c.rotate(0.35); c.fillStyle = '#2b2d31'; c.fillRect(-26, -90, 52, 150); c.fillStyle = '#4a4d52'; for (let r = 0; r < 5; r++) for (let k = 0; k < 3; k++) c.fillRect(-18 + k * 14, -70 + r * 22, 8, 8); c.restore();
      c.textAlign = 'center'; T('“Go Cubs”', w * 0.6, h * 0.5, '500 66px Arial, sans-serif', '#ffffff'); c.textAlign = 'right'; T('xfinity', w * 0.95, h * 0.88, '600 20px Arial, sans-serif', '#ffffff');
    } else if (face === 'dark') { // a dark picture with nothing legible (2018, 1031-35 W Addison)
      const g = c.createRadialGradient(w * 0.3, h * 0.45, 10, w * 0.3, h * 0.45, w * 0.6); g.addColorStop(0, '#3a3c40'); g.addColorStop(1, '#101113'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    } else if (face === 'budlight') { // the 2007 pole board: Bud Light beside a Cubs panel, Always Worth It (research/img/p2/clark/957976020.jpg)
      const g = c.createLinearGradient(0, 0, w * 0.45, h); g.addColorStop(0, '#5a1a0c'); g.addColorStop(0.5, '#c4531c'); g.addColorStop(1, '#7a2a10'); c.fillStyle = g; c.fillRect(0, 0, w * 0.42, h);
      c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(w * 0.2, h * 0.42, w * 0.18, h * 0.3, -0.08, 0, 7); c.fill(); c.fillStyle = '#1c3d8f'; c.beginPath(); c.ellipse(w * 0.2, h * 0.42, w * 0.168, h * 0.26, -0.08, 0, 7); c.fill();
      c.textAlign = 'center'; T('BUD', w * 0.2, h * 0.3, '900 52px Arial, sans-serif', '#ffffff'); T('LIGHT', w * 0.2, h * 0.52, '900 52px Arial, sans-serif', '#ffffff'); T('BEER', w * 0.2, h * 0.66, '700 16px Arial, sans-serif', '#ffffff');
      c.fillStyle = '#16306e'; c.fillRect(w * 0.42, 0, w * 0.58, h); c.fillStyle = '#0d1f4c'; c.fillRect(w * 0.42, h * 0.66, w * 0.58, h * 0.34);
      c.fillStyle = '#f2f0ec'; c.fillRect(w * 0.74, h * 0.08, w * 0.2, h * 0.52); c.strokeStyle = '#c8202e'; c.lineWidth = 16; c.beginPath(); c.arc(w * 0.56, h * 0.36, h * 0.2, 0.75, 5.53); c.stroke();
      T('Always Worth It', w * 0.71, h * 0.83, 'italic 700 34px Arial, sans-serif', '#ffffff');
    } else {
      // no photograph of the words: bare weathered panels, as between two posters (an assumption); in white it drew the eye down the whole street
      c.fillStyle = '#80837d'; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const a = hash(i * 3.7), b = hash(i * 8.3); c.fillStyle = `rgba(${a > 0.5 ? '40,42,38' : '190,188,178'},${0.04 + b * 0.08})`; c.fillRect(a * w, 0, 3 + b * 26, h * (0.3 + hash(i * 1.9) * 0.7)); }
      c.fillStyle = 'rgba(20,20,18,0.35)'; for (let x = 0; x < w; x += 96) c.fillRect(x, 0, 2, h); c.fillRect(0, h / 2, w, 2);
    }
  }, 0.2);
}

