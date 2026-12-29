import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { P2, Station, dist, flatPoly, lerp } from './geom';
import { alphaMat, concreteMat, mat, sharedMat } from './park';
import { Crowd, buildSeating } from './seating';
import * as T from './textures';

type Add = (feature: string, geo: THREE.BufferGeometry, m: THREE.Material, o?: { cast?: boolean; receive?: boolean }) => THREE.Mesh;

export interface EndSpec {
  year: number;
  /** The end station of the lower stand and the next one in. */
  s: Station; inner: Station;
  left: boolean;
  /** Distance from the end of the stand out to the inside of the street wall, at a depth. */
  streetO: (d: number) => number;
  /** Depth of the back of the seats, height of the rows, the back of the cross-aisle, and the spacing the rows are counted from. */
  L: number; yLow: (d: number) => number; /** the rows' floor between two depths, a point at each break */ line: (a: number, e: number, drop: number) => P2[]; aisles: [number, number][];
  chair: { kind: 'chair'; color: string; tread: string; year: number };
  add: Add; crowd: Crowd;
}

/** The open ends of the grandstand since 2015. The rows run on past the end of the upper deck, nearly to the street wall, and stop at a
 *  raw concrete edge that climbs in level steps, a chain-link fence with one rounded corner standing on each; behind the last row
 *  a flat railed deck. It all stands on a sloping steel beam and a row of columns, open to the street below.
 *
 *  Plan: the seating outline in OpenStreetMap (way 1265761903, ODbL) turned into field feet, checked at the left-field end by
 *  triangulating the steps in two aerials of 2022 (public/photos/aerial-from-center-field-2022.jpg and
 *  research/img/1988-2025/Wrigley_Field_S.jpg): the two agree to about 5 ft. Each step is about 12 ft long and rises 2.8 ft, the
 *  slope of the rows. Look: the 2018 photograph of the gate from Waveland
 *  (research/img/p2/facade-new/2018_leftfield-gate-waveland_43344228102.jpg). The columns there are pale in 2018 and dark in the
 *  2022 aerial; the year they were painted is not known, so pale is held to 2021 (an assumption).
 *  Right field is seen only from above, in 2022: the same steps, dark green posts, and a railed walk between them and the street wall.
 *  Both ends are drawn alike from 2015; no photograph shows either in 2015-17 (an assumption). */
