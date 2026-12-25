import { shopWindows } from './shops';
import * as THREE from 'three';
import { registerCache } from './cache';
import { empty, painted } from './canvas';
import { detailTexture, RELIEF } from './textures';

/**
 * Canvas-drawn textures and cached materials for the neighbourhood (context.ts).
 * Everything is cached by key so up to five year-worlds share one copy.
 */
type Ctx = CanvasRenderingContext2D;
const cache = registerCache(new Map<string, THREE.CanvasTexture>());
const mats = registerCache(new Map<string, THREE.Material>());

export const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

function wrap(t: THREE.CanvasTexture, srgb: boolean, repeat = true): THREE.CanvasTexture {
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function tex(key: string, w: number, h: number, draw: (c: Ctx, w: number, h: number) => void, repeat = true): THREE.CanvasTexture {
  const hit = cache.get(key); if (hit) return hit;
  const t = wrap(painted(w, h, draw), true, repeat); cache.set(key, t); return t;
}
/** Height map from a colour texture's brightness (dark joints sit low). */
function bumpOf(t: THREE.CanvasTexture): THREE.CanvasTexture {
  const key = 'bump:' + t.uuid; const hit = cache.get(key); if (hit) return hit;
  const { width, height } = t.image as HTMLCanvasElement;
  const b = wrap(painted(width, height, (c, w, h) => { c.filter = 'grayscale(1) contrast(1.6)'; c.drawImage(t.image as HTMLCanvasElement, 0, 0, w, h); }), false); cache.set(key, b); return b;
}

function grain(c: Ctx, w: number, h: number, n: number, a: number, r: () => number, max = 2) {
  for (let i = 0; i < n; i++) {
    const d = r(); c.fillStyle = d > 0.5 ? `rgba(255,255,255,${a * d})` : `rgba(0,0,0,${a * (1 - d)})`;
    c.fillRect(r() * w, r() * h, 1 + r() * max, 1 + r() * max);
  }
}
/** Soft blotches that wrap at the tile edges. */
function blotch(c: Ctx, w: number, h: number, n: number, r0: number, r1: number, rgb: string, a: number, r: () => number) {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, rad = r0 + r() * (r1 - r0), al = a * (0.4 + r() * 0.6);
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
      if (x + dx + rad < 0 || x + dx - rad > w || y + dy + rad < 0 || y + dy - rad > h) continue;
      const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rad);
      g.addColorStop(0, `rgba(${rgb},${al})`); g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g; c.fillRect(x + dx - rad, y + dy - rad, rad * 2, rad * 2);
    }
  }
}
function cracks(c: Ctx, w: number, h: number, n: number, color: string, r: () => number) {
  c.strokeStyle = color; c.lineWidth = 1;
  for (let i = 0; i < n; i++) {
    let x = r() * w, y = r() * h, a = r() * 6.28; c.beginPath(); c.moveTo(x, y);
    for (let k = 0; k < 14; k++) { a += (r() - 0.5) * 1.2; x += Math.cos(a) * 9; y += Math.sin(a) * 9; c.lineTo(x, y); }
    c.stroke();
  }
}

// ---------------------------------------------------------------- ground and paving

/** Street surfaces. One tile is 64 ft. */
export function paving(kind: 'brick' | 'setts' | 'macadam' | 'old' | 'mid' | 'new' | 'cinder' | 'alleyDirt' | 'alleyConc' | 'gravel' | 'screenings'): THREE.CanvasTexture {
  return tex('pave' + kind, 512, 512, (c, w, h) => {
    const r = rng(kind.length * 77 + kind.charCodeAt(0));
    if (kind === 'setts') {
      // light granite setts about 5 by 10 in, laid across the track strip (1935 photograph research/img/p2/flickr/33922350116.jpg)
      c.fillStyle = '#5d5a55'; c.fillRect(0, 0, w, h);
      const pal = ['#a29d93', '#989389', '#aca79c', '#8f8a80', '#a59f94', '#b3ada2'];
      for (let y = 0; y < h; y += 4) for (let x = -7 + (y / 4 % 2) * 3.5; x < w; x += 7) { c.fillStyle = pal[Math.floor(r() * pal.length)]; c.fillRect(x + 0.6, y + 0.6, 5.8, 2.8); }
      blotch(c, w, h, 26, 30, 110, '40,38,34', 0.22, r); grain(c, w, h, 5000, 0.08, r);
      return;
    }
    if (kind === 'brick') {
      // vitrified paving brick laid across the street, as on Chicago car-line streets before asphalt
      c.fillStyle = '#4b3d36'; c.fillRect(0, 0, w, h);
      const pal = ['#7a4f41', '#6d4438', '#84584a', '#5f4037', '#735247', '#8a6152', '#66483f'];
      for (let y = 0; y < h; y += 4) for (let x = -8 + (y / 4 % 2) * 4; x < w; x += 8) { c.fillStyle = pal[Math.floor(r() * pal.length)]; c.fillRect(x + 0.5, y + 0.5, 7, 3); }
      blotch(c, w, h, 26, 30, 110, '40,34,30', 0.3, r); blotch(c, w, h, 10, 30, 90, '160,140,120', 0.12, r);
      grain(c, w, h, 5000, 0.08, r);
      return;
    }
    const base = { macadam: '#8f8676', old: '#77746e', mid: '#5c5d5e', new: '#47494b', cinder: '#5d5852', alleyDirt: '#7c6f5c', alleyConc: '#9a9891', gravel: '#cbc2ad', screenings: '#a79f8e' }[kind]; // gravel: the 2015-16 Gallagher Way site, #d6cdb8 (research/catalog/gallagher.md row 10)
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    blotch(c, w, h, 30, 40, 150, '0,0,0', kind === 'new' ? 0.1 : kind === 'gravel' || kind === 'screenings' ? 0.05 : 0.16, r);
    blotch(c, w, h, 24, 30, 120, '255,250,235', kind === 'macadam' || kind === 'alleyDirt' || kind === 'gravel' ? 0.16 : 0.09, r);
    grain(c, w, h, 16000, kind === 'macadam' || kind === 'cinder' || kind === 'alleyDirt' ? 0.10 : 0.045, r, 1);
    if (kind === 'screenings') { grain(c, w, h, 14000, 0.09, r, 1); blotch(c, w, h, 16, 8, 26, '70,64,54', 0.05, r); } // stone screenings, rolled: a fine, even grain
    else if (kind === 'macadam' || kind === 'alleyDirt' || kind === 'cinder' || kind === 'gravel') {
      // wheel ruts and puddled low spots
      blotch(c, w, h, 14, 12, 40, '58,48,38', kind === 'gravel' ? 0.07 : 0.3, r);
      c.strokeStyle = kind === 'gravel' ? 'rgba(120,105,85,0.18)' : 'rgba(60,50,40,0.18)'; c.lineWidth = 3;
      for (let i = 0; i < 5; i++) { const y = r() * h; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 20, w * 0.6, y - 20, w, y); c.stroke(); }
    } else if (kind === 'alleyConc') {
      c.strokeStyle = 'rgba(40,40,40,0.35)'; c.lineWidth = 1.5; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0, i * 128); c.lineTo(w, i * 128); c.moveTo(i * 128, 0); c.lineTo(i * 128, h); c.stroke(); }
      cracks(c, w, h, 8, 'rgba(30,30,30,0.4)', r);
    } else {
      // patches, tar-sealed cracks, a utility cut
      for (let i = 0; i < (kind === 'new' ? 4 : 7); i++) { const x = r() * w, y = r() * h, pw = 20 + r() * 70, ph = 14 + r() * 40; c.fillStyle = `rgba(${r() > 0.5 ? '20,20,22' : '150,150,150'},${0.1 + r() * 0.14})`; c.fillRect(x, y, pw, ph); c.strokeStyle = 'rgba(15,15,15,0.3)'; c.lineWidth = 1; c.strokeRect(x, y, pw, ph); }
      cracks(c, w, h, kind === 'new' ? 7 : 14, kind === 'old' ? 'rgba(30,28,26,0.4)' : 'rgba(12,12,12,0.5)', r);
    }
  });
}

/** Sidewalk concrete in five-foot scored squares; one tile is 20 ft. */
export function sidewalkTex(old: boolean): THREE.CanvasTexture {
  return tex('walk' + old, 256, 256, (c, w, h) => {
    const r = rng(old ? 5 : 9);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 168 + Math.floor(r() * 26) - (old ? 22 : 0); c.fillStyle = `rgb(${v},${v - 2},${v - (old ? 12 : 6)})`; c.fillRect(i * 64, j * 64, 64, 64); }
    blotch(c, w, h, 16, 10, 50, '60,55,50', 0.14, r); grain(c, w, h, 5000, 0.07, r);
    c.strokeStyle = 'rgba(60,58,54,0.55)'; c.lineWidth = 1.5; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0, i * 64 + 0.5); c.lineTo(w, i * 64 + 0.5); c.moveTo(i * 64 + 0.5, 0); c.lineTo(i * 64 + 0.5, h); c.stroke(); }
    cracks(c, w, h, 3, 'rgba(50,48,44,0.4)', r);
  });
}

