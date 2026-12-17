import * as THREE from 'three';
import { P2, dist, hash, pointInPoly, smooth } from './geom';
import { FEATURES } from '../data/features';
import * as CT from './contextTextures';
import { GB, Place, CAR_LEN, carColors, carGeo, carMaterial, fleet, instances, lampGeo, poleGeo, treeMeshes, wagonGeo } from './props';
import { lampGlows } from './daylight';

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
  210328647: 2003, // ~ 1048 W Waveland: frame house in 1951, modern rooftop building by 2008
  210328639: 2005, // 1044 W Waveland, purpose-built rooftop building (1999-2010)
  210328617: 2001, // ~ gabled frame house in the 1978 photograph, cream rooftop building by 2008
  210329869: 2006, 210329839: 2006, // ~ 3617-3621 N Sheffield: a parking lot in the c.2002 orthophoto
  210331426: 2014, // ~ corner of Addison and Sheffield: cream three-storey building in the 2021 photograph, an older one in 2002
  1079724658: 2020, 1019650755: 2020, // ~ large recent blocks west of Clark; the 2002 orthophoto and a c.2010 aerial show small older buildings there
  1002191518: 2012, // ~ stands in what the c.2002 orthophoto shows as an open parking lot
  424621447: 2018, 445947686: 2018, 445947685: 2018, 1265638381: 2023, 210331414: 1900,
};
const SKIP = new Set([1161285297, 210328756]); // mapped as building=no; a surface parking lot mapped as a building
/** Storey counts read from photographs where the map has none, or where the map's count is not what the photographs show. */
const STOREYS: Record<number, number> = { 210329839: 3, 210329869: 3, 31136054: 2, 826048746: 3, 210328599: 1.2, 1058679140: 3, 1058679139: 3, 210329979: 2.4, 210331426: 3, 210329942: 1.7, 210329956: 2.3 };
/** What individual buildings look like in the photographs: face material, roof form. */
const LOOK: Record<number, { style?: Style; face?: 'red' | 'brown' | 'stone' | 'buff'; hip?: boolean }> = {
  826048746: { style: 'flat', face: 'brown' }, // dark-brick double three-flat with twin pediments (1951, 1978, 2008 photographs)
  1058679140: { style: 'flat', face: 'buff' }, 1058679139: { style: 'flat', face: 'buff' }, // light three-storey block, north-west corner of Kenmore (1929, 1951, 1978)
  210329976: { style: 'flat', face: 'brown' }, 210330000: { style: 'flat', face: 'brown' }, // long dark-brick block at Sheffield and Waveland (1914, 1951)
  210329979: { style: 'flat', face: 'brown', hip: true }, // 3701 N Kenmore: brick house with the sloping roof
  210329962: { style: 'flat', face: 'red' }, 210329956: { style: 'frame' }, // white gable-fronted frame house (2010 photograph)
  210329942: { style: 'flat', face: 'brown', hip: true }, // low dark-brick building under a broad hipped roof (2010 photograph)
  210329929: { style: 'flat', face: 'stone' }, 210329920: { style: 'flat', face: 'red' }, 210329877: { style: 'flat', face: 'stone' },
  210329826: { style: 'flat', face: 'stone' }, 210329811: { style: 'shop', face: 'brown' }, 210328599: { style: 'shop', face: 'buff' },
};

type Style = 'flat' | 'shop' | 'frame' | 'plain' | 'ware' | 'inst' | 'glass' | 'nbrick' | 'panel' | 'mid';
interface Lost { feature: string; from: number; to: number; p: P2[]; storeys: number; roof?: 'hip' | 'flat'; color: number; style?: Style; face?: 'red' | 'brown' | 'stone' | 'buff' }
/** Buildings that stood near the park and are gone, or stood before today's replaced them. Footprints of the 1951 buildings are read
 *  from the Grogan aerial (Library of Congress), those of 1965-2014 from the c.2002 USGS orthophoto; both are good to about 15 ft. */
const LOST: Lost[] = [
  { feature: 'seminary', from: 1893, to: 1914, p: [[73, 342], [136, 336], [132, 294], [69, 300]], storeys: 3.5, roof: 'hip', color: 0x8a4a3a, style: 'inst' },
  { feature: 'seminary', from: 1892, to: 1914, p: [[252, 339], [321, 333], [318, 303], [250, 309]], storeys: 2.2, roof: 'hip', color: 0x6e4638, style: 'inst' },
  // 3627, 3631 and 3633 N Sheffield, three-flats demolished 2025-26 (greystone and brick fronts in the 2007 photographs)
  ...([[47, 74, 'stone'], [77, 112, 'red'], [114, 137, 'stone']] as [number, number, 'stone' | 'red'][]).map(([n0, n1, face]): Lost => ({ feature: 'sheffieldFlats', from: 1905, to: 2024, p: G(449, n0, 540, n1), storeys: 3, color: 0x9a5a44, style: 'flat', face })),
  // 3617-3621 N Sheffield before the lot was cleared (a continuous row in the 1951 aerial, a parking lot by 2002)
  { feature: 'blockOld', from: 1905, to: 1995, p: G(445, -43, 540, -13), storeys: 3, color: 0x9a5a44, style: 'flat', face: 'stone' },
  { feature: 'blockOld', from: 1905, to: 1995, p: G(445, -75, 540, -46), storeys: 3, color: 0x9a5a44, style: 'flat', face: 'red' },
  { feature: 'blockOld', from: 1914, to: 2013, p: G(440, -219, 499, -146), storeys: 2, color: 0x8f6b55, style: 'shop', face: 'brown' }, // older corner building at Addison and Sheffield
  // frame houses on Waveland where the rooftop buildings now stand (1951 aerial, 1978 photograph)
  { feature: 'blockOld', from: 1900, to: 1998, p: G(-157, 455, -139, 503), storeys: 1.8, color: 0xd9d2bc, style: 'frame' },
  { feature: 'blockOld', from: 1900, to: 2002, p: G(-132, 458, -115, 504), storeys: 1.8, color: 0xc8c0ae, style: 'frame' },
  { feature: 'frameHouse', from: 1890, to: 2004, p: G(-110, 462, -90, 506), storeys: 1.8, color: 0xc8c0ae, style: 'frame' },
  { feature: 'blockOld', from: 1900, to: 2000, p: G(-34, 458, -15, 498), storeys: 1.8, color: 0xe8e4d8, style: 'frame' },
  // houses west of Seminary on the north side of Waveland (dark gabled roofs in the 1951 aerial; an open lot by 2002)
  ...[[-300, -277], [-338, -316], [-370, -348], [-402, -380]].map(([e0, e1], i): Lost => ({ feature: 'blockOld', from: 1900, to: 1962, p: G(e0, 440, e1, 486 + (i % 2) * 6), storeys: 1.8, color: 0xb7a98c, style: 'frame' })),
  // south side of Addison as the 1951 aerial shows it, west to east
  { feature: 'addisonRow', from: 1914, to: 2015, p: G(-40, -386, 46, -340), storeys: 1.3, roof: 'hip', color: 0x7d5544 }, // gabled building behind the corner shops
  { feature: 'addisonRow', from: 1914, to: 2015, p: G(61, -336, 84, -290), storeys: 1.1, color: 0xa39480, style: 'shop', face: 'buff' },
  { feature: 'addisonRow', from: 1914, to: 2015, p: G(85, -352, 117, -290), storeys: 4, color: 0x8f6b55, style: 'flat', face: 'brown' }, // tall narrow block with a painted sign on its west wall
  { feature: 'addisonRow', from: 1914, to: 2015, p: G(122, -346, 172, -290), storeys: 3, color: 0x8a4f3c, style: 'flat', face: 'red' },
  { feature: 'gasStation', from: 1930, to: 1975, p: G(215, -346, 288, -320), storeys: 1, color: 0x6a6660 }, // service building behind a pump island, seen 1951
  { feature: 'addisonRow', from: 1976, to: 2015, p: G(215, -336, 288, -290), storeys: 1.1, color: 0xa39480, style: 'shop', face: 'red' },
  { feature: 'addisonRow', from: 1914, to: 1929, p: G(215, -336, 288, -290), storeys: 2, color: 0x8f6b55, style: 'shop', face: 'red' },
  { feature: 'addisonRow', from: 1914, to: 2015, p: G(300, -340, 362, -290), storeys: 1.1, color: 0xa39480, style: 'shop', face: 'brown' },
  { feature: 'addisonRow', from: 1923, to: 1980, p: G(-100, -492, 47, -438), storeys: 5.5, color: 0x8b5a46, style: 'ware' }, // storage warehouse set back from the street: seen 1951, gone in a c.2010 aerial (end year not known)
  { feature: 'gasStation', from: 1930, to: 1975, p: G(468, 452, 532, 482), storeys: 1, color: 0xe8e4da }, // Waveland/Sheffield, three service bays, seen 1951
  { feature: 'cornerStand', from: 1933, to: 1940, p: gridRect(470, 288, 26, 30), storeys: 0.8, color: 0xc9c2b0 },
  { feature: 'pipeYard', from: 1890, to: 1929, p: gridRect(-455, -160, 28, 110), storeys: 1, color: 0x77695a },
  { feature: 'pipeYard', from: 1890, to: 1929, p: gridRect(-410, -150, 26, 100), storeys: 1, color: 0x77695a },
  // the triangle and the Clark frontage in the c.2002 orthophoto: a restaurant set square to Clark, a long car wash on Waveland, a small shop
  { feature: 'mcdonalds', from: 1980, to: 2015, p: rotBox(-407, -47, 60, 86, CLARK_BEARING), storeys: 1.2, color: 0xd8d2c4 },
  { feature: 'lotShops', from: 1965, to: 2013, p: G(-455, 316, -321, 351), storeys: 1, color: 0xc7bfae },
  { feature: 'lotShops', from: 1965, to: 2013, p: rotBox(-332, 102, 50, 50, CLARK_BEARING), storeys: 1, color: 0x8f8f8a },
];
/** Open lots that photographs show: [feature, from, to, polygon]. */
const LOTS: [string, number, number, P2[]][] = [
  ['parking', 1963, 2100, G(-431, 428, -250, 540)], // north-west of Seminary and Waveland (c.2002 orthophoto)
  ['parking', 1976, 2100, G(437, 428, 560, 500)], // the former filling station at Waveland and Sheffield
  ['parking', 1996, 2005, G(440, -76, 560, -13)],
  ['parking', 1965, 2100, G(-731, -564, -454, -439)], // surface lot south-west of Clark and Addison (mapped today as a parking lot) // 3617-3621 N Sheffield between demolition and rebuilding
];

