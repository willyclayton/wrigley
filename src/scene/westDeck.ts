import * as THREE from 'three';
import * as T from './textures';
import { blockText, brickBond, brickBondNormal } from './texturesExt';
import { Kit, Path, STEEL16 } from './exterior';
import { kitSteel, mat, sharedMat, steelMat } from './park';

// The steel deck standing out over the plaza on the west side since the 2017 season, level with the upper concourse, with a mid level
// under it, iron gates between its legs and a stair at either end. Measured with fitted cameras on the 2018 photograph from the lawn
// (2018_west-from-plaza-lawn_43344192702.jpg) and the 2024 one of the north end (2024_west-north-end-sandberg_54288845405.jpg), which
// agree on the north leg to 0.1 bay and on heights to about 1 ft; the plan of its front edge from OpenStreetMap (relation 17238872) and
// the 17 June 2022 aerial (Wrigley_Field_NE.jpg). See catalog/facade-new.md. No 2016 photograph shows this stretch: leaving it out of
// 2016 is an assumption, and so is 2025, held from 2024.

/** Heights in feet: deck floor and the foot of its girder, mid level floor and the foot of its beam, top of the gates. */
const FLOOR = 27.4, GIRDER = 25, MID = 13.9, BEAM = 11.9, GATE = 9.5;
/** Outer edge as [bay, feet out]. */
const EDGE: [number, number][] = [[11.33, 25.3], [12.57, 24.8], [13.55, 24.1], [14.27, 22.6]];
/** One leg to a bay; the first three measured, the last put at the south end. */
const LEGS = [11.41, 12.44, 13.56, 14.25];
const edgeAt = (k: number) => { let i = 0; while (i < EDGE.length - 2 && EDGE[i + 1][0] < k) i++; const [a, b] = [EDGE[i], EDGE[i + 1]]; return a[1] + (b[1] - a[1]) * (k - a[0]) / (b[0] - a[0]); };

/** One gate leaf, about 9 x 9 ft: bars between two bands of eight-pointed stars in squares (2024 photograph). */
function starGateTex(): THREE.CanvasTexture {
  return T.canvasTex('wdStarGate', 512, 512, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.strokeStyle = c.fillStyle = '#35503f'; const n = 5, s = w / n;
    for (let i = 0; i <= 26; i++) c.fillRect(i * (w - 6) / 26, 0, i % 26 ? 6 : 12, h);
    for (const y of [6, h - s - 6]) {
      c.clearRect(8, y, w - 16, s); c.lineWidth = 6;
      for (let i = 0; i < n; i++) { const x = i * s, m = x + s / 2, q = y + s / 2; c.strokeRect(x, y, s, s); for (let a = 0; a < 4; a++) { const u = Math.cos(a * Math.PI / 4) * s * 0.42, v = Math.sin(a * Math.PI / 4) * s * 0.42; c.beginPath(); c.moveTo(m - u, q - v); c.lineTo(m + u, q + v); c.stroke(); } c.beginPath(); c.arc(m, q, s * 0.17, 0, 7); c.stroke(); }
      c.fillRect(0, y - 6, w, 12); c.fillRect(0, y + s - 6, w, 12);
    }
  });
}

/** White letters with the blue globe before them (2018 photograph). */
function gallagherTex(): THREE.CanvasTexture {
  return T.canvasTex('westGallagher2', 1024, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h); const r = h * 0.48, x = r * 1.24, y = h / 2, e = 1.2;
    const oval = (q: number, f: string) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r * e * q, r * q, 0, 0, 7); c.fill(); };
    oval(1, '#f4f4f2'); oval(0.94, '#2a55a8'); oval(0.86, '#8fa9c4');
    c.strokeStyle = '#f0f2f2'; c.lineWidth = 3; for (const q of [0.35, 0.72]) { c.beginPath(); c.ellipse(x, y, r * e * 0.86 * q, r * 0.86, 0, 0, 7); c.stroke(); }
    for (const q of [-0.4, 0, 0.4]) { const d = Math.sqrt(1 - q * q) * r * 0.86 * e; c.beginPath(); c.moveTo(x - d, y + q * r); c.lineTo(x + d, y + q * r); c.stroke(); }
    // the big G: a thick arc down the left side, its bar and foot right of the middle
    const G = (col: string, t: number) => { c.strokeStyle = col; c.lineWidth = t; c.beginPath(); c.ellipse(x, y, r * 0.86, r * 0.66, 0, -1.25, 1.35, true); c.stroke(); c.beginPath(); c.moveTo(x + r * 0.02, y + r * 0.1); c.lineTo(x + r * 0.5, y + r * 0.1); c.moveTo(x + r * 0.26, y + r * 0.1); c.lineTo(x + r * 0.26, y + r * 0.74); c.stroke(); };
    G('#f0f2f2', r * 0.38); G('#2347a0', r * 0.28);
    c.font = `700 ${Math.round(h * 0.7)}px Rockwell, "Roboto Slab", "Courier New", serif`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    c.strokeStyle = '#2b50a4'; c.lineWidth = 9; c.fillStyle = '#f6f6f3'; const tx = h * 1.36, ty = h * 0.72, tw = w - tx - 8;
    c.strokeText('Gallagher Way', tx, ty, tw); c.fillText('Gallagher Way', tx, ty, tw);
  }, false);
}