export function grassTex(kind: 'yard' | 'lawn' | 'park'): THREE.CanvasTexture {
  return tex('grass' + kind, 256, 256, (c, w, h) => {
    const r = rng(kind.length);
    c.fillStyle = kind === 'lawn' ? '#4d8a3c' : kind === 'park' ? '#4f7a3e' : '#58783f'; c.fillRect(0, 0, w, h);
    if (kind === 'lawn') { c.fillStyle = 'rgba(255,255,220,0.07)'; for (let i = 0; i < 4; i += 2) c.fillRect(i * 64, 0, 64, h); }
    blotch(c, w, h, 30, 14, 60, '30,60,20', 0.25, r); blotch(c, w, h, 22, 10, 50, '170,170,90', kind === 'yard' ? 0.2 : 0.1, r);
    grain(c, w, h, 9000, 0.1, r, 1);
  });
}

/** Ground inside the blocks: back yards, paths and bare earth. One tile is 96 ft. */
export function lotTex(era: 'early' | 'mid' | 'late'): THREE.CanvasTexture {
  return tex('lot' + era, 512, 512, (c, w, h) => {
    const r = rng(era.length * 3 + 1);
    c.fillStyle = era === 'early' ? '#7d7458' : era === 'mid' ? '#6d6f58' : '#666f58'; c.fillRect(0, 0, w, h);
    blotch(c, w, h, 50, 20, 90, era === 'early' ? '120,104,78' : '128,116,90', era === 'late' ? 0.3 : 0.5, r);
    blotch(c, w, h, 40, 16, 70, '50,84,36', era === 'early' ? 0.25 : 0.4, r);
    blotch(c, w, h, 12, 10, 34, '168,166,158', era === 'early' ? 0.1 : 0.35, r);
    grain(c, w, h, 14000, 0.1, r);
  });
}

/** Flat built-up roof, drawn light so a vertex colour sets its tone. One tile is 48 ft. */
export function roofTarTex(): THREE.CanvasTexture {
  return tex('rooftar', 512, 512, (c, w, h) => {
    const r = rng(41);
    c.fillStyle = '#bdbdbb'; c.fillRect(0, 0, w, h);
    blotch(c, w, h, 30, 30, 120, '70,70,70', 0.22, r); blotch(c, w, h, 22, 20, 90, '255,255,255', 0.16, r);
    c.strokeStyle = 'rgba(40,40,40,0.28)'; c.lineWidth = 1; for (let y = 0; y < h; y += 32) { c.beginPath(); c.moveTo(0, y + 0.5); c.lineTo(w, y + 0.5); c.stroke(); }
    for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(${r() > 0.5 ? '40,40,40' : '235,235,235'},0.2)`; c.fillRect(r() * w, r() * h, 20 + r() * 60, 12 + r() * 40); }
    blotch(c, w, h, 8, 12, 36, '50,46,40', 0.3, r); grain(c, w, h, 12000, 0.1, r);
  });
}

export function shingleTex(): THREE.CanvasTexture {
  return tex('shingle', 256, 256, (c, w, h) => {
    const r = rng(8); c.fillStyle = '#b0aeaa'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) for (let x = -(y / 8 % 2) * 8; x < w; x += 16) { const v = 150 + Math.floor(r() * 70); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(x + 0.5, y + 1, 15, 7); }
    c.fillStyle = 'rgba(0,0,0,0.28)'; for (let y = 0; y < h; y += 8) c.fillRect(0, y, w, 1.2);
    grain(c, w, h, 4000, 0.1, r);
  });
}

/** Faint mottling for painted, stuccoed or weathered surfaces; colour comes from the vertices. */
export function plainTex(): THREE.CanvasTexture {
  return tex('plain', 256, 256, (c, w, h) => {
    const r = rng(3); c.fillStyle = '#e9e9e7'; c.fillRect(0, 0, w, h);
    blotch(c, w, h, 24, 20, 90, '90,90,90', 0.18, r); blotch(c, w, h, 16, 20, 70, '255,255,255', 0.2, r);
    c.fillStyle = 'rgba(0,0,0,0.07)'; for (let i = 0; i < 40; i++) c.fillRect(r() * w, 0, 1 + r() * 2, h);
    grain(c, w, h, 5000, 0.08, r);
  });
}

export function plankTex(): THREE.CanvasTexture {
  return tex('plank', 256, 256, (c, w, h) => {
    const r = rng(12); c.fillStyle = '#d9d7d2'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) { const v = 175 + Math.floor(r() * 70); c.fillStyle = `rgb(${v},${v},${v - 4})`; c.fillRect(x + 1, 0, 15, h); c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(x, 0, 1.2, h); }
    c.fillStyle = 'rgba(0,0,0,0.1)'; for (let i = 0; i < 160; i++) c.fillRect(r() * w, r() * h, 1, 10 + r() * 50);
    grain(c, w, h, 3000, 0.1, r);
  });
}

export function corrugatedTex(): THREE.CanvasTexture {
  return tex('corr', 256, 256, (c, w, h) => {
    const r = rng(15); c.fillStyle = '#c4c6c6'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 8) { const g = c.createLinearGradient(x, 0, x + 8, 0); g.addColorStop(0, 'rgba(0,0,0,0.3)'); g.addColorStop(0.5, 'rgba(255,255,255,0.25)'); g.addColorStop(1, 'rgba(0,0,0,0.3)'); c.fillStyle = g; c.fillRect(x, 0, 8, h); }
    c.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = 0; y < h; y += 64) c.fillRect(0, y, w, 1.5);
    blotch(c, w, h, 22, 10, 60, '120,70,40', 0.28, r); grain(c, w, h, 3000, 0.08, r);
  });
}

/** Slip-formed silo concrete with coal-dust streaks. Wraps once round the cylinder. */
export function siloTex(): THREE.CanvasTexture {
  return tex('silo', 512, 512, (c, w, h) => {
    const r = rng(21); c.fillStyle = '#c9c4b6'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) { c.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + r() * 0.05})`; c.fillRect(0, y, w, 32); c.fillStyle = 'rgba(60,56,50,0.3)'; c.fillRect(0, y, w, 1.2); }
    for (let i = 0; i < 90; i++) { const x = r() * w, len = 60 + r() * 380, g = c.createLinearGradient(0, 0, 0, len); g.addColorStop(0, `rgba(30,28,26,${0.1 + r() * 0.28})`); g.addColorStop(1, 'rgba(30,28,26,0)'); c.fillStyle = g; c.fillRect(x, 0, 2 + r() * 9, len); }
    const g = c.createLinearGradient(0, h * 0.7, 0, h); g.addColorStop(0, 'rgba(25,24,22,0)'); g.addColorStop(1, 'rgba(25,24,22,0.5)'); c.fillStyle = g; c.fillRect(0, h * 0.7, w, h * 0.3);
    blotch(c, w, h, 20, 20, 80, '90,84,74', 0.2, r); grain(c, w, h, 8000, 0.08, r);
  });
}

export function coalTex(): THREE.CanvasTexture {
  return tex('coal', 256, 256, (c, w, h) => {
    const r = rng(30); c.fillStyle = '#1b1a1a'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = 10 + Math.floor(r() * 50); c.fillStyle = `rgb(${v},${v},${v + 3})`; const s = 2 + r() * 5; c.fillRect(r() * w, r() * h, s, s * (0.6 + r() * 0.6)); }
    grain(c, w, h, 1500, 0.25, r, 1);
  });
}

/** Parking stalls: a 54 ft by 60 ft module (six 9-ft stalls either side of a 24-ft aisle). */
export function stallTex(): THREE.CanvasTexture {
  return tex('stalls', 512, 512, (c, w, h) => {
    const r = rng(50); c.drawImage(paving('mid').image as HTMLCanvasElement, 0, 0, w, h);
    c.fillStyle = 'rgba(232,230,220,0.8)';
    const sy = h / 60;
    for (let i = 0; i < 6; i++) { const x = i * w / 6; c.fillRect(x - 1.5, 0, 3, 18 * sy); c.fillRect(x - 1.5, h - 18 * sy, 3, 18 * sy); }
    c.fillRect(0, h - 1.5, w, 3); c.fillRect(0, 0, w, 1.5);
    blotch(c, w, h, 12, 6, 16, '15,15,15', 0.4, r);
  });
}

/** Red clay pavers round the park (2008 on, and the park-side sidewalks; research/catalog/facade-old.md, #91766E sampled under
 *  an overcast sky). Laid herringbone with some grey ones in the 2008 photograph (research/img/p2/facade-old/
 *  2008_banks_statue_clark_2597917956.jpg); too fine to draw here, so a mottled running bond of about that mean colour. */
export function brickPavers(): THREE.CanvasTexture {
  return tex('brickPavers', 512, 512, (c, w, h) => {
    const r = rng(9157); c.fillStyle = '#6a574f'; c.fillRect(0, 0, w, h);
    const pal = ['#9a7466', '#a17a6a', '#8e6c5f', '#a6806e', '#957769', '#8a8580'];
    for (let y = 0; y < h; y += 4) for (let x = -(y / 4 % 2) * 4; x < w; x += 8) { c.fillStyle = pal[Math.floor(r() * pal.length)]; c.fillRect(x + 0.5, y + 0.5, 7, 3); }
    blotch(c, w, h, 16, 20, 80, '50,40,36', 0.1, r); grain(c, w, h, 5000, 0.05, r);
  });
}

/** Gallagher Way's clay pavers, 2017 on: 4 x 8 in, running bond, mixed red-browns with a few charcoal ones, no dark grid
 *  (June 2017 photograph research/img/p2/facade-new/2017_plaza-office-videoboard_185029.jpg; 2022 aerial median #ac8c72,
 *  research/catalog/gallagher.md). One tile is 24 ft: 36 pavers across, 72 courses. The buff bands are separate strips. */
