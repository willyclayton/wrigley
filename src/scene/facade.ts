import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Station, hash } from './geom';
import * as T from './textures';
import { blockText, brickBond, brickBondNormal, ironTex, rollDoorTex, signTex, sunburstTex } from './texturesExt';
import { Kit, Path } from './exterior';
import { alphaMat, concreteMat, mat, sharedMat, steelMat } from './park';

// The street wall of the grandstand, bay by bay, from the left-field end on Waveland down the west side, round the
// Clark and Addison corner and along Addison to Sheffield. Heights are above the sidewalk.

export type FacadeEra = 'o' | 'c' | 'g' | 'p' | 'r';
/** 1923-26 open steel and a white office block; 1927 cream stucco; 1938 grey with orange-red trim; 1959-60 precast panels;
 *  2016 the restoration (stucco, brick band, clay tile, ornamental gates). */
export const facadeEra = (year: number): FacadeEra => (year >= 2016 ? 'r' : year >= 1960 ? 'p' : year >= 1938 ? 'g' : year >= 1927 ? 'c' : 'o');

export type Ground = 'gate' | 'tix' | 'wall' | 'store' | 'roll' | 'open' | 'door';
export type Mezz = 'win' | 'grille' | 'blank';
export type Upper = 'open' | 'panel' | 'chain';
export interface Bay { ground: Ground; mezz: Mezz; upper: Upper; sign?: string; sub?: string; booth?: boolean; lamp?: boolean }

export const BAYS = 56;
/** Bay numbers of the places that matter: 0 is at Waveland, the marquee hangs over bays 28 and 29, 55 is at Sheffield. */
const WEST_END = 20, CORNER_END = 36;

/** What each bay holds, by era. */
export function bayOf(year: number, k: number): Bay {
  const era = facadeEra(year), side = k <= WEST_END ? 'west' : k <= CORNER_END ? 'corner' : 'addison';
  if (era === 'r') {
    const b: Bay = { ground: 'wall', mezz: 'win', upper: 'open' };
    if (k >= 25 && k <= 32) { b.ground = 'gate'; if (k === 26 || k === 31) b.sign = '3'; }          // marquee gate
    else if (k === 23 || k === 24 || k === 33 || k === 34) { b.ground = 'tix'; b.mezz = k === 23 || k === 34 ? 'grille' : 'win'; }
    else if (side === 'addison') {
      if (k >= 52 && k <= 54) { b.ground = 'gate'; if (k === 53) b.sign = '1'; }                    // Addison and Sheffield
      else if (k === 44 || k === 45) { b.ground = 'gate'; if (k === 44) b.sign = '2'; }
      else b.ground = k % 3 === 0 ? 'store' : k % 3 === 1 ? 'tix' : 'wall';
    } else if (side === 'west') {
      if (k >= 11 && k <= 13) { b.ground = 'gate'; if (k === 12) b.sign = '6'; }                    // west gate on the plaza
      else if (k <= 2) { b.ground = 'gate'; if (k === 1) b.sign = '4'; }                            // left-field gate at Waveland
      else b.ground = k % 2 ? 'store' : 'wall';
      if (k % 4 === 1) b.mezz = 'grille';
    }
    return b;
  }
  if (era === 'p') {
    const b: Bay = { ground: 'wall', mezz: 'win', upper: side === 'addison' && k > 40 ? 'chain' : 'panel', lamp: true };
    if (k >= 26 && k <= 31) b.ground = k === 28 || k === 29 ? 'tix' : 'roll';
    else if (k >= 52 && k <= 54) b.ground = 'roll';
    else if (k <= 2) b.ground = 'roll';
    else if (k === 38 || k === 39 || k === 46) b.ground = 'tix';
    else if (k === 43 || k === 49 || k === 12 || k === 18) b.ground = 'roll';
    if (k === 30) b.sign = 'F'; if (k === 53) b.sign = 'D'; if (k === 1) b.sign = 'K';
    return b;
  }
  if (era === 'c' || era === 'g') {
    const b: Bay = { ground: 'wall', mezz: 'win', upper: 'open' };
    if (k >= 26 && k <= 31) { b.ground = 'open'; b.booth = k % 2 === 0; }
    else if (k >= 52 && k <= 54) { b.ground = 'open'; b.booth = k === 53; }
    else if (k <= 2) b.ground = 'open';
    else if (k === 38 || k === 46 || k === 12) { b.ground = 'open'; b.booth = true; }
    else if (k % 5 === 3) b.ground = 'door';
    return b;
  }
  // 1923-26: an open steel frame with a one-storey white office block under it near the corner
  const b: Bay = { ground: k >= 22 && k <= 35 ? 'wall' : 'open', mezz: 'blank', upper: 'open' };
  if (k >= 27 && k <= 30) b.ground = 'open';
  return b;
}

