import { castPlayer, type Man } from './bronze';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { P2, Station, lerp } from './geom';
import * as T from './textures';
import { blockText, ironTex, signTex } from './texturesExt';
import { Kit, Path } from './exterior';
import { alphaMat, concreteMat, mat, sharedMat, steelMat } from './park';
import { nightGlow } from './daylight';

export interface GateSpec { /** Half the length of street line taken by the open gate, feet (0: no open gateway). */ half: number; fenceH: number; canopyY: number }
/** The bleacher entrance at Waveland and Sheffield. Since the 2006 rebuild it is an open sweep of iron fencing under the stand. */
export function bleacherGateSpec(year: number): GateSpec {
  if (year >= 2015) return { half: 50, fenceH: 10.5, canopyY: 12.2 };
  if (year >= 2006) return { half: 57, fenceH: 10.5, canopyY: 12.6 }; // the 2006 sweep is about 110-120 ft round (streetwalls.md 1b)
  return { half: 0, fenceH: 0, canopyY: 0 };
}

/** The lower deck round the gate since 2015: its floor, and how far in from its edge the front of the food stand on it is. */
const DECK15 = 20;
/** Where the front of the food stand stands: six points of its foot read off the 2022 aerial (camera solved from the field and the
 *  street lines; a few feet either way), field feet, from Sheffield round to Waveland. */
const STAND_FOOT: P2[] = [[393.4, 230.6], [393.7, 265.6], [385.5, 293.5], [366.9, 317.8], [343.1, 332.8], [309.5, 340.1]];
/** The stand's line against the street line `op`: how far out its front is at a distance along it (negative: inside), its two ends and
 *  the opening in its middle. */
function standLine(op: Path, sGate: number) {
  const pts = STAND_FOOT.map(p => { const s = op.nearest(p), q = op.at(s).p; return [s, -Math.hypot(p[0] - q[0], p[1] - q[1])] as P2; }).sort((a, b) => a[0] - b[0]);
  const front = (s: number) => { if (s <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (s <= pts[i][0]) { const k = (s - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]); return lerp(pts[i - 1][1], pts[i][1], k); } return pts[pts.length - 1][1]; };
  return { front, S0: pts[0][0], S1: pts[pts.length - 1][0], M0: sGate - 7, M1: sGate + 27 };
}
/** What stands on the lower deck behind the bleacher gate since the 2015 rebuilding, from the 2022 aerial (public/photos/aerial-from-
 *  center-field-2022.jpg; the camera solved, so the places are good to a few feet): a curved one-storey food stand under a pale
 *  roof, about 220 ft long, open in the middle under a trellis, its windows under the blue boards (2021 photograph of the gate at dusk,
 *  2018 photograph); queue posts before the counters; a stair at each end up to the walk behind the center-field rows; green bins
 *  and standing tables along the rail. */
function deck2015(kit: Kit, x: Ctx) {
  const { op, sGate } = x, y = DECK15 - 0.1, { front, S0, S1, M0, M1 } = standLine(op, sGate);
  const back = (s: number) => front(s) - lerp(17, 14, Math.min(1, Math.abs(s - sGate - 10) / 100));
  const frontM = sharedMat('deckStand2', () => mat({ map: T.canvasTex('deckStandTex2', 256, 256, (c, W, h) => {
    // one bay, about 4.7 ft wide and 10 ft high: brown-grey boards, a dark serving window over a pale counter
    c.fillStyle = '#8b7a63'; c.fillRect(0, 0, W, h); c.fillStyle = 'rgba(50,38,26,0.35)'; for (let k = 0; k < 10; k++) c.fillRect(0, k * h / 10, W, 2);
    c.fillStyle = '#16191a'; c.fillRect(W * 0.1, h * 0.26, W * 0.8, h * 0.38); c.fillStyle = '#3a3c38'; for (const k of [0.2, 0.52]) c.fillRect(W * k, h * 0.27, W * 0.24, h * 0.13);
    c.fillStyle = '#c9c4b4'; c.fillRect(0, h * 0.64, W, h * 0.035); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, 0, W, h * 0.05); c.fillRect(0, h * 0.675, W, h * 0.02);
  }), roughness: 0.75 })), roofM = concreteMat('#c9c5b8'), edgeM = steelMat(0x27473a), inM = sharedMat('deckIn', () => new THREE.MeshStandardMaterial({ color: 0x3b3a34, roughness: 0.95, side: THREE.DoubleSide }));
  // flat faces between points of the stand's own line: (distance along the street line, feet out from it, height)
  type Q = [number, number, number]; const v = (q: Q) => op.pos(q[0], q[1], q[2]);
  const face = (m: THREE.Material, a: Q, b: Q, c: Q, d: Q, uv: number[] = [0, 0, 1, 1]) => { // a, b, c, d counter-clockwise as seen when `op` is handed +1
    const p = op.handed > 0 ? [a, b, c, d] : [b, a, d, c], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p.flatMap(q => v(q).toArray()), 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); kit.raw(g, m); };
  const N = 48, w = (S1 - S0) / N, EAVE = 3.4;
  for (let i = 0; i < N; i++) {
    const a = S0 + i * w, b = a + w, fa = front(a), fb = front(b), ba = back(a), bb = back(b), mid = (a + b) / 2 > M0 && (a + b) / 2 < M1;
    if (!mid) {
      face(frontM, [a, fa, y], [b, fb, y], [b, fb, y + 10], [a, fa, y + 10]);
      for (const m of [1, -1]) if (m > 0) face(inM, [b, bb, y], [a, ba, y], [a, ba, y + 10.8], [b, bb, y + 10.8]);
      // the roof over the counters, and its dark underside and edge
      face(roofM, [a, fa + EAVE, y + 10.9], [b, fb + EAVE, y + 10.9], [b, bb, y + 11.3], [a, ba, y + 11.3], [0, 0, w / 10, 2]);
      face(inM, [b, fb + EAVE, y + 10.1], [a, fa + EAVE, y + 10.1], [a, ba, y + 10.4], [b, bb, y + 10.4]);
    }
    face(edgeM, [a, fa + EAVE, y + 10.1], [b, fb + EAVE, y + 10.1], [b, fb + EAVE, y + 10.95], [a, fa + EAVE, y + 10.95]); // the green edge beam runs on across the opening
  }
  for (const s of [S0, S1, M0, M1]) { const f = front(s), d = f - back(s); kit.box(op, s, 0.6, 10.8, d, y, inM, back(s)); }
  // the opening between the two roofs: a trellis of green beams over the way through, a dark hatch behind it
  for (let i = 0; i <= 4; i++) { const s = lerp(M0, M1, i / 4), f = front(s) + EAVE, d = i % 4 ? 11 : f - back(s); kit.box(op, s, 0.5, 0.8, d, y + 10.15, edgeM, f - d); }
  for (const s of [lerp(M0, M1, 0.33), lerp(M0, M1, 0.67)]) kit.box(op, s, 0.6, 10.2, 0.6, y, edgeM, front(s) + 1);
  { const s = (M0 + M1) / 2; kit.box(op, s, 12, 9.4, 7, y, frontM, back(s) + 0.5); kit.box(op, s, 12.6, 0.7, 7.6, y + 9.4, sharedMat('deckHatch', () => mat({ color: 0x1b1d1d, roughness: 0.8 })), back(s) + 0.2); }
  // counters: a pale shelf under the windows
  for (const [p, q] of [[S0, M0], [M1, S1]]) for (let i = 0; i < 12; i++) { const s = lerp(p, q, (i + 0.5) / 12); kit.box(op, s, (q - p) / 12 * 0.8, 0.25, 1.1, y + 3.5, roofM, front(s) - 0.1); }
  // posts for the queues on the deck in front of the counters
  for (let s = S0 + 8; s < S1 - 6; s += 8.5) if (s < M0 - 3 || s > M1 + 3) for (const o of [5.5, 9]) { kit.box(op, s, 0.16, 3.2, 0.16, y, edgeM, front(s) + o); kit.box(op, s, 0.9, 0.12, 0.9, y, edgeM, front(s) + o - 0.4); }
  for (const sg of [-1, 1]) {
    // the stair: 7 ft wide, its foot toward the corner of the deck, climbing toward the scoreboard to the walk behind the rows
    const end = sg < 0 ? S0 : S1, s0 = end + sg * 30, s1 = end + sg * 7, r1 = x.rim(s1), top = Math.max(y + 8, Math.min(y + 17, r1.top)), n = Math.round((top - y) / 0.62), stepM = concreteMat('#b7b2a6');
    const o = (_k: number) => front(end) - 9;
    for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; kit.box(op, s0 + (s1 - s0) * k, Math.abs(s1 - s0) / n + 0.1, 0.62, 7, y + (top - y) * (i / n), stepM, o(k)); }
    // its sloping stringers and rails
    const ds = (s1 - s0) * op.handed, L = Math.hypot(ds, top - y), tilt = Math.atan2(top - y, ds), flip = ds < 0 ? tilt - Math.PI : tilt;
    for (const e of [0, 7]) {
      const bar = (h: number, d: number, up: number) => { const g = new THREE.BoxGeometry(L, h, d); g.rotateZ(flip); kit.put(op, (s0 + s1) / 2, g, edgeM, o(0.5) + e, (y + top) / 2 + up); };
      bar(1.6, 0.3, -0.35); bar(0.16, 0.16, 3.6); bar(0.1, 0.1, 2.2);
      for (let i = 0; i <= 6; i++) { const k = i / 6; kit.box(op, s0 + (s1 - s0) * k, 0.16, 3.5, 0.16, y + (top - y) * k, edgeM, o(0.5) + e); }
    }
  }
  // bins and standing tables along the rail
  const binM = steelMat(0x264a3a), topM = concreteMat('#8f8a7e');
  for (let i = -5; i <= 5; i++) {
    const s = sGate + i * 17.5 + 5; kit.box(op, s, 1.9, 3.4, 1.9, y, binM, -5.2); if (i % 2) continue;
    const c = new THREE.CylinderGeometry(1.15, 1.15, 0.14, 14), l = new THREE.CylinderGeometry(0.12, 0.35, 3.4, 8); kit.put(op, s + 8, c, topM, -5, y + 3.45); kit.put(op, s + 8, l, binM, -5, y + 1.7);
  }
}