export function plazaTex(): THREE.CanvasTexture {
  return tex('plaza2', 512, 512, (c, w, h) => {
    const r = rng(61); c.fillStyle = '#7d6a60'; c.fillRect(0, 0, w, h);
    const pal = ['#a8836a', '#9c7760', '#ad8870', '#95735d', '#a47f66', '#8e6d59', '#b28d72', '#9f7a63'], pw = w / 36, ph = h / 72;
    for (let j = 0; j < 72; j++) for (let i = -1; i < 36; i++) { const x = (i + (j % 2) * 0.5) * pw; c.fillStyle = r() < 0.06 ? '#6c5a55' : pal[Math.floor(r() * pal.length)]; c.fillRect(x + 0.6, j * ph + 0.6, pw - 1.2, ph - 1.2); }
    blotch(c, w, h, 16, 20, 80, '60,44,38', 0.1, r); grain(c, w, h, 5000, 0.05, r);
  });
}
/** A band across the plaza: a soldier course of buff brick each side of a charcoal strip (2017 and 2018 photographs,
 *  research/catalog/gallagher.md). v runs across the band, u along it, one tile per 2.67 ft (eight soldiers). */
export function plazaBand(): THREE.CanvasTexture {
  return tex('plazaBand', 64, 64, (c, w, h) => {
    const r = rng(73); c.fillStyle = '#5d4f4b'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 8) for (const [y0, y1] of [[0, 12.8], [51.2, 64]]) { c.fillStyle = ['#c9a07a', '#c39a74', '#cfa882'][Math.floor(r() * 3)]; c.fillRect(x + 0.5, y0 + 0.5, 7, y1 - y0 - 1); }
    for (let y = 13.3; y < 50.7; y += 4.2) for (let x = -(Math.round(y) % 2) * 4; x < w; x += 8) { c.fillStyle = ['#5a4c49', '#64534e', '#55484a'][Math.floor(r() * 3)]; c.fillRect(x + 0.5, y + 0.4, 7, 3.4); }
    grain(c, w, h, 300, 0.05, r);
  });
}
/** Red brick in running bond with pale mortar, for the plaza's planters and pylon base (2018 photograph
 *  research/img/p2/facade-new/2018_gallagher-way-pylon-zachary_43344242442.jpg). One tile is 2.67 ft square: 4 bricks, 12 courses. */
export function planterBrick(): THREE.CanvasTexture {
  return tex('planterBrick', 256, 256, (c, w, h) => {
    const r = rng(83); c.fillStyle = '#b9a996'; c.fillRect(0, 0, w, h);
    const pal = ['#a96844', '#a3613f', '#b0704b', '#9c5c3d', '#ad6b47'], bw = w / 4, bh = h / 12;
    for (let j = 0; j < 12; j++) for (let i = -1; i < 4; i++) { c.fillStyle = pal[Math.floor(r() * pal.length)]; c.fillRect((i + (j % 2) * 0.5) * bw + 1.5, j * bh + 1.5, bw - 3, bh - 3); }
    grain(c, w, h, 1500, 0.05, r);
  });
}

// ---------------------------------------------------------------- building faces

/** Paints the colour canvas and, alongside it, a data canvas (red = relief, green = roughness). */
class Duo {
  cv: HTMLCanvasElement; dv: HTMLCanvasElement; c: Ctx; d: Ctx;
  constructor(public w: number, public h: number) {
    this.cv = document.createElement('canvas'); this.dv = document.createElement('canvas'); this.cv.width = this.dv.width = w; this.cv.height = this.dv.height = h;
    this.c = this.cv.getContext('2d')!; this.d = this.dv.getContext('2d')!;
    this.d.fillStyle = 'rgb(180,235,0)'; this.d.fillRect(0, 0, w, h);
  }
  set(col: string, relief = 0.7, rough = 0.92) { this.c.fillStyle = col; this.d.fillStyle = `rgb(${Math.round(relief * 255)},${Math.round(rough * 255)},0)`; return this; }
  r(x: number, y: number, w: number, h: number) { this.c.fillRect(x, y, w, h); this.d.fillRect(x, y, w, h); return this; }
  /** Glass with a room behind it (shops.ts): marked in the relief picture's blue. */
  room(x: number, y: number, w: number, h: number) { this.d.fillStyle = 'rgb(102,20,255)'; this.d.fillRect(x, y, w, h); return this; }
  /** Colour-only shade or tint. */
  tint(col: string, x: number, y: number, w: number, h: number) { this.c.fillStyle = col; this.c.fillRect(x, y, w, h); }
}
const ROW = 128, FTX = 512 / 24, FTY = ROW / 11.5;

function bricks(D: Duo, x: number, y: number, w: number, h: number, pal: string[], mortar: string, r: () => number, bw = 14, bh = 5) {
  D.set(mortar, 0.6, 0.97).r(x, y, w, h);
  D.c.save(); D.c.beginPath(); D.c.rect(x, y, w, h); D.c.clip(); D.d.save(); D.d.beginPath(); D.d.rect(x, y, w, h); D.d.clip();
  for (let j = 0, yy = y; yy < y + h; yy += bh, j++) for (let xx = x - (j % 2) * bw / 2; xx < x + w; xx += bw) D.set(pal[Math.floor(r() * pal.length)], 0.74 + r() * 0.06, 0.9).r(xx + 0.6, yy + 0.6, bw - 1, bh - 1);
  D.c.restore(); D.d.restore();
}
function ashlar(D: Duo, x: number, y: number, w: number, h: number, pal: string[], r: () => number) {
  D.set('#8d887b', 0.5, 0.95).r(x, y, w, h);
  D.c.save(); D.c.beginPath(); D.c.rect(x, y, w, h); D.c.clip(); D.d.save(); D.d.beginPath(); D.d.rect(x, y, w, h); D.d.clip();
  for (let yy = y; yy < y + h; yy += 11) for (let xx = x - r() * 30; xx < x + w;) { const bw = 26 + r() * 34; D.set(pal[Math.floor(r() * pal.length)], 0.78 + r() * 0.1, 0.86).r(xx + 0.8, yy + 0.8, bw - 1.2, 10); xx += bw; }
  D.c.restore(); D.d.restore();
}
function clapboard(D: Duo, x: number, y: number, w: number, h: number, r: () => number) {
  D.set('#e6e4de', 0.7, 0.8).r(x, y, w, h);
  for (let yy = y; yy < y + h; yy += 5) { D.set(`rgb(${222 + Math.floor(r() * 16)},${220 + Math.floor(r() * 16)},${214 + Math.floor(r() * 16)})`, 0.72, 0.8).r(x, yy, w, 4); D.set('#8f8d88', 0.5, 0.9).r(x, yy + 4, w, 1); }
}
interface WinOpt { frame?: string; lintel?: string | null; sill?: boolean; blind?: number; panes?: number; arch?: boolean; glass?: string }
function win(D: Duo, x: number, y: number, w: number, h: number, r: () => number, o: WinOpt = {}) {
  const frame = o.frame ?? '#d9d3c4';
  if (o.lintel !== null) { D.set(o.lintel ?? '#cfc8b6', 0.9, 0.85).r(x - 3, y - 7, w + 6, 7); D.tint('rgba(0,0,0,0.25)', x - 3, y - 0.8, w + 6, 1.6); }
  if (o.sill !== false) { D.set('#cbc5b4', 0.92, 0.85).r(x - 3, y + h, w + 6, 3.5); D.tint('rgba(0,0,0,0.3)', x - 2, y + h + 3.5, w + 4, 2); }
  D.set(frame, 0.55, 0.7).r(x, y, w, h);
  D.set(o.glass ?? '#1d252c', 0.35, 0.1).r(x + 2, y + 2, w - 4, h - 4);
  const g = D.c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(150,175,195,0.38)'); g.addColorStop(0.6, 'rgba(60,80,100,0.08)'); g.addColorStop(1, 'rgba(0,0,0,0.2)');
  D.c.fillStyle = g; D.c.fillRect(x + 2, y + 2, w - 4, h - 4);
  if ((o.blind ?? 0.5) > r()) D.tint(`rgba(${r() > 0.5 ? '214,204,176' : '196,196,186'},0.75)`, x + 2, y + 2, w - 4, (h - 4) * (0.2 + r() * 0.3));
  D.tint('rgba(0,0,0,0.35)', x + 2, y + 2, w - 4, 2); // shadow of the reveal
  D.set(frame, 0.55, 0.7); const n = o.panes ?? 1;
  D.r(x + 2, y + h / 2 - 1, w - 4, 2); for (let i = 1; i < n; i++) D.r(x + (w * i) / n - 1, y + 2, 2, h - 4);
}

const PAL: Record<string, { b: string[]; m: string }> = {
  red: { b: ['#8f3f2f', '#9a4533', '#86392b', '#a04d39', '#7c3528', '#93422f'], m: '#5a4038' },
  brown: { b: ['#6a4334', '#74493a', '#5e3b2e', '#7d5040', '#664032', '#5a372b'], m: '#3f302a' },
  buff: { b: ['#c2a676', '#b99b6b', '#c9ae80', '#b39462', '#bfa272', '#ad8f60'], m: '#8d7c62' },
  common: { b: ['#b08466', '#a87a5e', '#ba9173', '#9c7058', '#c09c7c', '#a5806a', '#b38e6c', '#94685a'], m: '#8a7a68' },
  // the Engine 78 firehouse: dark tan-brown, #9b8362 where the sun falls on it in 2017 (research/img/p2/outfield/ov_34097114982.jpg)
  tan: { b: ['#8e7656', '#9b8362', '#86704f', '#a08a68', '#7f6a4c', '#957d5c'], m: '#6a5c4a' },
  stone: { b: ['#bdb7a6', '#b5ae9c', '#c6c0b0', '#aea796', '#b9b2a2'], m: '#8d887b' },
};