/** Year the rooftop grandstand on each mapped roof is first drawn. Only 1050 W Waveland (1999) has a published year;
 *  the rest are spread across 1996-2006, by which time nearly every roof had been rebuilt in steel. */
const STAND_FROM: Record<number, number> = {
  451958286: 1999, 450948749: 1996, 451958287: 2001, 451958285: 2003, 450948750: 2005, 451958288: 2004, 451958289: 2002, 451958290: 2006, 451958291: 2001,
};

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
const cen = (p: P2[]): P2 => p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length] as P2, [0, 0] as P2);
const area = (p: P2[]) => Math.abs(p.reduce((a, q, i) => a + q[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * q[1], 0)) / 2;
/** Clark Street runs diagonally; this is its east curb line as u for a given v. */
const clarkU = (v: number) => -200 - (v + 210) * 0.472;

function classify(b: ContextData['buildings'][0]): string {
  const c = cen(b.p), n = b.name || '';
  if (/Caretaker/.test(n)) return 'caretaker';
  if (/Zachary/.test(n)) return 'hotel';
  if (/Gallagher/.test(n)) return 'gallagher';
  if (/Addison & Clark|DraftKings|Chick-fil-A/.test(n) || b.id === 445947685) return 'newBuild';
  // the triangle between the park and Clark Street was rail yard, then parking, until 2017
  if (c[0] < -228 && c[0] > clarkU(c[1]) - 10 && c[1] > -120 && c[1] < 400) return 'gallagher';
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
/** The ballpark's own block, between the property lines (1894 Sanborn: 588 ft by 593 ft, the south-west corner cut by Clark). */
const PARK_BLOCK: P2[] = [[362, -218], [362, 365], [-226, 365], [-226, -142], [-183, -218]].map(q => fromGrid(q[0], q[1]));

interface Road { name: string; kind: string; p: P2[]; hw: number; walk: number; main: boolean; service: boolean; green: boolean }
interface Piece { r: Road; a: P2; b: P2; t: P2; n: P2; m: P2; L: number; s: number; clear: boolean; inNear: boolean; open: [boolean, boolean] }
interface Net { roads: Road[]; segs: { a: P2; b: P2; r: Road }[]; pieces: Piece[]; nodes: { p: P2; r: Road; t: P2; other: number }[]; bld: Map<string, Ana> }
interface Ana { p: P2[]; face: boolean[]; front: number; rear: number; shop: boolean; area: number; c: P2 }
const nets = new WeakMap<ContextData, Net>();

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
      net.nodes.push({ p: q, r, t: [(o[0] - q[0]) / L, (o[1] - q[1]) / L], other: Math.max(...list.filter(x => x.r.name !== r.name).map(x => x.r.hw + (/Clark/.test(x.r.name) || /Clark/.test(r.name) ? 12 : 0))) });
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
const CHIM = { side: [0, 0.52, 0.12, 0.62], end: [0, 0.52, 0.12, 0.62], roof: [0, 0.52, 0.02, 0.54] };
const WHITE = K(0xffffff);
const signMats = new Map<string, THREE.Material>();

export function buildContext(data: ContextData, year: number): THREE.Group {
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
    const mesh = new THREE.Mesh(geo, m); mesh.userData.feature = feature; mesh.castShadow = cast; mesh.receiveShadow = true; g.add(mesh); return mesh;
  };
  /** Geometry buckets, one mesh per feature and material. */
  const buckets = new Map<string, { gb: GB; feat: string; m: THREE.Material; cast: boolean }>();
  const B = (feat: string, key: string, m?: THREE.Material, cast = true): GB => {
    const k = feat + '|' + key; let b = buckets.get(k);
    if (!b) { b = { gb: new GB(), feat, m: m ?? CT.mat(key as Parameters<typeof CT.mat>[0]), cast }; buckets.set(k, b); }
    return b.gb;
  };
  const put = (o: THREE.Object3D | null) => { if (o) g.add(o); };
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
  const roadMain = year < 1930 ? 'brick' : year < 1960 ? 'old' : year < 1990 ? 'mid' : 'new';
  const roadRes = year < 1930 ? 'macadam' : roadMain, alley = year < 1930 ? 'alleyDirt' : year < 1955 ? 'cinder' : 'alleyConc';
  const gMain = CT.groundMat('rd' + roadMain, () => CT.paving(roadMain), 2, roadMain === 'brick' ? 1.6 : 0.7), gRes = CT.groundMat('rd' + roadRes, () => CT.paving(roadRes as 'old'), 1, 0.7);
  const gAlley = CT.groundMat('al' + alley, () => CT.paving(alley), 1, 0.8), gWalk = CT.groundMat('walk' + (year < 1950), () => CT.sidewalkTex(year < 1950), 0, 0.5);
  const gGrass = CT.groundMat('yard', () => CT.grassTex('yard'), 0, 0.6), gLot = CT.groundMat('lot' + era, () => CT.lotTex(era), 0, 0.6);
  const Y_ROAD = -0.5, Y_BASE = -0.62, Y_FLAT = -0.46;
  {
    B('streets', 'lot', gLot, false).poly(gridBox(NEAR.e0, NEAR.n0, NEAR.e1, NEAR.n1), Y_BASE, WHITE, flatUV(96));
    // the ballpark's own block is paved wherever the park does not cover it
    B('streets', 'apron', CT.groundMat('apron2' + (year < 1930), () => CT.paving(year < 1930 ? 'alleyDirt' : 'alleyConc'), 0, 0.5), false).poly(PARK_BLOCK, -0.45, K(year < 1930 ? 0xd8d0c0 : year >= 2017 ? 0xc79a86 : 0xd0cec8), flatUV(64)); // brick-red walks round the park since the 2010s works
    // the model stops at the edge of the surrounding blocks and stands on a plain base, like a site model
    const base = B('streets', 'plain', undefined, false), bk = K(0x23272c), c4 = gridBox(NEAR.e0 + 0.75, NEAR.n0 + 0.75, NEAR.e1 - 0.75, NEAR.n1 - 0.75); // just inside the cut, so the cut never grazes these faces
    for (let w = 0; w < 4; w++) { const a = c4[w], b = c4[(w + 1) % 4]; base.wall(b, a, -22, Y_BASE, 0, 1, 0, 1, bk); }
  }

  // ------------------------------------------------------------------ streets, sidewalks and markings
  const paint = B('streets', 'paint', undefined, false);
  {
    const rd = (r: Road) => (r.service ? B('streets', 'alley', gAlley, false) : r.main ? B('streets', 'main', gMain, false) : B('streets', 'res', gRes, false));
    for (const s of net.segs) {
      const m: P2 = [(s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2], clark = /Clark/.test(s.r.name);
      if (!clark && !inNear(s.a, 30) && !inNear(s.b, 30) && !inNear(m)) continue;
      const L = dist(s.a, s.b), w = s.r.hw, tx = (s.b[0] - s.a[0]) / L, ty = (s.b[1] - s.a[1]) / L, x = w * 0.5, y = s.r.service ? Y_ROAD - 0.04 : Y_ROAD;
      const a: P2 = [s.a[0] - tx * x, s.a[1] - ty * x], b: P2 = [s.b[0] + tx * x, s.b[1] + ty * x];
      ring(rd(s.r), [[a[0] - ty * w, y, -(a[1] + tx * w)], [b[0] - ty * w, y, -(b[1] + tx * w)], [b[0] + ty * w, y, -(b[1] - tx * w)], [a[0] + ty * w, y, -(a[1] - tx * w)]], WHITE, 64);
    }
    // Seminary Avenue beside the park's west wall, a street until it was vacated in 2014
    if (year <= 2014) B('streets', 'res', gRes, false).poly(gridBox(-306, -150, -226, 372), Y_ROAD, WHITE, flatUV(64));

    const walk = B('streets', 'walk', gWalk, false), grass = B('streets', 'grass', gGrass, false), conc = K(0xcfcdc6), curbK = K(year < 1950 ? 0xb9b4a8 : 0xc4c2bc), green = K(year < 1930 ? 0xd8d0a8 : 0xffffff);
    for (const pc of net.pieces) {
      const r = pc.r; if (r.service || !pc.inNear || !inNear(pc.m, 60)) continue;
      for (const sg of [1, -1]) {
        if (!pc.open[sg > 0 ? 0 : 1]) continue;
        const at = (q: P2, d: number, y: number) => [q[0] + pc.n[0] * sg * d, y, -(q[1] + pc.n[1] * sg * d)];
        const band = (gb: GB, d0: number, y0: number, d1: number, y1: number, k: THREE.Color, want = [0, 1, 0]) => ring(gb, [at(pc.a, d0, y0), at(pc.b, d0, y0), at(pc.b, d1, y1), at(pc.a, d1, y1)], k, 20, want);
        const pw = r.green ? Math.min(8, r.walk * 0.42) : 0, d0 = r.hw, d1 = d0 + 0.6, d2 = d1 + pw, d3 = d0 + r.walk;
        band(walk, d0, Y_ROAD, d0, 0, curbK, [-pc.n[0] * sg, 0.2, pc.n[1] * sg]); band(walk, d0, 0, d1, 0, curbK);
        if (pw) band(grass, d1, 0, d2, 0, green);
        band(walk, d2, 0, d3, 0, conc);
        band(r.green ? grass : walk, d3, 0, d3 + 13, Y_BASE, r.green ? green : conc);
      }
    }
    // paint: centre lines, parking and bicycle lanes, crosswalks
    const white = K(0xe6e4dc), yellow = K(0xd9a521), py = Y_ROAD + 0.03;
    const line = (pc: Piece, off: number, wd: number, k: THREE.Color, f0 = 0, f1 = 1) => {
      const a: P2 = [pc.a[0] + (pc.b[0] - pc.a[0]) * f0, pc.a[1] + (pc.b[1] - pc.a[1]) * f0], b: P2 = [pc.a[0] + (pc.b[0] - pc.a[0]) * f1, pc.a[1] + (pc.b[1] - pc.a[1]) * f1];
      const o = (q: P2, d: number) => [q[0] + pc.n[0] * d, py, -(q[1] + pc.n[1] * d)]; ring(paint, [o(a, off - wd / 2), o(b, off - wd / 2), o(b, off + wd / 2), o(a, off + wd / 2)], k, 8);
    };
    if (year >= 1935) for (const pc of net.pieces) {
      const r = pc.r; if (!r.main || !pc.clear || !pc.inNear) continue;
      const tracks = /Clark/.test(r.name) && year <= FEATURES.streetcar.to!;
      if (!tracks) { if (year < 1971) line(pc, 0, 0.45, white, 0.1, year < 1955 ? 0.9 : 0.6); else { line(pc, -0.45, 0.35, yellow); line(pc, 0.45, 0.35, yellow); } }
      if (year >= 1985) for (const sg of [1, -1]) { line(pc, sg * (r.hw - 8), 0.35, white); if (year >= 2012 && !/Racine/.test(r.name)) line(pc, sg * (r.hw - 13), 0.35, white); }
    }
    if (year >= 1935) for (const nd of net.nodes) {
      if (!inNear(nd.p, -40)) continue;
      const r = nd.r, t = nd.t, n: P2 = [-t[1], t[0]], c0 = nd.other + 5, at = (d: number, o: number) => [nd.p[0] + t[0] * d + n[0] * o, py, -(nd.p[1] + t[1] * d + n[1] * o)];
      const bar = (d0: number, d1: number, o0: number, o1: number) => ring(paint, [at(d0, o0), at(d1, o0), at(d1, o1), at(d0, o1)], white, 8);
      if (year >= 1990 && r.main) { for (let o = -r.hw + 2; o < r.hw - 3; o += 4.2) bar(c0, c0 + 9, o, o + 2); }
      else { bar(c0, c0 + 0.6, -r.hw + 1, r.hw - 1); bar(c0 + 8, c0 + 8.6, -r.hw + 1, r.hw - 1); }
      if (year >= 1960) bar(c0 + 13, c0 + 14.2, year >= 1971 ? 0.8 : 0.3, r.hw - 1); // stop bar on the approach side
    }
  }

  // ------------------------------------------------------------------ buildings
  const heights = new Map<number, number>();
  const soot = year < 1920 ? 0.94 : year < 1962 ? 0.8 : year < 1985 ? 0.9 : 1;
  const ROOFS = [0x3b3937, 0x45423f, 0x57544f, 0x6f6b63, 0x4d4a46].concat(year >= 1975 ? [0x8d8f8e, 0x9c9e9c] : [], year >= 2005 ? [0xc9cac6, 0xd6d7d2, 0xb7b9b6] : []);
  const FRAME_PAINT = [0xe8e4d8, 0xd9d2bc, 0xc9ccc0, 0xb7a98c, 0xa7b0a4, 0xe0d8c4, 0x8f8676, 0xd8c9a0];
  interface Spec { key: string; id: number; p: P2[]; storeys: number; feat: string; style: Style; face?: 'red' | 'brown' | 'stone' | 'buff'; color?: number; hip?: boolean }
  const emit = (s: Spec) => {
    const A = analyse(net, s.key, s.p), p = A.p, h0 = hash(s.id * 1.7), h1 = hash(s.id * 3.1 + 7), h2 = hash(s.id * 5.3 + 2);
    const n = Math.max(1, Math.round(s.storeys)), modern = s.style === 'glass' || s.style === 'nbrick' || s.style === 'panel' || s.style === 'mid';
    const base = s.style === 'flat' || s.style === 'inst' || s.style === 'frame' ? 3 : 0, h = s.storeys * 11.5 + 3, sh = (h - base) / n;
    const par = s.style === 'frame' || s.hip ? 0 : s.style === 'plain' ? 1.2 : modern ? 3.4 : 2.6, top = h + par, y0 = -0.7;
    const t = (0.88 + 0.2 * h0) * (modern ? 1 : soot), tint = new THREE.Color(t, t * (0.97 + 0.04 * h1), t * (0.94 + 0.06 * h2));
    const wallK = s.style === 'frame' ? K(s.color && h0 < 0 ? s.color : FRAME_PAINT[Math.floor(h1 * FRAME_PAINT.length)]).multiplyScalar(soot) : s.style === 'plain' ? K(s.color ?? 0xb9b4a8).multiplyScalar(0.95 * (year < 1962 ? 0.92 : 1)) : tint;
    const atlas = B(s.feat, modern ? 'atlasNew' : 'atlasOld'), rows = modern ? CT.NEW.rows : CT.OLD.rows, stripsRow = modern ? CT.NEW.strips : CT.OLD.strips;
    const face = s.face ?? 'red', fi = ['red', 'brown', 'stone', 'buff'].indexOf(face);
    let up: number, gr: number, strip: number, baseStrip = -1;
    if (s.style === 'flat') { up = CT.OLD[face]; gr = up + 1; strip = fi; baseStrip = 4; }
    else if (s.style === 'shop') { up = CT.OLD[face === 'stone' ? 'buff' : face]; gr = h0 < 0.5 ? CT.OLD.shopA : CT.OLD.shopB; strip = face === 'stone' ? 3 : fi; }
    else if (s.style === 'ware') { up = gr = CT.OLD.ware; strip = 0; }
    else if (s.style === 'inst') { up = gr = CT.OLD.inst; strip = 0; baseStrip = 4; }
    else if (s.style === 'frame') { up = CT.OLD.frame; gr = up + 1; strip = -1; }
    else if (s.style === 'mid') { up = gr = CT.NEW.mid; strip = 3; }
    else if (modern) { up = CT.NEW[s.style as 'glass']; gr = up + 1; strip = s.style === 'panel' ? 1 : 0; }
    else { up = gr = 0; strip = -1; }
    let run = h0 * 3;
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length], L = dist(a, b); if (L < 0.05) continue;
      if (s.style === 'plain') { B(s.feat, 'plain').wall(a, b, y0, top, run, run + L / 14, 0, top / 14, wallK); run += L / 14; continue; }
      const faced = A.face[i] || modern || s.style === 'frame' || s.style === 'inst' || s.style === 'ware';
      if (!faced || L < 5) {
        // party, side and rear walls in common brick, one window row per storey
        const u1 = run + Math.max(0.25, Math.round(L / 6) / 4);
        B(s.feat, 'common').wall(a, b, y0, top, run, u1, (y0 - base) / (2 * sh) + (s.id % 2) * 0.5, (top - base) / (2 * sh) + (s.id % 2) * 0.5, tint); run = u1; continue;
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
    const o = obb(p);
    if (s.style === 'frame' || s.hip) {
      const rise = s.hip ? o.hs * 0.62 : o.hs * 0.95, inset = s.hip ? o.hs : 0, sk = K(s.hip && s.style !== 'frame' ? [0x6a3f33, 0x4a4744][s.id % 2] : [0x4a4744, 0x5a4a3c, 0x3d4a42, 0x55524e][Math.floor(h2 * 4)]);
      const P = (ka: number, kb: number, y: number) => [o.c[0] + o.ax[0] * ka + o.bx[0] * kb, y, o.c[1] + o.ax[1] * ka + o.bx[1] * kb];
      const T3 = (q: number[]) => [q[0], q[1], -q[2]], ov = 1.2, sg = B(s.feat, 'shingle'), r1 = P(-(o.hl - inset), 0, h + rise), r2 = P(o.hl - inset, 0, h + rise), L2 = (o.hl * 2) / 12;
      const c00 = P(-o.hl - ov, -o.hs - ov, h - 0.6), c01 = P(-o.hl - ov, o.hs + ov, h - 0.6), c10 = P(o.hl + ov, -o.hs - ov, h - 0.6), c11 = P(o.hl + ov, o.hs + ov, h - 0.6);
      ring(sg, [T3(c00), T3(c10), T3(r2), T3(r1)], sk, 1, [0, 1, 0], [0, 0, L2, 0, L2, 2, 0, 2]); ring(sg, [T3(c11), T3(c01), T3(r1), T3(r2)], sk, 1, [0, 1, 0], [0, 0, L2, 0, L2, 2, 0, 2]);
      if (inset) { sg.tri(c01, c00, r1, sk, [0, 0, 2, 0, 1, 2]); sg.tri(c10, c11, r2, sk, [0, 0, 2, 0, 1, 2]); }
      else { const gk = wallK, pl = B(s.feat, 'plain'); pl.tri(P(-o.hl, o.hs, h), P(-o.hl, -o.hs, h), P(-o.hl, 0, h + rise * o.hs / (o.hs + ov)), gk); pl.tri(P(o.hl, -o.hs, h), P(o.hl, o.hs, h), P(o.hl, 0, h + rise * o.hs / (o.hs + ov)), gk); }
      B(s.feat, 'plain').poly(p, h - 0.2, K(0x55504a), flatUV(20));
      if (h1 < 0.8) B(s.feat, 'plain').box(o.c[0] + o.ax[0] * o.hl * 0.3 + o.bx[0] * o.hs * 0.35, o.c[1] + o.ax[1] * o.hl * 0.3 + o.bx[1] * o.hs * 0.35, h, 2, rise + 3, 2, 0, K(0x7a4a3a).multiplyScalar(soot));
    } else {
      const rk = modern ? K([0xb9bbb8, 0xa9aba8, 0xc9cac6][s.id % 3]) : K(ROOFS[Math.floor(h2 * ROOFS.length)]);
      B(s.feat, 'roof', undefined, false).poly(p, h, rk, flatUV(48));
      const inside = (k: number, f: number): P2 => { const q = p[Math.floor(k * p.length) % p.length]; return [A.c[0] + (q[0] - A.c[0]) * f, A.c[1] + (q[1] - A.c[1]) * f]; };
      const pl = B(s.feat, 'plain');
      if (!modern && s.style !== 'plain' && A.area > 600) { // chimneys
        for (let c = 0; c < (A.area > 2200 ? 2 : 1); c++) { const q = inside(h1 + c * 0.47, 0.74); if (pointInPoly(q, p)) B(s.feat, 'common').box(q[0], q[1], h, 2, 5.5, 2, ANG_E, tint, CHIM); }
        if (A.area > 2600) { const q = inside(h2, 0.3); if (pointInPoly(q, p) && nearestEdge(q, p) > 8) pl.box(q[0], q[1], h, 8, 7, 6, ANG_E, K(0x8f8676).multiplyScalar(soot)); } // stair bulkhead
        else if (h0 > 0.55) { const q = inside(h0, 0.25); pl.box(q[0], q[1], h, 5, 1.2, 3.5, ANG_E, K(0xaab4b8)); } // skylight
      }
      if ((modern || year >= 1972) && A.area > 1500 && (modern || h0 > 0.4)) for (let c = 0; c < (modern ? Math.min(6, Math.ceil(A.area / 4000)) : 1); c++) { const q = inside(h2 + c * 0.31, 0.2 + 0.45 * hash(s.id + c)); if (pointInPoly(q, p) && nearestEdge(q, p) > 6) pl.box(q[0], q[1], h, 7, 3.6, 5, ANG_E, K(0xa9aeb0)); }
      // open timber back porches
      if (s.style === 'flat' && A.rear >= 0 && n >= 2 && A.area > 900) {
        const a = p[A.rear], b = p[(A.rear + 1) % p.length], L = dist(a, b);
        if (L > 14) {
          const tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L, nx = ty, ny = -tx, w = Math.min(L * 0.8, 26), m0 = (L - w) / 2, dp = 7.5;
          const q0: P2 = [a[0] + tx * m0, a[1] + ty * m0], q1: P2 = [a[0] + tx * (m0 + w), a[1] + ty * (m0 + w)], q2: P2 = [q1[0] + nx * dp, q1[1] + ny * dp], q3: P2 = [q0[0] + nx * dp, q0[1] + ny * dp];
          const po = B(s.feat, 'porch'), ht = base + n * sh, wk = K(year < 1950 ? 0x9a958a : 0xb4b6b2), u = w / 12;
          po.wall(q3, q2, y0 + 0.4, ht, 0, u, -(base - y0) / sh, n, wk); po.wall(q0, q3, y0 + 0.4, ht, 0, dp / 12, -(base - y0) / sh, n, wk); po.wall(q2, q1, y0 + 0.4, ht, 0, dp / 12, -(base - y0) / sh, n, wk);
          for (let f = 0; f <= n; f++) pl.poly([q0, q1, q2, q3], base + f * sh - (f === n ? 0.6 : 0.2), K(f === n ? 0x55524e : 0x8a8a84), flatUV(12));
        }
      }
    }
    return h;
  };

  for (const b of data.buildings) {
    const feat = classify(b);
    if (SKIP.has(b.id) || (BUILT[b.id] ?? FEATURES[feat].from) > year) continue;
    if (b.p.length < 3) continue;
    const a = area(b.p), A = analyse(net, 'b' + b.id, b.p);
    let lv = STOREYS[b.id] || b.levels || (a < 500 ? 1 : 2 + (hash(b.id) > 0.45 ? 1 : 0));
    if (b.id === 31136054 && year < 1985) lv = 1; // the corner tavern is one storey in the 1951 aerial; the upper floor and deck came later
    const hh = hash(b.id * 2.3 + 1), o = obb(A.p), boxy = A.area > o.rect * 0.82;
    let style: Style, face: Spec['face'] = hh < 0.34 ? 'red' : hh < 0.56 ? 'brown' : hh < 0.82 ? 'stone' : 'buff', hip = false, color: number | undefined;
    if (feat === 'hotel') style = 'nbrick';
    else if (feat === 'gallagher') style = 'glass';
    else if (feat === 'newBuild') style = b.id % 2 ? 'panel' : 'glass';
    else if ((BUILT[b.id] ?? 0) >= 1990) style = 'nbrick';
    else if (feat === 'caretaker') { style = 'flat'; face = 'red'; hip = true; }
    else if (b.id === 210328543) { style = 'inst'; } // the firehouse: two storeys of red brick under a flat roof
    else if (b.id === 210331426 || b.id === 210328639) { style = 'mid'; } // cream and tan masonry of the 2000s-2010s
    else if (b.id === 210328647) { style = 'panel'; } // cream three-storey corner building of the 2010s
    else if (LOOK[b.id]) { const k = LOOK[b.id]; style = k.style ?? 'flat'; face = k.face ?? face; hip = !!k.hip; }
    else if (b.id === 210331414) { style = 'ware'; } // the 'L' station house
    else if (lv >= 5) style = 'ware';
    else if (a < 520 || A.front < 0) { style = 'plain'; color = year < 1925 ? [0x6b5d4c, 0x7a6a56, 0x5a5046][b.id % 3] : [0x8f6a55, 0xa39a8a, 0x77695a, 0xb0a898, 0x96735c][b.id % 5]; }
    else if (A.shop || /retail|commercial/.test(b.kind) || (b.name && lv <= 3 && A.front >= 0)) { style = 'shop'; if (face === 'stone') face = 'buff'; }
    else if (a < 1500 && lv <= 2 && boxy && hash(b.id * 0.77) < 0.6) style = 'frame';
    else style = 'flat';
    heights.set(b.id, emit({ key: 'b' + b.id, id: b.id, p: b.p, storeys: lv, feat, style, face, hip, color }));
  }
  // ground that later development was built on: open lots until then (cinders, then marked stalls)
  if (year >= 1930) for (const b of data.buildings) {
    const feat = classify(b); if ((feat !== 'newBuild' && feat !== 'hotel') || (BUILT[b.id] ?? FEATURES[feat].from) <= year || year > 2015 || b.p.length < 3) continue;
    const A = analyse(net, 'b' + b.id, b.p); if (pointInPoly(A.c, PARK_BLOCK)) continue;
    if (year >= 1960) B('parking', 'flatstalls3', CT.groundMat('stalls', CT.stallTex, 3, 0.6), false).poly(A.p, Y_FLAT, WHITE, (q: P2): P2 => { const e = toGrid(q); return [e[0] / 54, e[1] / 60]; });
    else B('parking', 'flatcinder3', CT.groundMat('cinder', () => CT.paving('cinder'), 3, 0.6), false).poly(A.p, Y_FLAT, WHITE, flatUV(64));
  }
  LOST.forEach((l, i) => {
    if (year < l.from || year > l.to || year < FEATURES[l.feature].from) return;
    const feat = l.feature === 'seminary' && year > 1914 ? 'frameHouse' : l.feature;
    emit({ key: 'L' + i, id: 9000 + i * 37, p: l.p, storeys: l.storeys, feat, style: l.style ?? 'plain', face: l.face ?? (['red', 'brown', 'stone', 'buff'] as const)[i % 4], hip: l.roof === 'hip', color: l.color });
    const o = obb(l.p);
    if (l.feature === 'gasStation') { // canopy over the pump island, toward the street
      const q = nearest(net, o.c), dl = q.d || 1, dx = (q.c[0] - o.c[0]) / dl, dy = (q.c[1] - o.c[1]) / dl, c: P2 = [o.c[0] + dx * (o.hs + 14), o.c[1] + dy * (o.hs + 14)], ang = Math.atan2(o.ax[1], o.ax[0]);
      const pl = B(feat, 'plain'); pl.box(c[0], c[1], 12, o.hl * 1.5, 1.2, 20, ang, K(0xe9e6dc)); pl.box(c[0], c[1], -0.5, 2.5, 12.5, 2.5, ang, K(0xd9d6cc));
      for (const k of [-7, 7]) pl.box(c[0] + o.ax[0] * k, c[1] + o.ax[1] * k, -0.4, 1.6, 5.2, 1.6, ang, K(0xb33a2c));
      B(feat, 'flatlot', CT.groundMat('rd' + roadRes, () => CT.paving(roadRes as 'old'), 3, 0.7), false).poly(gridRect(c[0] - GE[0] * 45 - GN[0] * 32, c[1] - GE[1] * 45 - GN[1] * 32, 90, 64), Y_FLAT, WHITE, flatUV(64));
    }
    if (l.feature === 'mcdonalds') { // red mansard band round a pale flat roof (c.2002 orthophoto, c.2010 aerial)
      const pl = B(feat, 'plain'), ang = Math.atan2(o.ax[1], o.ax[0]); pl.box(o.c[0], o.c[1], 13, o.hl * 2 + 3, 4.5, o.hs * 2 + 3, ang, K(0x9a3a2a)); pl.box(o.c[0], o.c[1], 17.5, o.hl * 2 - 12, 0.4, o.hs * 2 - 12, ang, K(0xd9d6cc));
    }
    if (l.feature === 'lotShops' && o.hl > 40) B(feat, 'plain').box(o.c[0], o.c[1], 14.6, o.hl * 2 + 2, 0.5, o.hs * 2 + 2, Math.atan2(o.ax[1], o.ax[0]), K(year >= 2005 ? 0xd8c25a : 0x4a4845)); // the car wash: dark roof in 2002, yellow by c.2010
    if (l.style === 'ware') { // painted sign high on the blank side wall
      const m = signMat('STORAGE', '#e9e2cc', '#2a2622'), a = l.p[0], b = l.p[3], sgb = B(feat, 'signSTORAGE', m);
      const nx = (b[1] - a[1]), ny = -(b[0] - a[0]), L = Math.hypot(nx, ny), off = 0.25, A0: P2 = [a[0] - nx / L * off + (b[0] - a[0]) * 0.15, a[1] - ny / L * off + (b[1] - a[1]) * 0.15], B0: P2 = [a[0] - nx / L * off + (b[0] - a[0]) * 0.85, a[1] - ny / L * off + (b[1] - a[1]) * 0.85];
      sgb.wall(A0, B0, 50, 60, 0, 1, 0, 1, WHITE); sgb.wall(B0, A0, 50, 60, 0, 1, 0, 1, WHITE);
    }
  });

  // ------------------------------------------------------------------ rooftop grandstands on Waveland and Sheffield
  if (year >= FEATURES.rooftops.from) {
    const roofs = data.rooftops.filter(r => year >= (STAND_FROM[r.id] ?? 9999)).map(r => ({ p: r.p, base: -1 }));
    // the first two formal clubs, 3633 (1988) and 3627 N Sheffield (1993), on buildings since demolished
    for (const [n, from] of [[114, 1988], [47, 1993]]) if (year >= from && year <= 2024) roofs.push({ p: G(459, n + 2, 519, n + 23), base: 37.5 });
    // Sheffield roofs the map has no outline for, all carrying stands or decks in the 2010 photograph
    if (year >= 2005) for (const [e0, n0, e1, n1] of [[456, 263, 482, 283], [500, 204, 526, 252], [458, 173, 482, 198], [458, 140, 484, 168]]) roofs.push({ p: G(e0, n0, e1, n1), base: -1 });
    const al = B('rooftops', 'bleacher'), tr = B('rooftops', 'truss'), rl = B('rooftops', 'railing'), cr = B('rooftops', 'crowd'), pl = B('rooftops', 'plain');
    const alu = K(0xc4c8ca), steel = K(year < 2004 ? 0x6a5a4a : 0x8d9396);
    roofs.forEach((r, ri) => {
      const c = cen(r.p); const host = data.buildings.find(b => pointInPoly(c, b.p));
      const base = (r.base > 0 ? r.base : host ? heights.get(host.id) ?? 38 : 38) + 2.6;
      // seating steps up away from the park, along whichever grid axis points away
      const gc = toGrid(c), gp = toGrid(PARK), east = Math.abs(gc[0] - gp[0]) > Math.abs(gc[1] - gp[1]), sgn = Math.sign(east ? gc[0] - gp[0] : gc[1] - gp[1]) || 1;
      const dir: P2 = east ? [GE[0] * sgn, GE[1] * sgn] : [GN[0] * sgn, GN[1] * sgn], per: P2 = [-dir[1], dir[0]];
      const pd = r.p.map(q => q[0] * dir[0] + q[1] * dir[1]), pp = r.p.map(q => q[0] * per[0] + q[1] * per[1]);
      const lo = Math.min(...pd), hi = Math.min(Math.max(...pd), lo + 34), q0 = Math.min(...pp), q1 = Math.max(...pp), wd = q1 - q0;
      const N = Math.max(4, Math.min(11, Math.round((hi - lo - 4) / 2.7))), tread = (hi - lo - 4) / N, rise = 1.45, deck = base + 1.6;
      const P = (d: number, q: number): P2 => [dir[0] * d + per[0] * q, dir[1] * d + per[1] * q], T = (d: number, q: number, y: number) => { const z = P(d, q); return [z[0], y, -z[1]]; };
      ring(al, [T(lo, q0, deck), T(lo + 4, q0, deck), T(lo + 4, q1, deck), T(lo, q1, deck)], alu, 4);
      for (let i = 0; i < N; i++) {
        const d0 = lo + 4 + i * tread, d1 = d0 + tread, y = deck + (i + 1) * rise;
        ring(al, [T(d0, q0, y), T(d1, q0, y), T(d1, q1, y), T(d0, q1, y)], alu, 4);
        ring(al, [T(d0, q0, y - rise), T(d0, q1, y - rise), T(d0, q1, y), T(d0, q0, y)], K(0x8d9396), 4, [-dir[0], 0.01, dir[1]]);
        if (hash(ri * 13 + i * 7) < 0.9) cr.wall(P(d0 + tread * 0.55, q0 + 1), P(d0 + tread * 0.55, q1 - 1), y, y + 3.7, ri + i * 0.37, ri + i * 0.37 + (wd - 2) / 17, 0, 1, WHITE);
      }
      const topY = deck + N * rise;
      // steel frame under the seats, open at the sides and back
      tr.wall(P(hi, q0), P(hi, q1), base - 2.6, topY, 0, Math.max(1, Math.round(wd / 9)), 0, Math.max(1, Math.round((topY - base) / 8)), steel);
      for (const q of [q0, q1]) ring(tr, [T(lo + 4, q, base - 2.6), T(hi, q, base - 2.6), T(hi, q, topY), T(lo + 4, q, deck)], steel, 1, [0, 0, 1], [0, 0, 3, 0, 3, 2, 0, 0.3]);
      rl.wall(P(lo, q0), P(lo, q1), deck, deck + 3.6, 0, wd / 4, 0, 1, alu); rl.wall(P(hi, q0), P(hi, q1), topY, topY + 3.6, 0, wd / 4, 0, 1, alu);
      for (const q of [q0, q1]) { rl.wall(P(lo, q), P(lo + 4, q), deck, deck + 3.6, 0, 1, 0, 1, alu); }
      // roof-deck floor and a plain banner board across the back
      ring(pl, [T(lo, q0, base - 2.4), T(hi, q0, base - 2.4), T(hi, q1, base - 2.4), T(lo, q1, base - 2.4)], K(0x6b6862), 12);
      if (ri % 3 === 0) pl.wall(P(hi + 0.3, q0), P(hi + 0.3, q1), topY + 3.6, topY + 6.4, 0, 1, 0, 1, K([0x1f3f7a, 0x2f5a44][ri % 2]));
    });
  }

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
    // trains, in the colours of the day
    const liv = year < 1950 ? 'lWood' : year < 1976 ? 'lGreen' : year < 1993 ? 'lBicent' : 'lSteel', tm = B('elevated', 'veh' + liv, CT.vehicleMat(liv)), carsN = year < 1950 ? 3 : year < 1976 ? 4 : 6;
    const long = ways.slice().sort((a, b) => b.length - a.length);
    for (const [w, nStart] of [[long[0], 190], [long[2] ?? long[0], -300]] as [P2[], number][]) for (let k = 0; k < carsN; k++) {
      const n = nStart + k * 49.5, e = eAt(w, n), e2 = eAt(w, n + 10); if (e === null || e2 === null) continue;
      const c = fromGrid(e, n), d = fromGrid(e2, n + 10);
      tm.box(c[0], c[1], RAIL + 1.5, 47.5, 9.4, 9.3, Math.atan2(d[1] - c[1], d[0] - c[0]), WHITE, CT.VEH_UV);
      st.box(c[0], c[1], RAIL + 0.3, 40, 1.3, 7, Math.atan2(d[1] - c[1], d[0] - c[0]), K(0x1c1c1c));
    }
  }

  // ------------------------------------------------------------------ west of the park: railroad, coal yard, parking, plaza
  const flatLayer = (feature: string, p: P2[], key: string, map: () => THREE.CanvasTexture, uv: (q: P2) => P2, k = WHITE, layer = 3, y = Y_FLAT) => B(feature, 'flat' + key + layer, CT.groundMat(key, map, layer, 0.6), false).poly(p, y, k, uv);
  const gridUV = (fe: number, fn: number) => (q: P2): P2 => { const e = toGrid(q); return [e[0] / fe, e[1] / fn]; };
  const gp = (q: number[][]): P2[] => q.map(([e, n]) => fromGrid(e, n));
  /** East edge of Clark's east sidewalk for a grid north. */
  const clarkEdge = (n: number) => clarkE(n) + 34;
  const WAVE_S = 366; // south edge of Waveland's sidewalk
  // the whole triangle between the park's west wall, Waveland and Clark, and its parts
  const TRI: P2[] = gp([[-226, WAVE_S], [clarkEdge(WAVE_S), WAVE_S], [clarkEdge(60), 60], [clarkEdge(-122), -122], [-226, -138]]);
  const TRI_N: P2[] = gp([[-226, WAVE_S], [clarkEdge(WAVE_S), WAVE_S], [clarkEdge(60), 60], [-226, 60]]); // marked stalls in the c.2002 orthophoto
  const TRI_S: P2[] = gp([[-226, 60], [clarkEdge(60), 60], [clarkEdge(-122), -122], [-226, -138]]); // open concrete toward the Clark/Addison corner
  const YARD: P2[] = gp([[-306, WAVE_S], [clarkEdge(WAVE_S), WAVE_S], [clarkEdge(0), 0], [-306, 0]]); // west of the Seminary Avenue strip
  const DEE: P2[] = gp([[-552, -218], [clarkE(-218) - 34, -218], [clarkE(-122) - 34, -122], [clarkE(112) - 34, 112], [-552, 112]]); // west side of Clark at Addison
  const lotCars: P2[][] = [];
  const stalls = (feature: string, p: P2[]) => { flatLayer(feature, p, 'stalls', CT.stallTex, gridUV(54, 60)); lotCars.push(p); };
  for (const [feat, from, to, p] of LOTS) if (year >= from && year <= to) stalls(year > FEATURES.parking.to! ? 'streets' : feat, p);

  // Chicago & Evanston / Milwaukee Road double track in the Seminary Avenue strip, 1885 to about 1973
  const trackBed = () => B('railroad', 'trackbed', CT.groundMat('track', CT.trackTex, 5, 1.5), false);
  if (year <= FEATURES.railroad.to!) for (const r of RAILS_G) ribbon(trackBed(), smooth(gp(r), 6), 5.2, Y_FLAT + 0.05, 8);
  // streetcar tracks and trolley wire in Clark Street until September 1957
  const streetcar = year <= FEATURES.streetcar.to!;
  if (streetcar) {
    const rails = B('streetcar', 'paint'), k = K(0x2a2826), wire: number[] = [];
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
    const wood = B('coalYard', 'plank'), coal = B('coalYard', 'coal'), sh = B('coalYard', 'shingle');
    const piles: number[][] = [];
    if (year < 1920) {
      const shed = gp([[-309, 209], [-396, 160], [-390, 149], [-309, 16]]), k = K(0x8a7c6a), h = 15;
      for (let i = 0; i < shed.length; i++) { const a = shed[i], b = shed[(i + 1) % shed.length]; wood.wall(a, b, Y_BASE, h, 0, dist(a, b) / 14, 0, h / 14, k); wood.wall(b, a, Y_BASE, h, 0, dist(a, b) / 14, 0, h / 14, k); }
      sh.poly(shed, h, K(0x4d443b), flatUV(8));
      for (const [e, n, r] of [[-330, 250, 13], [-370, 300, 15], [-335, 320, 12], [-420, 335, 13]]) piles.push([...fromGrid(e, n), r]);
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
      [0.25, 0.4, 0.72].forEach((t, i) => {
        const j = Math.floor(t * spur.length), q = spur[j], q2 = spur[j + 1], ang = Math.atan2(q2[1] - q[1], q2[0] - q[0]), kind = i === 2 ? 'boxcar' : 'hopper';
        B('railroad', 'veh' + kind, CT.vehicleMat(kind)).box(q[0], q[1], 2.9, kind === 'boxcar' ? 40 : 34, kind === 'boxcar' ? 10 : 8.2, 9.4, ang, WHITE, CT.VEH_UV);
        B('railroad', 'steel').box(q[0], q[1], 0.3, 30, 2.6, 6.5, ang, K(0x1a1918));
      });
      // board fence along Clark with a painted coal-dealer's sign
      const fence = B('coalYard', 'signCOAL', signMat('COAL  ·  COKE  ·  WOOD', '#e6dfc6', '#26372c', 1024, 64)), N = 6;
      for (let i = 0; i < N; i++) { const n0 = 4 + i * 34, a = fromGrid(clarkEdge(n0), n0), b = fromGrid(clarkEdge(n0 + 34), n0 + 34); fence.wall(b, a, Y_BASE, 9.5, 1 - (i + 1) / N, 1 - i / N, 0, 1, WHITE); fence.wall(a, b, Y_BASE, 9.5, i / N, (i + 1) / N, 0, 1, WHITE); }
    }
    piles.forEach(([u, v, r], i) => {
      const pile = new THREE.ConeGeometry(r, r * 0.5, 11, 2); const pp = pile.attributes.position as THREE.BufferAttribute;
      for (let j = 0; j < pp.count; j++) { const kk = 0.85 + 0.35 * hash(j * 3.7 + i * 11); pp.setXYZ(j, pp.getX(j) * kk * 1.25, pp.getY(j) * (0.8 + 0.3 * hash(j + i)), pp.getZ(j) * kk); }
      const uvA = pile.attributes.uv as THREE.BufferAttribute; for (let j = 0; j < uvA.count; j++) uvA.setXY(j, uvA.getX(j) * 4, uvA.getY(j) * 2);
      pile.rotateY(i * 1.3); pile.translate(u, r * 0.25 - 0.5, -v); coal.add(pile, WHITE);
    });
  } else if (year <= 2014) {
    stalls('parking', TRI_N);
    flatLayer('parking', TRI_S, 'apron' + (year < 1930), () => CT.paving('alleyConc'), flatUV(64), K(0xd6d4cd));
  } else if (year <= 2016) {
    flatLayer('gallagher', TRI, 'dig', () => CT.paving('alleyDirt'), flatUV(64), K(0xd9c9b0)); // excavated for the clubhouse and plaza works
  } else {
    flatLayer('gallagher', TRI, 'plaza', CT.plazaTex, flatUV(24), K(0xd8a48e)); // red-brown brick pavers (2022 aerials)
    flatLayer('gallagher', gp([[-262, 72], [-262, 206], [clarkEdge(206) + 30, 206], [clarkEdge(72) + 14, 72]]), 'lawn', () => CT.grassTex('lawn'), flatUV(40), K(0xb8c4b0), 4, Y_FLAT + 0.02);
  }
  // the Clark/Addison corner lot: pipe yard, then parking, then a restaurant and its lot, then the hotel
  if (year < 1930) flatLayer('pipeYard', DEE, 'dig', () => CT.paving('alleyDirt'), flatUV(64), K(0xc9bfae));
  else if (year <= 2015) { if (year >= 1960) flatLayer('parking', DEE, 'stalls', CT.stallTex, gridUV(54, 60)); else flatLayer('parking', DEE, 'cinder', () => CT.paving('cinder'), flatUV(64)); lotCars.push(DEE); }
  else if (year <= 2017) flatLayer('hotel', DEE, 'dig', () => CT.paving('alleyDirt'), flatUV(64), K(0xd9c9b0));

  // ------------------------------------------------------------------ vehicles, trees, lamps and poles
  {
    const inLots = (q: P2) => pointInPoly(q, TRI) || pointInPoly(q, DEE), inPark = (q: P2, pad = 0) => { const e = toGrid(q); return e[0] > -330 - pad && e[0] < SHEFFIELD_E + pad && e[1] > ADDISON_N - pad && e[1] < 405 + pad; };
    // cars: parked at the curb, a few moving, and in the lots
    const share = year < 1918 ? 0.02 : year < 1925 ? 0.07 : year < 1932 ? 0.16 : year < 1946 ? 0.32 : year < 1958 ? 0.5 : 0.72;
    const fl = fleet(year), cols = carColors(year), cars = new Map<string, Place[]>();
    const car = (u: number, v: number, ang: number, seed: number) => {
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
          if (!pc.clear || !pc.open[si] || hash(seed * 7.7) > share * (d > 620 ? 0.5 : 1)) return;
          if (streetcar && /Clark/.test(r.name) && hash(seed) < 0.5) return;
          const o = r.hw - 3.7; car(pc.m[0] + pc.n[0] * sg * o, pc.m[1] + pc.n[1] * sg * o, ang + (sg > 0 ? Math.PI : 0), seed);
        });
        if (r.main && pc.clear && hash(pc.s * 0.37 + r.hw) < Math.min(0.09, share * 0.12)) { const sg = hash(pc.s) < 0.5 ? 1 : -1, o = streetcar && /Clark/.test(r.name) ? 13 : 6; car(pc.m[0] + pc.n[0] * sg * o, pc.m[1] + pc.n[1] * sg * o, ang + (sg > 0 ? Math.PI : 0), ++seed + 500); }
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
    const near = (q: Place) => dist([q.u, q.v], PARK);
    for (const [style, places] of cars) put(instances(carGeo(style as 't'), carMaterial(), places.sort((a, b) => near(a) - near(b)).slice(0, LITE ? 180 : 420), 'streets'));
    void CAR_LEN;

    // a streetcar on Clark, later a bus; a bus on Addison
    const transit = (name: RegExp, near: P2, kind: string, len: number, off: number) => {
      let best: Piece | null = null, bd = 1e9; for (const pc of net.pieces) if (name.test(pc.r.name) && pc.clear) { const d = dist(pc.m, near); if (d < bd) { bd = d; best = pc; } }
      if (!best) return; const ang = Math.atan2(best.t[1], best.t[0]);
      B(/car/.test(kind) ? 'streetcar' : 'streets', 'veh' + kind, CT.vehicleMat(kind)).box(best.m[0] + best.n[0] * off, best.m[1] + best.n[1] * off, Y_ROAD + 1, len, 9.6, 8.6, ang, WHITE, CT.VEH_UV);
      B('streets', 'steel').box(best.m[0] + best.n[0] * off, best.m[1] + best.n[1] * off, Y_ROAD, len - 8, 1.6, 7.6, ang, K(0x151515));
    };
    const bus = year < 1976 ? 'busGreen' : year < 2000 ? 'busWhite' : 'busModern';
    if (streetcar) { transit(/Clark/, [-330, 80], year < 1947 ? 'carRed' : 'carGreen', 46, 5.2); transit(/Clark/, [-470, 330], year < 1947 ? 'carRed' : 'carGreen', 46, -5.2); }
    else transit(/Clark/, [-360, 150], bus, 40, 11);
    if (year >= 1930) transit(/Addison/, [80, -250], year < 1958 ? 'busGreen' : bus, year < 1958 ? 33 : 40, -10);

    // street trees: saplings in 1914, tall elms by mid-century, thinned by Dutch elm disease in the 1970s, replanted since
    const tScale = year < 1920 ? 0.42 : year < 1932 ? 0.7 : year < 1968 ? 1.08 : year < 1992 ? 0.72 : year < 2008 ? 0.88 : 1;
    const tDens = year < 1920 ? 0.55 : year < 1968 ? 0.85 : year < 1992 ? 0.45 : 0.8, vase = year < 1975;
    const trees: Place[] = [], tk = [0xffffff, 0xe6f0d8, 0xd8e8c8, 0xf2f2e0, 0xcfe0c0];
    const tree = (q: P2, sd: number, s = 1) => trees.push({ u: q[0], v: q[1], ang: sd * 2.4, s: tScale * s * (0.75 + 0.5 * hash(sd * 1.9)), y: -0.3, color: tk[Math.floor(hash(sd * 4.1) * tk.length)] });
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
          tree(q, ts);
        });
      }
    }
    // back-yard trees
    const cents = data.buildings.map(b => cen(b.p));
    for (let i = 0; i < 260; i++) {
      const q = fromGrid(NEAR.e0 + hash(i * 1.37) * (NEAR.e1 - NEAR.e0), NEAR.n0 + hash(i * 2.91 + 3) * (NEAR.n1 - NEAR.n0));
      if (hash(i * 7.3) > tDens * 0.9 || inPark(q, 45) || inLots(q) || nearest(net, q).d < 46 || nearest(net, q, undefined, true).d < 14 || cents.some(c => dist(c, q) < 30)) continue;
      const e = toGrid(q); if (e[0] > 545 && e[0] < 645) continue; // under the 'L'
      if (data.buildings.some(b => pointInPoly(q, b.p))) continue;
      tree(q, i + 900, 0.85);
    }
    if (year >= 2017) for (const [e, n] of [[-278, 216], [-312, 216], [-346, 216], [-380, 216], [-368, 150], [-340, 96], [-250, 40]]) tree(fromGrid(e, n), e + n, 0.55); // young trees round the plaza lawn
    for (const m of treeMeshes(vase, trees, 'streets')) put(m);

    // street lamps and line poles
    const lamps = new Map<string, Place[]>(), poles: Place[] = [], trolley: Place[] = [];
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
          const kind = year < 1956 ? 'post' : year >= 2008 && r.main ? 'acorn' : 'cobra';
          if (!lamps.has(kind)) lamps.set(kind, []); lamps.get(kind)!.push({ u: q[0], v: q[1], ang });
          if (kind === 'acorn') { const q2: P2 = [q[0] + pc.t[0] * 52, q[1] + pc.t[1] * 52]; if (!inOther(net, q2, r.name, 6)) { if (!lamps.has('cobra')) lamps.set('cobra', []); lamps.get('cobra')!.push({ u: q2[0], v: q2[1], ang }); } }
          if (year < 1936 && r.green) { const q3: P2 = [q[0] + pc.t[0] * 60, q[1] + pc.t[1] * 60]; if (!inOther(net, q3, r.name, 8)) poles.push({ u: q3[0], v: q3[1], ang, y: 0 }); }
          if (streetcar && /Clark/.test(r.name)) { const q4: P2 = [q[0] + pc.t[0] * 30, q[1] + pc.t[1] * 30]; if (!inOther(net, q4, r.name, 4)) trolley.push({ u: q4[0], v: q4[1], ang }); }
        });
      }
    }
    for (const [kind, places] of lamps) put(instances(lampGeo(kind as 'post'), CT.mat('props'), places, 'streets'));
    { // the lamps' glow after dark
      const heads: THREE.Vector3[] = [], up = new THREE.Vector3(0, 1, 0);
      for (const [kind, places] of lamps) for (const p of places) heads.push(new THREE.Vector3(kind === 'cobra' ? 8.6 : 0, kind === 'cobra' ? 29.3 : 13.9, 0).applyAxisAngle(up, p.ang).add(new THREE.Vector3(p.u, p.y ?? 0, -p.v)));
      const gl = lampGlows(heads, year < 1956 ? 0xfff0d0 : year < 2008 ? 0xffc98a : 0xfff4e6, 9); if (gl) g.add(gl);
    }
    put(instances(poleGeo('utility'), CT.mat('props'), poles, 'streets')); put(instances(poleGeo('trolley'), CT.mat('props'), trolley, 'streetcar'));
  }

  for (const b of buckets.values()) if (!b.gb.empty) add(b.feat, b.gb.build(), b.m, b.cast);
  return g;
}

const wireMat = new THREE.LineBasicMaterial({ color: 0x1c1c1c, transparent: true, opacity: 0.7 });
function signMat(text: string, bg: string, fg: string, w = 512, h = 64): THREE.Material {
  let m = signMats.get(text); if (!m) { m = new THREE.MeshStandardMaterial({ map: CT.signTex(text, bg, fg, w, h), roughness: 0.9 }); signMats.set(text, m); }
  return m;
}
