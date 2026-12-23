import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// The foul-pole screen with "Hey Hey" and the distance on it, measured from three photographs in research/img/p2/interior:
// 2006_rf-pole-heyhey_169974642.jpg (the letter shapes, mesh, frame and clamps), 2008_lf-foul-pole_lfp08.jpg (the spacing: 25.5 px
// to the foot) and 2008_rf-foul-pole_rfp08.jpg. The letters are red metal plates with heavy slab serifs, as wide as the screen,
// on a yellow diamond mesh in a tube frame that is rounded at its outer top corner; rings clamp it to the pole.

type P = [number, number];
/** A band `w` wide (one width, or one at each point) along a line of points. */
function band(pts: P[], w: number | number[]): THREE.Shape {
  const l: P[] = [], r: P[] = [];
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = (Array.isArray(w) ? w[i] : w) / 2, nx = -(b[1] - a[1]) / d * h, ny = (b[0] - a[0]) / d * h; l.push([p[0] + nx, p[1] + ny]); r.push([p[0] - nx, p[1] - ny]); });
  return new THREE.Shape([...l, ...r.reverse()].map(p => new THREE.Vector2(...p)));
}
const box = (x0: number, y0: number, x1: number, y1: number) => new THREE.Shape([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => new THREE.Vector2(p[0], p[1])));
/** Points round an ellipse from angle a to b, degrees. */
const arc = (cx: number, cy: number, rx: number, ry: number, a: number, b: number, n = 22): P[] => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
const disc = (x: number, y: number, r: number) => { const s = new THREE.Shape(); s.absarc(x, y, r, 0, Math.PI * 2); return s; };

/** Letters about the middle of the screen, in feet, on a baseline at 0. */
const GLYPH: Record<string, THREE.Shape[]> = {
  H: [box(-0.66, 0, -0.24, 1.85), box(0.24, 0, 0.66, 1.85), box(-0.3, 0.78, 0.3, 1.08), ...[-0.45, 0.45].flatMap(x => [box(x - 0.42, 0, x + 0.42, 0.31), box(x - 0.42, 1.54, x + 0.42, 1.85)])],
  e: [band(arc(0, 0.69, 0.47, 0.53, 4, 318, 34), Array.from({ length: 35 }, (_, i) => 0.24 + 0.17 * Math.sin(Math.min(1, i / 34) * Math.PI) ** 1.5)), box(-0.5, 0.6, 0.655, 0.82)],
  y: [band([[-0.44, 1.3], [0.1, 0.12]], 0.4), band([[0.5, 1.3], [0.06, 0.2], [-0.1, -0.16], [-0.25, -0.36], [-0.42, -0.42]], [0.27, 0.27, 0.27, 0.25, 0.22]), box(-0.83, 1.08, -0.1, 1.36), box(0.18, 1.08, 0.83, 1.36), disc(-0.42, -0.34, 0.19)],
  3: [band(arc(-0.03, 1.24, 0.36, 0.33, 158, -82), Array.from({ length: 23 }, (_, i) => 0.24 + 0.1 * Math.sin(i / 22 * Math.PI))), band(arc(-0.03, 0.51, 0.42, 0.4, 82, -160), Array.from({ length: 23 }, (_, i) => 0.24 + 0.12 * Math.sin(i / 22 * Math.PI))), box(-0.16, 0.79, 0.08, 1.02), disc(-0.36, 1.33, 0.16), disc(-0.42, 0.4, 0.17)],
  5: [box(-0.42, 1.4, 0.5, 1.7), box(-0.42, 0.78, -0.16, 1.66), band(arc(-0.05, 0.55, 0.42, 0.42, 128, -160, 26), Array.from({ length: 27 }, (_, i) => 0.22 + 0.13 * Math.sin(i / 26 * Math.PI))), disc(-0.43, 0.42, 0.17)],
};
/** Baselines in feet below the top of the screen (the 2008 left-field photograph). */
const LINES: [string, number][] = [['H', 2.7], ['e', 4.35], ['y', 5.95], ['H', 9.0], ['e', 10.65], ['y', 12.25]], DIGITS = [22.3, 24.75, 27.2];
const RINGS = [6.0, 12.9, 21.4, 30.0];

export interface PoleScreen { mesh: THREE.BufferGeometry; metal: THREE.BufferGeometry; letters: THREE.BufferGeometry }
/** The screen in the pole's own frame: the pole's middle on the y axis, +z toward home, the screen from `y0` to `y1` on the side `sg`
 *  (1 right as seen from home, -1 left), `r` the pole's radius. `mesh` has one repeat of the texture to a diamond. */
export function poleScreen(dist: string, sg: 1 | -1, y0: number, y1: number, r: number): PoleScreen {
  const W = 2.2, gap = 0.16, cx = sg * (r + gap + W / 2), inn = sg * (r + gap), out = sg * (r + gap + W), R = 0.5, metal: THREE.BufferGeometry[] = [];
  const sh = new THREE.Shape(); sh.moveTo(inn, y0); sh.lineTo(out, y0); sh.lineTo(out, y1 - R); sh.quadraticCurveTo(out, y1, out - sg * R, y1); sh.lineTo(inn, y1); sh.closePath();
  const mesh = new THREE.ShapeGeometry(sh, 6), uv = mesh.attributes.uv as THREE.BufferAttribute, k = 7 / W; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * k, uv.getY(i) * k / 1.25);
  const tube = (p: THREE.Vector3[], rad: number, seg = 1) => { const c = new THREE.CurvePath<THREE.Vector3>(); for (let i = 1; i < p.length; i++) c.add(new THREE.LineCurve3(p[i - 1], p[i])); metal.push(new THREE.TubeGeometry(c as unknown as THREE.Curve<THREE.Vector3>, seg * (p.length - 1), rad, 6)); };
  const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z), bend = Array.from({ length: 5 }, (_, i) => { const a = i / 4 * Math.PI / 2; return v(out - sg * R * (1 - Math.cos(a)), y1 - R * (1 - Math.sin(a))); });
  tube([v(out, y0), v(out, y1 - R)], 0.055); for (let i = 1; i < bend.length; i++) tube([bend[i - 1], bend[i]], 0.055); tube([bend[4], v(inn, y1)], 0.055); tube([v(inn, y0), v(inn, y1)], 0.055); tube([v(inn, y0), v(out, y0)], 0.055);
  for (const d of [0.12, ...RINGS, y1 - y0 - 0.12]) { const y = y1 - d, ring = new THREE.CylinderGeometry(r + 0.06, r + 0.06, 0.2, 14); ring.translate(0, y, 0); metal.push(ring); const lug = new THREE.BoxGeometry(gap + 0.3, 0.16, 0.12); lug.translate(sg * (r + gap / 2 + 0.03), y, 0); metal.push(lug); tube([v(inn, y), v(out, y)], 0.035); }
  const letters: THREE.BufferGeometry[] = [], put = (ch: string, down: number, dx = 0) => { for (const s of GLYPH[ch]) { const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false, curveSegments: 10 }); g.translate(cx + dx, y1 - down, 0.06); letters.push(g); } };
  LINES.forEach(([ch, d]) => put(ch, d, ch === 'y' ? 0.06 : 0)); dist.split('').forEach((ch, i) => put(ch, DIGITS[i]));
  const plain = (g: THREE.BufferGeometry) => (g.index ? g.toNonIndexed() : g);
  return { mesh, metal: mergeGeometries(metal.map(plain))!, letters: mergeGeometries(letters.map(plain))! };
}