/** Row numbers in the pre-war façade atlas. Each row is one storey of a 24-ft-wide front. */
export const OLD = { red: 0, brown: 2, stone: 4, buff: 6, shopA: 8, shopB: 9, ware: 10, frame: 11, inst: 13, instTan: 14, strips: 15, rows: 16 } as const;
export const NEW = { glass: 0, nbrick: 2, panel: 4, mid: 6, strips: 7, rows: 8 } as const;
/** v range (bottom, top) of an atlas row, or of a strip inside the last row. */
export function rowV(row: number, rows: number, strip = -1): [number, number] {
  const px = rows * ROW;
  if (strip < 0) return [1 - ((row + 1) * ROW - 0.75) / px, 1 - (row * ROW + 0.75) / px];
  const y0 = row * ROW + strip * 25 + 1, y1 = y0 + 23; return [1 - y1 / px, 1 - y0 / px];
}

function oldAtlas(): Duo {
  const D = new Duo(512, 2048), r = rng(1914), X = (f: number) => f * FTX;
  const flatRow = (row: number, key: string, ground: boolean) => {
    const y0 = row * ROW, Y = (ft: number) => y0 + ROW - ft * FTY, stone = key === 'stone';
    if (stone) ashlar(D, 0, y0, 512, ROW, PAL.stone.b, r); else bricks(D, 0, y0, 512, ROW, PAL[key].b, PAL[key].m, r);
    // belt course at the floor line
    D.set(stone ? '#a9a393' : '#c9c2b0', 0.95, 0.85).r(0, y0 + ROW - 5, 512, 5); D.tint('rgba(0,0,0,0.25)', 0, y0 + ROW - 6.5, 512, 1.5);
    // three-sided bay on the left half
    const bx = X(1.2), bw = X(11.6);
    D.tint('rgba(255,245,225,0.08)', bx, y0, bw, ROW); D.tint('rgba(0,0,0,0.22)', bx, y0, X(2.4), ROW); D.tint('rgba(0,0,0,0.1)', bx + bw - X(2.4), y0, X(2.4), ROW);
    D.tint('rgba(0,0,0,0.3)', bx - 1.5, y0, 1.5, ROW); D.tint('rgba(0,0,0,0.3)', bx + bw, y0, 3, ROW);
    const wy = Y(8.9), wh = 6.3 * FTY, lin = stone ? null : undefined;
    win(D, bx + X(0.4), wy, X(1.6), wh, r, { lintel: lin });
    win(D, bx + X(3.3), wy, X(5), wh, r, { lintel: lin, panes: 2 });
    win(D, bx + bw - X(2), wy, X(1.6), wh, r, { lintel: lin });
    if (stone) { D.set('#9c9685', 0.95, 0.85).r(bx, wy - 8, bw, 6); D.set('#a39d8c', 0.9, 0.85).r(bx, wy + wh + 3, bw, 4); }
    if (!ground) win(D, X(17), wy, X(3.4), wh, r, { lintel: lin });
    else {
      // stoop and entrance
      const dx = X(16.4), dw = X(4.4);
      D.set(stone ? '#a9a393' : '#cfc8b6', 0.92, 0.85).r(dx - 5, Y(9.6), dw + 10, 9.6 * FTY);
      D.set('#3a2a20', 0.5, 0.5).r(dx, Y(8.9), dw, 8.9 * FTY); D.set('#1d252c', 0.4, 0.12).r(dx + 8, Y(8.4), dw - 16, 1.6 * FTY).r(dx + dw / 2 - 16, Y(6.2), 32, 3 * FTY);
      D.set('#4a3528', 0.55, 0.5).r(dx + dw / 2 - 1, Y(6.6), 2, 6.6 * FTY);
      D.set('#b3ad9e', 0.98, 0.9).r(dx - 9, Y(0.9), dw + 18, 0.9 * FTY);
    }
  };
  (['red', 'brown', 'stone', 'buff'] as const).forEach((k, i) => { flatRow(i * 2, k, false); flatRow(i * 2 + 1, k, true); });

  // storefronts: two 12-ft shops per tile
  const shopRow = (row: number, signs: [string, string, string, string][], awn: string[]) => {
    const y0 = row * ROW, Y = (ft: number) => y0 + ROW - ft * FTY;
    bricks(D, 0, y0, 512, ROW, PAL.buff.b, PAL.buff.m, r);
    for (let s = 0; s < 2; s++) {
      const x0 = s * 256, [txt, bg, fg, trim] = signs[s];
      D.set('#55504a', 0.8, 0.8).r(x0, y0, 9, ROW).r(x0 + 247, y0, 9, ROW); // cast-iron piers
      D.set(bg, 0.85, 0.6).r(x0 + 9, y0 + 2, 238, 22);
      // generic shops carry a sign board but no wording: words are only drawn where a photograph shows them (context.ts)
      if (txt) { D.c.fillStyle = fg; D.c.font = '700 15px Georgia, serif'; D.c.textAlign = 'center'; D.c.textBaseline = 'middle'; D.c.fillText(txt, x0 + 128, y0 + 13.5, 210); }
      else { D.set(fg, 0.5, 0.4).r(x0 + 24, y0 + 12.5, 208, 2); }
      D.set('#6f8478', 0.6, 0.35).r(x0 + 9, y0 + 24, 238, 15); // prism-glass transom
      D.c.strokeStyle = 'rgba(30,40,36,0.5)'; D.c.lineWidth = 1; for (let i = 0; i < 12; i++) D.c.strokeRect(x0 + 9 + i * 19.8, y0 + 24, 19.8, 15);
      D.set(trim, 0.7, 0.6).r(x0 + 9, Y(1.6), 238, 1.6 * FTY); // bulkhead
      D.set('#1a2126', 0.4, 0.08).r(x0 + 13, y0 + 41, 86, Y(1.6) - y0 - 43).r(x0 + 157, y0 + 41, 86, Y(1.6) - y0 - 43);
      const g = D.c.createLinearGradient(0, y0 + 41, 0, Y(1.6)); g.addColorStop(0, 'rgba(160,180,195,0.35)'); g.addColorStop(1, 'rgba(90,80,60,0.25)'); D.c.fillStyle = g; D.c.fillRect(x0 + 13, y0 + 41, 86, Y(1.6) - y0 - 43); D.c.fillRect(x0 + 157, y0 + 41, 86, Y(1.6) - y0 - 43);
      D.room(x0 + 13, y0 + 41, 86, Y(1.6) - y0 - 43).room(x0 + 157, y0 + 41, 86, Y(1.6) - y0 - 43);
      D.set('#0f1418', 0.25, 0.3).r(x0 + 103, y0 + 41, 50, ROW - 41); D.set(trim, 0.5, 0.5).r(x0 + 112, y0 + 50, 32, ROW - 52); D.set('#1a2126', 0.4, 0.1).r(x0 + 116, y0 + 54, 24, 44).room(x0 + 116, y0 + 54, 24, 44);
      if (awn[s]) { // canvas awning
        for (let i = 0; i < 12; i++) D.set(i % 2 ? awn[s] : '#e6dfcc', 0.98, 0.95).r(x0 + 9 + i * 19.84, y0 + 36, 19.84, 20);
        D.tint('rgba(0,0,0,0.3)', x0 + 9, y0 + 56, 238, 5);
      }
    }
  };
  shopRow(OLD.shopA, [['', '#23382c', '#e9dfc0', '#2b4034'], ['', '#3a1d18', '#e8d9a8', '#3a2a22']], ['#2e5a3c', '']);
  shopRow(OLD.shopB, [['', '#e6dfcc', '#3a2a22', '#5a3a2a'], ['', '#1f2d3f', '#e8e2d0', '#27323d']], ['', '#8c3328']);

  { // loft / warehouse / exchange: brick piers and steel sash
    const y0 = OLD.ware * ROW; bricks(D, 0, y0, 512, ROW, PAL.red.b, PAL.red.m, r);
    D.set('#c9c2b0', 0.92, 0.85).r(0, y0 + ROW - 4, 512, 4);
    for (let i = 0; i < 3; i++) win(D, 22 + i * 170.6, y0 + 22, 126, 74, r, { frame: '#3d4a44', panes: 5, blind: 0, lintel: '#b7b0a0' });
    for (let i = 0; i < 3; i++) { D.set('#3d4a44', 0.55, 0.7).r(24 + i * 170.6, y0 + 44, 122, 2).r(24 + i * 170.6, y0 + 76, 122, 2); }
  }
  { // frame houses: clapboard, upper and ground
    for (let k = 0; k < 2; k++) {
      const y0 = (OLD.frame + k) * ROW, Y = (ft: number) => y0 + ROW - ft * FTY; clapboard(D, 0, y0, 512, ROW, r);
      D.set('#f4f2ec', 0.85, 0.8).r(0, y0, 7, ROW).r(505, y0, 7, ROW);
      const o: WinOpt = { frame: '#f4f2ec', lintel: '#f4f2ec', blind: 0.6 };
      if (k === 0) { win(D, X(3), Y(8.4), X(3), 5.6 * FTY, r, o); win(D, X(10.5), Y(8.4), X(3), 5.6 * FTY, r, o); win(D, X(18), Y(8.4), X(3), 5.6 * FTY, r, o); }
      else {
        win(D, X(3), Y(8.4), X(3), 5.6 * FTY, r, o); win(D, X(9), Y(8.4), X(3), 5.6 * FTY, r, o);
        D.set('#f4f2ec', 0.9, 0.8).r(X(16) - 5, Y(8.6), X(3.6) + 10, 8.6 * FTY); D.set('#4a3a30', 0.5, 0.55).r(X(16), Y(8.2), X(3.6), 8.2 * FTY); D.set('#1d252c', 0.4, 0.12).r(X(16) + 16, Y(7.4), X(3.6) - 32, 3 * FTY);
        D.set('#9a968c', 0.98, 0.9).r(X(14.5), Y(1), X(6.6), FTY); // porch steps
      }
    }
  }
  // institutional brick with tall arched windows: red (the seminary), tan-brown (the firehouse)
  for (const [row, pal] of [[OLD.inst, PAL.red], [OLD.instTan, PAL.tan]] as const) {
    const y0 = row * ROW; bricks(D, 0, y0, 512, ROW, pal.b, pal.m, r);
    D.set('#c9c2b0', 0.95, 0.85).r(0, y0 + ROW - 5, 512, 5);
    for (let i = 0; i < 4; i++) {
      const x = 30 + i * 128, w = 68;
      D.set('#cfc8b6', 0.9, 0.85); D.c.beginPath(); D.c.ellipse(x + w / 2, y0 + 34, w / 2 + 5, 20, 0, Math.PI, 0); D.c.fill(); D.d.beginPath(); D.d.ellipse(x + w / 2, y0 + 34, w / 2 + 5, 20, 0, Math.PI, 0); D.d.fill();
      win(D, x, y0 + 30, w, 70, r, { lintel: null, panes: 2, blind: 0.3 });
      D.set('#1d252c', 0.35, 0.1); D.c.beginPath(); D.c.ellipse(x + w / 2, y0 + 32, w / 2 - 3, 14, 0, Math.PI, 0); D.c.fill(); D.d.beginPath(); D.d.ellipse(x + w / 2, y0 + 32, w / 2 - 3, 14, 0, Math.PI, 0); D.d.fill();
    }
  }
  { // strips: 0 red corbelled cornice, 1 brown, 2 pressed-metal cornice, 3 buff coping, 4 raised stone basement
    const y = (i: number) => OLD.strips * ROW + i * 25;
    (['red', 'brown', 'stone', 'buff'] as const).forEach((k, i) => {
      if (k === 'stone') {
        D.set('#4b5248', 0.95, 0.7).r(0, y(i), 512, 25); D.set('#5d655a', 1, 0.6).r(0, y(i), 512, 5); D.set('#3a4038', 0.8, 0.7).r(0, y(i) + 14, 512, 3);
        for (let x = 4; x < 512; x += 21.33) { D.set('#2f352e', 1, 0.7).r(x, y(i) + 6, 7, 17); D.tint('rgba(255,255,255,0.12)', x, y(i) + 6, 2, 17); }
      } else {
        bricks(D, 0, y(i), 512, 25, PAL[k].b, PAL[k].m, r);
        D.set('#d2ccba', 1, 0.85).r(0, y(i), 512, 5); D.tint('rgba(0,0,0,0.3)', 0, y(i) + 5, 512, 1.5);
        for (let x = 0; x < 512; x += 10.67) { D.set(PAL[k].b[1], 0.95, 0.9).r(x, y(i) + 9, 6, 5); D.tint('rgba(0,0,0,0.35)', x + 6, y(i) + 9, 4.6, 5); }
        D.set(PAL[k].b[3], 0.9, 0.9).r(0, y(i) + 15, 512, 3); D.tint('rgba(0,0,0,0.25)', 0, y(i) + 18, 512, 1.5);
      }
    });
    ashlar(D, 0, y(4), 512, 25, ['#aba595', '#a39d8d', '#b3ad9d'], r);
    D.set('#beb8a7', 1, 0.85).r(0, y(4), 512, 3.5);
    for (const fx of [4.5, 17]) { D.set('#d9d3c4', 0.6, 0.7).r(X(fx), y(4) + 8, X(3), 12); D.set('#171d22', 0.4, 0.15).r(X(fx) + 2, y(4) + 10, X(3) - 4, 8); }
  }
  // soot and rain streaks over everything, colour only
  blotch(D.c, 512, 2048, 150, 20, 90, '30,26,22', 0.1, r); blotch(D.c, 512, 2048, 70, 20, 80, '255,240,220', 0.05, r);
  grain(D.c, 512, 2048, 22000, 0.05, r, 1);
  return D;
}