export function buildWestDeck(kit: Kit, path: Path, bw: number, year: number, railM: THREE.Material, steel: THREE.Material) {
  if (year < 2017) return;
  const under = sharedMat('wdUnder', () => mat({ color: 0x3c5247, roughness: 0.8, side: THREE.DoubleSide }));
  // the deck's floor is pale and yellowish from the air (17 June 2022); taken to be so from the start
  const floorM = sharedMat('wdFloor2', () => mat({ color: 0xc4bb99, map: T.concreteDetail('#e8e6df', 'fs'), roughness: 0.95, side: THREE.DoubleSide }));
  const plate = sharedMat('wdPlate', () => mat({ color: STEEL16, roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide }));
  const brickM = sharedMat('fBrickBand', () => mat({ map: brickBond('facadeBand', { lo: '#8a4632', hi: '#b06a4c', mortar: '#c9bfb0', bond: 'running', dark: 0.06 }), normalMap: brickBondNormal('running'), roughness: 0.92 }));
  const boxM = steelMat(0x3f5a4c), roofM = sharedMat('wdRoof', () => mat({ color: 0x55585a, roughness: 0.9 }));
  /** Quad through [bay, feet out, height] points, the texture running along the first edge. */
  const quad = (pts: [number, number, number][], m: THREE.Material, uv = [0, 0, 1, 0, 1, 1, 0, 1]) => {
    const g = new THREE.BufferGeometry(), v = pts.map(q => path.pos(q[0] * bw, q[1], q[2]));
    g.setAttribute('position', new THREE.Float32BufferAttribute(v.flatMap(q => [q.x, q.y, q.z]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); kit.raw(g, m);
  };
  const span = (a: [number, number], b: [number, number]) => { const p = path.pos(a[0] * bw, a[1], 0), q = path.pos(b[0] * bw, b[1], 0); return p.distanceTo(q); };
  /** Mesh rail standing on a line that may climb; about 6.5 ft to a panel. */
  const rail = (a: [number, number, number], b: [number, number, number], up = 4) => quad([a, b, [b[0], b[1], b[2] + up], [a[0], a[1], a[2] + up]], railM, [0, 0, Math.max(1, Math.round(span([a[0], a[1]], [b[0], b[1]]) / 6.5)), 0, Math.max(1, Math.round(span([a[0], a[1]], [b[0], b[1]]) / 6.5)), 1, 0, 1]);
  const band = (a: [number, number], b: [number, number], y0: number, y1: number, m = plate) => quad([[...a, y0], [...b, y0], [...b, y1], [...a, y1]], m);
  const kn = EDGE[0][0], ks = EDGE[EDGE.length - 1][0];
  /** Each stair's two lanes, feet out: the inner one from IN to LANE, the outer from LANE to the deck's edge. */
  const LANES = { n: { IN: 13.6, LANE: 19 }, s: { IN: 8, LANE: 15.1 } };
  /** The plaza lies about half a foot under the sidewalk. */
  const G0 = -0.5;

  // ---- deck and mid level: floors, soffits, girders, rails, legs and joists ----
  // The mid level's beam, rail and the lights under it are seen; that its floor runs back to the wall is an assumption.
  for (let i = 0; i < EDGE.length - 1; i++) {
    const [a, b] = [EDGE[i], EDGE[i + 1]];
    for (const [y, foot, up] of [[FLOOR, GIRDER, 4.2], [MID, BEAM, 5]]) {
      quad([[a[0], 0, y], [b[0], 0, y], [...b, y], [...a, y]], floorM, [0, 0, 3, 0, 3, 3, 0, 3]);
      quad([[a[0], 0, y - 0.6], [b[0], 0, y - 0.6], [...b, y - 0.6], [...a, y - 0.6]], under);
      band(a, b, foot, y + 0.1); rail([...a, y], [...b, y], up);
    }
  }
  for (const k of LEGS) { const e = edgeAt(k); kit.box(path, k * bw, 1.2, FLOOR - 0.6 - G0, 1.2, G0, steel, e - 1.5); for (const y of [GIRDER, BEAM]) kit.box(path, k * bw, 0.7, 1.4, e - 0.4, y, steel, 0); }
  for (const k of [kn, ks]) { const e = edgeAt(k), { IN, LANE } = k === kn ? LANES.n : LANES.s; for (const [y, foot, a] of [[FLOOR, GIRDER, LANE], [MID, BEAM, IN]]) { band([k, 0], [k, e], foot, y + 0.1); rail([k, 0, y], [k, a, y]); } }
  // white drain pipe slung under the deck (2018)
  kit.wall(path, (kn + 0.2) * bw, ks * bw, GIRDER - 0.9, GIRDER - 0.4, sharedMat('wdPipe', () => mat({ color: 0xcfcabd, roughness: 0.7, side: THREE.DoubleSide })), 19);

  // ---- iron gates between the legs, two leaves to a bay, from the brick at the north stair to the south end ----
  const gateM = sharedMat('wdStarGateM', () => mat({ map: starGateTex(), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.3 }));
  for (let i = 0; i < LEGS.length - 1; i++) for (const j of [0, 1]) {
    const w = LEGS[i + 1] - LEGS[i], n = w > 0.8 ? 2 : 1; if (j >= n) continue;
    const a = LEGS[i] + w * j / n, b = LEGS[i] + w * (j + 1) / n;
    quad([[a, edgeAt(a) - 0.9, 0.2], [b, edgeAt(b) - 0.9, 0.2], [b, edgeAt(b) - 0.9, GATE], [a, edgeAt(a) - 0.9, GATE]], gateM);
    if (j) kit.box(path, a * bw, 0.45, GATE + 0.5 - G0, 0.45, G0, steel, edgeAt(a) - 1.1);
  }

  // ---- stairs ----
  // concrete steps with pale risers on a tan-grey concrete soffit, between green strings (2018_west-toyota-booth-stair_42488180875.jpg)
  const riser = sharedMat('wdRiser', () => mat({ color: 0xbdb8ab, map: T.concreteDetail('#e8e6df', 'fs'), roughness: 0.95, side: THREE.DoubleSide }));
  const soffit = sharedMat('wdSoffit', () => mat({ color: 0x8d8577, roughness: 0.95, side: THREE.DoubleSide }));
  /** One flight between two bays, o0-o1 ft out: treads, risers, strings and a rail either side. */
  const flight = (k0: number, h0: number, k1: number, h1: number, o0: number, o1: number) => {
    const n = Math.max(2, Math.round(Math.abs(h1 - h0) / 0.58)), at = (i: number) => k0 + (k1 - k0) * i / n, ht = (i: number) => h0 + (h1 - h0) * i / n;
    for (let i = 0; i < n; i++) {
      const y = Math.min(ht(i), ht(i + 1)); quad([[at(i), o0, y], [at(i + 1), o0, y], [at(i + 1), o1, y], [at(i), o1, y]], floorM);
      const e = h1 < h0 ? i : i + 1; quad([[at(e), o0, ht(i)], [at(e), o1, ht(i)], [at(e), o1, ht(i + 1)], [at(e), o0, ht(i + 1)]], riser);
    }
    for (const o of [o0, o1]) { quad([[k0, o, h0 - 1.1], [k1, o, h1 - 1.1], [k1, o, h1 + 0.15], [k0, o, h0 + 0.15]], plate); rail([k0, o, h0], [k1, o, h1]); }
    quad([[k0, o0, h0 - 1.1], [k1, o0, h1 - 1.1], [k1, o1, h1 - 1.1], [k0, o1, h0 - 1.1]], soffit);
  };
  /** Landing with a rail on its outer end and two far sides, on four posts. */
  const landing = (k0: number, k1: number, h: number, o0: number, o1: number, far: number) => {
    quad([[k0, o0, h], [k1, o0, h], [k1, o1, h], [k0, o1, h]], floorM); quad([[k0, o0, h - 0.9], [k1, o0, h - 0.9], [k1, o1, h - 0.9], [k0, o1, h - 0.9]], under);
    for (const o of [o0, o1]) { quad([[k0, o, h - 0.9], [k1, o, h - 0.9], [k1, o, h + 0.1], [k0, o, h + 0.1]], plate); rail([k0, o, h], [k1, o, h]); }
    for (const k of [k0, k1]) { quad([[k, o0, h - 0.9], [k, o1, h - 0.9], [k, o1, h + 0.1], [k, o0, h + 0.1]], plate); for (const o of [o0 + 0.1, o1 - 0.8]) kit.box(path, k * bw, 0.7, h - 0.9 - G0, 0.7, G0, steel, o); }
    rail([far, o0, h], [far, o1, h]);
  };
  /** A stair of three flights off the end of the deck at kd: from a low landing on brick up to the mid level, back up to a high landing,
   *  and on up to the deck. kh and kf are the near and far ends of the landings. */
  const stair = (kd: number, kh: number, kf: number, low: number, high: number, { IN, LANE }: { IN: number; LANE: number }) => {
    const e = edgeAt(kd) - 0.4, near = Math.min(kh, kf), far = Math.max(kh, kf), mid = (kh + kf) / 2 * bw, w = (far - near) * bw;
    flight(kd, FLOOR, kh, high, LANE + 0.2, e); landing(near, far, high, IN, e, kf);
    flight(kh, high, kd, MID, IN, LANE - 0.2); flight(kd, MID, kh, low, LANE + 0.2, e);
    // low landing: a girder on brick; dark mesh over the lower rails of the flight above it (2024)
    kit.box(path, mid, w, low - 2 - G0, e - IN, G0, brickM, IN, 8); kit.box(path, mid, w + 0.2, 2, e - IN + 0.2, low - 2, plateM, IN - 0.1);
    for (const o of [IN, e]) rail([near, o, low], [far, o, low]); rail([kf, IN, low], [kf, e, low]);
    band([near, e + 0.12], [far, e + 0.12], low, low + 3.8, mesh); quad([[kh, e + 0.05, low], [kd, e + 0.05, MID], [kd, e + 0.05, MID + 3], [kh, e + 0.05, low + 3]], mesh);
    // brick under the rising flight, up to its strings
    for (const o of [LANE + 0.3, e - 0.1]) quad([[kh, o, G0], [kd, o, G0], [kd, o, MID - 1.9], [kh, o, low - 1.1]], brickQ, [0, 0, 1.4, 0, 1.4, 1.4, 0, 0.8]);
    // the way down from the low landing is hidden in both photographs: a flight behind the brick is an assumption
    flight(kh, low, kd, G0 + 0.05, IN, LANE - 0.2);
  };
  const plateM = kitSteel(STEEL16), mesh = sharedMat('wdMesh', () => mat({ color: 0x33473d, roughness: 0.9, side: THREE.DoubleSide }));
  const brickQ = sharedMat('wdBrickQ', () => mat({ map: brickBond('facadeBand', { lo: '#8a4632', hi: '#b06a4c', mortar: '#c9bfb0', bond: 'running', dark: 0.06 }), roughness: 0.92, side: THREE.DoubleSide }));
  // north stair measured in both photographs, the high landing about 20 ft up in 2024's and 22 ft in 2018's
  stair(kn, 10.8, 10.37, 7.4, 21, LANES.n);
  // South stair, measured in the 2018 photograph on the plane of the deck's edge, 22 ft out, where the 17 June 2022 aerial with its own
  // fitted camera also has the brick (both to about 0.4 bay): the brick falls from under the mid level to the low landing, whose
  // corner is at 15.27, and the high landing reaches in to about 8 ft from the wall. Its flights climb in the north one's order.
  stair(ks, 14.8, 15.27, 7.9, 20.8, LANES.s);

  // ---- what stands on the deck ----
  // Summer 2018, seen from the lawn: a blue BUD LIGHT counter under a sign on posts at the north end, a small lantern-topped post and a
  // high round table south of it. 2017 and 2019-21 are given the same by assumption.
  if (year <= 2021) {
    const blue = sharedMat('wdBud', () => mat({ map: T.canvasTex('wdBud', 512, 192, (c, w, h) => { c.fillStyle = '#2b86bd'; c.fillRect(0, 0, w, h); c.fillStyle = '#4fa8d6'; c.fillRect(0, 0, w, h * 0.3); blockText(c, 'BUD LIGHT', w / 2, h * 0.64, h * 0.42, { weight: 0.22, color: '#f3f7fa', align: 'center', maxW: w * 0.9 }); }, false), roughness: 0.6 })), s = 11.8 * bw, o = 19, thin = steelMat(0x8f979b);
    kit.box(path, s, 7.4, 3.3, 3.6, FLOOR, boxM, o); kit.panel(path, s, 7.4, 3.3, FLOOR, blue, o + 3.65); kit.box(path, s, 7.7, 0.15, 4, FLOOR + 3.3, thin, o - 0.2);
    for (const x of [-3.6, 3.6]) kit.box(path, s + x, 0.16, 8.2, 0.16, FLOOR, thin, o + 3.4); kit.box(path, s, 7.4, 0.14, 0.14, FLOOR + 8.1, thin, o + 3.4); kit.box(path, s - 0.4, 4, 1.4, 0.3, FLOOR + 6.7, boxM, o + 3.3); kit.panel(path, s - 0.4, 4, 1.4, FLOOR + 6.7, blue, o + 3.65);
    const wood = sharedMat('wdHut', () => mat({ color: 0x8c4b42, roughness: 0.85 })), q = 12.17 * bw; kit.box(path, q, 1.9, 1, 1.4, FLOOR, wood, 21); for (const x of [-0.5, 0.5]) kit.box(path, q + x, 0.14, 5.4, 0.14, FLOOR + 1, thin, 21.6); kit.box(path, q, 1.5, 1.1, 1.3, FLOOR + 6.2, thin, 21); const cap = new THREE.ConeGeometry(1.5, 1, 4); cap.rotateY(Math.PI / 4); kit.put(path, q, cap, wood, 21.7, FLOOR + 7.8);
    const t = 12.78 * bw, top = new THREE.CylinderGeometry(1.25, 1.25, 0.14, 18), leg = new THREE.CylinderGeometry(0.1, 0.1, 5, 8); kit.put(path, t, top, sharedMat('wdTable', () => mat({ color: 0xd8c48c, roughness: 0.6 })), 21.5, FLOOR + 5); kit.put(path, t, leg, thin, 21.5, FLOOR + 2.5);
  }
  // Two flat-roofed green stands from 2022 (17 June 2022 aerial, roofs taken as 35.5 ft up; their bays are good to about half a bay).
  if (year >= 2022) for (const [k0, k1, o0, o1] of [[11.45, 12.4, 5, 16.5], [13.2, 14.2, 5, 14]]) {
    const w = (k1 - k0) * bw, m = (k0 + k1) / 2 * bw; // open over a counter all round, on corner posts, with a darker back bar inside
    const dp = o1 - o0, dark = sharedMat('wdHatch', () => mat({ color: 0x1c2523, roughness: 0.6 })), t = 0.35;
    kit.box(path, m, w, 3.4, t, FLOOR, boxM, o1 - t); for (const s of [-1, 1]) kit.box(path, m + s * (w - t) / 2, t, 3.4, dp, FLOOR, boxM, o0); kit.box(path, m, w, 8.2, t, FLOOR, boxM, o0);
    kit.box(path, m, w * 0.7, 5.6, 1.6, FLOOR, dark, o0 + 1); kit.box(path, m, w + 0.5, 0.16, 1.5, FLOOR + 3.4, dark, o1 - 1.1);
    for (const s of [-1, 0, 1]) for (const o of [o0 + 0.1, o1 - 0.4]) kit.box(path, m + s * (w / 2 - 0.2), 0.3, 8.4, 0.3, FLOOR, boxM, o);
    kit.box(path, m, w + 0.8, 0.35, dp + 0.8, FLOOR + 8.4, roofM, o0 - 0.4); kit.box(path, m, w + 0.8, 0.9, 0.2, FLOOR + 7.5, boxM, o1 + 0.2);
  }

  // ---- "Gallagher Way" standing on the mid level's rail, in front of the third leg (2018): globe about 13.5-17.3 ft up ----
  const L: [number, number] = [12.75, edgeAt(12.75) + 0.5], R: [number, number] = [14.3, edgeAt(14.3) + 0.5], [p, q] = path.handed > 0 ? [L, R] : [R, L], y0 = 13.4, y1 = y0 + span(L, R) * 128 / 1024;
  quad([[...p, y0], [...q, y0], [...q, y1], [...p, y1]], sharedMat('wdGallagher', () => mat({ map: gallagherTex(), transparent: true, alphaTest: 0.4, roughness: 0.5, side: THREE.DoubleSide })));
}