export function standEnd(x: EndSpec) {
  const { year, s, inner, left, L, yLow, add } = x, D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
  let n: P2 = [-dir[1], dir[0]]; if (n[0] * (inner.a[0] - s.a[0]) + n[1] * (inner.a[1] - s.a[1]) > 0) n = [-n[0], -n[1]]; // out of the stand
  const at = (d: number, o: number): P2 => [s.a[0] + dir[0] * d + n[0] * o, s.a[1] + dir[1] * d + n[1] * o];
  const Q = (d: number, o: number, y: number) => { const p = at(d, o); return new THREE.Vector3(p[0], y, -p[1]); };
  // the edge in plan: how far out the seats reach at each depth
  const knots: P2[] = left ? [[16, 8], [44, 8], [50, 22], [63, 27], [76, 30], [87, 31.5], [97, 33]] : [[28, 8], [48, 27], [97, 27]];
  const edge = (d: number) => { let o = knots[knots.length - 1][1]; for (let i = 1; i < knots.length; i++) if (d <= knots[i][0]) { o = lerp(knots[i - 1][1], knots[i][1], THREE.MathUtils.clamp((d - knots[i - 1][0]) / (knots[i][0] - knots[i - 1][0]), 0, 1)); break; } return Math.min(o, x.streetO(d) - (left ? 1.2 : 6)); };
  const deckY = yLow(L) + 0.4, END = left ? 138 : D - 3;

  // the rows, in bands between the breaks of the edge, counted from the stand's own rows so that they line up with them
  const pitch = 2.75, back = L - 0.6, row = (d: number, from: number) => from + Math.max(0, Math.ceil((d - from) / pitch)) * pitch, [cross, second] = x.aisles;
  const st = (o: number): Station => ({ a: at(0, o), b: at(D, o), t: s.t });
  const slab: number[] = [], quadTo = (out: number[], a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3) => { for (const p of [a, b, c, a, c, d]) out.push(p.x, p.y, p.z); };
  const starts: P2[] = []; for (let d = knots[0][0]; d < back; d += pitch) starts.push([d, edge(d)]);
  const cuts = [...new Set([0, 8, 14, 20, 24, 27, 29, 31, 33].filter(o => o <= Math.max(...starts.map(p => p[1]))))];
  for (let i = 1; i < cuts.length; i++) {
    const o0 = cuts[i - 1], o1 = cuts[i], first = starts.find(p => p[1] >= o1 - 0.05)?.[0]; if (first === undefined) continue;
    const pair = left ? [st(o1), st(o0)] : [st(o0), st(o1)], d1 = back;
    for (const [d0, dEnd] of [[first, cross[0]], [row(first, cross[1]), second[0]], [row(first, second[1]), d1]]) if (dEnd - d0 > pitch) buildSeating(add, { ...x.chair, feature: 'lowerDeck', stations: pair, span: () => ({ d0, y0: yLow(d0), d1: dEnd, y1: yLow(dEnd) }), aisle: () => false, fill: 0.62, seed: 61 + i + (left ? 0 : 20) }, x.crowd);
    { const l = x.line(first, L, 0.15); for (let j = 1; j < l.length; j++) quadTo(slab, Q(l[j - 1][0], o0, l[j - 1][1]), Q(l[j - 1][0], o1, l[j - 1][1]), Q(l[j][0], o1, l[j][1]), Q(l[j][0], o0, l[j][1])); }
  }
  const tri = (pos: number[], m: THREE.Material, o?: { cast?: boolean }) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const uv: number[] = []; for (let i = 0; i < pos.length; i += 3) uv.push((pos[i] + pos[i + 2]) / 10, pos[i + 1] / 10); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return add('lowerDeck', g, m, o); };
  const raw = sharedMat('endRaw', () => mat({ map: T.concreteDetail('#a2937c'), roughness: 0.95, side: THREE.DoubleSide }));
  tri(slab, raw);
  // the flat deck behind the last row
  add('lowerDeck', flatPoly([at(L, 0), at(L, edge(L)), at(END, edge(END)), at(Math.min(D, END + 6), 0)], deckY, 10), concreteMat('#b9b5aa'));
  { const under: number[] = []; quadTo(under, Q(L, 0, deckY - 0.8), Q(L, edge(L), deckY - 0.8), Q(END, edge(END), deckY - 0.8), Q(Math.min(D, END + 6), 0, deckY - 0.8)); tri(under, raw, { cast: false }); }

  // the stepped edge
  const S0 = left ? 44 : 50, steps: [number, number, number][] = []; // from, to, top
  for (let d1 = 97; d1 > S0 + 3; d1 -= 11.75) steps.unshift([Math.max(S0, d1 - 11.75), d1, yLow(d1) + 0.4]);
  steps.push([97, END, deckY + 0.5]);
  const KNEE = 111, low = (d: number) => yLow(Math.min(d, KNEE)) - 2.5, face: number[] = [], T0 = 0.7;
  const wallStrip = (d0: number, d1: number, y: number) => { const m = Math.max(1, Math.ceil((d1 - d0) / 6)); for (let i = 0; i < m; i++) { const a = lerp(d0, d1, i / m), b = lerp(d0, d1, (i + 1) / m), A = edge(a), B = edge(b);
    quadTo(face, Q(a, A, low(a)), Q(b, B, low(b)), Q(b, B, y), Q(a, A, y)); quadTo(face, Q(a, A - T0, low(a)), Q(b, B - T0, low(b)), Q(b, B - T0, y), Q(a, A - T0, y)); quadTo(face, Q(a, A, y), Q(b, B, y), Q(b, B - T0, y), Q(a, A - T0, y)); } };
  steps.forEach(([d0, d1, y], i) => { if (d0 < KNEE && d1 > KNEE) { wallStrip(d0, KNEE, y); wallStrip(KNEE, d1, y); } else wallStrip(d0, d1, y);
    const y0 = i ? steps[i - 1][2] : low(d0); quadTo(face, Q(d0, edge(d0), y0), Q(d0, edge(d0) - T0, y0), Q(d0, edge(d0) - T0, y), Q(d0, edge(d0), y)); });
  quadTo(face, Q(END, edge(END), low(END)), Q(END, edge(END) - T0, low(END)), Q(END, edge(END) - T0, deckY + 0.5), Q(END, edge(END), deckY + 0.5));
  tri(face, raw);

  // steel: the sloping beam under the edge, its columns with knee braces, and the level beams between them
  const parts: THREE.BufferGeometry[] = [], greens: THREE.BufferGeometry[] = [], pipes: THREE.BufferGeometry[] = [];
  const bar = (out: THREE.BufferGeometry[], p: THREE.Vector3, q: THREE.Vector3, t: number, w = t) => { const g = new THREE.BoxGeometry(w, t, p.distanceTo(q)); const up = Math.abs(q.y - p.y) > 0.98 * p.distanceTo(q) ? new THREE.Vector3(dir[0], 0, -dir[1]) : new THREE.Vector3(0, 1, 0);
    g.applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(q, p, up))); g.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); out.push(g); };
  const cols = left ? [73, 87, 103, 120, 136.5] : [62, 78, 94, 111, 128, END - 1], line = [S0, 50, 63, 76, 87, 97, KNEE, END].filter((d, i, a) => d >= S0 && a.indexOf(d) === i);
  for (const back of [0, 15]) for (let i = 1; i < line.length; i++) bar(parts, Q(line[i - 1], edge(line[i - 1]) - 0.4 - back, low(line[i - 1]) - 0.6), Q(line[i], edge(line[i]) - 0.4 - back, low(line[i]) - 0.6), 1.3, 0.9);
  cols.forEach((d, i) => { for (const back of [0, 15]) { const o = edge(d) - 0.5 - back, top = low(d) - 1.2; bar(parts, Q(d, o, 0), Q(d, o, top), 0.95);
    if (d > KNEE - 1) for (const k of [-1, 1]) if (d + k * 3.6 < END) bar(parts, Q(d, o, top - 3.4), Q(d + k * 3.4, o, top + 0.1), 0.45);
    if (left && i) bar(parts, Q(cols[i - 1], edge(cols[i - 1]) - 0.5 - back, i === 1 ? 14.5 : 19.6), Q(d, o, i === 1 ? 14.5 : 19.6), 0.8, 0.5); } });
  if (left) {
    // the utilities over the gate: a cable tray and pipes hung from the beams at about 12 to 14 ft, and tube lights
    for (const [y, o, t] of [[13.6, 4, 0.45], [13, 4.6, 0.18], [11.6, 3.4, 0.22], [11, 5, 0.3], [10.4, 6, 0.18]]) bar(pipes, Q(68, edge(73) - o, y), Q(119, edge(119) - o, y), t);
    // the ramps to the west of the deck: green columns at the street end, two sloping slabs, green rails
    const ramp: THREE.BufferGeometry[] = [];
    for (const [ya, yb, o] of [[21, 27.5, 10], [18, 11.5, 10], [27.5, 33, -6]] as const) { const d0 = END + 2, d1 = D - 1.5; bar(ramp, Q(d0, o, ya), Q(d1, o, yb), 0.8, 11); for (const h of [1.7, 3.4]) bar(greens, Q(d0, o + 5.4, ya + h), Q(d1, o + 5.4, yb + h), 0.16); for (let k = 0; k <= 4; k++) { const d = lerp(d0, d1, k / 4), y = lerp(ya, yb, k / 4); bar(greens, Q(d, o + 5.4, y), Q(d, o + 5.4, y + 3.4), 0.14); } }
    for (const o of [16, 2, -12]) bar(greens, Q(D - 0.8, o, 0), Q(D - 0.8, o, 42.6), 1.1);
    for (const y of [19.6, 26]) bar(parts, Q(END - 1.5, 16, y), Q(D - 0.8, 16, y), 0.8, 0.5);
    add('lowerDeck', mergeGeometries(ramp)!, raw);
    add('lowerDeck', mergeGeometries(pipes)!, sharedMat('endPipes', () => mat({ color: 0xaeb3b3, roughness: 0.4, metalness: 0.6 })));
  } else {
    // the walk between the edge and the street wall, on the wall: level with its top, railed (the wall along the seats is green)
    const W = 17.5, a = 28, m = 8, wk: number[] = [], wl: number[] = [];
    for (let i = 0; i < m; i++) { const d0 = lerp(a, D, i / m), d1 = lerp(a, D, (i + 1) / m), e0 = edge(d0), e1 = edge(d1), f0 = x.streetO(d0), f1 = x.streetO(d1); quadTo(wk, Q(d0, e0, W), Q(d0, f0, W), Q(d1, f1, W), Q(d1, e1, W));
      if (yLow(d0) < W) quadTo(wl, Q(d0, e0, 0), Q(d1, e1, 0), Q(d1, e1, W), Q(d0, e0, W)); bar(greens, Q(d0, f0 - 0.2, W + 3.4), Q(d1, f1 - 0.2, W + 3.4), 0.2); bar(greens, Q(d0, f0 - 0.2, W + 0.3), Q(d1, f1 - 0.2, W + 0.3), 0.9, 0.3); bar(greens, Q(d0, f0 - 0.2, W), Q(d0, f0 - 0.2, W + 3.4), 0.2); }
    tri(wk, concreteMat('#a9a497')); tri(wl, sharedMat('cornerGreenPlain', () => mat({ color: 0x223f30, roughness: 0.7, side: THREE.DoubleSide })));
  }
  const dark = !left || year >= 2022;
  add('lowerDeck', mergeGeometries(parts)!, dark ? sharedMat('endSteelDark', () => mat({ color: left ? 0x34392f : 0x1f4030, roughness: 0.6, metalness: 0.25 })) : sharedMat('endCream', () => mat({ color: 0xcdc6b4, roughness: 0.6, metalness: 0.2 })));

  // the fences: green chain link in pipe about 4 ft high, a panel to a step, the lower end's top corner rounded
  const parts25: THREE.BufferGeometry[] = [], links: THREE.BufferGeometry[] = [], H = 4, R = 2.4;
  const fence = (d0: number, d1: number, y: number) => {
    const p = Q(d0, edge(d0) - 0.35, y), q = Q(d1, edge(d1) - 0.35, y), len = p.distanceTo(q), ang = Math.atan2(-(q.z - p.z), q.x - p.x);
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(len, 0); sh.lineTo(len, H); sh.lineTo(R, H); sh.absarc(R, H - R, R, Math.PI / 2, Math.PI, false); sh.lineTo(0, 0);
    const g = new THREE.ShapeGeometry(sh, 6), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 8, uv.getY(i) / 8);
    g.rotateY(ang); g.translate(p.x, p.y, p.z); links.push(g);
    const pt = (l: number, h: number) => p.clone().lerp(q, l / len).setY(y + h);
    const c = Array.from({ length: 5 }, (_, i) => { const t = Math.PI / 2 + (Math.PI / 2) * i / 4; return pt(R + Math.cos(t) * R, H - R + Math.sin(t) * R); });
    bar(greens, pt(len, H), c[0], 0.17); for (let i = 1; i < 5; i++) bar(greens, c[i - 1], c[i], 0.17); bar(greens, c[4], pt(0, 0), 0.17); bar(greens, pt(0, 0.15), pt(len, 0.15), 0.12);
    const posts = Math.max(1, Math.round(len / 6)); for (let i = 1; i <= posts; i++) bar(greens, pt(len * i / posts, 0), pt(len * i / posts, H), 0.17);
  };
  for (const [d0, d1, y] of steps) fence(d0, d1, y);
  add('lowerDeck', mergeGeometries(links)!, alphaMat('standEndLink', T.chainLinkTexture('#2f5a45', 0.75), { roughness: 0.7 }), { cast: false });
  // 2025: dark green screens along the steps, opaque from the field, and over them three posts with rails and rows of dark boards turned to
  // the street, their backs to the park (grandstand-after-game-2025.jpg; not in the 2022 aerials; drawn from 2025, the first year seen).
  // What the boards say is seen only from behind, so they are blank
  if (left && year >= 2025) {
    const scr: number[] = [], up = (d: number) => Math.max(yLow(d) + 0.5, 19), SM = sharedMat('endScreen25', () => mat({ color: 0x1d382c, roughness: 0.9, side: THREE.DoubleSide })), bd: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 8; i++) { const a = lerp(37, 70, i / 8), b = lerp(37, 70, (i + 1) / 8); quadTo(scr, Q(a, edge(a) + 0.3, up(a)), Q(b, edge(b) + 0.3, up(b)), Q(b, edge(b) + 0.3, 43), Q(a, edge(a) + 0.3, 43)); }
    const so = (d: number) => Math.min(32, x.streetO(d) - 1); quadTo(scr, Q(16, so(16), 20), Q(48, so(48), 20), Q(48, so(48), 39), Q(16, so(16), 39)); tri(scr, SM);
    for (const d of [16.4, 27, 37.5, 47.6]) bar(greens, Q(d, so(d) + 0.4, 0), Q(d, so(d) + 0.4, 39), 0.5);
    const ps: P2[] = [[52, 57], [64, 58], [76, 60]], o = (d: number) => edge(d) - 0.2;
    for (const [d, t] of ps) bar(parts25, Q(d, o(d), yLow(d)), Q(d, o(d), t), 0.75);
    for (let i = 1; i < 3; i++) { const [a, ta] = ps[i - 1], [b, tb] = ps[i]; bar(parts25, Q(a, o(a), ta - 0.3), Q(b, o(b), tb - 0.3), 0.5); bar(parts25, Q(a, o(a), ta - 2.2), Q(b, o(b), tb - 2.2), 0.3); bar(parts25, Q(a, o(a), 43), Q(b, o(b), 43), 0.4);
      for (const [y, f0, f1] of [[53, 0.12, 0.86], [49.6, 0.08, 0.92], [46, 0.1, 0.94]]) { const p = lerp(a, b, f0), q = lerp(a, b, f1); bar(bd, Q(p, o(p) + 0.4, y), Q(q, o(q) + 0.4, y), 1.7, 0.15); } }
    add('lowerDeck', mergeGeometries([...parts25, ...bd])!, sharedMat('endSteel25', () => mat({ color: 0x23302b, roughness: 0.6, metalness: 0.25 })));
  }
  // the rail along the street-side end of the flat deck
  { const a = edge(END) - 0.5; for (const h of [1.8, 3.5]) bar(greens, Q(END, a, deckY + h), Q(Math.min(D, END + 6), 0, deckY + h), 0.16); }
  add('lowerDeck', mergeGeometries(greens)!, sharedMat('standEndRail', () => mat({ color: 0x24523c, roughness: 0.6, metalness: 0.3 })));

  // the dark of the concourse behind, under the slope of the rows, and a plain wall under the low rows
  const depth = sharedMat('endDepths', () => mat({ color: 0x15191a, roughness: 1, side: THREE.DoubleSide })), blk: number[] = [], bo = left ? -10 : 2;
  { const l = x.line(24, L, 0.8); for (let j = 1; j < l.length; j++) quadTo(blk, Q(l[j - 1][0], bo, 0), Q(l[j][0], bo, 0), Q(l[j][0], bo, l[j][1]), Q(l[j - 1][0], bo, l[j - 1][1])); } quadTo(blk, Q(L, bo, 0), Q(D, bo, 0), Q(D, bo, 41.6), Q(L, bo, 41.6));
  tri(blk, depth, { cast: false });
}