function newAtlas(): Duo {
  const D = new Duo(512, 1024), r = rng(2018);
  { // curtain wall
    const y0 = 0;
    D.set('#3b4a55', 0.5, 0.08).r(0, y0, 512, ROW);
    for (let i = 0; i < 6; i++) { const g = D.c.createLinearGradient(0, y0, 0, y0 + ROW); const a = 0.25 + r() * 0.3; g.addColorStop(0, `rgba(150,185,210,${a})`); g.addColorStop(1, `rgba(30,45,60,${a * 0.6})`); D.c.fillStyle = g; D.c.fillRect(i * 85.33, y0, 85.33, ROW - 26); }
    D.set('#566068', 0.62, 0.3).r(0, y0 + ROW - 26, 512, 26); D.set('#c4c8ca', 0.8, 0.4).r(0, y0 + ROW - 28, 512, 3);
    for (let i = 0; i < 6; i++) D.set('#c9cdcf', 0.85, 0.35).r(i * 85.33 - 1.5, y0, 3, ROW);
    D.set('#1c2a34', 0.4, 0.06).r(0, ROW, 512, ROW); // ground floor: tall glazing under a canopy
    const g = D.c.createLinearGradient(0, ROW, 0, 2 * ROW); g.addColorStop(0, 'rgba(120,150,170,0.3)'); g.addColorStop(1, 'rgba(160,140,100,0.22)'); D.c.fillStyle = g; D.c.fillRect(0, ROW, 512, ROW);
    D.set('#2b2f33', 0.95, 0.5).r(0, ROW, 512, 16); for (let i = 0; i < 4; i++) D.set('#3a3f44', 0.8, 0.4).r(i * 128 - 2, ROW + 16, 4, ROW - 16);
    D.set('#4a4f54', 0.7, 0.6).r(0, 2 * ROW - 6, 512, 6);
  }
  { // new dark brick with factory-sash windows (the hotel, the purpose-built rooftop building)
    const y0 = NEW.nbrick * ROW; bricks(D, 0, y0, 512, ROW, ['#6b3d30', '#744436', '#62372b', '#7a4a3a', '#5a3328'], '#4a3832', r);
    for (let i = 0; i < 3; i++) win(D, 20 + i * 170.6, y0 + 24, 130, 80, r, { frame: '#1f2326', panes: 4, lintel: '#2a2e31', blind: 0.25, sill: true });
    D.set('#c9c2b0', 0.92, 0.85).r(0, y0 + ROW - 3, 512, 3);
    const y1 = y0 + ROW; bricks(D, 0, y1, 512, ROW, ['#6b3d30', '#744436', '#62372b', '#7a4a3a'], '#4a3832', r);
    for (let i = 0; i < 3; i++) { D.set('#1f2326', 0.5, 0.5).r(16 + i * 170.6, y1 + 26, 138, ROW - 26); D.set('#182026', 0.35, 0.06).r(20 + i * 170.6, y1 + 30, 130, ROW - 40); D.tint('rgba(170,150,100,0.18)', 20 + i * 170.6, y1 + 30, 130, ROW - 40); D.room(20 + i * 170.6, y1 + 30, 130, ROW - 40); D.set('#1f2326', 0.5, 0.5).r(84 + i * 170.6, y1 + 30, 3, ROW - 40); }
    D.set('#22262a', 1, 0.5).r(0, y1 + 6, 512, 14);
  }
  { // panel and glass apartments
    const y0 = NEW.panel * ROW; D.set('#b9b4a8', 0.75, 0.8).r(0, y0, 512, ROW);
    for (let i = 0; i < 4; i++) { D.set(i === 1 ? '#4a4f55' : i === 3 ? '#8b5f45' : '#c2bdb1', 0.75, 0.75).r(i * 128 + 1, y0 + 1, 126, ROW - 2); win(D, i * 128 + 22, y0 + 22, 84, 84, r, { frame: '#2b2f33', panes: 2, lintel: null, sill: false, blind: 0.3 }); }
    D.set('#8f8b82', 0.6, 0.8).r(0, y0 + ROW - 2, 512, 2);
    const y1 = y0 + ROW; D.set('#2f3337', 0.8, 0.6).r(0, y1, 512, ROW); D.set('#c9c5ba', 0.9, 0.7).r(0, y1 + 4, 512, 20);
    for (let i = 0; i < 4; i++) { D.set('#17222a', 0.4, 0.06).r(i * 128 + 8, y1 + 30, 112, ROW - 38); D.tint('rgba(190,170,120,0.2)', i * 128 + 8, y1 + 30, 112, ROW - 38); D.room(i * 128 + 8, y1 + 30, 112, ROW - 38); D.set('#2f3337', 0.6, 0.5).r(i * 128 + 62, y1 + 30, 3, ROW - 38); }
  }
  { // mid-century buff brick with ribbon windows
    const y0 = NEW.mid * ROW; bricks(D, 0, y0, 512, ROW, ['#bfa57c', '#b59a70', '#c7ad86', '#ad9268'], '#8f7e66', r);
    for (let i = 0; i < 2; i++) win(D, 34 + i * 256, y0 + 34, 188, 54, r, { frame: '#9aa0a2', panes: 4, lintel: '#c9c5ba', blind: 0.5 });
  }
  { // strips: 0 dark metal coping, 1 light coping, 2 concrete base, 3 buff parapet
    const y = (i: number) => NEW.strips * ROW + i * 25;
    D.set('#2a2e31', 0.9, 0.5).r(0, y(0), 512, 25); D.set('#3a3f44', 1, 0.4).r(0, y(0), 512, 5);
    D.set('#b9b4a8', 0.8, 0.8).r(0, y(1), 512, 25); D.set('#d4d2cb', 1, 0.45).r(0, y(1), 512, 5);
    D.set('#8d8a84', 0.8, 0.9).r(0, y(2), 512, 25);
    bricks(D, 0, y(3), 512, 25, ['#bfa57c', '#b59a70', '#c7ad86'], '#8f7e66', r); D.set('#d2ccba', 1, 0.85).r(0, y(3), 512, 5);
  }
  grain(D.c, 512, 1024, 9000, 0.04, r, 1);
  return D;
}

