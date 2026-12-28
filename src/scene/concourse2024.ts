import * as THREE from 'three';
import { registerCache } from './cache';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as T from './textures';
import { hash } from './geom';
import { Concourse2016 } from './concourse2016';

// ---------------------------------------------------------------------------------------------
// The main concourse as photographed in 2024 and January 2025. It was rebuilt at some time after 29 October 2016, the
// date of the last photograph of the old look; nothing found dates the work more closely (research/catalog/concourse.md).
//
// From Wikimedia Commons (copies in research/img/p2/concourse/, rows in research/catalog/concourse.md):
//   4 July 2024       2024-07-04_marquee-classics_IMG8627, 2024-07-04_left-field-classics_IMG8630 (SecretName101, CC BY 4.0)
//   28 September 2024 2024-09-28_cocktails_IMG020, _chicago-dogs_IMG021, _gate-w-of-baseballs_IMG022, _cubs-store_IMG025
//                     (Nairn McWilliams, CC BY-SA 2.0)
//   4 January 2025    2025-01-04_third-base-classics_IMG4985/4986, _1914-club-door_IMG4991/4993, _cubs-store-upper_IMG4994/4995,
//                     _marquee-classics_IMG4996/5318/5319, _marquee-classics-counter_IMG4999, _brick-wall-condiments_IMG5001, _columns-45-48_IMG5002,
//                     _cubs-store-door_IMG5314 (SecretName101, CC BY 4.0)
// What they show:
//   - a floor of red-brown and grey-brown brick pavers laid in running bond, their long sides across the walk, in panels
//     between strips of grey pavers edged with a single buff course, along the columns and across the walk at each column
//     (IMG 5002, IMG021, IMG025, IMG 8627; drawn as herringbone until 22 December 2026, which no photograph of these years shows)
//   - pale putty-coloured steel columns, each with a dark green plate carrying its number in white on the two faces
//     seen along the walk; the numbers rise from the left-field end (6 and 7 by Left Field Classics) through 30-32
//     opposite the marquee gates to 53 and 54 by the right-field Cubs Store
//   - dome-shaded lights on stems; banks of conduit and three large cream pipes overhead; bare concrete over the stands
//   - stands on the field side, tiled white, open over a counter, a coloured band over the opening lettered with what
//     is sold and the stand's name standing on the band in lit letters
//   - on the street side cream common brick, the Cubs Store's glazed upper floor over the marquee gates, and its doors
//   - round dark green bins, black posts with green belts, low ribbed metal screens at the queues, green condiment
//     stations, television sets hung from the steel, green signs giving the aisles
// Only wording a photograph shows is used; the list of what could not be read is in research/LEARNINGS.md.
//
// Sizes were measured on 22 December 2026: IMG 5002, 5319, 4986, IMG021 and IMG025 solved together (lens lengths from the file
// pages, queue posts taken as 39 in tall), IMG020, IMG 8627 and IMG 8630 read roughly (research/catalog/concourse.md, section 1d).
//
// Feet; y up. Merged into the batches of OldConcourse and three of its own.
// ---------------------------------------------------------------------------------------------

type Reg = readonly [number, number, number, number];
const AW = 2048, AH = 1536, NW = 2048, NH = 1024;

/** The stands, by station along the walk (the stand fills the bays from k0 to k1). Words on the band left to right; '' is a stretch of band no photograph shows or none can be read. */
export interface Stand { k0: number; k1: number; band: 'G' | 'R' | 'N' | 'C' | 'B'; words: string[]; name: keyof typeof NEON | null; nameH: number; black?: boolean; brick?: boolean }
export const STANDS: Stand[] = [
  // "Left Field Classics" by columns 6 and 7, 4 July 2024 (IMG 8630)
  { k0: 0, k1: 4, band: 'G', words: ['HOT DOGS', 'CHICKEN TENDERS', 'FRIES', 'SIGNATURE SANDWICHES', 'NACHOS', 'ICE CREAM'], name: 'leftFieldClassics', nameH: 1.95 },
  // "Third Base Classics" just before columns 15 and 16, 4 January 2025 (IMG 4985, 4986); "T BEER" and "EESEBURGER" show, the rest of those two words behind a column
  { k0: 13, k1: 19, band: 'G', words: ['DRAFT BEER', 'CHICKEN TENDERS', 'CHEESEBURGER', 'FRIES', 'ICE CREAM'], name: 'thirdBaseClassics', nameH: 1.95 },
  // "COCKTAILS" by columns 19 and 20, 28 September 2024 (IMG020): its C is behind a column; the band, of the columns' own
  // putty colour, starts with a word beginning CRA that is hidden; brick inside, with a dark board of wines too small to read
  { k0: 23, k1: 26, band: 'C', words: ['', 'WINE', 'PREMIUM SPIRITS', 'PEANUTS'], name: 'cocktails', nameH: 1.6, brick: true },
  // a blue band lettered PRETZELS under letters starting CH, columns 21-23, 28 September 2024 (IMG020), and its far end
  // lettered PEANUTS on 4 January 2025 (IMG 4993): taken as a second Chicago Dogs with the band of the one below
  { k0: 28, k1: 32, band: 'N', words: ['PRETZELS', 'DRAFT BEER', 'ITALIAN BEEF', 'PEANUTS'], name: 'chicagoDogs', nameH: 1.7, black: true },
  // "MARQUEE CLASSICS" in red neon by columns 30-32, across from the marquee gates, 4 July 2024 and 4 January 2025 (IMG 8627, 4996, 5318, 5319)
  { k0: 46, k1: 51, band: 'R', words: ['DRAFT BEER', 'CHICKEN TENDERS', 'POPCORN', 'CHEESEBURGERS'], name: 'marqueeClassics', nameH: 1.75 },
  // "BEER & WINE" in tall white letters on a grey-blue band, the next stand along from Marquee Classics, 4 January 2025 (IMG 5319)
  { k0: 51, k1: 52, band: 'B', words: ['CRAFT BEER', 'WINE BY THE GLASS', 'PEANUTS'], name: 'beerWine', nameH: 1.7 },
  // "CHICAGO DOGS" by columns 37 and 38, 28 September 2024 (IMG021): white letters on a navy band, the counter's front black
  { k0: 61, k1: 65, band: 'N', words: ['PRETZELS', 'DRAFT BEER', 'ITALIAN BEEF', 'PEANUTS'], name: 'chicagoDogs', nameH: 1.7, black: true },
  // a green band ending NACHOS, FRIES, ICE CREAM at column 45, 4 January 2025 (IMG 5002); its name and the rest of the band are out of the picture
  { k0: 71, k1: 76, band: 'G', words: ['', '', 'NACHOS', 'FRIES', 'ICE CREAM'], name: null, nameH: 0 },
  // a red band starting HOT DOGS under white letters "ADDISON STREE..." by columns 46 and 47, the same photograph; the
  // rest of the name is behind a television set, so no name is drawn
  { k0: 78, k1: 82, band: 'R', words: ['HOT DOGS', '', ''], name: null, nameH: 0 },
];
/** The column number at station k: 31 is opposite the marquee gates, directly behind home plate, and one column stands at every other station. */
export const columnNumber = (k: number) => 31 + (k - 48) / 2;
const NUM0 = 7, NUM1 = 55;

