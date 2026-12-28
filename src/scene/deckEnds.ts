import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { P2, dist } from './geom';
import { alphaMat, mat, sharedMat } from './park';
import * as T from './textures';

/** Section of the upper deck at one station: depths are feet back from the front of the seats, heights feet. */
export interface EndSection {
  a: P2; b: P2;
  /** Depth of the deck front, the middle column, the rear wall and the street wall. */
  f: number; m: number; r: number; street: number;
  /** Height of the seat steps at a depth, and of the top of the roof. */
  rake: (d: number) => number; roof: (d: number) => number;
  y0: number; conc: number;
}

/** The open end of the upper deck: raked trusses that follow the seats and the roof, a built-up middle column laced at its head, the
 *  stepped underside of the seats and a green chain-link rail. Drawn from the near head-on photograph of the left-field end in 2018
 *  (research/img/p2/facade-new/2018_leftfield-gate-waveland_43344228102.jpg; panel points measured with a fitted camera) and the
 *  close one of 27 December 2015 (research/img/realism-new/Wrigley_Field_(24090297285).jpg.jpg). The right-field end and the years
 *  before 2015 are taken to be the same steel: an assumption, though the 1951 aerial shows the same open end. */
export function deckEnd(s: EndSection, steel: THREE.Material, add: (feature: string, geo: THREE.BufferGeometry, m: THREE.Material, o?: { cast?: boolean; receive?: boolean }) => THREE.Mesh) {
  const L = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / L, (s.b[1] - s.a[1]) / L];
  const Q = (d: number, y: number) => new THREE.Vector3(s.a[0] + dir[0] * d, y, -(s.a[1] + dir[1] * d));
  const parts: THREE.BufferGeometry[] = [];
  const bar = (d0: number, y0: number, d1: number, y1: number, t = 0.5, w = t) => {
    const p = Q(d0, y0), q = Q(d1, y1), len = p.distanceTo(q), g = new THREE.BoxGeometry(w, t, len);
    g.applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(q, p, new THREE.Vector3(0, 1, 0))));
    g.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); parts.push(g);
  };
  const { f, m, r, street, rake, roof, y0, conc } = s, chord = (d: number) => rake(d) - 1.5, base = y0 - 3.4, B = r - f;
  // the columns: middle (built up, about 1.7 ft; four laced angles over the last 9 ft) and rear
  const head = roof(m) - 10; bar(m, conc - 12, m, head, 1.5); bar(m, head - 0.4, m, head + 0.4, 2);
  for (const o of [-0.65, 0.65]) bar(m + o, head, m + o, roof(m) - 1, 0.35, 1.5);
  for (let i = 0; i < 5; i++) bar(m + (i % 2 ? 0.6 : -0.6), head + i * 1.8, m + (i % 2 ? -0.6 : 0.6), head + (i + 1) * 1.8, 0.2);
  bar(r, conc - 6, r, roof(r) - 1, 1);
  // front half: rake chord, level bottom chord, webs
  const n = [f + B * 0.23, f + B * 0.315, f + B * 0.46], foot = [f + B * 0.33, f + B * 0.47];
  bar(f + 7, base + 0.6, m, chord(m - 3), 0.8); bar(f + 1, base, m, base, 0.6);
  bar(n[0], chord(n[0]), foot[0], base); bar(n[1], chord(n[1]), n[1], base, 0.4); bar(n[1], chord(n[1]), foot[1], base);
  bar(n[2], chord(n[2]), foot[1], base, 0.4); bar(n[2], chord(n[2]), m, base + 0.6);
  // back half: rake chord over a second chord that runs on, falling, as the top of the ramp roof's truss
  const low = (d: number) => d < r ? THREE.MathUtils.lerp(chord(m) - 1.6, conc + 8.6, (d - m) / (r - m)) : THREE.MathUtils.lerp(conc + 8.6, conc + 0.2, (d - r) / (street - r));
  const bot = (d: number) => THREE.MathUtils.lerp(base, conc - 4, (d - m) / (street - m));
  bar(m, chord(m), r, chord(r), 0.8); bar(m, low(m), r, low(r), 0.7); bar(r, low(r), street, low(street), 0.7); bar(m, base, street, bot(street), 0.6);
  const p1 = m + (r - m) * 0.36, p2 = m + (r - m) * 0.68;
  for (const p of [p1, p2]) { bar(p, chord(p), p, low(p), 0.4); bar(p, low(p), p, bot(p), 0.4); }
  bar(p1, chord(p1), p2, low(p2)); bar(p2, chord(p2), r, low(r));
  bar(m, bot(m), p1, low(p1)); bar(p1, bot(p1), p2, low(p2)); bar(p2, bot(p2), r, low(r));
  const N = 5, st = (i: number) => r + (street - r) * i / N;
  for (let i = 0; i < N; i++) { bar(st(i), low(st(i)), st(i + 1), bot(st(i + 1))); if (i) bar(st(i), low(st(i)), st(i), bot(st(i)), 0.4); }
  // the roof truss: shallow at the eaves, about 10 ft deep at the column
  const e = f - 1.5, rb = (d: number) => d < m ? THREE.MathUtils.lerp(roof(e) - 2.4, head + 0.2, (d - e) / (m - e)) : THREE.MathUtils.lerp(head + 0.2, roof(r) - 2.6, (d - m) / (r - m));
  for (const [x0, x1, k] of [[e, m, 4], [r, m, 3]] as const) {
    bar(x0, roof(x0) - 0.8, x1, roof(x1) - 0.8, 0.8); bar(x0, rb(x0), x1, rb(x1), 0.5);
    for (let i = 1; i <= k; i++) { const c = x0 + (x1 - x0) * i / (k + 0.6), g = x0 + (x1 - x0) * (i + 0.55) / (k + 0.6); bar(c, rb(c), c, roof(c) - 0.9, 0.3); if (i < k) bar(c, roof(c) - 0.9, g, rb(g), 0.35); }
  }
  add('upperDeck', mergeGeometries(parts)!, steel);
  // the ends of the concrete steps, a row every 2.7 ft, standing on the rake chord
  const pos: number[] = []; const tri = (...v: THREE.Vector3[]) => { for (const p of v) pos.push(p.x, p.y, p.z); };
  for (let d = f; d < r - 0.5; d += 2.7) { const d1 = Math.min(r, d + 2.7), t = rake(d1); tri(Q(d, chord(d)), Q(d1, chord(d1)), Q(d1, t)); tri(Q(d, chord(d)), Q(d1, t), Q(d, t)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2)); g.computeVertexNormals();
  add('upperDeck', g, sharedMat('deckEndSteps', () => mat({ color: 0x8b8377, roughness: 0.95, side: THREE.DoubleSide })));
  // the rail along the end: chain link in green pipe, about 3.3 ft over the steps
  const rails: THREE.BufferGeometry[] = [], mesh: number[] = [], muv: number[] = [], H = 3.3, keep = parts.length;
  for (let d = f; d < r - 1; d += 5.4) {
    const d1 = Math.min(r - 0.5, d + 5.4); bar(d, rake(d), d, rake(d) + H, 0.18); bar(d, rake(d) + H, d1, rake(d1) + H, 0.18);
    const c = [Q(d, rake(d)), Q(d1, rake(d1)), Q(d1, rake(d1) + H), Q(d, rake(d) + H)];
    for (const i of [0, 1, 2, 0, 2, 3]) { mesh.push(c[i].x, c[i].y, c[i].z); muv.push((i === 0 || i === 3 ? d : d1) / 8, (i > 1 ? H : 0) / 8); }
  }
  rails.push(...parts.slice(keep)); add('upperDeck', mergeGeometries(rails)!, sharedMat('deckEndRail', () => mat({ color: 0x2f5a45, roughness: 0.6, metalness: 0.3 })));
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.Float32BufferAttribute(mesh, 3)); mg.setAttribute('uv', new THREE.Float32BufferAttribute(muv, 2)); mg.computeVertexNormals();
  add('upperDeck', mg, alphaMat('deckEndLink', T.chainLinkTexture('#3c6650', 0.6), { roughness: 0.7 }), { cast: false });
}