/** The two pictures of a wall drawn together, colour and relief, as two textures. The drawing is shared by the two and then let go. */
function pair(w: number, h: number, make: () => Duo): [THREE.CanvasTexture, THREE.CanvasTexture] {
  let open: Duo | null = null; const shut = () => { if (open) { empty(open.cv); empty(open.dv); open = null; } };
  const half = (relief: boolean) => (c: Ctx) => { const had = open, D = open ??= make(); c.drawImage(relief ? D.dv : D.cv, 0, 0); if (had) shut(); else setTimeout(shut, 2000); };
  return [wrap(painted(w, h, half(false)), true), wrap(painted(w, h, half(true)), false)];
}
function atlasMat(kind: 'old' | 'new'): THREE.MeshStandardMaterial {
  const key = 'atlas' + kind; const hit = mats.get(key); if (hit) return hit as THREE.MeshStandardMaterial;
  const [map, data] = pair(512, kind === 'old' ? 2048 : 1024, kind === 'old' ? oldAtlas : newAtlas);
  const m = new THREE.MeshStandardMaterial({ map, roughnessMap: data, bumpMap: data, bumpScale: 1.6, roughness: 1, metalness: 0, vertexColors: true, side: THREE.DoubleSide });
  // the shops: two to a tile of 24 ft in the old rows, one across the tile in the new; the glass is what D.room marked
  const W = kind === 'old' ? 12 : 24, rows = kind === 'old' ? OLD.rows : NEW.rows, n = (24 / W).toFixed(1);
  shopWindows(m, kind, 24, `rm = texture2D(roughnessMap, vMapUv).b; rn = floor(vMapUv.x * ${n}); rw = ${W}.0; rp = vec2(fract(vMapUv.x * ${n}) * rw, fract(vMapUv.y * ${rows}.0) * 11.5); rk = ${kind === 'old' ? '0.0' : '1.0'};`);
  mats.set(key, m); return m;
}

/** Chicago common brick for side and rear walls: 24 ft by two storeys, one row of windows per storey. */
function commonTex(): THREE.CanvasTexture {
  const key = 'commonBrick'; const hit = cache.get(key); if (hit) return hit;
  const [t, d] = pair(512, 512, commonWall); cache.set(key, t); cache.set(key + ':d', d); return t;
}
function commonWall(): Duo {
  const D = new Duo(512, 512), r = rng(77);
  bricks(D, 0, 0, 512, 512, PAL.common.b, PAL.common.m, r, 14, 5);
  blotch(D.c, 512, 512, 40, 20, 100, '60,40,30', 0.14, r); blotch(D.c, 512, 512, 30, 20, 80, '240,220,190', 0.1, r);
  for (let s = 0; s < 2; s++) for (const fx of s ? [5, 15.5] : [3.2, 13.6, 19.6]) {
    const x = fx * FTX, y = s * 256 + 62, w = 2.7 * FTX, h = 118;
    D.set('#9c6a54', 0.85, 0.9); D.c.beginPath(); D.c.ellipse(x + w / 2, y + 2, w / 2 + 4, 11, 0, Math.PI, 0); D.c.fill(); D.d.beginPath(); D.d.ellipse(x + w / 2, y + 2, w / 2 + 4, 11, 0, Math.PI, 0); D.d.fill();
    win(D, x, y, w, h, r, { lintel: null, frame: '#cfc9ba' });
  }
  for (let i = 0; i < 60; i++) { const x = r() * 512, len = 40 + r() * 160, y = r() * 512; const g = D.c.createLinearGradient(0, y, 0, y + len); g.addColorStop(0, 'rgba(40,30,26,0.16)'); g.addColorStop(1, 'rgba(40,30,26,0)'); D.c.fillStyle = g; D.c.fillRect(x, y, 3 + r() * 8, len); }
  grain(D.c, 512, 512, 8000, 0.05, r, 1);
  return D;
}

// ---------------------------------------------------------------- cut-out textures (alpha tested)

function alphaTex(key: string, w: number, h: number, draw: (c: Ctx, w: number, h: number) => void): THREE.CanvasTexture { return tex(key, w, h, draw); }

/** Open timber back porch, one storey by 12 ft. */
function porchTex(): THREE.CanvasTexture {
  return alphaTex('porch', 256, 128, (c, w, h) => {
    const r = rng(4); c.clearRect(0, 0, w, h);
    c.fillStyle = '#8c8e8a'; c.fillRect(0, 0, w, 9); // floor beam of the storey above
    for (const x of [0, 122, 246]) c.fillRect(x, 0, 10, h);
    c.fillRect(0, 78, w, 5); c.fillStyle = '#7d7f7b'; for (let x = 14; x < 122; x += 9) c.fillRect(x, 83, 3, 45);
    c.strokeStyle = '#85878a'; c.lineWidth = 9; c.beginPath(); c.moveTo(134, h); c.lineTo(246, 6); c.stroke(); // stair stringer
    c.lineWidth = 3; c.beginPath(); c.moveTo(134, h - 38); c.lineTo(246, -32); c.stroke();
    c.globalCompositeOperation = 'source-atop'; grain(c, w, h, 1500, 0.15, r); c.globalCompositeOperation = 'source-over';
  });
}
/** Steel cross-bracing, one bay. */
function trussTex(): THREE.CanvasTexture {
  return alphaTex('truss', 128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.strokeStyle = '#d0d2d2'; c.lineWidth = 9; c.strokeRect(4, 4, w - 8, h - 8);
    c.lineWidth = 6; c.beginPath(); c.moveTo(4, 4); c.lineTo(w - 4, h - 4); c.moveTo(w - 4, 4); c.lineTo(4, h - 4); c.stroke();
  });
}
function railTex(): THREE.CanvasTexture {
  return alphaTex('railing', 64, 64, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = '#c9cccc'; c.fillRect(0, 0, w, 6); c.fillRect(0, 30, w, 3); c.fillRect(0, h - 4, w, 4);
    for (let x = 0; x < w; x += 8) c.fillRect(x, 0, 2, h); c.fillRect(0, 0, 5, h);
  });
}
/** Elevated track deck from above and below: ties, rails and guard timbers with daylight between. */
function tiesTex(): THREE.CanvasTexture {
  return alphaTex('ties', 128, 128, (c, w, h) => {
    const r = rng(1900); c.clearRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) { const v = 52 + Math.floor(r() * 26); c.fillStyle = `rgb(${v + 10},${v},${v - 8})`; c.fillRect(4, y + 2, w - 8, 10); }
    c.fillStyle = '#4a4038'; c.fillRect(8, 0, 9, h); c.fillRect(w - 17, 0, 9, h);
    c.fillStyle = '#8f8c88'; c.fillRect(29, 0, 4, h); c.fillRect(w - 33, 0, 4, h);
    c.fillStyle = '#5a4a3a'; c.fillRect(27, 0, 2, h); c.fillRect(w - 29, 0, 2, h);
  });
}
/** Ballasted railroad track, 11 ft wide. */
export function trackTex(): THREE.CanvasTexture {
  return tex('track', 128, 128, (c, w, h) => {
    const r = rng(1885); c.fillStyle = '#6a635a'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = 70 + Math.floor(r() * 80); c.fillStyle = `rgb(${v + 6},${v},${v - 8})`; c.fillRect(r() * w, r() * h, 2, 2); }
    blotch(c, w, h, 10, 10, 40, '25,22,20', 0.35, r);
    for (let y = 0; y < h; y += 21.33) { const v = 44 + Math.floor(r() * 20); c.fillStyle = `rgb(${v + 12},${v + 2},${v - 6})`; c.fillRect(18, y + 3, w - 36, 11); }
    c.fillStyle = '#3d3632'; c.fillRect(35, 0, 5, h); c.fillRect(w - 40, 0, 5, h); c.fillStyle = '#9a9692'; c.fillRect(36.5, 0, 2, h); c.fillRect(w - 38.5, 0, 2, h);
  });
}

// ---------------------------------------------------------------- vehicles with painted sides