const BAND = { G: '#1e6a44', R: '#c12a22', N: '#1b2160', C: '#8a8873', B: '#5b6b8f' } as const;
const WORDS: [keyof typeof BAND, string][] = [
  ['G', 'HOT DOGS'], ['G', 'CHICKEN TENDERS'], ['G', 'FRIES'], ['G', 'SIGNATURE SANDWICHES'], ['G', 'NACHOS'], ['G', 'ICE CREAM'], ['G', 'DRAFT BEER'], ['G', 'CHEESEBURGER'],
  ['R', 'DRAFT BEER'], ['R', 'CHICKEN TENDERS'], ['R', 'POPCORN'], ['R', 'CHEESEBURGERS'], ['R', 'HOT DOGS'],
  ['N', 'PRETZELS'], ['N', 'DRAFT BEER'], ['N', 'ITALIAN BEEF'], ['N', 'PEANUTS'],
  ['C', 'WINE'], ['C', 'PREMIUM SPIRITS'], ['C', 'PEANUTS'],
  ['B', 'CRAFT BEER'], ['B', 'WINE BY THE GLASS'], ['B', 'PEANUTS'],
];
const wordReg = new Map<string, Reg>();
{ let x = 0, y = 392; for (const [col, t] of WORDS) { const w = 30 + t.length * 30; if (x + w > AW) { x = 0; y += 60; } wordReg.set(col + '|' + t, [x, y, w, 56]); x += w + 4; } }
const GLASS_WORDS = ['JERSEYS', 'T-SHIRTS', 'HEADWEAR', 'SWEATSHIRTS', 'JACKETS', 'NOVELTIES'] as const; // on the band under the Cubs Store's upper windows (IMG 8627, 5314, 5319)

/** Places on the sheet of signs, in pixels. */
export const A = {
  interior: [1536, 0, 384, 352], interiorBrick: [1090, 1196, 350, 190], exitL: [1450, 1196, 150, 96], exitR: [1450, 1296, 150, 96], counter: [0, 1392, 256, 96], shop: [264, 1392, 256, 140], shopDoor: [528, 1392, 256, 140], screen: [792, 1392, 256, 140],
  swG: [8, 704, 16, 16], swR: [40, 704, 16, 16], swN: [72, 704, 16, 16], swC: [104, 704, 16, 16], swB: [232, 704, 16, 16], firstAid: [1860, 1120, 170, 110], swDark: [136, 704, 16, 16], swGlass: [168, 704, 16, 16],
  signA: [0, 740, 1024, 270], signB: [1024, 740, 1000, 200], signSmall: [1024, 950, 240, 110],
  portal110: [1280, 950, 300, 64], portal123: [1590, 950, 300, 64],
  blade: [0, 1020, 150, 360], storeHead: [160, 1020, 400, 96], cashless: [580, 1020, 80, 110], grabGo: [670, 1020, 200, 60], exit: [1900, 950, 110, 150],
  women: [1000, 1020, 96, 96], men: [1104, 1020, 96, 96], swBlack: [200, 704, 16, 16], club: [1210, 1100, 420, 84], clubDoor: [1640, 1100, 200, 240],
} as const;
const glassWord = (k: number): Reg => [160 + (k % 3) * 310, 1140 + Math.floor(k / 3) * 54, 300, 48];
const numRegion = (n: number): Reg => { const k = Math.max(NUM0, Math.min(NUM1, n)) - NUM0; return [(k % 16) * 96, Math.floor(k / 16) * 96, 96, 96]; };
/** Places on the sheet of lit letters. */
export const NEON = {
  marqueeClassics: [0, 0, 1900, 170], chicagoDogs: [0, 180, 1390, 170], cubsStore: [0, 360, 1120, 150], cocktails: [1160, 360, 880, 150],
  thirdBaseClassics: [0, 520, 1400, 200], leftFieldClassics: [0, 730, 1400, 200], cubsGlass: [1420, 520, 600, 200], storeGlass: [1420, 730, 620, 170], beerWine: [0, 936, 420, 86], cubsAuthentics: [440, 936, 900, 86],
} as const;

