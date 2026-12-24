import * as THREE from 'three';
import type { CrowdInfo, Near } from './seating';

// The crowd as television sweeps it after a win: a camera out over the field, far enough back to have some four sections in the
// picture, moving along the stands so that another section comes by every second: the bleachers from left field
// to right, a cut, the lower deck from the right-field line round home plate to the left-field line, a cut, and the upper deck back
// the other way. Where the stands are is worked out from where the people sit, so it holds for every year.

/** One stretch of a sweep. The next stretch goes on where it ends, unless it `cuts`. Positions are at even steps of time. */
export interface Shot { eye: THREE.Vector3[]; look: THREE.Vector3[]; /** s */ s: number; cuts: boolean; /** the lens opened up: at night, and more under a deck, where the flood lamps do not reach */ open: [number, number] }
/** Feet along the middle of a stand from one section to the next: the lower deck of 2025 has 33 (sections.ts). */
const SECTION = 32, STEP = 4;
/** The picture: feet from the middle of the stand, feet above it, and feet of stand across the frame. */
const BACK = 150, OVER = 17, ACROSS = 125;
/** The lens for a window `aspect` wide for its height; a phone held upright sees fewer sections rather than half the sky. */
export const sweepLens = (aspect: number) => THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2 * Math.atan(ACROSS / (2 * aspect * BACK))), 22, 58);
const MID = [120, 120]; // seen from here every stand is passed once, in order

/** Evens out a line of points: each becomes the mean of its neighbours, weighted down over `far` feet. */
function smooth(l: THREE.Vector3[], far: number): THREE.Vector3[] {
  const n = Math.ceil(2.5 * far / STEP);
  return l.map((_, i) => { const o = new THREE.Vector3(); let w = 0; for (let j = Math.max(0, i - n); j <= Math.min(l.length - 1, i + n); j++) { const k = Math.exp(-0.5 * ((j - i) * STEP / far) ** 2); o.addScaledVector(l[j], k); w += k; } return o.divideScalar(w); });
}
/** Points every STEP feet along a line. */
function even(l: THREE.Vector3[]): THREE.Vector3[] {
  const c = new THREE.CatmullRomCurve3(l, false, 'centripetal'); c.arcLengthDivisions = l.length * 8; return c.getSpacedPoints(Math.max(8, Math.round(c.getLength() / STEP)));
}

/** `tall`: a phone held upright, where the open bleachers are filmed from higher up so that they fill more of the picture's height. */
export function crowdShots(root: THREE.Object3D, tall = false): Shot[] {
  // who sits where: by stand, in wedges of 3 degrees round the middle of the field
  const M = new THREE.Matrix4(), near = root.userData.near as Near | undefined, W = 3, wedge: Record<string, { p: THREE.Vector3; n: number }[]> = { out: [], low: [], up: [] }; root.updateMatrixWorld(true);
  const far: THREE.InstancedMesh[] = near?.far ?? []; if (!far.length) root.traverse(o => { if (o.userData.crowd) far.push(o as THREE.InstancedMesh); });
  far.forEach(m => {
    const info = m.userData.crowd as CrowdInfo, F = String(m.userData.feature), kind = /bleach/i.test(F) ? 'out' : F === 'lowerDeck' ? 'low' : F === 'upperDeck' ? 'up' : ''; if (!kind || info.close) return;
    for (let i = 0; i < m.count; i++) {
      m.getMatrixAt(i, M); M.premultiply(m.matrixWorld); const e = M.elements; // clockwise, counted from across the field, so that no stand is split where the count begins again
      const a = ((kind === 'out' ? 225 : 45) - THREE.MathUtils.radToDeg(Math.atan2(-e[14] - MID[1], e[12] - MID[0])) + 720) % 360, q = wedge[kind][Math.floor(a / W)] ??= { p: new THREE.Vector3(), n: 0 }; q.p.x += e[12]; q.p.y += e[13]; q.p.z += e[14]; q.n++;
    }
  });
  /** The middle of a stand, clockwise as seen from above; the thin ends of it are left out. */
  const middle = (kind: string) => { const l = wedge[kind].filter(Boolean), most = Math.max(0, ...l.map(q => q.n)); return most < 40 ? [] : l.filter(q => q.n > most * 0.2).map(q => q.p.divideScalar(q.n)); };
  const out = middle('out'), low = middle('low'), up = middle('up').reverse(), shots: Shot[] = [];
  const sweep = (l: THREE.Vector3[], names: (p: THREE.Vector3) => string, open: Record<string, number>) => {
    // the first and last 28 ft are left to the side of the picture, so that it starts and ends full of people
    const all = even(smooth(even(l), 24)), cut = all.length > 14 + 3 * SECTION / STEP ? 7 : 0, look = all.slice(cut, all.length - cut), turn = look.map((p, i) => { const t = look[Math.min(look.length - 1, i + 1)].clone().sub(look[Math.max(0, i - 1)]).setY(0).normalize(), n = new THREE.Vector3(-t.z, 0, t.x); return n.x * (MID[0] - p.x) + n.z * (-MID[1] - p.z) < 0 ? n.negate() : n; });
    const eye = smooth(look.map((p, i) => { const hi = tall && names(p) === 'o'; return p.clone().addScaledVector(turn[i], hi ? 125 : BACK).setY(p.y + (hi ? 70 : OVER)); }), 34);
    // cut into stretches by stand, for the button that goes on to the next
    let i = 0; while (i < look.length - 1) { const k = names(look[i]); let j = i + 1; while (j < look.length - 1 && names(look[j]) === k) j++; if (look.length - 1 - j < 60 / STEP) j = look.length - 1; shots.push({ eye: eye.slice(i, j + 1), look: look.slice(i, j + 1), s: (j - i) * STEP / SECTION, cuts: i === 0, open: [open[k[0]], open[names(look[j])[0]]] }); i = j; }
  };
  // out in the bleachers, then by the side of the diamond: right of it, behind it, left of it
  const side = (p: THREE.Vector3) => (p.x > 60 && -p.z < 60 ? 'r' : -p.z > 60 && p.x < 60 ? 'l' : 'h');
  // one sweep as long as the people go on; where nobody sits for 90 ft or more (the corners between bleachers and stand: 410 ft of
  // bare wall in 1915-22) it cuts to where they sit again. A run under three seconds long is left out.
  const runs = (l: THREE.Vector3[]) => { const o: THREE.Vector3[][] = [[]]; l.forEach((p, i) => { if (i && p.distanceTo(l[i - 1]) > 90) o.push([]); o[o.length - 1].push(p); }); return o.filter(r => r.length > 1 && r.reduce((n, p, i) => n + (i ? p.distanceTo(r[i - 1]) : 0), 0) > 3 * SECTION); };
  for (const r of runs([...out, ...low])) sweep(r, p => (out.length && p.x > 0 && p.z < 0 ? 'o' : side(p)), { o: 1.4, r: 3.3, h: 3.3, l: 3.3 });
  for (const r of runs(up)) sweep(r, side, { r: 3, h: 3.6, l: 3 }); // behind home the deck is furthest from the lamps (mean 35 of 255 at the show's low point, measured 24 Dec 2026)
  return shots;
}