/** Layout shared by every painted vehicle: the side fills the top half, an end the lower-left quarter, the roof the lower right. */
export const VEH_UV = { side: [0, 0.5, 1, 1], end: [0, 0, 0.25, 0.5], roof: [0.5, 0, 1, 0.5], under: [0.3, 0.05, 0.4, 0.2] } as const;
interface Livery { body: string; band?: string; stripe?: string; roof: string; glass?: string; doors: number; windows: number; ribs?: boolean; planks?: boolean; low?: string }
const LIVERY: Record<string, Livery> = {
  lWood: { body: '#3a2f22', band: '#3a2f22', roof: '#2a2724', doors: 0, windows: 14, stripe: '#a8905a', low: '#2c241a' },
  lGreen: { body: '#3f6b54', band: '#d9cfae', roof: '#b9bab4', doors: 2, windows: 10, stripe: '#c9682e' },
  lBicent: { body: '#c9ccce', band: '#c9ccce', roof: '#b4b7b8', doors: 2, windows: 9, stripe: '#b3322e', low: '#2f4f9a', ribs: true },
  lSteel: { body: '#b9bdc0', band: '#2a2e33', roof: '#a9adb0', doors: 2, windows: 8, stripe: '#b3322e', ribs: true },
  carRed: { body: '#8a2a22', band: '#d8cfae', roof: '#8d8a80', doors: 2, windows: 11 },
  carGreen: { body: '#2f6a50', band: '#e3dcc0', roof: '#d6d0b8', doors: 2, windows: 10, stripe: '#c9682e' },
  busGreen: { body: '#3c6f55', band: '#e0d9bd', roof: '#d9d3ba', doors: 2, windows: 9 },
  busWhite: { body: '#e4e4e0', band: '#e4e4e0', roof: '#dcdcd8', doors: 2, windows: 8, stripe: '#3a7a55', low: '#c9c9c4' },
  busModern: { body: '#e8e9ea', band: '#22262b', roof: '#e2e3e4', doors: 2, windows: 7, stripe: '#2c5fa8', low: '#c4c7ca' },
  boxcar: { body: '#6e3326', roof: '#4b3a34', doors: 1, windows: 0, planks: true },
  hopper: { body: '#232322', roof: '#151515', doors: 0, windows: 0, ribs: true },
};
export function vehicleMat(kind: keyof typeof LIVERY | string): THREE.MeshStandardMaterial {
  const key = 'veh' + kind; const hit = mats.get(key); if (hit) return hit as THREE.MeshStandardMaterial;
  const L = LIVERY[kind];
  const map = tex(key, 512, 256, (c, w) => {
    const r = rng(kind.length * 31);
    c.fillStyle = L.body; c.fillRect(0, 0, w, 128);
    if (L.planks) { c.fillStyle = 'rgba(0,0,0,0.25)'; for (let x = 0; x < w; x += 9) c.fillRect(x, 0, 1.2, 128); c.fillStyle = '#5a2a20'; c.fillRect(206, 10, 100, 112); c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 2; c.strokeRect(206, 10, 100, 112); c.fillStyle = '#3a2f2a'; c.fillRect(0, 0, w, 5); c.fillRect(196, 4, 120, 4); }
    if (L.ribs && !L.windows) { c.fillStyle = 'rgba(255,255,255,0.09)'; for (let x = 8; x < w; x += 42) c.fillRect(x, 0, 5, 128); c.fillStyle = 'rgba(0,0,0,0.4)'; for (let x = 13; x < w; x += 42) c.fillRect(x, 0, 2, 128); c.fillStyle = '#2f2f2d'; c.fillRect(0, 0, w, 8); }
    if (L.windows) {
      if (L.band) { c.fillStyle = L.band; c.fillRect(0, 22, w, 50); }
      if (L.low) { c.fillStyle = L.low; c.fillRect(0, 92, w, 36); }
      if (L.stripe) { c.fillStyle = L.stripe; c.fillRect(0, 76, w, 5); }
      if (L.ribs) { c.fillStyle = 'rgba(0,0,0,0.1)'; for (let y = 84; y < 128; y += 5) c.fillRect(0, y, w, 1); }
      const n = L.windows, pitch = (w - 40) / n;
      for (let i = 0; i < n; i++) { const x = 20 + i * pitch + 3; c.fillStyle = L.glass ?? '#1c242b'; c.fillRect(x, 28, pitch - 6, 38); const g = c.createLinearGradient(0, 28, 0, 66); g.addColorStop(0, 'rgba(160,185,200,0.4)'); g.addColorStop(1, 'rgba(0,0,0,0.1)'); c.fillStyle = g; c.fillRect(x, 28, pitch - 6, 38); }
      for (let d = 0; d < L.doors; d++) { const x = L.doors === 1 ? w / 2 - 22 : d === 0 ? 70 : w - 114; c.fillStyle = L.body; c.fillRect(x - 3, 16, 50, 110); c.fillStyle = '#1c242b'; c.fillRect(x + 2, 24, 18, 56); c.fillRect(x + 24, 24, 18, 56); c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 1.5; c.strokeRect(x - 3, 16, 50, 110); }
      c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(0, 0, w, 6);
    }
    c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(0, 122, w, 6);
    // end
    c.fillStyle = L.body; c.fillRect(0, 128, 128, 128);
    if (L.windows) { if (L.band) { c.fillStyle = L.band; c.fillRect(0, 150, 128, 50); } c.fillStyle = '#1c242b'; c.fillRect(12, 156, 44, 38); c.fillRect(72, 156, 44, 38); if (L.stripe) { c.fillStyle = L.stripe; c.fillRect(0, 204, 128, 5); } c.fillStyle = '#e8e2c0'; c.fillRect(14, 222, 12, 8); c.fillRect(102, 222, 12, 8); }
    // roof
    c.fillStyle = L.roof; c.fillRect(256, 128, 256, 128); c.fillStyle = 'rgba(0,0,0,0.15)'; for (let x = 256; x < 512; x += 32) c.fillRect(x, 128, 1.5, 128);
    if (kind === 'hopper') { c.drawImage(coalTex().image as HTMLCanvasElement, 262, 136, 244, 112); }
    c.fillStyle = '#19191a'; c.fillRect(128, 128, 128, 128);
    grain(c, 512, 256, 4000, 0.06, r, 1);
    blotch(c, 512, 128, 14, 20, 70, '40,34,28', kind === 'boxcar' || kind === 'hopper' || kind === 'lWood' ? 0.22 : 0.08, r);
  }, false);
  const m = new THREE.MeshStandardMaterial({ map, roughness: L.ribs && L.windows ? 0.38 : 0.65, metalness: L.ribs && L.windows ? 0.55 : 0.1 });
  mats.set(key, m); return m;
}

// ---------------------------------------------------------------- distant city

/** One city block seen from above, 323.5 ft east-west by 656 ft north-south, streets on its edges and an alley up the middle. */
export function farBlockTex(era: 'early' | 'mid' | 'late'): THREE.CanvasTexture {
  return tex('far' + era, 512, 1024, (c, w, h) => {
    const r = rng(era.length * 13 + 5), sx = w / 323.5, sy = h / 656;
    const R = (x: number, y: number, ww: number, hh: number) => c.fillRect(x * sx, h - (y + hh) * sy, ww * sx, hh * sy);
    c.fillStyle = era === 'early' ? '#7a7258' : era === 'mid' ? '#687050' : '#5f7549'; c.fillRect(0, 0, w, h);
    blotch(c, w, h, 60, 10, 50, '120,106,80', era === 'late' ? 0.25 : 0.45, r); blotch(c, w, h, 50, 10, 40, '52,84,38', 0.35, r);
    const road = era === 'early' ? '#857c6c' : era === 'mid' ? '#6f6c67' : '#4c4e50', walk = era === 'early' ? '#9c968a' : '#aaa8a0';
    // sidewalks then roadways, wrapping across the tile edge
    c.fillStyle = walk; R(0, 0, 33, 656); R(290.5, 0, 33, 656); R(0, 0, 323.5, 33); R(0, 623, 323.5, 33);
    c.fillStyle = era === 'early' ? '#77744e' : '#5d7a44'; R(16, 34, 9, 588); R(298.5, 34, 9, 588);
    c.fillStyle = road; R(0, 0, 15, 656); R(308.5, 0, 15, 656); R(0, 0, 323.5, 15); R(0, 641, 323.5, 15);
    c.fillStyle = era === 'early' ? '#75695a' : era === 'mid' ? '#7d7a74' : '#8d8b85'; R(154, 33, 15.5, 590); // alley
    const roofs = era === 'early' ? ['#3c3a38', '#454240', '#33312f', '#4d4944', '#5a5650'] : era === 'mid' ? ['#3e3c3a', '#4a4845', '#5c5a56', '#353331', '#6a6862'] : ['#4a4a49', '#5d5e5e', '#8f9292', '#3b3b3a', '#a9acab', '#70716f', '#c4c5c1'];
    const vacant = era === 'early' ? 0.2 : 0.05;
    for (const side of [0, 1]) {
      const x0 = side ? 227.5 : 41, back = side ? -1 : 1;
      for (let y = 42; y < 610;) {
        const lot = r() < 0.2 ? 50 : 25; if (y + lot > 614) break;
        if (r() > vacant) {
          const dep = 46 + r() * 9, bx = side ? x0 + 55 - dep : x0, wdt = lot - 3.5;
          c.fillStyle = '#b3a188'; R(bx - 0.8, y + 0.2, dep + 1.6, wdt + 1.6); // parapet
          c.fillStyle = roofs[Math.floor(r() * roofs.length)]; R(bx + 0.5, y + 1.5, dep - 1, wdt - 1);
          c.fillStyle = 'rgba(0,0,0,0.35)'; R(bx + 0.5, y + 1.5, dep - 1, 1.6); // parapet shadow
          c.fillStyle = '#6a4a3c'; R(bx + dep * (0.2 + r() * 0.5), y + 2.5, 2.4, 2.4); if (lot > 30) R(bx + dep * 0.6, y + wdt - 4, 2.4, 2.4);
          c.fillStyle = 'rgba(210,214,216,0.8)'; if (r() < 0.5) R(bx + dep * 0.4, y + wdt * 0.4, 4, 5);
          c.fillStyle = '#8a8c88'; const px = side ? bx - 8 : bx + dep; R(px, y + 4, 8, wdt - 6); // back porch
          c.fillStyle = 'rgba(0,0,0,0.28)'; R(side ? px - 5 : px + 8, y + 1, 5, wdt); // its shadow in the yard
          if (r() < (era === 'early' ? 0.3 : 0.8)) { c.fillStyle = roofs[Math.floor(r() * 3)]; const gx = side ? 172 : 133; R(gx, y + 2, 19, Math.min(20, lot - 5)); }
        }
        y += lot;
      }
      void back;
    }
    // street trees and back-yard trees
    const tr = era === 'early' ? 4.5 : era === 'mid' ? 10 : 8.5;
    const tree = (x: number, y: number, rad: number) => { for (const dx of [-323.5, 0, 323.5]) { const g = c.createRadialGradient((x + dx) * sx - rad * 0.3, h - y * sy - rad * 0.3, 0, (x + dx) * sx, h - y * sy, rad * sx); g.addColorStop(0, '#5f8f45'); g.addColorStop(0.7, '#3f6d33'); g.addColorStop(1, 'rgba(40,70,35,0)'); c.fillStyle = g; c.beginPath(); c.arc((x + dx) * sx, h - y * sy, rad * sx, 0, 7); c.fill(); } };
    for (let y = 50; y < 610; y += 26 + r() * 14) { if (r() < (era === 'early' ? 0.6 : 0.85)) tree(21, y, tr * (0.7 + r() * 0.5)); if (r() < (era === 'early' ? 0.6 : 0.85)) tree(302.5, y + 9, tr * (0.7 + r() * 0.5)); }
    for (let i = 0; i < (era === 'early' ? 10 : 26); i++) tree(r() < 0.5 ? 108 + r() * 28 : 186 + r() * 28, 50 + r() * 560, tr * (0.6 + r() * 0.5));
    grain(c, w, h, 14000, 0.06, r, 1);
  });
}