interface Look { stucco: string; steel: number; frame: string; ground: number; mezz: number; open: number; top: number; brick: [number, number] | null; pent: [number, number, number] | null; tile: string }
function lookOf(era: FacadeEra): Look {
  switch (era) {
    case 'r': return { stucco: '#ddd5bd', steel: 0x1d4630, frame: '#1f3a2c', ground: 9.6, mezz: 24, open: 41.5, top: 45.5, brick: [24, 26.6], pent: [9.6, 12.8, 5], tile: '#b4502f' };
    case 'p': return { stucco: '#b7b3aa', steel: 0x1f3a2c, frame: '#e6e2d6', ground: 10, mezz: 25, open: 42, top: 45.5, brick: null, pent: null, tile: '' };
    case 'g': return { stucco: '#cfccc2', steel: 0x3a4a44, frame: '#e6e2d6', ground: 9.5, mezz: 25, open: 42, top: 45.5, brick: null, pent: null, tile: '#8f4a34' };
    case 'c': return { stucco: '#e9dfc2', steel: 0x2f5a40, frame: '#2f5a40', ground: 9.5, mezz: 25, open: 42, top: 45.5, brick: null, pent: null, tile: '#9c4a2e' };
    default: return { stucco: '#d9d6cc', steel: 0x2f4a3c, frame: '#39413f', ground: 11, mezz: 11, open: 38, top: 45.5, brick: null, pent: null, tile: '' };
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
function mezzTex(era: FacadeEra, L: Look, wFt: number, hFt: number): THREE.CanvasTexture {
  return T.canvasTex('fMezz' + era + wFt.toFixed(1), Math.round(wFt * PX), Math.round(hFt * PX), (c, w, h) => {
    stucco(c, w, h, L.stucco, 3);
    const ww = (era === 'r' ? 3.1 : 2.6) * PX, wh = (era === 'r' ? 5.6 : 5) * PX, sill = h - (era === 'r' ? 4.2 : 4) * PX;
    for (const f of [0.3, 0.7]) windowAt(c, w * f - ww / 2, sill - wh, ww, wh, L.frame, era === 'r' ? [1, 2] : [1, 2]);
    if (era === 'g') { c.fillStyle = '#c8502e'; c.fillRect(0, 0, w, 7); }
    if (era === 'c') { c.fillStyle = '#2f5a40'; c.fillRect(0, 0, w, 7); }
    c.fillStyle = 'rgba(0,0,0,0.14)'; c.fillRect(0, 0, w, 10);
  }, false);
}
/** Top band: one long pale panel in a steel frame (1960-2015), or cream panels between green rails (2016). */
function fasciaTex(era: FacadeEra, L: Look): THREE.CanvasTexture {
  return T.canvasTex('fFascia' + era, 512, 104, (c, w, h) => {
    const fr = '#' + L.steel.toString(16).padStart(6, '0');
    c.fillStyle = fr; c.fillRect(0, 0, w, h);
    stuccoRect(c, 8, 12, w - 16, h - 24, era === 'p' ? '#d6d6d8' : era === 'r' ? '#e4dcc4' : L.stucco);
    c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(0, h - 5, w, 5);
  }, false);
}
function stuccoRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string) { c.fillStyle = col; c.fillRect(x, y, w, h); for (let i = 0; i < 200; i++) { c.fillStyle = `rgba(0,0,0,${hash(i) * 0.05})`; c.fillRect(x + hash(i * 3) * w, y + hash(i * 7) * h, 3, 2); } }
/** Ground storey between piers. */
function groundTex(era: FacadeEra, L: Look, kind: Ground, wFt: number, hFt: number): THREE.CanvasTexture {
  return T.canvasTex('fGround' + era + kind + wFt.toFixed(1), Math.round(wFt * PX), Math.round(hFt * PX), (c, w, h) => {
    stucco(c, w, h, L.stucco, 7);
    const Y = (ft: number) => h - ft * PX, green = '#' + L.steel.toString(16).padStart(6, '0');
    if (kind === 'tix') {
      // ticket windows: 2016, four square-headed windows under a lettered band; 1960-2015, segmental-arched recesses
      const n = era === 'r' ? 4 : 3, ww = (era === 'r' ? 2.6 : 3.2) * PX;
      for (let i = 0; i < n; i++) {
        const x = w * (i + 0.5) / n - ww / 2, y0 = Y(7.4), hh = Y(3.3) - y0;
        if (era === 'r') { c.fillStyle = '#1b2a22'; c.fillRect(x - 4, y0 - 4, ww + 8, hh + 8); const g = c.createLinearGradient(0, y0, 0, y0 + hh); g.addColorStop(0, '#4d5a60'); g.addColorStop(1, '#141a1d'); c.fillStyle = g; c.fillRect(x, y0, ww, hh); c.fillStyle = '#e9e6da'; c.fillRect(x + ww * 0.1, y0 + 3, ww * 0.8, 9); }
        else { c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.moveTo(x - 4, Y(3.2)); c.lineTo(x - 4, y0 + 10); c.quadraticCurveTo(x + ww / 2, y0 - 16, x + ww + 4, y0 + 10); c.lineTo(x + ww + 4, Y(3.2)); c.closePath(); c.fill(); c.fillStyle = '#20282c'; c.fillRect(x + 4, y0 + 12, ww - 8, hh - 14); c.strokeStyle = '#9aa0a0'; c.lineWidth = 2; for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(x + 4 + k * (ww - 8) / 5, y0 + 12); c.lineTo(x + 4 + k * (ww - 8) / 5, y0 + hh - 2); c.stroke(); } }
        c.fillStyle = '#c9c2ae'; c.fillRect(x - 8, Y(3.3), ww + 16, 7); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x - 8, Y(3.3) + 7, ww + 16, 4);
      }
      if (era === 'r') { c.fillStyle = green; c.fillRect(w * 0.1, Y(9.2), w * 0.8, 1.15 * PX); blockText(c, 'TICKETS', w / 2, Y(9.2) + 0.58 * PX, 0.7 * PX, { gap: 1.1, weight: 0.16, color: '#e9e2c8' }); }
      else { c.fillStyle = '#e9e6da'; c.fillRect(w * 0.14, Y(9.3), w * 0.72, 1.1 * PX); blockText(c, 'TICKETS', w / 2, Y(9.3) + 0.55 * PX, 0.66 * PX, { gap: 0.5, weight: 0.17, color: '#1f3a2c' }); }
    } else if (kind === 'store') {
      c.fillStyle = '#16211c'; c.fillRect(w * 0.06, Y(8.6), w * 0.88, Y(0.4) - Y(8.6));
      const g = c.createLinearGradient(0, Y(8.6), 0, Y(0.4)); g.addColorStop(0, 'rgba(120,150,165,0.75)'); g.addColorStop(0.45, 'rgba(40,52,58,0.9)'); g.addColorStop(1, 'rgba(18,24,26,0.95)'); c.fillStyle = g; c.fillRect(w * 0.06 + 6, Y(8.6) + 6, w * 0.88 - 12, Y(0.4) - Y(8.6) - 12);
      c.strokeStyle = green; c.lineWidth = 6; for (let i = 0; i <= 4; i++) { const x = w * 0.06 + 3 + i * (w * 0.88 - 6) / 4; c.beginPath(); c.moveTo(x, Y(8.6)); c.lineTo(x, Y(0.4)); c.stroke(); }
      c.beginPath(); c.moveTo(w * 0.06, Y(6.9)); c.lineTo(w * 0.94, Y(6.9)); c.stroke();
    } else if (kind === 'door') {
      c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(w / 2 - 2.1 * PX, Y(7.4), 4.2 * PX, 7.4 * PX); c.fillStyle = green; c.fillRect(w / 2 - 1.9 * PX, Y(7.2), 3.8 * PX, 7.2 * PX);
      c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 2; c.strokeRect(w / 2 - 1.9 * PX, Y(7.2), 1.9 * PX, 7.2 * PX); c.strokeRect(w / 2, Y(7.2), 1.9 * PX, 7.2 * PX);
    } else if (kind === 'wall' && era !== 'o') {
      // small high windows of the rooms behind
      for (const f of [0.28, 0.72]) windowAt(c, w * f - 1.3 * PX, Y(7.8), 2.6 * PX, 3 * PX, L.frame, [2, 1]);
    } else if (kind === 'wall') {
      for (const f of [0.2, 0.5, 0.8]) windowAt(c, w * f - 1.2 * PX, Y(8.4), 2.4 * PX, 4.6 * PX, '#39413f', [1, 2]);
    }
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
/** Gate sign. 2016: a green board lettered GATE over a large numeral. Before: a white board lettered GATE and a letter. */
function gateSignTex(era: FacadeEra, id: string): THREE.CanvasTexture {
  return era === 'r'
    ? signTex('fGateR' + id, { w: 160, h: 200, bg: '#1d3f2c', border: '#e9e6da', borderW: 4, lines: [], extra: (c, w, h) => { blockText(c, 'GATE', w / 2, h * 0.2, h * 0.14, { gap: 0.3 }); blockText(c, id, w / 2, h * 0.6, h * 0.46, { weight: 0.2 }); } })
    : signTex('fGateP' + id, { w: 256, h: 96, bg: '#ecebe4', border: '#1f3a2c', borderW: 5, lines: [], extra: (c, w, h) => { blockText(c, 'GATE ' + id, w / 2, h / 2, h * 0.5, { gap: 0.3, weight: 0.18, color: '#1f3a2c' }); } });
}
/** Wall sign pointing to the other gates (2016 on). */
function wayTex(a: string, b: string): THREE.CanvasTexture {
  return signTex('fWay' + a, { w: 512, h: 112, bg: '#1d3f2c', border: '#e9e6da', borderW: 4, lines: [], extra: (c, w, h) => { blockText(c, a, w / 2, h * 0.36, h * 0.34, { gap: 0.25, weight: 0.17, maxW: w * 0.9 }); blockText(c, b, w / 2, h * 0.76, h * 0.17, { gap: 0.4, weight: 0.16, maxW: w * 0.86 }); } });
}
/** Rail of the open level: posts, top rail and a mesh panel. One tile is about 6.5 ft. */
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
export function buildFacade(x: Ctx): Path {
  const { year, st, add } = x, era = facadeEra(year), L = lookOf(era), kit = new Kit();
  const path = new Path(st.map(s => s.b), [-700, -700]), bw = path.len / BAYS;
  const steel = steelMat(L.steel), stuccoM = concreteMat(L.stucco, 0.9);
  const darkM = sharedMat('fDark', () => new THREE.MeshStandardMaterial({ color: 0x141a19, roughness: 1, side: THREE.DoubleSide }));
  const slabM = sharedMat('fSlab', () => new THREE.MeshStandardMaterial({ color: 0x8f8b80, map: T.concreteDetail('#e8e6df', 'fs'), roughness: 0.95, side: THREE.DoubleSide }));
  const lit = (key: string, map: THREE.Texture) => sharedMat('fTex' + key, () => mat({ map, roughness: 0.88 }));
  const colW = 1.5, pierW = era === 'r' ? 3.4 : 2.2, inner = bw - colW;
  const hex = '#' + L.steel.toString(16).padStart(6, '0');
  const railM = alphaMat('fMeshRail' + hex, meshRailTex(hex), { roughness: 0.6, metalness: 0.3 });
  const brickM = sharedMat('fBrickBand', () => mat({ map: brickBond('facadeBand', { lo: '#8a4632', hi: '#b06a4c', mortar: '#c9bfb0', bond: 'running', dark: 0.06 }), normalMap: brickBondNormal('running'), roughness: 0.92 }));
  const ironM = alphaMat('fIron' + era, ironTex(era === 'r' ? '#2c5c42' : '#2f5544', era === 'r' ? 'lattice' : 'bars'), { roughness: 0.6, metalness: 0.15, depthWrite: true, transparent: false, alphaTest: 0.5 });

  for (let k = 0; k < BAYS; k++) {
    const s0 = k * bw, s1 = s0 + bw, sm = s0 + bw / 2, b = bayOf(year, k), a = s0 + colW / 2, z = s1 - colW / 2;
    // ---- ground storey ----
    if (b.ground === 'gate' || b.ground === 'roll' || b.ground === 'open') {
      const g0 = s0 + pierW / 2, g1 = s1 - pierW / 2, gh = L.ground - 1.3;
      kit.box(path, s0, pierW, L.ground, 1.7, 0, stuccoM, -1.3); if (k === BAYS - 1 || bayOf(year, k + 1).ground !== b.ground) kit.box(path, s1, pierW, L.ground, 1.7, 0, stuccoM, -1.3);
      kit.wall(path, g0, g1, gh, L.ground, era === 'p' ? steel : stuccoM, 0.1);                                  // lintel
      kit.slab(path, g0, g1, gh, -7, 0.1, slabM, false);
      kit.wall(path, g0, g1, 0, gh, darkM, -7);
      if (b.ground === 'gate') kit.wall(path, g0, g1, 0, gh, ironM, -0.9, [0, 0, 2, 1]);
      else if (b.ground === 'roll') { const half = (g1 - g0) / 2; for (const q of [0, 1]) kit.wall(path, g0 + q * half + 0.3, g0 + (q + 1) * half - 0.3, 0, gh, sharedMat('fRoll', () => mat({ map: rollDoorTex('#59625f'), roughness: 0.6, metalness: 0.4 })), -0.9); kit.box(path, sm, 0.6, gh, 0.9, 0, stuccoM, -1.1); }
      else { for (const q of [0.33, 0.67]) kit.box(path, g0 + (g1 - g0) * q, 0.35, gh, 0.35, 0, steel, -1.2); kit.wall(path, g0, g1, 0, 3.6, alphaMat('fTurn', ironTex(hex, 'turnstile'), { depthWrite: true, transparent: false, alphaTest: 0.5 }), -2.2, [0, 0, 3, 1]); }
    } else kit.wall(path, a, z, 0, L.ground, lit('G' + era + b.ground, groundTex(era, L, b.ground, inner, L.ground)), 0.02);
    // ---- mezzanine ----
    if (L.mezz > L.ground) {
      const top = L.brick ? L.brick[0] : L.mezz;
      if (b.mezz === 'grille') { kit.wall(path, a, z, L.ground + 3.2, top, darkM, -6); kit.wall(path, a, z, L.ground + 3.2, top, alphaMat('fSun' + hex, sunburstTex(hex), { depthWrite: true, transparent: false, alphaTest: 0.5, metalness: 0.4 }), 0.05, [0, 0, 2, 1]); }
      else kit.wall(path, a, z, L.ground, top, lit('M' + era, mezzTex(era, L, inner, top - L.ground)), 0.02);
      if (L.brick) kit.wall(path, a, z, L.brick[0], L.brick[1], brickM, 0.02, [s0 / 8, L.brick[0] / 8, s1 / 8, L.brick[1] / 8]);
    }
    // ---- upper band: the ramps and concourse behind ----
    const u0 = L.brick ? L.brick[1] : L.mezz, beam = era === 'o' ? 1 : 2.2;
    kit.box(path, sm, bw, beam, 0.9, u0, steel, -0.2);
    if (b.upper === 'panel') { kit.wall(path, a, z, u0 + beam, L.open - 4, lit('precast', precastTex()), 0.02); kit.wall(path, a, z, L.open - 4, L.open, darkM, -5); kit.wall(path, a, z, L.open - 4, L.open, alphaMat('fChain', T.chainLinkTexture('#9aa29c', 0.9), { roughness: 0.5 }), 0, [0, 0, inner / 1.5, 4 / 1.5]); }
    else {
      kit.wall(path, s0, s1, u0, L.open, darkM, -9); kit.slab(path, s0, s1, u0 + beam, -9, 0, slabM); kit.slab(path, s0, s1, L.open, -9, 0, slabM, false);
      // the ramp crossing behind: a sloping slab with its rail, rising one way on alternate bays
      const mid = (u0 + beam + L.open) / 2, r0 = mid + (k % 2 ? -2.2 : 2.2), r1 = mid + (k % 2 ? 2.2 : -2.2);
      { const p = [path.pos(s0, -6, r0), path.pos(s1, -6, r1), path.pos(s0, -6, r0 - 0.9), path.pos(s1, -6, r1 - 0.9)], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p.flatMap(q => [q.x, q.y, q.z]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2)); g.setIndex([0, 1, 2, 2, 1, 3]); g.computeVertexNormals(); kit.raw(g, slabM); }
      if (b.upper === 'chain') kit.wall(path, a, z, u0 + beam, L.open, alphaMat('fChain', T.chainLinkTexture('#9aa29c', 0.9), { roughness: 0.5 }), 0, [0, 0, inner / 1.5, (L.open - u0 - beam) / 1.5]);
      else kit.wall(path, a, z, u0 + beam, u0 + beam + 4, railM, 0, [0, 0, 3, 1]);
      if (era === 'r' && k % 3 === 1) kit.wall(path, a, z, L.open - 4.2, L.open - 0.4, alphaMat('fLat', latticeTex('#e4dcc4'), { depthWrite: true, transparent: false, alphaTest: 0.5 }), -0.3, [0, 0, 3, 1]);
    }
    // ---- top band ----
    kit.wall(path, s0, s1, L.open, L.top, lit('F' + era, fasciaTex(era, L)), 0.05);
    // ---- column on the bay line ----
    const cy0 = b.ground === 'gate' || b.ground === 'roll' || b.ground === 'open' || (k > 0 && bayOf(year, k - 1).ground !== 'wall' && era === 'r') ? L.ground : era === 'r' ? L.ground : 0;
    kit.box(path, s0, colW, L.top - cy0, 1.1, cy0, steel, -0.1);
    if (k === BAYS - 1) kit.box(path, s1, colW, L.top, 1.1, 0, steel, -0.1);
    // ---- signs and fittings ----
    if (b.sign) {
      if (era === 'r') kit.panel(path, s0, 2.6, 3.3, L.ground + 3.6, lit('sign' + b.sign, gateSignTex(era, b.sign)), 1.25);
      else kit.panel(path, sm, 7, 2.6, L.ground + 0.4, lit('signP' + b.sign, gateSignTex(era, b.sign)), 0.3);
    }
    if (b.lamp && k % 2 === 0) { const globe = new THREE.SphereGeometry(0.75, 10, 8); kit.put(path, s0, globe, sharedMat('fGlobe', () => mat({ color: 0xf4f1e4, roughness: 0.3, emissive: 0x3a382e })), 2.2, 15.5); kit.box(path, s0, 0.15, 0.15, 2.2, 15, steel, 0.5); }
    if (b.booth) { // tile-roofed ticket booth standing out on the sidewalk (1927-1958)
      kit.box(path, sm, 8, 8.2, 5.5, 0, stuccoM, 0.2); kit.panel(path, sm, 4.4, 3.2, 3.6, sharedMat('fBoothWin', () => mat({ color: 0x232b2e, roughness: 0.4 })), 5.75);
      const roof = new THREE.ConeGeometry(6.6, 3.2, 4); roof.rotateY(Math.PI / 4); kit.put(path, sm, roof, sharedMat('fTile' + L.tile, () => mat({ map: T.tileTexture(L.tile), roughness: 0.8 })), 2.95, 9.8);
    }
  }
  // wayfinding boards on the corner (2016 on)
  if (era === 'r') { kit.panel(path, 31.5 * bw, 13.5, 3, 30, lit('way12', wayTex('GATES 1 & 2', 'ADDISON & SHEFFIELD')), 0.25); kit.panel(path, 25.5 * bw, 13.5, 3, 30, lit('way45', wayTex('GATES 4 & 5', 'WAVELAND AVENUE')), 0.25); }
  kit.build((g, m) => add('facade', g, m), mergeGeometries);
  return path;
}