interface Ctx {
  year: number; op: Path; sGate: number; gate: GateSpec; gated: Station[][]; lf: Path | null; brickHalf: number; lfBoardS: number; topH: (s: Station) => number;
  /** 2006-14: how far the brick wall stands in from the street line, and the walkway level at a distance along it. */
  set: number; walk: (sd: number) => number;
  /** 2006-14: where the brick face actually stands, as an offset from the street line along the path's normal (the stations
   *  run obliquely to the street, so the face is a little less than `set` in). */
  wallOut: (sd: number) => number;
  /** 2015 on: how far in from the street line the rows and what stands over the lower deck end, and the height of their edge. */
  rim: (sd: number) => { in: number; top: number };
  brick: THREE.Material; soffit: THREE.Material; steel: THREE.Material;
  add: (feature: string, geo: THREE.BufferGeometry, material: THREE.Material, opts?: { cast?: boolean; receive?: boolean }) => THREE.Mesh;
  ribbon: (st: Station[], profile: (D: number, s: Station, i: number) => P2[], uvScale?: P2, flip?: boolean) => THREE.BufferGeometry;
}

const lit = (key: string, map: THREE.Texture, o: THREE.MeshStandardMaterialParameters = {}) => sharedMat('sign' + key, () => new THREE.MeshStandardMaterial({ map, roughness: 0.6, ...o }));
const cut = (key: string, map: THREE.Texture, o: THREE.MeshStandardMaterialParameters = {}) => sharedMat('cut' + key, () => new THREE.MeshStandardMaterial({ map, transparent: true, alphaTest: 0.35, roughness: 0.6, side: THREE.DoubleSide, ...o }));