/** Fronts of a distant row of flats, 100 ft by three storeys. */
function farWallTex(): THREE.CanvasTexture {
  return tex('farwall', 512, 128, (c, w, h) => {
    const r = rng(404), cols = ['#8f4a38', '#6f4838', '#b3ad9c', '#a8805e', '#7d3f30', '#bca47a', '#946a52', '#a9a393'];
    for (let i = 0; i < 8; i++) {
      const x = i * 64; c.fillStyle = cols[i]; c.fillRect(x, 0, 64, h); c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(x + 63, 0, 1.5, h); c.fillStyle = 'rgba(40,36,30,0.6)'; c.fillRect(x, 0, 64, 6);
      for (let s = 0; s < 3; s++) for (let k = 0; k < 3; k++) { c.fillStyle = '#20272d'; c.fillRect(x + 8 + k * 18, 16 + s * 38, 11, 22); c.fillStyle = 'rgba(215,208,190,0.8)'; c.fillRect(x + 7 + k * 18, 13 + s * 38, 13, 3); if (r() < 0.4) { c.fillStyle = 'rgba(205,198,175,0.7)'; c.fillRect(x + 8 + k * 18, 16 + s * 38, 11, 8); } }
    }
    grain(c, w, h, 3000, 0.07, r, 1);
  });
}

// ---------------------------------------------------------------- materials

type MatKey = 'atlasOld' | 'atlasNew' | 'common' | 'plain' | 'plank' | 'corr' | 'roof' | 'shingle' | 'porch' | 'truss' | 'railing' | 'ties' | 'track' | 'silo' | 'coal' | 'steel' | 'farWall' | 'paint' | 'glass' | 'water' | 'props' | 'car' | 'leaf' | 'bleacher';
export function mat(key: MatKey): THREE.Material {
  const hit = mats.get(key); if (hit) return hit;
  let m: THREE.Material;
  const S = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, ...o });
  const cut = (map: THREE.Texture, o: THREE.MeshStandardMaterialParameters = {}) => S({ map, alphaTest: 0.5, side: THREE.DoubleSide, ...o });
  switch (key) {
    case 'atlasOld': return atlasMat('old');
    case 'atlasNew': return atlasMat('new');
    case 'common': { const map = commonTex(), d = cache.get('commonBrick:d')!; m = S({ map, roughnessMap: d, bumpMap: d, bumpScale: 1.6, roughness: 1, side: THREE.DoubleSide }); break; }
    case 'plain': m = S({ map: plainTex(), side: THREE.DoubleSide }); break;
    case 'plank': m = S({ map: plankTex(), bumpMap: bumpOf(plankTex()), bumpScale: 1, side: THREE.DoubleSide }); break;
    case 'corr': m = S({ map: corrugatedTex(), bumpMap: bumpOf(corrugatedTex()), bumpScale: 1.5, roughness: 0.6, metalness: 0.5, side: THREE.DoubleSide }); break;
    case 'roof': m = S({ map: roofTarTex(), bumpMap: bumpOf(roofTarTex()), bumpScale: 0.6 }); break;
    case 'shingle': m = S({ map: shingleTex(), bumpMap: bumpOf(shingleTex()), bumpScale: 1, side: THREE.DoubleSide }); break;
    case 'porch': m = cut(porchTex()); break;
    case 'truss': m = cut(trussTex(), { roughness: 0.6, metalness: 0.5 }); break;
    case 'railing': m = cut(railTex(), { roughness: 0.5, metalness: 0.6 }); break;
    case 'ties': m = cut(tiesTex(), { roughness: 0.9 }); break;
    case 'track': m = S({ map: trackTex(), bumpMap: bumpOf(trackTex()), bumpScale: 1.5 }); break;
    case 'silo': m = S({ map: siloTex(), bumpMap: bumpOf(siloTex()), bumpScale: 0.8 }); break;
    case 'coal': m = S({ map: coalTex(), bumpMap: bumpOf(coalTex()), bumpScale: 3, roughness: 0.7 }); break;
    case 'steel': m = S({ roughness: 0.62, metalness: 0.45 }); break;
    case 'farWall': m = S({ map: farWallTex(), roughness: 1 }); break;
    case 'paint': m = S({ roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); break;
    case 'glass': m = S({ roughness: 0.08, metalness: 0.6 }); break;
    case 'water': m = S({ roughness: 0.22, metalness: 0.1 }); break;
    case 'props': m = S({ roughness: 0.7, metalness: 0.2 }); break;
    case 'car': m = S({ roughness: 0.38, metalness: 0.35 }); break;
    case 'leaf': m = S({ roughness: 1 }); break;
    case 'bleacher': m = S({ roughness: 0.45, metalness: 0.6, side: THREE.DoubleSide }); break;
  }
  mats.set(key, m!); return m!;
}
/** A flat surface material layered above the base ground with polygon offset, so stacked decals never z-fight. */
export function groundMat(key: string, map: () => THREE.CanvasTexture, layer: number, bump = 0.8, rough = 1): THREE.Material {
  const k = 'g' + key + layer; const hit = mats.get(k); if (hit) return hit;
  const t = map();
  const m = new THREE.MeshStandardMaterial({ map: t, bumpMap: bump ? bumpOf(t) : null, bumpScale: bump, roughness: rough, vertexColors: true, polygonOffset: layer > 0, polygonOffsetFactor: -layer, polygonOffsetUnits: -layer });
  mats.set(k, withPavementDetail(m, /^(yard|lot|dig|planterBrick)/.test(key) ? 0.4 : 1)); return m;
}
/** What a painted tile is too coarse for, in world feet: the stones in asphalt and the sand in concrete close to the eye, with
 *  their relief, and broad worn and stained patches that never repeat with the tile. Colour in the mean is unchanged. */
function withPavementDetail(m: THREE.MeshStandardMaterial, k: number): THREE.MeshStandardMaterial {
  m.onBeforeCompile = sh => {
    sh.uniforms.detailMap = { value: detailTexture() };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDetailP;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvDetailP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDetailP;\nuniform sampler2D detailMap;')
      .replace('void main() {', 'float reliefH = 0.0, worn = 0.0;\nvoid main() {')
      .replace('#include <map_fragment>', `#include <map_fragment>
        {
          float far = length(vDetailP - cameraPosition), fade = 1.0 - smoothstep(25.0, 130.0, far);
          vec2 g = vDetailP.xz; float a = texture2D(detailMap, g / 1.9).g, b = texture2D(detailMap, g / 5.3 + 0.41).g;
          float w1 = texture2D(detailMap, g / 61.0 + 0.13).b, w2 = texture2D(detailMap, g / 217.0 + 0.57).b, w3 = texture2D(detailMap, mat2(0.8, 0.6, -0.6, 0.8) * g / 23.0).b;
          worn = clamp((w1 + w2 + w3 - 1.5) * 1.6, -1.0, 1.0);
          diffuseColor.rgb *= 1.0 + worn * 0.16 * ${k.toFixed(2)};
          diffuseColor.rgb *= mix(1.0, 0.62 + 0.76 * (a * 0.6 + b * 0.4), fade * ${k.toFixed(2)});
          reliefH = a * 0.012 * (1.0 - smoothstep(8.0, 40.0, far)) * ${k.toFixed(2)};
        }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor - 0.12 - worn * 0.14, 0.5, 1.0);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${RELIEF}`);
  };
  m.customProgramCacheKey = () => 'pavement-v1-' + k;
  return m;
}
