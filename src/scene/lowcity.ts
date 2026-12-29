// The real low city (public/data/city.json, made by scripts/build-city.py from the City of Chicago's building footprints and
// street centre lines and from OpenStreetMap), decoded, and rasterised for the ground's shader and for keeping trees off roofs.
import * as THREE from 'three';

export interface CityData { b: number[]; s: number[][]; g: number[][]; t: number[]; l: number[][] }
/** One footprint on the street grid, counter-clockwise. kind: 0 flats or house, 1 garage, 2 shops, 3 large, 4 a rectangle that may take a gable. */
export interface Lot { st: number; yr: number; kind: number; front: number; p: number[]; e: number; n: number }
let DATA: CityData | null = null, LOTS: Lot[] | null = null;
export const setCity = (d: CityData | null) => { DATA = d; LOTS = null; MASK = null; };
export const city = () => DATA;
/** Every footprint, nearest the park first. */
export function lots(): Lot[] {
  if (LOTS || !DATA) return LOTS ?? [];
  const b = DATA.b, out: Lot[] = [];
  for (let i = 0; i < b.length;) {
    const [st, yr, kind, front, m] = [b[i], b[i + 1], b[i + 2], b[i + 3], b[i + 4]], p = [b[i + 5], b[i + 6]]; i += 7;
    for (let k = 1; k < m; k++, i += 2) p.push(p[2 * k - 2] + b[i], p[2 * k - 1] + b[i + 1]);
    let e = 0, n = 0; for (let k = 0; k < m; k++) { e += p[2 * k] / m; n += p[2 * k + 1] / m; }
    out.push({ st, yr, kind, front, p, e, n });
  }
  return (LOTS = out);
}
export function within(p: number[], x: number, y: number): boolean {
  let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if (p[i + 1] > y !== p[j + 1] > y && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c;
  return c;
}

/** The ground as a texture: red the distance to a roadway's edge and green to an alley's (0.5 at the edge, 80 ft over the whole
 *  range, more is inside), blue grass (1 cemetery or park), alpha paving; and `busy`, 1 under a building, 2 on a roadway. */
export interface Mask { tex: THREE.DataTexture; size: number; half: number; busy: Uint8Array }
let MASK: Mask | null = null;
export function mask(half: number, size: number): Mask | null {
  if (!DATA) return null;
  if (MASK) return MASK;
  const px = new Uint8Array(size * size * 4), busy = new Uint8Array(size * size), ft = 2 * half / size, at = (v: number) => (v - 150 + half) / ft;
  for (let i = 3; i < px.length; i += 4) px[i] = 0;
  const fill = (p: number[], put: (i: number) => void) => {
    let lo = 1e9, hi = -1e9; for (let i = 1; i < p.length; i += 2) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); }
    for (let r = Math.max(0, Math.floor(at(lo))); r <= Math.min(size - 1, Math.ceil(at(hi))); r++) {
      const y = (r + 0.5) * ft + 150 - half, xs: number[] = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if (p[i + 1] > y !== p[j + 1] > y) xs.push((p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]);
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let c = Math.max(0, Math.round(at(xs[k]))); c < Math.min(size, Math.round(at(xs[k + 1]))); c++) put(r * size + c);
    }
  };
  for (const g of DATA.g) { const v = g[0] === 2 ? 3 : 2; fill(g.slice(1), i => { px[i * 4 + v] = 255; }); }
  for (const s of DATA.s) {
    const hw = s[0], ch = hw === 8 ? 1 : 0;
    for (let k = 1; k + 3 < s.length; k += 2) {
      const [ax, ay, bx, by] = [s[k], s[k + 1], s[k + 2], s[k + 3]], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, m = hw + 40;
      for (let r = Math.max(0, Math.floor(at(Math.min(ay, by) - m))); r <= Math.min(size - 1, at(Math.max(ay, by) + m)); r++) for (let c = Math.max(0, Math.floor(at(Math.min(ax, bx) - m))); c <= Math.min(size - 1, at(Math.max(ax, bx) + m)); c++) {
        const x = (c + 0.5) * ft + 150 - half, y = (r + 0.5) * ft + 150 - half, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)), d = hw - Math.hypot(x - ax - t * dx, y - ay - t * dy);
        const v = Math.max(0, Math.min(255, Math.round((d / 80 + 0.5) * 255))), i = r * size + c; if (v > px[i * 4 + ch]) px[i * 4 + ch] = v; if (d > 0) busy[i] = 2;
      }
    }
  }
  for (const l of lots()) fill(l.p, i => { busy[i] = 1; });
  const tex = new THREE.DataTexture(px, size, size, THREE.RGBAFormat); tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 4; tex.needsUpdate = true;
  return (MASK = { tex, size, half, busy });
}
/** What stands within `rad` feet of a point: 0 nothing, 1 a building, 2 a roadway. */
export function busyAt(m: Mask, e: number, n: number, rad: number): number {
  const ft = 2 * m.half / m.size; let b = 0;
  for (const [i, j] of [[0, 0], [rad, 0], [-rad, 0], [0, rad], [0, -rad]]) {
    const c = Math.floor((e + i - 150 + m.half) / ft), r = Math.floor((n + j - 150 + m.half) / ft); if (c < 0 || r < 0 || c >= m.size || r >= m.size) continue;
    const v = m.busy[r * m.size + c]; if (v === 1) return 1; b = Math.max(b, v);
  }
  return b;
}