const sans = (px: number, wt = 700) => `${wt} ${px}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
const cond = (px: number, wt = 700) => `${wt} ${px}px "Arial Narrow", "Roboto Condensed", "Helvetica Neue", Arial, sans-serif`;
const geo = (px: number) => `800 ${px}px Futura, "Century Gothic", "Avenir Next", "Trebuchet MS", Arial, sans-serif`;
const script = (px: number) => `italic 700 ${px}px "Brush Script MT", "Snell Roundhand", "Segoe Script", "Dancing Script", "Apple Chancery", Z003, "URW Chancery L", Georgia, serif`;
/** Letters set apart by `track` px, centred on (cx, cy), squeezed to fit `maxW`. */
function spaced(c: CanvasRenderingContext2D, text: string, cx: number, cy: number, track: number, maxW: number) {
  const ch = [...text], ws = ch.map(g => c.measureText(g).width), total = ws.reduce((a, b) => a + b, 0) + track * (ch.length - 1), s = Math.min(1, maxW / total);
  c.save(); c.translate(cx, cy); c.scale(s, 1); c.textAlign = 'left'; c.textBaseline = 'middle'; let x = -total / 2;
  ch.forEach((g, i) => { c.fillText(g, x, 0); x += ws[i] + track; }); c.restore();
}
function arrow(c: CanvasRenderingContext2D, x: number, y: number, s: number, turn: number) { // pointing right before `turn` (radians, clockwise on the sheet)
  c.save(); c.translate(x, y); c.rotate(turn); c.fillStyle = '#e2b93b'; c.beginPath();
  c.moveTo(-s, -s * 0.28); c.lineTo(s * 0.1, -s * 0.28); c.lineTo(s * 0.1, -s * 0.72); c.lineTo(s, 0); c.lineTo(s * 0.1, s * 0.72); c.lineTo(s * 0.1, s * 0.28); c.lineTo(-s, s * 0.28); c.closePath(); c.fill(); c.restore();
}

function signs(): THREE.CanvasTexture {
  return T.canvasTex('conc24Signs', AW, AH, (c) => {
    const GREEN = '#1c4631', PALE = '#f1efe6';
    c.fillStyle = '#16201b'; c.fillRect(0, 0, AW, AH);
    // the column numbers: white on a dark green plate (4 July 2024, 28 September 2024, 4 January 2025)
    for (let n = NUM0; n <= NUM1; n++) { const [x, y, w, h] = numRegion(n); c.fillStyle = '#1d3a2b'; c.fillRect(x, y, w, h); c.fillStyle = PALE; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = cond(66); c.fillText(String(n), x + w / 2, y + h / 2 + 4, w - 14); }
    // the inside of a stand, seen over its counter: white tile, a row of menu screens, shelves and steel (4 January 2025, IMG 4996)
    { const [x, y, w, h] = A.interior; c.fillStyle = '#e7e6df'; c.fillRect(x, y, w, h);
      c.strokeStyle = 'rgba(120,120,112,0.35)'; c.lineWidth = 1; for (let r = 0; r * 11 < h; r++) { c.beginPath(); c.moveTo(x, y + r * 11); c.lineTo(x + w, y + r * 11); c.stroke(); for (let k = -1; k * 22 < w; k++) { const tx = x + k * 22 + (r % 2) * 11; if (tx > x && tx < x + w) { c.beginPath(); c.moveTo(tx, y + r * 11); c.lineTo(tx, y + r * 11 + 11); c.stroke(); } } }
      const top = c.createLinearGradient(0, y, 0, y + 40); top.addColorStop(0, 'rgba(40,40,36,0.35)'); top.addColorStop(1, 'rgba(40,40,36,0)'); c.fillStyle = top; c.fillRect(x, y, w, 40);
      for (let k = 0; k < 3; k++) { const sx = x + 22 + k * 118, sy = y + 34; c.fillStyle = '#17191b'; c.fillRect(sx, sy, 106, 62); const g = c.createLinearGradient(0, sy, 0, sy + 62); g.addColorStop(0, '#d9eef8'); g.addColorStop(1, '#b7dcee'); c.fillStyle = g; c.fillRect(sx + 3, sy + 3, 100, 56);
        c.fillStyle = k === 1 ? '#2a86a8' : '#2f6f9c'; c.fillRect(sx + 3, sy + 3, 100, 12); c.fillStyle = 'rgba(30,52,70,0.55)'; for (let r = 0; r < 5; r++) c.fillRect(sx + 9, sy + 21 + r * 7, 40 + hash(k * 3.1 + r) * 44, 3); } // the lines of a menu, too small to read
      c.fillStyle = '#2b2e30'; c.fillRect(x, y + 214, w, 138); c.fillStyle = '#b9bdbf'; c.fillRect(x, y + 206, w, 10);              // the back counter
      c.fillStyle = '#8f9496'; c.fillRect(x + 250, y + 120, 96, 86); c.fillStyle = '#d7dadb'; c.fillRect(x + 258, y + 128, 80, 52);           // a steel cabinet
      c.fillStyle = '#23262a'; c.fillRect(x + 20, y + 112, 74, 94); c.fillStyle = '#f3f6f7'; c.fillRect(x + 26, y + 118, 62, 82); c.fillStyle = 'rgba(200,60,50,0.8)'; for (let r = 0; r < 4; r++) c.fillRect(x + 30, y + 124 + r * 19, 54, 9); // a glass-fronted cooler
      for (let r = 0; r < 3; r++) { c.fillStyle = '#9c2f28'; c.fillRect(x + 118, y + 132 + r * 24, 112, 5); for (let k = 0; k < 7; k++) { c.fillStyle = ['#d8b25a', '#c98a3c', '#e6d7a0'][(k + r) % 3]; c.fillRect(x + 122 + k * 15, y + 121 + r * 24, 12, 11); } } // warming shelves
    }
    // the inside of the Cocktails stand: common brick, a dark blue board, a steel shelf of bottles and cans (28 September 2024, IMG020)
    { const [x, y, w, h] = A.interiorBrick; c.fillStyle = '#9a8f80'; c.fillRect(x, y, w, h);
      for (let r = 0; r * 9 < h; r++) for (let k = -1; k * 24 < w; k++) { const g = hash(r * 5.3 + k * 2.7), t = hash(r * 1.9 + k * 7.1), bx = x + k * 24 + (r % 2) * 12; c.fillStyle = t > 0.85 ? `rgb(${104 + g * 20 | 0},${78 + g * 14 | 0},${60 + g * 10 | 0})` : t > 0.5 ? `rgb(${168 + g * 20 | 0},${116 + g * 18 | 0},${84 + g * 14 | 0})` : `rgb(${186 + g * 18 | 0},${154 + g * 18 | 0},${112 + g * 16 | 0})`; c.fillRect(Math.max(x, bx + 1), y + r * 9 + 1, Math.min(22, x + w - bx - 1), 7); }
      c.fillStyle = '#1b3350'; c.fillRect(x + 60, y + 30, 150, 74); c.fillStyle = 'rgba(214,226,236,0.6)'; for (let r = 0; r < 4; r++) { c.fillRect(x + 70, y + 42 + r * 15, 26, 4); c.fillRect(x + 104, y + 42 + r * 15, 60 + hash(r * 3.3) * 34, 4); }
      c.fillStyle = '#b9bdbf'; c.fillRect(x, y + 138, w, 6); for (let k = 0; k < 20; k++) { c.fillStyle = ['#c9342a', '#2d7a3a', '#e3e0d6', '#27418a', '#d8b25a'][k % 5]; c.fillRect(x + 200 + k * 7, y + 120, 5, 18); }
      c.fillStyle = '#2b2e30'; c.fillRect(x, y + 144, w, h - 144); }
    // EXIT in red on a white box, a red arrow under it (28 September 2024, IMG020; 4 January 2025, IMG 4991). Two faces: the arrow is turned on the back so that both point the same way.
    for (const [reg, left] of [[A.exitL, true], [A.exitR, false]] as const) { const [x, y, w, h] = reg; c.fillStyle = '#f1f0ea'; c.fillRect(x, y, w, h); c.strokeStyle = '#9a9c98'; c.lineWidth = 2; c.strokeRect(x + 1, y + 1, w - 2, h - 2);
      c.fillStyle = '#d8281c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = cond(58, 700); c.fillText('EXIT', x + w / 2, y + 36, w - 24);
      const s2 = left ? 1 : -1, ax = x + w / 2; c.beginPath(); c.moveTo(ax - s2 * 44, y + 76); c.lineTo(ax - s2 * 26, y + 66); c.lineTo(ax - s2 * 26, y + 72); c.lineTo(ax + s2 * 44, y + 72); c.lineTo(ax + s2 * 44, y + 80); c.lineTo(ax - s2 * 26, y + 80); c.lineTo(ax - s2 * 26, y + 86); c.closePath(); c.fill(); }
    // the bands' words: white capitals on the band's colour
    for (const [col, t] of WORDS) { const [x, y, w, h] = wordReg.get(col + '|' + t)!; c.fillStyle = BAND[col]; c.fillRect(x - 2, y - 2, w + 4, h + 4); c.fillStyle = '#fbfaf4'; c.font = sans(33, 700); spaced(c, t, x + w / 2, y + h / 2 + 2, 5, w - 22); }
    for (const [reg, col] of [[A.swG, BAND.G], [A.swR, BAND.R], [A.swN, BAND.N], [A.swC, BAND.C], [A.swB, BAND.B], [A.swDark, '#17261f'], [A.swGlass, '#1b2b26'], [A.swBlack, '#141617']] as const) { const [x, y, w, h] = reg; c.fillStyle = col; c.fillRect(x - 6, y - 6, w + 12, h + 12); }
    // The board by Third Base Classics, 4 January 2025 (IMG 4986). A column hides the middle of its left half: "3-8 / 10",
    // "-209", "300L 40" and "NS" show, and the rest is filled in from the right half's ranges, which start at 110 and 210.
    { const [x, y, w, h] = A.signA; c.fillStyle = GREEN; c.fillRect(x, y, w, h); c.fillStyle = '#17392a'; c.fillRect(x, y, w, 62);
      c.fillStyle = PALE; c.font = sans(30, 500); spaced(c, 'WRIGLEY FIELD', x + w / 2, y + 33, 10, 420);
      c.strokeStyle = PALE; c.lineWidth = 2; for (const sx of [x + 40, x + w - 300]) for (const dy of [28, 36]) { c.beginPath(); c.moveTo(sx, y + dy); c.lineTo(sx + 260, y + dy); c.stroke(); }
      c.strokeStyle = '#143424'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + w / 2, y + 66); c.lineTo(x + w / 2, y + h - 6); c.stroke();
      c.fillStyle = PALE; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = cond(56); c.fillText('3-8 / 101-109 / 201-209', x + w * 0.25, y + 150, w / 2 - 40); c.font = cond(34); c.fillText('300L 400L SECTIONS', x + w * 0.25, y + 214, w / 2 - 60);
      arrow(c, x + w * 0.75, y + 100, 20, 0); c.fillStyle = PALE; c.font = cond(56); c.fillText('9-32 / 110-134 / 210-233', x + w * 0.75, y + 164, w / 2 - 40); c.font = cond(34); c.fillText('300R 400R SECTIONS', x + w * 0.75, y + 226, w / 2 - 60); }
    // The board by column 53, 28 September 2024 (IMG025): three panels, an arrow over each
    { const [x, y, w, h] = A.signB; c.fillStyle = GREEN; c.fillRect(x, y, w, h); c.strokeStyle = '#143424'; c.lineWidth = 4;
      for (const f of [1 / 3, 2 / 3]) { c.beginPath(); c.moveTo(x + w * f, y + 6); c.lineTo(x + w * f, y + h - 6); c.stroke(); }
      const cell = (k: number, turn: number, a: string, b: string, big: boolean) => { const cx = x + w * (k + 0.5) / 3; arrow(c, cx, y + 36, 16, turn); c.fillStyle = PALE; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = cond(big ? 50 : 46); c.fillText(a, cx, y + 98, w / 3 - 30);
        if (big) c.fillText(b, cx, y + 152, w / 3 - 30); else { c.font = sans(25, 500); spaced(c, b, cx, y + 150, 3, w / 3 - 60); } };
      cell(0, -Math.PI * 0.75, '200 300R 400R', 'SECTIONS', false); cell(1, -Math.PI / 2, '3-26 / 101-127', '202-227', true); cell(2, -Math.PI / 2, '300L 400L', 'SECTIONS', false); }
    // the small board by the Cubs Store, 4 January 2025 (IMG 5319)
    { const [x, y, w, h] = A.signSmall; c.fillStyle = GREEN; c.fillRect(x, y, w, h); arrow(c, x + w / 2, y + 22, 13, -Math.PI / 2); c.fillStyle = PALE; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = cond(40); c.fillText('200 300R 400R', x + w / 2, y + 62, w - 24); c.font = sans(19, 500); spaced(c, 'SECTIONS', x + w / 2, y + 93, 3, w - 60); }
    // the aisles over the stairs to the seats: 110-112 and 123-125 (4 January 2025, IMG 4986 and 5002)
    for (const [reg, t] of [[A.portal110, '110-112 / 210-212'], [A.portal123, '123-125 / 223-225']] as const) { const [x, y, w, h] = reg; c.fillStyle = GREEN; c.fillRect(x, y, w, h); c.fillStyle = PALE; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = cond(42, 600); c.fillText(t, x + w / 2, y + h / 2 + 2, w - 30); }
    // the hanging board by column 20, 28 September 2024 (IMG020): stairs, the words, an arrow to the left
    { const [x, y, w, h] = A.blade; c.fillStyle = GREEN; c.fillRect(x, y, w, h); c.strokeStyle = '#e8dfc4'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 48, y + 34); for (let k = 0; k < 4; k++) { c.lineTo(x + 58 + k * 12, y + 34 + k * 10); c.lineTo(x + 58 + k * 12, y + 44 + k * 10); } c.stroke();
      c.fillStyle = '#e8dfc4'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = cond(30); ['STAIRS TO', '', 'AMERICAN', 'AIRLINES', '1914 CLUB'].forEach((t, j) => { if (t) c.fillText(t, x + w / 2, y + 112 + j * 34 - (j > 1 ? 14 : 0), w - 22); });
      arrow(c, x + w / 2, y + 300, 22, Math.PI); }
    // the panels over the Cubs Store's windows, 4 January 2025 (IMG 5319): the words in white beside a ruled flourish (the club's C beside them is left off)
    { const [x, y, w, h] = A.storeHead; c.fillStyle = GREEN; c.fillRect(x, y, w, h); c.fillStyle = PALE; c.font = sans(40, 800); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CUBS STORE', x + w / 2 + 30, y + h / 2 + 2, 250);
      c.strokeStyle = PALE; c.lineWidth = 2; for (const dy of [-5, 5]) { c.beginPath(); c.moveTo(x + 14, y + h / 2 + dy); c.lineTo(x + 84, y + h / 2 + dy); c.stroke(); } }
    GLASS_WORDS.forEach((t, k) => { const [x, y, w, h] = glassWord(k); c.fillStyle = '#1b2b26'; c.fillRect(x - 2, y - 2, w + 4, h + 4); c.fillStyle = '#c9d2cc'; c.font = sans(26, 500); spaced(c, t, x + w / 2, y + h / 2 + 1, 6, w - 30); });
    // small plates: "CASHLESS PAYMENT ONLY" on the stands' posts (IMG 4996, 5002), "GRAB & GO" (IMG 5002), "EXIT" at the end of a queue (IMG 5002)
    { const [x, y, w, h] = A.cashless; c.fillStyle = '#1d3a2b'; c.fillRect(x, y, w, h); c.strokeStyle = PALE; c.lineWidth = 2; c.beginPath(); c.arc(x + w / 2, y + 26, 14, 0, 7); c.stroke(); c.strokeRect(x + w / 2 - 8, y + 21, 16, 10);
      c.fillStyle = PALE; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = sans(13, 700); ['CASHLESS', 'PAYMENT', 'ONLY'].forEach((t, j) => c.fillText(t, x + w / 2, y + 58 + j * 17, w - 8)); }
    { const [x, y, w, h] = A.grabGo; c.fillStyle = '#1a2622'; c.fillRect(x, y, w, h); c.fillStyle = PALE; c.font = sans(30, 800); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GRAB & GO', x + w / 2, y + h / 2 + 2, w - 20); }
    { const [x, y, w, h] = A.exit; c.fillStyle = '#1d3a2b'; c.fillRect(x, y, w, h); c.strokeStyle = PALE; c.lineWidth = 2; c.strokeRect(x + 6, y + 6, w - 12, h - 12); c.fillStyle = PALE; c.font = sans(34, 800); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EXIT', x + w / 2, y + h / 2, w - 22); }
    // the first-aid room's plate, white on blue, on the street side by column 35 (4 January 2025, IMG 5319)
    { const [x, y, w, h] = A.firstAid; c.fillStyle = '#1d3f9a'; c.fillRect(x, y, w, h); c.fillStyle = '#f4f6fb'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = sans(25, 800); c.fillText('FIRST AID', x + w / 2, y + 34, w - 20);
      c.fillRect(x + 14, y + 55, w - 28, 2); c.font = sans(16, 600); c.fillText('ADVOCATE', x + w / 2, y + 74, w - 24); c.fillText('HEALTH CARE', x + w / 2, y + 93, w - 24); }
    // the restroom plates on the brick: a white figure on green (28 September 2024, IMG020 and IMG025; 4 January 2025, IMG 5001)
    for (const [reg, woman] of [[A.women, true], [A.men, false]] as const) { const [x, y, w, h] = reg; c.fillStyle = '#1f5a3b'; c.fillRect(x, y, w, h); c.fillStyle = PALE; c.beginPath(); c.arc(x + w / 2, y + 22, 9, 0, 7); c.fill();
      if (woman) { c.beginPath(); c.moveTo(x + w / 2, y + 32); c.lineTo(x + w / 2 - 19, y + 68); c.lineTo(x + w / 2 + 19, y + 68); c.closePath(); c.fill(); c.fillRect(x + w / 2 - 9, y + 68, 6, 18); c.fillRect(x + w / 2 + 3, y + 68, 6, 18); }
      else { c.fillRect(x + w / 2 - 12, y + 34, 24, 30); c.fillRect(x + w / 2 - 11, y + 64, 9, 24); c.fillRect(x + w / 2 + 2, y + 64, 9, 24); } }
    // the 1914 Club's door on the field side, 4 January 2025 (IMG 4993): the name on a stone-coloured lintel, black doors with gold arches and the year on a shield
    { const [x, y, w, h] = A.club; c.fillStyle = '#cfc6ad'; c.fillRect(x, y, w, h); c.fillStyle = '#4b4636'; c.textBaseline = 'middle'; c.textAlign = 'right'; c.font = sans(24, 600); c.fillText('American', x + 150, y + 30, 130); c.fillText('Airlines', x + 150, y + 58, 130);
      c.fillStyle = '#9a7a2e'; c.textAlign = 'left'; c.font = sans(34, 800); c.fillText('1914', x + 212, y + 30, 150); c.font = sans(20, 700); spaced(c, 'CLUB', x + 262, y + 62, 8, 130); c.strokeStyle = '#9a7a2e'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 168, y + 16); c.lineTo(x + 196, y + 68); c.stroke(); }
    { const [x, y, w, h] = A.clubDoor; c.fillStyle = '#111312'; c.fillRect(x, y, w, h); c.strokeStyle = '#b08d3a'; c.lineWidth = 2; c.strokeRect(x + 6, y + 6, w - 12, h - 12); c.beginPath(); c.moveTo(x + w / 2, y + 6); c.lineTo(x + w / 2, y + h - 6); c.stroke();
      for (const cx of [x + w * 0.27, x + w * 0.73]) { for (const r of [20, 30, 40]) { c.beginPath(); c.arc(cx, y + 96, r, Math.PI, 0); c.stroke(); } c.fillStyle = '#b08d3a'; c.beginPath(); c.moveTo(cx - 18, y + 100); c.lineTo(cx + 18, y + 100); c.lineTo(cx + 18, y + 124); c.lineTo(cx, y + 138); c.lineTo(cx - 18, y + 124); c.closePath(); c.fill();
        c.fillStyle = '#111312'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = sans(13, 800); c.fillText('1914', cx, y + 116, 32); c.strokeRect(cx - 34, y + 176, 68, 46); } }
    // white tile under a stand's counter (IMG 4996)
    { const [x, y, w, h] = A.counter; c.fillStyle = '#e9e8e1'; c.fillRect(x, y, w, h); c.strokeStyle = 'rgba(112,112,104,0.5)'; c.lineWidth = 1; for (let r = 0; r * 8 <= h; r++) { c.beginPath(); c.moveTo(x, y + r * 8 + 0.5); c.lineTo(x + w, y + r * 8 + 0.5); c.stroke(); for (let k = 0; k * 14 < w + 14; k++) { const tx = x + k * 14 + (r % 2) * 7; if (tx > x && tx < x + w) { c.beginPath(); c.moveTo(tx + 0.5, y + r * 8); c.lineTo(tx + 0.5, y + r * 8 + 8); c.stroke(); } } }
      const g = c.createLinearGradient(0, y + h - 22, 0, y + h); g.addColorStop(0, 'rgba(70,64,54,0)'); g.addColorStop(1, 'rgba(70,64,54,0.3)'); c.fillStyle = g; c.fillRect(x, y + h - 22, w, 22); }
    // the shop's windows and its doors, lit from inside (4 January 2025, IMG 5314; 28 September 2024, IMG025): shelves of
    // folded shirts and a rail of jerseys, too far in to read; the doors' leaves stand open in pale frames
    for (const [reg, door] of [[A.shop, false], [A.shopDoor, true]] as const) { const [x, y, w, h] = reg; const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#efe7d4'); g.addColorStop(0.75, '#ddd3be'); g.addColorStop(1, '#b9ac93'); c.fillStyle = g; c.fillRect(x, y, w, h);
      for (let r = 0; r < 3; r++) { const sy = y + 20 + r * 22; c.fillStyle = '#8d8369'; c.fillRect(x, sy + 15, w, 3); for (let k = 0; k * 11 < w; k++) { c.fillStyle = ['#2a4f9e', '#e9e8e2', '#22356f', '#b7c4dc', '#a63232', '#e9e8e2'][Math.floor(hash(k * 3.1 + r * 7.7 + (door ? 2 : 0)) * 6)]; c.fillRect(x + k * 11 + 1, sy + 4, 9, 11); } }
      c.fillStyle = '#6f6650'; c.fillRect(x, y + 88, w, 3);
      for (let k = 0; k * 15 < w; k++) { const q = hash(k * 5.3 + (door ? 9 : 0)); c.fillStyle = q > 0.66 ? '#2a4f9e' : q > 0.33 ? '#ecebe6' : '#1f2f63'; c.fillRect(x + k * 15 + 1, y + 92, 13, 30 + q * 6); if (q > 0.33 && q <= 0.66) { c.fillStyle = 'rgba(42,79,158,0.5)'; for (let j = 0; j < 3; j++) c.fillRect(x + k * 15 + 3 + j * 4, y + 92, 1, 30); } }
      c.fillStyle = '#b9b8a6'; const bars = door ? [0, 0.25, 0.5, 0.75, 1] : [0, 0.5, 1]; for (const f of bars) c.fillRect(x + f * (w - 7), y, 7, h); c.fillRect(x, y, w, 6); c.fillRect(x, y + h - 8, w, 8); if (!door) c.fillRect(x, y + h * 0.26, w, 4);
      if (door) { c.fillStyle = 'rgba(214,226,224,0.28)'; c.fillRect(x + 7, y + 6, w * 0.25 - 7, h - 14); c.fillRect(x + w * 0.75, y + 6, w * 0.25 - 7, h - 14); c.fillStyle = '#8f8e7e'; c.fillRect(x + w * 0.21, y + h * 0.5, 4, 26); c.fillRect(x + w * 0.78, y + h * 0.5, 4, 26); } }
    // a television's screen: the field under lights
    { const [x, y, w, h] = A.screen; const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#254a7c'); g.addColorStop(0.45, '#3b6f9c'); g.addColorStop(0.46, '#3f7a44'); g.addColorStop(1, '#2f6436'); c.fillStyle = g; c.fillRect(x, y, w, h);
      c.fillStyle = '#b98f62'; c.beginPath(); c.ellipse(x + w * 0.5, y + h * 0.82, w * 0.2, h * 0.12, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(12,18,30,0.75)'; c.fillRect(x + 8, y + h - 26, w * 0.46, 18); }
  }, false);
}

function letters(): THREE.CanvasTexture {
  return T.canvasTex('conc24Letters', NW, NH, (c) => {
    c.clearRect(0, 0, NW, NH); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    // Each name fills its place on the sheet from side to side, whichever of the faces above the machine has: the
    // letters are drawn at the place's height, then widened or narrowed (by a third at most) to its width.
    const fit = (t: string, [x, y, w, h]: Reg, font: string, pad: number, draw: () => void) => {
      c.font = font; const k = Math.max(0.6, Math.min(1.35, (w - pad) / c.measureText(t).width));
      c.save(); c.translate(x + w / 2, y + h / 2 + 4); c.scale(k, 1); draw(); c.restore();
    };
    // tubes of neon round the edge of each letter: a hot core in a coloured glow
    const tube = (t: string, reg: Reg, glow: string, core: string, fill: string | null) => fit(t, reg, geo(reg[3] * 0.74), 50, () => {
      c.save(); c.shadowColor = glow; c.shadowBlur = 16; c.strokeStyle = glow; c.lineWidth = 10; c.strokeText(t, 0, 0); c.restore();
      if (fill) { c.fillStyle = fill; c.fillText(t, 0, 0); }
      c.strokeStyle = core; c.lineWidth = 3.5; c.strokeText(t, 0, 0);
    });
    tube('MARQUEE CLASSICS', NEON.marqueeClassics, '#ff3a1c', '#ffe1d2', 'rgba(120,18,10,0.55)'); // red, open-faced (4 January 2025, IMG 5318)
    tube('CHICAGO DOGS', NEON.chicagoDogs, '#3757ff', '#ffffff', '#e9eeff');                        // white faces in a blue glow (28 September 2024, IMG021)
    tube('CUBS STORE', NEON.cubsStore, '#1746ff', '#bcd0ff', '#2d63ff');                            // blue (4 January 2025, IMG 5314; 28 September 2024, IMG025)
    // CUBS AUTHENTICS, blue: "CUBS AUT" and "CS" show either side of a column and the letters between are filled in (4 January 2025, IMG 5319)
    tube('CUBS AUTHENTICS', NEON.cubsAuthentics, '#1746ff', '#bcd0ff', '#2d8bff');
    // BEER & WINE: tall narrow white letters (the same photograph)
    fit('BEER & WINE', NEON.beerWine, cond(76, 800), 24, () => { c.save(); c.shadowColor = '#dfe8ff'; c.shadowBlur = 10; c.fillStyle = '#ffffff'; c.fillText('BEER & WINE', 0, 0); c.restore(); });
    // COCKTAILS: white letters in a pale halo (28 September 2024, IMG020)
    fit('COCKTAILS', NEON.cocktails, geo(NEON.cocktails[3] * 0.74), 50, () => { c.save(); c.shadowColor = '#ffe9d6'; c.shadowBlur = 14; c.fillStyle = '#fffaf4'; c.fillText('COCKTAILS', 0, 0); c.restore(); c.fillStyle = '#fffaf4'; c.fillText('COCKTAILS', 0, 0); });
    // the Classics stands' names: white script with a dark edge (4 July 2024, IMG 8630; 4 January 2025, IMG 4985)
    for (const [t, reg] of [['Third Base Classics', NEON.thirdBaseClassics], ['Left Field Classics', NEON.leftFieldClassics]] as const)
      fit(t, reg, script(reg[3] * 0.74), 44, () => { c.strokeStyle = '#12301f'; c.lineWidth = 9; c.strokeText(t, 0, 0); c.fillStyle = '#fffdf6'; c.fillText(t, 0, 0); });
    // CUBS STORE across the shop's upper windows, pale on the glass (4 July 2024, IMG 8627; 4 January 2025, IMG 4995)
    for (const [t, reg] of [['CUBS', NEON.cubsGlass], ['STORE', NEON.storeGlass]] as const) fit(t, reg, geo(reg[3] * 0.8), 24, () => { c.fillStyle = 'rgba(198,210,208,0.86)'; c.fillText(t, 0, 0); });
  }, false);
}

const mats = registerCache(new Map<string, THREE.Material>());
function shared<M extends THREE.Material>(key: string, make: () => M): M { let m = mats.get(key) as M | undefined; if (!m) { m = make(); mats.set(key, m); } return m; }

export class Concourse2024 extends Concourse2016 {
  private art: THREE.BufferGeometry[] = [];  // the sheet of signs, softly lit
  private lit: THREE.BufferGeometry[] = [];  // the same sheet shown bright: screens, shop windows, the insides of the stands
  private neon: THREE.BufferGeometry[] = []; // letters that glow, cut out of their sheet

  /** A panel of the signs, its centre at p, facing n (level, unit): read the right way round from the side n points to. */
  sign(p: THREE.Vector3, n: THREE.Vector3, w: number, h: number, [x, y, pw, ph]: Reg, bright = false) {
    const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (x + uv.getX(i) * pw) / AW, 1 - (y + (1 - uv.getY(i)) * ph) / AH);
    g.rotateY(Math.atan2(n.x, n.z)); g.translate(p.x, p.y, p.z); (bright ? this.lit : this.art).push(g.toNonIndexed());
  }
  /** Lit letters, the panel's centre at p, facing n; `h` high, as wide as the letters' place on the sheet makes it. Returns the width. */
  lettering(p: THREE.Vector3, n: THREE.Vector3, h: number, key: keyof typeof NEON) {
    const [x, y, pw, ph] = NEON[key], w = h * pw / ph, g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (x + uv.getX(i) * pw) / NW, 1 - (y + (1 - uv.getY(i)) * ph) / NH);
    g.rotateY(Math.atan2(n.x, n.z)); g.translate(p.x, p.y, p.z); this.neon.push(g.toNonIndexed()); return w;
  }
  static letteringWidth(h: number, key: keyof typeof NEON) { return h * NEON[key][2] / NEON[key][3]; }
  static wordWidth(h: number, band: Stand['band'], t: string) { const r = wordReg.get(band + '|' + t)!; return h * r[2] / r[3]; }
  /** A word on a stand's band: centre p, facing n, `h` high. */
  word(p: THREE.Vector3, n: THREE.Vector3, h: number, band: Stand['band'], t: string) { const r = wordReg.get(band + '|' + t)!; this.sign(p, n, h * r[2] / r[3], h, r); }
  glassWord(p: THREE.Vector3, n: THREE.Vector3, h: number, k: number) { const r = glassWord(k % GLASS_WORDS.length); this.sign(p, n, h * r[2] / r[3], h, r); }
  /**
   * Four corners mapped to a place on the sheet: a and b along the bottom, c above b, d above a. Turned to face `face`;
   * where that swaps the corners the picture is mirrored, so this is for tile, colour and windows, never lettering.
   */
  quad(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, [x, y, pw, ph]: Reg, face: THREE.Vector3, bright = false) {
    if (b.clone().sub(a).cross(d.clone().sub(a)).dot(face) < 0) { [a, b] = [b, a]; [c, d] = [d, c]; }
    const g = new THREE.BufferGeometry().setFromPoints([a, b, c, a, c, d]), u0 = x / AW, u1 = (x + pw) / AW, v0 = 1 - (y + ph) / AH, v1 = 1 - y / AH;
    g.setAttribute('uv', new THREE.Float32BufferAttribute([u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1], 2)); g.computeVertexNormals(); (bright ? this.lit : this.art).push(g);
  }
  /** A glowing bar from a to b: a tube light. */
  tubeLight(a: THREE.Vector3, b: THREE.Vector3, w = 0.45) {
    const len = a.distanceTo(b); if (len < 0.01) return; const g = new THREE.BoxGeometry(w, 0.1, len), m = new THREE.Matrix4().lookAt(a, b, new THREE.Vector3(0, 1, 0)); m.setPosition(a.clone().add(b).multiplyScalar(0.5)); g.applyMatrix4(m); this.glow.push(g.toNonIndexed());
  }
  /** A dome-shaded light: the rim of its shade at p, its stem up to `top` (4 July 2024, 28 September 2024, 4 January 2025). */
  dome(p: THREE.Vector3, top: number) {
    const shade = new THREE.CylinderGeometry(0.17, 0.8, 0.46, 14, 1, true); shade.translate(p.x, p.y + 0.23, p.z); this.shade(shade, 0x1b2622);
    const neck = new THREE.CylinderGeometry(0.17, 0.17, 0.3, 10); neck.translate(p.x, p.y + 0.6, p.z); this.tint(neck, 0x1b2622);
    this.bar(p.clone().setY(p.y + 0.74), p.clone().setY(top), 0.06, 0.06, 0x2a2c2d);
    const lens = new THREE.CircleGeometry(0.75, 16); lens.rotateX(Math.PI / 2); lens.translate(p.x, p.y + 0.05, p.z); this.glow.push(lens.toNonIndexed());
  }
  /**
   * A column of built-up steel, its foot at p on the floor and its head at `top`: about 9 in across, flanges across the walk
   * so that a flat face looks each way along it, standing on a square of concrete let into the pavers (4 January 2025,
   * IMG 5002). With a number, an 8 in plate on both of those faces, its lower edge 7.8 ft up (measured).
   */
  column(p: THREE.Vector3, al: THREE.Vector3, top: number, num = NaN) {
    const K = 0xb9b8a6, mid = p.clone().setY((p.y + top) / 2), H = top - p.y, ac = new THREE.Vector3(al.z, 0, -al.x);
    for (const sg of [-1, 1]) this.box(mid.clone().addScaledVector(al, sg * 0.37), al, 0.78, H, 0.09, K);
    this.box(mid, al, 0.1, H, 0.66, 0xa9a897); this.box(p.clone().setY(top - 0.1), al, 1.3, 0.2, 1.2, K);
    this.box(p.clone().setY(p.y + 0.02), al, 1.9, 0.04, 1.9, 0xa7a297); this.box(p.clone().setY(p.y + 0.14), al, 0.98, 0.24, 0.92, K);
    for (let y = p.y + 3.2; y < top - 1; y += 3.1) for (const sd of [-1, 1]) this.box(p.clone().setY(y).addScaledVector(ac, sd * 0.34), ac, 0.66, 0.4, 0.06, K); // batten plates across the open sides
    if (num >= NUM0 && num <= NUM1 && Number.isInteger(num)) for (const sg of [-1, 1]) { const q = p.clone().setY(p.y + 8.17).addScaledVector(al, sg * 0.43), n = al.clone().multiplyScalar(sg);
      this.box(q, n, 0.74, 0.72, 0.04, 0x152a1f); this.sign(q.clone().addScaledVector(n, 0.03), n, 0.7, 0.68, numRegion(num)); }
  }
  /** A bank of `n` conduits side by side, a to b along its middle. */
  conduits(a: THREE.Vector3, b: THREE.Vector3, n: number, hex = 0xcbc6b8) {
    const along = b.clone().sub(a); if (along.lengthSq() < 1e-4) return; along.normalize(); const side = new THREE.Vector3(-along.z, 0, along.x);
    for (let k = 0; k < n; k++) { const o = (k - (n - 1) / 2) * 0.24; this.bar(a.clone().addScaledVector(side, o), b.clone().addScaledVector(side, o), 0.13, 0.13, k % 4 === 3 ? 0xb4b7b3 : hex); }
  }
  /** A strut under a bank of conduit at p, `half` ft each way along `side`, a rod at each end up to `top`. */
  rack(p: THREE.Vector3, side: THREE.Vector3, half: number, top: number) {
    const a = p.clone().addScaledVector(side, -half).setY(p.y - 0.14), b = p.clone().addScaledVector(side, half).setY(p.y - 0.14);
    this.bar(a, b, 0.14, 0.12, 0x9fa29e); this.bar(a, a.clone().setY(top), 0.045, 0.045, 0x9fa29e); this.bar(b, b.clone().setY(top), 0.045, 0.045, 0x9fa29e);
  }
  /** A length of sheet-metal duct, a to b. */
  duct(a: THREE.Vector3, b: THREE.Vector3) { this.bar(a, b, 2.3, 1.15, 0xb2b5b0); const ax = b.clone().sub(a).normalize(); this.bar(b.clone().addScaledVector(ax, -0.08), b.clone().addScaledVector(ax, 0.08), 2.42, 1.27, 0x9c9f9b); }
  /** A round dark green bin with a domed black lid, on the floor at p (IMG 8627, 4986, 5002). The marks on the bins are left off. */
  override bin(p: THREE.Vector3) {
    const body = new THREE.CylinderGeometry(0.98, 0.9, 2.75, 18); body.translate(p.x, p.y + 1.375, p.z); this.tint(body, 0x244232);
    for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; this.bar(new THREE.Vector3(p.x + Math.cos(a) * 0.97, p.y + 0.25, p.z + Math.sin(a) * 0.97), new THREE.Vector3(p.x + Math.cos(a) * 1.0, p.y + 2.7, p.z + Math.sin(a) * 1.0), 0.07, 0.07, 0x1a3225); } // the ribs
    const lid = new THREE.SphereGeometry(1.03, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2); lid.scale(1, 0.62, 1); lid.translate(p.x, p.y + 2.75, p.z); this.tint(lid, 0x1a1c1b);
  }
  /** A black post on a round foot at p, 3.2 ft high. */
  post(p: THREE.Vector3) {
    const foot = new THREE.CylinderGeometry(0.56, 0.6, 0.09, 14); foot.translate(p.x, p.y + 0.045, p.z); this.tint(foot, 0x151617);
    const pole = new THREE.CylinderGeometry(0.085, 0.085, 3.15, 8); pole.translate(p.x, p.y + 1.62, p.z); this.tint(pole, 0x1b1c1d);
  }
  /** The green belt between two posts. */
  belt(a: THREE.Vector3, b: THREE.Vector3) { this.bar(a.clone().setY(a.y + 3.0), b.clone().setY(b.y + 3.0), 0.03, 0.17, 0x1f5a3b); }
  /** A low ribbed metal screen from a to b on the floor (IMG 4996, 5002). */
  screen(a: THREE.Vector3, b: THREE.Vector3) {
    const up = (v: THREE.Vector3, y: number) => v.clone().setY(v.y + y);
    this.bar(up(a, 1.95), up(b, 1.95), 0.09, 3.1, 0xb6babb);
    for (let k = 0; k < 9; k++) this.bar(up(a, 0.55 + k * 0.34), up(b, 0.55 + k * 0.34), 0.13, 0.07, 0xd0d3d3); // the ribs catch the light
    for (const v of [a, b]) { this.bar(up(v, 0), up(v, 3.6), 0.16, 0.16, 0x9a9e9f); const foot = new THREE.CylinderGeometry(0.42, 0.46, 0.08, 12); foot.translate(v.x, v.y + 0.04, v.z); this.tint(foot, 0x8d9192); }
  }
  /**
   * A condiment station on the floor at p, its long side along `al`: a low dark green cabinet with louvred doors under a
   * steel top, a yellow jug and a red one, steel dispensers (28 September 2024, IMG021; 4 January 2025, IMG 5001). The
   * maker's name along its side is left off.
   */
  kiosk(p: THREE.Vector3, al: THREE.Vector3) {
    const at = (y: number, s = 0) => p.clone().setY(p.y + y).addScaledVector(al, s), side = new THREE.Vector3(al.z, 0, -al.x);
    this.box(at(1.7), al, 2.5, 3.0, 9, 0x1f3d2c); this.box(at(0.1), al, 2.6, 0.2, 9.1, 0x15251c); this.box(at(3.26), al, 2.75, 0.12, 9.3, 0xb9bcbd);
    for (const sd of [-1, 1]) for (let k = 0; k < 5; k++) for (let r = 0; r < 5; r++) this.box(at(1.0 + r * 0.36, (k - 2) * 1.7).addScaledVector(side, sd * 1.26), side, 1.3, 0.06, 0.04, 0x162c20); // the louvres
    [[0xd9b21f, -3.2], [0x7c2a1f, -2.2]].forEach(([hex, s]) => { const g = new THREE.CylinderGeometry(0.36, 0.4, 0.85, 12); const q = at(3.74, s); g.translate(q.x, q.y, q.z); this.tint(g, hex);
      const lid = new THREE.CylinderGeometry(0.3, 0.36, 0.12, 12); lid.translate(q.x, q.y + 0.48, q.z); this.tint(lid, 0x2a2c2d); });
    for (const s of [-0.6, 0.5, 1.6]) { this.box(at(3.72, s), al, 0.7, 0.8, 0.55, 0xc4c7c8); this.box(at(4.2, s), al, 0.12, 0.2, 0.12, 0x8d9192); }
    this.box(at(3.5, 3.2), al, 1.4, 0.34, 1.0, 0x202224); // napkins
  }
  /**
   * A lit EXIT box hung from the steel: its centre at p, its front facing n. `left`: the arrow on the front points to the
   * reader's left; the back's arrow is turned to point the same way.
   */
  exitBox(p: THREE.Vector3, n: THREE.Vector3, left: boolean, top: number) {
    this.box(p, n, 1.5, 0.98, 0.32, 0xdedcd4); this.sign(p.clone().addScaledVector(n, 0.17), n, 1.42, 0.91, left ? A.exitL : A.exitR, true); this.sign(p.clone().addScaledVector(n, -0.17), n.clone().negate(), 1.42, 0.91, left ? A.exitR : A.exitL, true);
    this.bar(p.clone().setY(p.y + 0.68), p.clone().setY(top), 0.07, 0.07, 0x9a9e9f);
  }
  /** A white box on a column, up near the steel: its centre at p, standing off toward n (IMG 5002). */
  antenna(p: THREE.Vector3, n: THREE.Vector3) { this.box(p.clone().addScaledVector(n, 1.15), n, 1.5, 1.9, 0.55, 0xe6e5df); this.bar(p.clone().addScaledVector(n, 0.5), p.clone().addScaledVector(n, 0.9), 0.14, 0.14, 0x9a9e9f); }
  /** A television set hung from the steel: the screen's centre at p, facing n. */
  override tv(p: THREE.Vector3, n: THREE.Vector3, top: number) {
    this.box(p.clone().addScaledVector(n, -0.2), n, 5.0, 2.95, 0.3, 0x101214); this.sign(p.clone().addScaledVector(n, -0.03), n, 4.7, 2.65, A.screen, true);
    this.bar(p.clone().addScaledVector(n, -0.35).setY(p.y + 1.45), p.clone().addScaledVector(n, -0.35).setY(top), 0.16, 0.16, 0x2a2c2d);
  }
  /** A green board hung from the steel: the middle of its top edge at p, read from the side n points to; the back is plain. */
  board(p: THREE.Vector3, n: THREE.Vector3, w: number, h: number, reg: Reg, top: number) {
    const side = new THREE.Vector3(n.z, 0, -n.x), c = p.clone().setY(p.y - h / 2);
    this.box(c, n, w + 0.16, h + 0.16, 0.3, 0x143424); this.sign(c.clone().addScaledVector(n, 0.16), n, w, h, reg);
    for (const sg of [-1, 1]) this.bar(p.clone().addScaledVector(side, sg * w * 0.4), p.clone().addScaledVector(side, sg * w * 0.4).setY(top), 0.07, 0.07, 0x2a2c2d);
  }
  /** The aisles over a stair to the seats: a green beam from a to b, the numbers on the side n points to. */
  portal(a: THREE.Vector3, b: THREE.Vector3, n: THREE.Vector3, reg: Reg) {
    this.bar(a, b, 0.45, 1.5, 0x173a2a); const c = a.clone().lerp(b, 0.5).addScaledVector(n, 0.24), h = 1.1; this.sign(c, n, Math.min(h * reg[2] / reg[3], a.distanceTo(b) - 0.6), h, reg);
  }
  /** A plain door set in a wall: the middle of its sill at p, facing n. */
  plainDoor(p: THREE.Vector3, n: THREE.Vector3, w: number, h: number, hex: number, frame = 0xb9b8a6) {
    this.box(p.clone().setY(p.y + h / 2 + 0.12).addScaledVector(n, 0.04), n, w + 0.6, h + 0.24, 0.08, frame); this.box(p.clone().setY(p.y + h / 2).addScaledVector(n, 0.07), n, w, h, 0.08, hex);
    this.bar(p.clone().setY(p.y + 0.1).addScaledVector(n, 0.12), p.clone().setY(p.y + h).addScaledVector(n, 0.12), 0.05, 0.03, 0x4a4032); // the meeting of the two leaves
  }
  /** Painted boxes for the stands and shop fronts, which the park builds bay by bay. */
  slab(a: THREE.Vector3, b: THREE.Vector3, w: number, h: number, hex: number) { this.bar(a, b, w, h, hex); }
  block(p: THREE.Vector3, n: THREE.Vector3, w: number, h: number, d: number, hex: number) { this.box(p, n, w, h, d, hex); }

  override flush(add: (g: THREE.BufferGeometry, m: THREE.Material) => void) {
    super.flush(add);
    const sheet = (key: string, e: number) => shared(key, () => { const t = signs(); return new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: e, roughness: 0.75 }); });
    if (this.art.length) add(mergeGeometries(this.art)!, sheet('conc24A', 0.5));
    if (this.lit.length) add(mergeGeometries(this.lit)!, sheet('conc24L', 0.95));
    if (this.neon.length) add(mergeGeometries(this.neon)!, shared('conc24N', () => { const t = letters(); return new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 1, transparent: true, alphaTest: 0.06, roughness: 0.6 }); }));
  }
}

/**
 * Brick pavers in running bond, their long sides across the walk: red-brown and grey-brown mixed, thin dark joints (4 January
 * 2025, IMG 5002; 28 September 2024, IMG021, IMG025). 768 px = 8 ft: 24 courses along the walk (x), 12 bricks across (y).
 */
export function paverTexture24(): THREE.CanvasTexture {
  return T.canvasTex('conc24Pavers', 768, 768, (c, w, h) => {
    c.fillStyle = '#4a4039'; c.fillRect(0, 0, w, h);
    const cw = w / 24, bl = h / 12;
    for (let k = 0; k < 24; k++) for (let b = -1; b < 12; b++) {
      const y = (b + (k % 2) * 0.5) * bl, bb = ((b % 12) + 12) % 12, g = hash(k * 12.9898 + bb * 78.233), t = hash(k * 3.31 + bb * 9.17);
      const col = t > 0.62 ? `rgb(${104 + g * 22 | 0},${92 + g * 18 | 0},${82 + g * 16 | 0})` : `rgb(${128 + g * 30 | 0},${90 + g * 22 | 0},${74 + g * 18 | 0})`;
      c.fillStyle = col; c.fillRect(k * cw + 1, y + 1, cw - 2, bl - 2);
      if (b === -1) c.fillRect(k * cw + 1, y + h + 1, cw - 2, bl - 2);
    }
    for (let i = 0; i < 26; i++) { const x = hash(i * 5.3) * w, y = hash(i * 8.9) * h, r = 40 + hash(i * 2.2) * 100, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(30,22,16,${0.05 + hash(i * 4.4) * 0.08})`); g.addColorStop(1, 'rgba(30,22,16,0)'); c.fillStyle = g; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) c.fillRect(x - r + ox, y - r + oy, r * 2, r * 2); }
  });
}
/** The strips between the panels: grey pavers stacked with their joints in line, a single buff course down each edge (IMG 5002, IMG021). 40 in across (y), 16 in along (x). */
export function paverBandTexture(): THREE.CanvasTexture {
  return T.canvasTex('conc24Band', 128, 320, (c, w, h) => {
    c.fillStyle = '#4a4139'; c.fillRect(0, 0, w, h);
    for (let k = 0; k < 4; k++) for (let b = 0; b < 4; b++) { const g = hash(k * 7.7 + b * 3.1); c.fillStyle = `rgb(${100 + g * 24 | 0},${88 + g * 20 | 0},${78 + g * 18 | 0})`; c.fillRect(k * 32 + 1, 32 + b * 64 + 1, 30, 62); }
    for (const y of [0, h - 32]) for (let k = 0; k < 2; k++) { const g = hash(k * 5.1 + y); c.fillStyle = `rgb(${176 + g * 16 | 0},${138 + g * 14 | 0},${98 + g * 12 | 0})`; c.fillRect(k * 64 + 1, y + 1, 62, 30); }
  });
}
/** Chicago common brick, buff to salmon-brown with dark ones among them, in running bond (28 September 2024, IMG025; 4 January 2025, IMG 5001). 512 px = 8 ft. */
export function commonBrickTexture(): THREE.CanvasTexture {
  return T.canvasTex('conc24Brick', 512, 512, (c, w, h) => {
    c.fillStyle = '#83766a'; c.fillRect(0, 0, w, h);
    const bw = w / 12, bh = h / 32;
    for (let r = 0; r < 32; r++) for (let k = -1; k < 12; k++) {
      const x = (k + (r % 2) * 0.5) * bw, kk = ((k % 12) + 12) % 12, g = hash(r * 7.13 + kk * 3.71), t = hash(r * 2.9 + kk * 11.3);
      c.fillStyle = t > 0.92 ? `rgb(${112 + g * 22 | 0},${86 + g * 16 | 0},${68 + g * 12 | 0})` : t > 0.55 ? `rgb(${158 + g * 20 | 0},${117 + g * 18 | 0},${90 + g * 16 | 0})` : `rgb(${172 + g * 20 | 0},${142 + g * 20 | 0},${108 + g * 18 | 0})`;
      c.fillRect(x + 1.5, r * bh + 1.5, bw - 3, bh - 3);
    }
    for (let i = 0; i < 16; i++) { const x = hash(i * 6.1) * w, y = hash(i * 9.7) * h, r = 30 + hash(i * 3.3) * 60, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(60,50,40,0.10)'); g.addColorStop(1, 'rgba(60,50,40,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  });
}
/** The Cubs Store's upper windows: dark glass in putty-coloured bars, the shop's lights dim behind (4 January 2025, IMG 4995). 256 px = 8 ft. */
export function shopGlassTexture(): THREE.CanvasTexture {
  return T.canvasTex('conc24Glass', 256, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1b282d'); g.addColorStop(0.6, '#26363b'); g.addColorStop(1, '#34474a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 3; i++) { const x = 30 + hash(i * 3.7) * (w - 60), y = 24 + hash(i * 5.9) * 60, q = c.createRadialGradient(x, y, 0, x, y, 20); q.addColorStop(0, 'rgba(255,240,205,0.22)'); q.addColorStop(1, 'rgba(255,240,205,0)'); c.fillStyle = q; c.fillRect(x - 20, y - 20, 40, 40); }
    c.fillStyle = '#a9a998'; for (const x of [0, 128]) c.fillRect(x - 3, 0, 6, h); c.fillRect(253, 0, 3, h); c.fillRect(0, 0, w, 4); c.fillRect(0, 160, w, 4);
  });
}