/** White capitals on a transparent ground: one sign of separate letters. */
function lettersTex(text: string, color = '#f4f2ea', gap = 0.9, weight = 0.15): THREE.CanvasTexture {
  return T.canvasTex('letters' + text + color + gap, 1024, 96, (c, w, h) => { c.clearRect(0, 0, w, h); blockText(c, text, w / 2, h / 2, h * 0.78, { color, gap, weight, maxW: w * 0.98 }); }, false);
}
/** The brewer's red bow-tie sign over the gate (2006 on). */
function bowtieTex(): THREE.CanvasTexture {
  return T.canvasTex('bowtie', 512, 160, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const tie = (g: number, col: string) => { c.beginPath(); c.moveTo(g, g * 0.6); c.lineTo(w / 2, h * 0.16 + g); c.lineTo(w - g, g * 0.6); c.lineTo(w - g * 2.4, h / 2); c.lineTo(w - g, h - g * 0.6); c.lineTo(w / 2, h * 0.84 - g); c.lineTo(g, h - g * 0.6); c.lineTo(g * 2.4, h / 2); c.closePath(); c.fillStyle = col; c.fill(); };
    tie(2, '#f1efe8'); tie(9, '#c3202a');
    c.fillStyle = '#f7f5ee'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'italic 700 82px Georgia, "Times New Roman", serif'; c.fillText('Budweiser', w / 2, h / 2 + 4, w * 0.74);
  }, false);
}
/** The "BUD LIGHT" logotype on the gate, 2006-11: brushed-silver capitals, an oval swoosh round the L (2006, 2007 photographs). */
function budLightTex(): THREE.CanvasTexture {
  return T.canvasTex('budlight2', 512, 96, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'italic 900 62px Arial, Helvetica, sans-serif';
    c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = '#5d6266'; c.strokeText('BUD LIGHT', w / 2, h / 2 + 2, w * 0.92);
    c.fillStyle = '#e6e8e9'; c.fillText('BUD LIGHT', w / 2, h / 2 + 2, w * 0.92);
    c.strokeStyle = '#dfe2e4'; c.lineWidth = 5; c.beginPath(); c.ellipse(w * 0.66, h / 2 + 4, w * 0.27, h * 0.4, -0.06, Math.PI * 0.55, Math.PI * 2.32); c.stroke();
  }, false);
}
/** BLEACHERS in silver serif capitals beside BUD LIGHT, 2006-11 (2006, 2007 photographs). */
function serifBleachersTex(): THREE.CanvasTexture {
  return T.canvasTex('blSerif', 512, 72, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '600 58px Georgia, "Times New Roman", serif';
    c.fillStyle = '#d9dcdd'; c.fillText('BLEACHERS', w / 2, h / 2 + 3, w * 0.97);
  }, false);
}
/** BLEACHERS in condensed white capitals beside the bow-tie, 2012-14 (2012 photographs). Tile 9.5 x 2.2 ft. */
function condensedBleachersTex(): THREE.CanvasTexture {
  return T.canvasTex('blCond', 512, 119, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 104px "Arial Narrow", Arial, sans-serif';
    c.fillStyle = '#f1f0ea'; c.fillText('BLEACHERS', w / 2, h / 2 + 4, w * 0.97);
  }, false);
}
/** BLEACHERS in spaced white capitals on the lit green band under the bow-tie, 2015 on (2021 dusk photograph). */
function bleacherBandTex(): THREE.CanvasTexture {
  return T.canvasTex('blBand', 1024, 80, (c, w, h) => {
    c.fillStyle = '#1d3f2c'; c.fillRect(0, 0, w, h); blockText(c, 'BLEACHERS', w / 2, h / 2, h * 0.56, { color: '#f7f6f0', gap: 1.6, weight: 0.17 });
  }, false);
}
function gateNoTex(n: string): THREE.CanvasTexture {
  return signTex('gateNo' + n, { w: 128, h: 160, bg: '#1d3f2c', border: '#e9e6da', borderW: 4, lines: [], extra: (c, w, h) => { blockText(c, 'GATE', w / 2, h * 0.22, h * 0.15, { gap: 0.3 }); blockText(c, n, w / 2, h * 0.62, h * 0.44, { weight: 0.2, gap: 0.12 }); } });
}
function ticketsTex(): THREE.CanvasTexture {
  return signTex('ticketsBand', { w: 512, h: 72, bg: '#1d3f2c', lines: [], extra: (c, w, h) => { blockText(c, 'TICKETS', w / 2, h / 2, h * 0.56, { gap: 0.8, weight: 0.16 }); } });
}
/** Black steel pickets, 8 ft: a rail top and bottom, a bar every 5 in. One tile is 4 ft. */
function picketTex(): THREE.CanvasTexture {
  return T.canvasTex('picketLF', 128, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = '#16191a';
    c.fillRect(0, h * 0.04, w, 6); c.fillRect(0, h * 0.9, w, 6); for (let i = 0; i < 10; i++) c.fillRect(i * w / 10 + 2, 0, 5, h);
  });
}
/** A gate leaf in the Waveland picket fence: a dark green frame with a rail a third of the way up, pickets between
 *  (2018 corner photograph). One tile is one leaf, 5 x 8 ft. */
function picketLeafTex(): THREE.CanvasTexture {
  return T.canvasTex('picketLeaf', 80, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = '#16191a'; for (let i = 0; i < 6; i++) c.fillRect(8 + i * (w - 16) / 6 + 2, 0, 3, h);
    c.fillStyle = '#1f3a2c'; c.fillRect(0, 0, 7, h); c.fillRect(w - 7, 0, 7, h); c.fillRect(0, 0, w, 6); c.fillRect(0, h - 8, w, 8); c.fillRect(0, h * 0.64, w, 6);
  });
}
/** A green rule board hung under the gate header: white lines of small print (not legible at this scale, so no wording). */
function ruleBoardTex(): THREE.CanvasTexture {
  return T.canvasTex('ruleBoard', 96, 64, (c, w, h) => {
    c.fillStyle = '#1d4a35'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e9e6da'; c.lineWidth = 2; c.strokeRect(3, 3, w - 6, h - 6);
    c.fillStyle = '#e9e6da'; for (let i = 0; i < 5; i++) { const lw = w * (0.55 + 0.25 * ((i * 7) % 3) / 2); c.fillRect((w - lw) / 2, 11 + i * 9.5, lw, 3.5); }
  }, false);
}
/** Ticket windows in a wall: dark glass in pale surrounds, a counter ledge under them. One tile is one window. */
function ticketWindowTex(): THREE.CanvasTexture {
  return T.canvasTex('tktWin', 128, 192, (c, w, h) => {
    c.fillStyle = '#d6cfba'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d3f2c'; c.fillRect(8, 8, w - 16, h - 44);
    const g = c.createLinearGradient(0, 14, 0, h - 40); g.addColorStop(0, '#3c4a52'); g.addColorStop(1, '#10161a'); c.fillStyle = g; c.fillRect(14, 14, w - 28, h - 56);
    c.fillStyle = '#b9b2a0'; c.fillRect(0, h - 34, w, 10); c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(0, h - 24, w, 4);
  }, false);
}

/** Harry Caray by Lou Cella, dedicated April 12, 1999 (2005 photograph research/img/exterior/2005_harry_caray_statue.jpg,
 *  2010 photograph research/img/p2/scoreboard/2010_caray_statue_at_gate.jpg). Larger than life, leaning forward in a zip
 *  jacket with the Cubs roundel on its left breast, the big glasses, the microphone thrust out in his right hand and the left
 *  arm flung wide; he rises from the thighs out of a mass of fans' faces, between two little grandstands, on a polished black
 *  granite plinth about 4 ft each way. The plinth stands corner-on to the statue: the dedication on the face to his left, his
 *  call on the face to his right. +z is the way he faces. */
export function carayStatue(): THREE.Group {
  const g = new THREE.Group();
  const granite = sharedMat('graniteBlack', () => mat({ color: 0x111213, roughness: 0.12, metalness: 0.2 }));
  const face = (lines: string[], key: string, size: number) => sharedMat('caray' + key, () => mat({ roughness: 0.12, metalness: 0.2, map: T.canvasTex('caray' + key, 256, 256, (c, w, h) => {
    c.fillStyle = '#111213'; c.fillRect(0, 0, w, h); c.fillStyle = '#e2ded6'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${size}px Arial, sans-serif`;
    lines.forEach((t, i) => c.fillText(t, w / 2, h * 0.42 + (i - (lines.length - 1) / 2) * size * 1.35, w * 0.86)); }, false) }));
  const mesh = (geo: THREE.BufferGeometry, m: THREE.Material | THREE.Material[]) => { const k = new THREE.Mesh(geo, m); k.castShadow = true; g.add(k); return k; };
  // the plinth, corner-on. Box faces run +x, -x, +y, -y, +z, -z; turned 45 degrees, +z faces front and to his left (the
  // dedication) and -x front and to his right (the call), as the 2005 photograph shows them
  const ins = [granite, face(['"LET ME HEAR \'YA ...', 'A ONE ... A TWO ...', 'A THREE ....."', '- HARRY CARAY'], 'Call', 18), granite, granite, face(['DEDICATED BY THE CHICAGO CUBS', 'APRIL 12, 1999'], 'Ded', 17), granite];
  const plinth = mesh(new THREE.BoxGeometry(4, 4, 4), ins); plinth.position.y = 2; plinth.rotation.y = Math.PI / 4;
  const cap = mesh(new THREE.BoxGeometry(4.25, 0.25, 4.25), granite); cap.position.y = 4.12; cap.rotation.y = Math.PI / 4;
  castPlayer(g, cap, 4.245, 'caray', true);
  g.traverse(m => { m.userData.feature = 'statues'; });
  return g;
}

/** A bronze player (bronze.ts) on a black granite plinth lettered in white serif capitals on its front (+z), and given `side`
 *  on the face to the right of it (+x). */
export function statue(who: Man, o: { lines?: string[]; side?: string[]; foot?: string; ph?: number; pw?: number; blue?: boolean; /** the granite's colour and the letters' */ stone?: number; ink?: string } = {}): THREE.Group {
  const g = new THREE.Group(), lines = o.lines;
  const rock = o.stone ?? 0x161617, ink = o.ink ?? '#ecebe6', stone = sharedMat('plinthBlack' + rock, () => mat({ color: rock, roughness: 0.22, metalness: 0.15 }));
  // the lettered plinths are about as high as a man's chest and a little wider than tall (both photographs)
  const ph = o.ph ?? 4.2, pw = o.pw ?? 4.6, block = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, pw), stone);
  block.position.y = ph / 2; block.castShadow = block.receiveShadow = true; g.add(block);
  // the round of rough ground he stands on, cast with him
  const base = new THREE.CylinderGeometry(pw * 0.42, pw * 0.44, 0.14, 28); base.translate(0, ph + 0.07, 0);
  const ground = new THREE.Mesh(base, sharedMat('bronzeBase', () => mat({ color: 0x5b4632, roughness: 0.6, metalness: 0.5 }))); ground.castShadow = ground.receiveShadow = true; g.add(ground);
  castPlayer(g, block, ph, who, o.blue ?? true);
  // lettered faces: the front (+z) and, given `side`, the face to its right as one stands before it (+x)
  const face = (ls: string[], foot: string | undefined, rot: number) => {
    const key = ls.join('|') + (foot ?? '') + ink, tex = T.canvasTex('plinthTxt' + key, 512, Math.round(512 * ph / pw), (c, w, h) => {
      c.fillStyle = '#' + rock.toString(16).padStart(6, '0'); c.fillRect(0, 0, w, h); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `${o.ink ? 400 : 600} ${Math.round(w * (o.ink ? 0.088 : 0.072))}px Georgia, "Times New Roman", serif`;
      ls.forEach((t, i) => c.fillText(t, w / 2, h * (0.4 + (i - (ls.length - 1) / 2) * 0.1), w * 0.84));
      if (foot) { c.font = `500 ${Math.round(w * 0.03)}px Georgia, "Times New Roman", serif`; c.fillText(foot, w / 2, h * 0.88, w * 0.7); }
    }, false);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), sharedMat('plinthFace' + key, () => mat({ map: tex, roughness: 0.22, metalness: 0.15 })));
    m.rotation.y = rot; m.position.set(Math.sin(rot) * (pw / 2 + 0.02), ph / 2, Math.cos(rot) * (pw / 2 + 0.02)); g.add(m);
  };
  if (lines) face(lines, o.foot, 0);
  if (o.side) face(o.side, undefined, Math.PI / 2);
  g.traverse(m => { m.userData.feature = 'statues'; });
  return g;
}

export function bleacherStreet(park: THREE.Group, x: Ctx) {
  const { year, op, sGate, gate, add, ribbon } = x, kit = new Kit();
  const green = steelMat(0x1d3f2c), cream = sharedMat('creamSteel', () => mat({ color: 0xd8d0b8, roughness: 0.7, metalness: 0.1 })), dark = sharedMat('dark2', () => new THREE.MeshStandardMaterial({ color: 0x15181a, roughness: 1, side: THREE.DoubleSide }));

  if (gate.half === 0) {
    // To 2005 (2003 photograph from the L, research/img/p2/streetwalls/2003_bleacher_corner_sheffield_from_L_crop.jpg): a low,
    // flat-roofed entrance building wrapped round the corner - a plain grey parapet with a thin dark green band along its
    // foot over a shadowed row of ticket windows and turnstile bays, two globe lamps on brackets on its Sheffield face, a
    // small sign pylon in front. The two other globes in the photograph are sidewalk lamp posts. The band carries white
    // letters too blurred to copy, so it is left plain; the Waveland face is not photographed (no lamps drawn there).
    // What stood here before the 1980s is not recorded.
    const s0 = sGate - 33, s1 = sGate + 33, grey = concreteMat('#8f8b83', 0.9), globe = sharedMat('fGlobe', () => nightGlow(mat({ color: 0xf4f1e4, roughness: 0.3, emissive: 0xfff0d0, emissiveIntensity: 0.2 }), 0.2, 2.6));
    const n = 8, w = (s1 - s0) / n;
    kit.wall(op, s0, s1, 0, 7.2, dark, 1.2); kit.slab(op, s0, s1, 7.2, 0, 5.2, grey, false); kit.slab(op, s0, s1, 12, 0, 5.2, grey);
    for (let i = 0; i < n; i++) kit.wall(op, s0 + i * w, s0 + (i + 1) * w, 7.2, 12, grey, 5.2, [0, 0, 1, 1]);
    for (let i = 0; i < n; i++) kit.wall(op, s0 + (i + 1) * w, s0 + i * w, 7.2, 12, grey, 5.15, [0, 0, 1, 1]); // its inner side, seen from the roofs over the open back
    for (const s of [s0 + 0.15, s1 - 0.15]) kit.box(op, s, 0.3, 4.78, 5.18, 7.21, grey, 0.01); // the ends of the canopy, closed
    for (let i = 0; i <= n; i++) kit.box(op, s0 + i * w, i === 0 ? 7 : 1.4, 7.2, i === 0 ? 5 : 3.6, 0, grey, i === 0 ? 0.1 : 1.4);
    for (let i = 0; i < n; i++) if (i % 2) kit.panel(op, s0 + (i + 0.5) * w, w - 2.2, 3.4, 3.4, sharedMat('oldGateTix', () => mat({ map: signTex('oldGateTix', { w: 256, h: 128, bg: '#cfcabb', lines: [], extra: (c, cw, ch) => { for (const f of [0.28, 0.72]) { c.fillStyle = '#1d2326'; c.fillRect(cw * f - 34, 22, 68, 84); c.strokeStyle = '#2f4a3c'; c.lineWidth = 6; c.strokeRect(cw * f - 34, 22, 68, 84); } } }), roughness: 0.8 })), 1.3);
    kit.wall(op, s0, s1, 7.2, 8, sharedMat('oldGateBand', () => mat({ color: 0x1f3a2c, roughness: 0.7 })), 5.25, [0, 0, 1, 1]);
    for (const f of [0.68, 0.92]) { kit.put(op, s0 + (s1 - s0) * f, new THREE.SphereGeometry(0.8, 10, 8), globe, 6.8, 11.2); kit.box(op, s0 + (s1 - s0) * f, 0.15, 0.15, 1.6, 10.6, green, 5.2); }
    for (const dx of [-1.1, 1.1]) kit.box(op, sGate + dx, 0.35, 9.5, 0.35, 0, cream, 16);
    kit.box(op, sGate, 2.6, 2.6, 0.3, 7.2, green, 16);
  }
  if (gate.half > 0) {
    const s0 = sGate - gate.half, s1 = sGate + gate.half, fh = gate.fenceH, cy = gate.canopyY;
    // iron fence: 2006 green pickets over a lattice band; 2015 black-green framed panels
    const iron = alphaMat('iron' + (year >= 2015), ironTex(year >= 2015 ? '#16241c' : '#24503a', year >= 2015 ? 'lattice' : 'picket'), { roughness: 0.5, metalness: 0.5, depthWrite: true, transparent: false, alphaTest: 0.5 });
    const n = Math.round((s1 - s0) / 9.6), w = (s1 - s0) / n;
    // 2006-14 the fence stands back on the wall line under the deck (2006 photograph of the gate)
    for (let i = 0; i < n; i++) kit.panel(op, s0 + (i + 0.5) * w, w - 0.5, fh, 0, iron, 0.05 - x.set);
    for (let i = 0; i <= n; i++) kit.box(op, s0 + i * w, 0.55, cy, 0.55, 0, green, -0.25 - x.set);
    // brick piers closing the walls on either side, each with a gate number
    for (const [s, sg] of [[s0 - 2.2, -1], [s1 + 2.2, 1]] as [number, number][]) {
      kit.box(op, s, 4.4, cy + 4, 2.2, 0, x.brick, -1.6 - x.set, 8);
      kit.box(op, s, 4.9, 0.7, 2.7, cy + 4, concreteMat('#cfc9ba'), -1.85 - x.set);
      void sg;
    }
    // GATE 10, 2015 on: two signs on the fence posts at about a fifth of the way in from each pier, not on the piers
    // (2021 dusk photograph)
    if (year >= 2015) for (const f of [0.2, 0.8]) kit.panel(op, s0 + Math.round(f * n) * w, 2.4, 3, fh - 3.4, lit('gateNo10', gateNoTex('10')), 0.4 - x.set);
    // canopy ring over the gate: green fascia, pale soffit, the letters standing on it
    for (const run of x.gated) {
      add('bleachers', ribbon(run, D => [[D - 14, cy + 0.4], [D + 1.6, cy], [D + 1.6, cy + 2.6], [D - 1, cy + 3]], [10, 10]), green);
      add('bleachers', ribbon(run, D => [[D - 26, cy + 0.9], [D + 1.5, cy - 0.05]], [10, 10], true), x.soffit, { cast: false });
      // under the stand: floor, a dark back wall, and the wall of the deck above
      add('bleachers', ribbon(run, D => [[D - 26, 0], [D - 26, cy + 1]], [10, 10], true), dark, { cast: false });
      if (x.set) { add('bleachers', ribbon(run, D => [[D - 0.2, cy + 3], [D - 0.2, 16.4]], [10, 10]), x.soffit, { cast: false }); continue; } // the walkway fascia runs on above (park.ts)
      add('bleachers', ribbon(run, (D, s) => [[D - 0.2, cy + 3], [D - 0.2, x.topH(s) - 2.4]], [10, 10]), x.soffit, { cast: false });
      add('bleachers', ribbon(run, (D, s) => [[D - 1.2, x.topH(s) + (year >= 2015 ? 1 : 0)], [D + 0.1, x.topH(s) + (year >= 2015 ? 1 : 0)], [D + 0.1, x.topH(s) - 2.4]], [10, 10]), green);
    }
    // cream columns behind the fence, with knee braces (2012 photograph)
    const nc = Math.round((s1 - s0) / 16);
    for (let i = 0; i <= nc; i++) { const s = s0 + i * (s1 - s0) / nc; kit.box(op, s, 1.1, cy + 0.6, 1.1, 0, cream, -9.5); kit.box(op, s, 1.1, cy + 0.6, 1.1, 0, cream, -19); }
    // the lettering by era (research/catalog/details-2026.md section 4; research/img/p2/scoreboard/2006_gate_new_budlight.jpg,
    // 2007_gate_budlight_closeup.jpg, 2012_gate_crop.jpg, 2012_back_gate_budweiser_axial.jpg, 2021_back_gate_dusk.jpg). 2006-11:
    // BUD LIGHT in silver, about 22 ft, then a serif BLEACHERS about 16 ft on the same line to its right. 2012-14: the red
    // bow-tie, then a condensed BLEACHERS about 9 ft. 2015 on: the larger red neon bow-tie over a lit green band about
    // 39 x 3 ft lettered BLEACHERS (2016, 2018, 2021 and November 2024 photographs; 2025 held from 2024). Widths are
    // scaled from the fence panels, +-20%. op.handed > 0 means the street line runs left to right as seen from outside.
    const side = (k: number) => sGate + op.handed * k;
    if (year >= 2015) {
      kit.panel(op, sGate, 15, 4.7, fh + 3.3, cut('bowtie', bowtieTex()), 1.9);
      kit.box(op, sGate, 39.2, 3.1, 0.35, fh + 0.1, sharedMat('blBandBack', () => mat({ color: 0x1f3a2c, roughness: 0.7 })), 1.47); // the sign's case, seen from along the sidewalk
      kit.panel(op, sGate, 39, 3, fh + 0.15, sharedMat('blBandM', () => nightGlow(mat({ map: bleacherBandTex(), emissiveMap: bleacherBandTex(), emissive: 0xffffff, roughness: 0.6 }), 0.05, 0.9)), 1.85);
    } else if (year >= 2012) {
      kit.panel(op, side(-6), 10, 3.1, cy + 0.1, cut('bowtie', bowtieTex()), 1.9);
      kit.panel(op, side(6), 9.5, 2.2, cy + 0.5, cut('blCond', condensedBleachersTex()), 1.85);
    } else {
      kit.panel(op, side(-10), 22, 4.1, cy - 0.4, cut('budlight2', budLightTex()), 1.9);
      kit.panel(op, side(10), 16, 2.25, cy, cut('blSerif', serifBleachersTex()), 1.85);
    }
    if (year >= 2015) {
      // ticket windows in the brick either side of the gate, under a TICKETS band
      for (const sg of [-1, 1]) { const s = sGate + sg * (gate.half + 14); kit.panel(op, s, 14, 1.7, 9.4, lit('ticketsBand', ticketsTex()), 0.12); for (let k = -1; k <= 1; k++) kit.panel(op, s + k * 4.2, 3.2, 5, 3.4, lit('tktWin', ticketWindowTex()), 0.12); }
      deck2015(kit, x);
      const yP14 = DECK15 + 8.7;
      kit.panel(op, sGate, 9, 1.3, yP14, lit('platform14', signTex('platform14', { w: 512, h: 72, bg: '#1f2f5e', border: '#e9e6da', borderW: 3, lines: [], extra: (c, w, h) => { blockText(c, 'PLATFORM 14', w / 2, h / 2, h * 0.5, { gap: 0.35 }); } })), standLine(op, sGate).front(sGate) + 3.6);
      // the concession stands' names on smaller blue boards over their windows either side, as read from outside in the
      // 2018 photograph (research/img/p2/scoreboard/2018_back_gate_axial_day.jpg): left PULLED PORK, BAR-B-QUE, SANDWICHES,
      // BAR-B-QUE; right MEATBALLS, ITALIAN, SANDWICHES. Spacing scaled from it (+-20%); held back to 2015 with PLATFORM 14.
      const stand = (t: string) => lit('stand' + t, signTex('stand' + t, { w: 384, h: 64, bg: '#1f2f5e', border: '#e9e6da', borderW: 3, lines: [], extra: (c, w, h) => { blockText(c, t, w / 2, h / 2, h * 0.42, { gap: 0.25 }); } }));
      const sf = standLine(op, sGate).front;
      ([[-13, 'PULLED PORK'], [-25, 'BAR-B-QUE'], [-36, 'SANDWICHES'], [-46, 'BAR-B-QUE'], [13, 'MEATBALLS'], [25, 'ITALIAN'], [36, 'SANDWICHES']] as [number, string][])
        .forEach(([k, t]) => kit.panel(op, side(k), 6.5, 1.1, yP14 - 0.1, stand(t), sf(side(k)) + 0.25));
    }
    // Harry Caray, moved here from Addison and Sheffield in 2010
    if (year >= 2010) { const st = carayStatue(), p = op.pos(sGate, 13, 0); st.position.copy(p); st.rotation.y = op.yaw(sGate); park.add(st); }
  }
  // ---- along the walls: pilasters, vents, gates ----
  {
    // pilasters: about 9 ft apart to 2005; 2006-14 about 20 in wide at 12-14 ft centres, stopping 1.5 ft under the top of the
    // 14 ft wall (streetwalls.md 1b); 2015 on about 12 ft
    const era = year >= 2015 ? 2 : year >= 2006 ? 1 : 0, gap = [9.2, 13, 12][era], ph = [11.6, 12.5, 13][era], pw = [1.35, 1.7, 2][era], reach = gate.half > 0 ? gate.half + 5 : 36;
    const ventM = sharedMat('blVent', () => mat({ color: 0x141414, roughness: 1 }));
    for (let s = gap / 2; s < op.len - 2; s += gap) {
      const dg = Math.abs(s - sGate); if (dg < reach || (era === 0 && dg > x.brickHalf)) continue;
      if (era === 2) kit.box(op, s, pw + 0.3, 1.5, 0.85, 0, concreteMat('#c9c3b4'), -0.35); // the pale base runs round them
      kit.box(op, s, pw, ph, era === 1 ? 0.35 : 0.7, 0, x.brick, era === 2 ? -0.35 : era === 1 ? x.wallOut(s) + 0.1 : 0.1, 8);
      if (era === 0) kit.panel(op, s + gap / 2, 1.35, 0.7, 8.6, ventM, 0.05);
      if (era === 1 && Math.round(s / gap) % 2 === 0) {
        // tapered built-up steel bracket at every second pilaster, about 26 ft apart: about 5 ft deep at the wall head,
        // 1.5 ft at the fascia (2006, 2007 photographs)
        const top = x.walk(s) - 1, sh = new THREE.Shape([new THREE.Vector2(-x.set, top), new THREE.Vector2(0.2, top), new THREE.Vector2(0.2, top - 1.5), new THREE.Vector2(-x.set, 14)]);
        const g = new THREE.ExtrudeGeometry(sh, { depth: 0.45, bevelEnabled: false }); g.translate(0, 0, -0.225); g.rotateY(-Math.PI / 2);
        kit.put(op, s, g, steelMat(0x2f5a45), 0, 0);
      }
    }
    // 2006-14: one recessed service doorway, about 7 ft wide and 9 ft high with dark green leaves, in the Sheffield wall about
    // 60% of the way from the corner gate to the grandstand (2007 photograph); no other opening is photographed
    // (centred between two pilasters, on the brick face)
    if (era === 1) { const sd = Math.round((sGate + gate.half + 0.6 * (op.len - sGate - gate.half)) / gap) * gap, wo = x.wallOut(sd); kit.panel(op, sd, 7.6, 9.4, 0, dark, wo + 0.03); kit.panel(op, sd, 7, 9, 0, sharedMat('blSvcDoor2', () => mat({ color: 0x1d3a2c, roughness: 0.7, metalness: 0.2 })), wo + 0.06);
      // by 2011 it is GATE R with a teal "VIP ENTRANCE" plate over it, white capitals (2011 photograph,
      // research/img/p2/scoreboard/2011_vip_gate_R_sheffield.jpg; taken to be this doorway, the only one photographed on Sheffield);
      // held to 2014
      if (year >= 2011) kit.panel(op, sd, 5.2, 1.1, 10.1, lit('vipEntrance', signTex('vipEntrance', { w: 384, h: 80, bg: '#1f7076', border: '#e9e6da', borderW: 2, lines: [], extra: (c, w, h) => { blockText(c, 'VIP ENTRANCE', w / 2, h / 2, h * 0.45, { gap: 0.18, maxW: w - 30 }); } })), wo + 0.1); }
    if (era === 0) kit.panel(op, sGate - 70, 6, 7, 0, sharedMat('blOldDoor', () => mat({ color: 0xa9adab, roughness: 0.7 })), 0.06); // pale grey flush doors near the scoreboard on Waveland
    const lattice = alphaMat('ironLFG', ironTex('#1d3a2c', 'lattice'), { roughness: 0.5, metalness: 0.5, depthWrite: true, transparent: false, alphaTest: 0.5 });
    const tile = sharedMat('blCoping', () => mat({ map: T.tileTexture('#a8492f'), roughness: 0.8 }));
    if (x.lf) {
      // LEFT FIELD GATE, 2015 on. It stands on Waveland under the open end of the grandstand, not in the bleacher wall
      // (2018 photographs: research/img/p2/facade-new/2018_leftfield-gate-waveland_43344228102.jpg looking south at it,
      // 2018_leftfield-corner-waveland_42488159445.jpg from the end of the bleachers, and
      // research/img/p2/streetwalls/2018_waveland_east_from_lf_gate_c663d0f7.jpg looking east from it). Going west from the
      // end of the bleacher wall: a black picket fence about 8 ft high in front of a green steel stair that climbs east to
      // the deck at the corner; the east pavilion (a plaque and a flush door); the dark green portal lettered LEFT FIELD GATE
      // over four bays of ornamental gates, the west bay the open lane; the west pavilion, TICKETS over two windows. Brick
      // pavilions about 13.5 ft high with tile coping on a pale stone base. Distances along the street are from the 2022 aerial
      // (research/img/1988-2025/Wrigley_Field_S.jpg, its camera solved), +/- 5 ft, and agree with the columns of the 2018 picture.
      // In 2022 the header is gone: dark steel, brick piers at the columns, and HORIZON over LEFT FIELD GATE in separate letters on a
      // beam across the middle. When that came between 2018 and 2022 is unknown; 2022 is the first year seen (an assumption).
      const lf = x.lf, stone = concreteMat('#c9c3b4'), E0 = 50, E1 = 73, W0 = 123, W1 = 145, horizon = year >= 2022, back = -9.3;
      for (const [c, w] of [[(E0 + E1) / 2, E1 - E0], [(W0 + W1) / 2, W1 - W0]] as [number, number][]) {
        kit.box(lf, c, w, 13.5, 9, 0, x.brick, back, 8); kit.box(lf, c, w + 0.3, 1.5, 9.3, 0, stone, back - 0.15); kit.box(lf, c, w + 0.9, 0.55, 9.9, 13.5, tile, back - 0.45);
      }
      const n = 4, w = (W0 - E1) / n;
      kit.box(lf, (E1 + W0) / 2, W0 - E1, horizon ? 1 : 2, 0.7, 8.5, green, -1); for (let i = 0; i <= n; i++) kit.box(lf, E1 + i * w, 0.7, 8.5, 0.7, 0, green, -1);
      for (let i = 0; i < n - 1; i++) kit.panel(lf, E1 + (i + 0.5) * w, w - 0.7, 8, 0, lattice, -0.9);
      if (horizon) {
        for (let i = 1; i <= n; i++) { kit.box(lf, E1 + i * w, 2.2, 8.5, 2.2, 0, x.brick, -1.8, 8); kit.box(lf, E1 + i * w, 2.5, 0.4, 2.5, 8.5, stone, -1.95); }
        kit.panel(lf, 100, 20, 1.9, 11.6, cut('letHorizon', lettersTex('HORIZON', '#f4f5f3', 0.25, 0.17)), -0.1); kit.panel(lf, 100, 12, 0.75, 10.2, cut('letLFG22', lettersTex('LEFT FIELD GATE', '#d8c68e', 0.6, 0.13)), -0.1);
      } else kit.panel(lf, (E1 + W0) / 2, 15, 0.95, 9.05, cut('letLFG', lettersTex('LEFT FIELD GATE', '#f4f2ea', 0.6, 0.15)), -0.25);
      // the rule boards hung under each end of the header: white lines on green, too small to read at this scale
      if (!horizon) for (const c of [E1 + 4, W0 - 4]) kit.panel(lf, c, 3, 2, 6.4, lit('ruleBoard', ruleBoardTex()), -0.25);
      kit.panel(lf, (W0 + W1) / 2, 5, 1.3, 8.2, lit('ticketsBand', ticketsTex()), -0.25); for (const dx of [-1.8, 1.8]) kit.panel(lf, (W0 + W1) / 2 + dx, 2, 3.5, 3.4, lit('tktWin', ticketWindowTex()), -0.25);
      kit.panel(lf, E0 + 4, 2.5, 5, 3, sharedMat('blPlaque', () => mat({ color: 0x1f3a2c, roughness: 0.6 })), -0.25);
      kit.panel(lf, E1 - 4, 3.2, 7, 0, sharedMat('blFlushDoor', () => mat({ color: 0x1d3527, roughness: 0.7 })), -0.25);
      // the picket fence on the sidewalk line, from the bleacher wall to the east pavilion, on dark green posts with ball
      // caps; the last 20 ft by the pavilion are four gate leaves in green frames, about 5 ft each (2018 corner photograph)
      const LV = E0 - 20, pk = { roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide, depthWrite: true, transparent: false, alphaTest: 0.5 };
      kit.wall(lf, 0, LV, 0, 8, alphaMat('picketLF', picketTex(), pk), -0.3, [0, 0, LV / 4, 1]);
      kit.wall(lf, LV, E0, 0, 8, alphaMat('picketLeaf', picketLeafTex(), pk), -0.3, [0, 0, 4, 1]);
      const postM = sharedMat('picketPost2', () => mat({ color: 0x1f3a2c, roughness: 0.6, metalness: 0.3 }));
      for (let s = 0; s <= LV; s += 8) kit.box(lf, Math.min(s, LV), 0.5, 8.4, 0.5, 0, postM, -0.55);
      for (let i = 1; i <= 4; i++) kit.box(lf, Math.min(LV + 5 * i, E0 - 0.3), 0.45, 8.6, 0.45, 0, postM, -0.52);
      // the stair behind it: from the foot of the east pavilion up east to the deck at the corner, 20 ft
      const sTop = 14, sBot = E0 - 2, H = 20, steps = 32, run = (sBot - sTop) / steps, o0 = -8.2, o1 = -1.6, ang = Math.atan2(H, sBot - sTop), Ls = Math.hypot(H, sBot - sTop);
      for (let i = 0; i < steps; i++) kit.box(lf, sBot - (i + 0.5) * run, run + 0.08, 0.28, o1 - o0, (i + 1) * H / steps - 0.28, green, o0);
      const galv = steelMat(0xb9bdba), incl = (h: number, d: number) => { const g = new THREE.BoxGeometry(Ls, h, d); g.rotateZ(-ang); return g; };
      for (const o of [o0 + 0.2, o1 - 0.2]) { kit.put(lf, (sTop + sBot) / 2, incl(1.1, 0.35), green, o, H / 2 - 0.5); kit.put(lf, (sTop + sBot) / 2, incl(0.16, 0.16), galv, o, H / 2 + 3); }
    }
    // 2006-14: the bleacher entrances stand in the end walls by the grandstand (streetEnds2006 below)
    if (x.lfBoardS > 0) { kit.panel(op, x.lfBoardS, 12, 11, 0, dark, -0.42); kit.panel(op, x.lfBoardS, 12, 11, 0, lattice, -0.38, [0, 0, 2, 1]); } // gate in the Waveland wall under the left-field board
  }
  kit.build((g, m) => add('bleachers', g, m), mergeGeometries);
}

/** X-braced flush steel gate leaf, pale grey (2009 photograph of Gates J and K). */
function xLeafTex(): THREE.CanvasTexture {
  return T.canvasTex('xLeaf', 128, 256, (c, w, h) => {
    c.fillStyle = '#8f999e'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6f797e'; c.lineWidth = 7; c.strokeRect(4, 4, w - 8, h - 8);
    c.lineWidth = 5; c.beginPath(); c.moveTo(8, 8); c.lineTo(w - 8, h - 8); c.moveTo(w - 8, 8); c.lineTo(8, h - 8); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(8, 8, w - 16, 10);
  }, false);
}
/** Grey precast wall in vertical panels about 4 ft wide (2009 photograph). Tile = one panel, 4 x 11 ft. */
export function endPanelTex(): THREE.CanvasTexture {
  return T.canvasTex('endPanels', 64, 176, (c, w, h) => {
    c.fillStyle = '#8d8f8b'; c.fillRect(0, 0, w, h); T.speckle(c, w, h, 900, 0.06, 4);
    c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(w - 3, 0, 3, h); c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(0, 0, 3, h); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, h - 10, w, 10);
  });
}

/** The walls between the bleachers and the grandstand, 2006-14 (research/catalog/streetwalls.md 2 and 3). `w` runs east on
 *  Waveland from the grandstand end (W0 is 2 ft from its start), `sh` north on Sheffield from the grandstand end; both on the
 *  outer face of the wall. Waveland, west to east (2007 and 2009 photographs; positions +/- 15 ft): Gate J, a pair of X-braced
 *  grey leaves about 12 x 12 ft, and Gate K, one leaf about 5 x 11 ft, each with a dark green GATE / letter panel above it;
 *  the grey wall with a row of small openings and two doorways; at about W90 the left-field bleacher entrance, a brick pier
 *  with a tile cap and green lattice gates; behind it a buff pylon about 45 ft high with a camera dome, and the green steel
 *  stair up to the deck. Sheffield (2011 photograph, far off): the same entrance and stair, mirrored; its details are assumed. */
export function streetEnds2006(park: THREE.Group, x: { w: Path; sh: Path; brick: THREE.Material; deckH: number; add: Ctx['add'] }) {
  const kit = new Kit(), green = steelMat(0x1d3f2c), dark = sharedMat('dark2', () => new THREE.MeshStandardMaterial({ color: 0x15181a, roughness: 1, side: THREE.DoubleSide }));
  const conc = concreteMat('#8d8f8b', 0.9), buff = concreteMat('#c8b998', 0.9), leaf = sharedMat('xLeafM', () => mat({ map: xLeafTex(), roughness: 0.6, metalness: 0.3 }));
  const tile = sharedMat('blCoping', () => mat({ map: T.tileTexture('#a8492f'), roughness: 0.8 }));
  const lattice = alphaMat('ironLFG', ironTex('#1d3a2c', 'lattice'), { roughness: 0.5, metalness: 0.5, depthWrite: true, transparent: false, alphaTest: 0.5 });
  const gateSign = (t: string) => lit('gate06' + t, signTex('gate06' + t, { w: 96, h: 128, bg: '#1f3f2e', lines: [], extra: (c, w, h) => { blockText(c, 'GATE', w / 2, h * 0.3, h * 0.2, { color: '#f2f0e8', weight: 0.18, gap: 0.12 }); blockText(c, t, w / 2, h * 0.72, h * 0.3, { color: '#f2f0e8', weight: 0.2 }); } }));
  const W = (v: number) => v + 2;
  const { w, sh } = x;
  // Gate J
  const sJ = W(18); kit.panel(w, sJ, 12.6, 12.2, 0, dark, 0.03); for (const d of [-3.05, 3.05]) kit.panel(w, sJ + d, 5.9, 11.8, 0.2, leaf, 0.08);
  for (const d of [-6.7, 6.7]) kit.box(w, sJ + d, 0.9, 13.8, 1.2, 0, conc, -0.6); kit.box(w, sJ, 14.3, 1.6, 1.2, 12.2, conc, -0.6);
  kit.panel(w, sJ + 4.8, 3, 4, 13.9, gateSign('J'), 0.65);
  // Gate K, about 3 ft east
  const sK = W(29.5); kit.panel(w, sK, 5.4, 11.2, 0, dark, 0.03); kit.panel(w, sK, 5, 10.9, 0.2, leaf, 0.08);
  kit.box(w, sK, 6.4, 4.4, 1.2, 11, conc, -0.6); kit.panel(w, sK, 2.6, 3.6, 11.3, gateSign('K'), 0.65);
  // two doorways and a row of small openings about 4 ft up
  for (const v of [38, 45]) kit.panel(w, W(v), 3.8, 7.4, 0, dark, 0.04);
  for (let v = 52; v <= 80; v += 4) kit.panel(w, W(v), 1.5, 1.5, 4.1, dark, 0.04);
  // the bleacher entrance, its stair and the pylon (both streets; Sheffield mirrored about the bleachers). The pier stands across
  // the sidewalk, about 9 ft out from the wall, its gate facing back along the street; the stair rises behind it toward the
  // bleachers, outside the wall line under the edge of the deck (2007 photograph).
  for (const [p, sPier] of [[w, W(90)], [sh, sh.len - (w.len - W(90))]] as [Path, number][]) {
    const face = (g: THREE.BufferGeometry) => { g.rotateY(-Math.PI / 2 * p.handed); return g; };
    kit.box(p, sPier, 2.6, 11, 9, 0, x.brick, -0.5, 8); kit.box(p, sPier, 3.2, 0.6, 9.8, 11, tile, -0.8);
    kit.put(p, sPier - 1.32, face(new THREE.PlaneGeometry(6, 8)), dark, 4, 4); kit.put(p, sPier - 1.36, face(new THREE.PlaneGeometry(6, 8)), lattice, 4, 4);
    if (p === w) { kit.box(p, sPier + 8, 2.6, 45, 2.6, 0, buff, -1.3); kit.put(p, sPier + 8, new THREE.SphereGeometry(0.55, 10, 8), sharedMat('ccDome', () => mat({ color: 0xe8e8e4, roughness: 0.3 })), 1.6, 44.2); }
    const s0 = sPier + 1.6, s1 = p.len - 1, H = x.deckH, steps = 30, run = (s1 - s0) / steps, o0 = 0.4, o1 = 6.6, ang = Math.atan2(H, s1 - s0), Ls = Math.hypot(H, s1 - s0);
    for (let i = 0; i < steps; i++) kit.box(p, s0 + (i + 0.5) * run, run + 0.08, 0.28, o1 - o0, (i + 1) * H / steps - 0.28, green, o0);
    const incl = (h: number, d: number) => { const g = new THREE.BoxGeometry(Ls, h, d); g.rotateZ(ang * p.handed); return g; };
    for (const o of [o0 + 0.2, o1 - 0.2]) { kit.put(p, (s0 + s1) / 2, incl(1.1, 0.35), green, o, H / 2 - 0.5); kit.put(p, (s0 + s1) / 2, incl(0.16, 0.16), green, o, H / 2 + 3); }
  }
  kit.build((g, m) => x.add('bleachers', g, m), mergeGeometries);
  void park;
}
