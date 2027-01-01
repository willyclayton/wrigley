import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { registerCache } from './cache';

// ---------------------------------------------------------------------------------------------
// Seated spectators: one low-poly figure per pose and headwear, smooth-shaded, coloured per person.
//
// Local frame, in feet: x across the shoulders, y up, z toward the field; the seat is at y = 0 and the
// floor about 1.3 ft below. Each vertex carries five colour weights (shirt, skin, hat, trousers, hair)
// that the crowd shader mixes with five per-person colours.
// ---------------------------------------------------------------------------------------------

export type Pose = 'lap' | 'drink' | 'crossed' | 'lean' | 'stand' | 'standDrink' | 'walk';
export type Head = 'hair' | 'long' | 'cap' | 'brim';
export const POSES: Pose[] = ['lap', 'lap', 'drink', 'crossed', 'lean'];
/** Shirt, skin, hat, trousers, hair. */
type W = [number, number, number, number, number];
const SHIRT: W = [1, 0, 0, 0, 0], SKIN: W = [0, 1, 0, 0, 0], HAT: W = [0, 0, 1, 0, 0], PANTS: W = [0, 0, 0, 1, 0], HAIR: W = [0, 0, 0, 0, 1];
type V3 = [number, number, number];

/** A tube through a chain of rings. Each ring: centre, half-widths along the local u and v axes. Smooth around, capped at both ends. */
function tube(rings: { c: V3; ru: number; rv: number }[], n: number, w: W | ((p: V3) => W), opt: { up?: V3; capA?: boolean; capB?: boolean; dome?: number } = {}): THREE.BufferGeometry {
  const pos: number[] = [], wt: number[] = [], wt2: number[] = [], idx: number[] = [];
  const put = (p: V3) => { pos.push(...p); const k = typeof w === 'function' ? w(p) : w; wt.push(k[0], k[1], k[2], k[3]); wt2.push(k[4]); return pos.length / 3 - 1; };
  const A = rings[0].c, B = rings[rings.length - 1].c;
  const d = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize();
  const ref = new THREE.Vector3(...(opt.up ?? (Math.abs(d.y) > 0.9 ? [0, 0, 1] : [0, 1, 0]) as V3));
  const u = new THREE.Vector3().crossVectors(ref, d).normalize(), v = new THREE.Vector3().crossVectors(d, u).normalize();
  const base: number[] = [];
  for (const r of rings) {
    base.push(pos.length / 3);
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, cu = Math.cos(a) * r.ru, cv = Math.sin(a) * r.rv; put([r.c[0] + u.x * cu + v.x * cv, r.c[1] + u.y * cu + v.y * cv, r.c[2] + u.z * cu + v.z * cv]); }
  }
  for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < n; i++) {
    const a = base[k] + i, b = base[k] + (i + 1) % n, c = base[k + 1] + (i + 1) % n, e = base[k + 1] + i;
    idx.push(a, b, c, a, c, e);
  }
  const cap = (k: number, out: number) => { const r = rings[k]; const m = r.c.map((x, j) => x + d.getComponent(j) * out * Math.min(r.ru, r.rv) * (opt.dome ?? 0.6)) as V3; const ci = put(m);
    for (let i = 0; i < n; i++) { const a = base[k] + i, b = base[k] + (i + 1) % n; if (out > 0) idx.push(a, b, ci); else idx.push(a, ci, b); } };
  if (opt.capA !== false) cap(0, -1);
  if (opt.capB !== false) cap(rings.length - 1, 1);
  return finish(pos, wt, wt2, idx);
}
/** Ellipsoid, lat-long. */
function ellipsoid(c: V3, r: V3, nLon: number, nLat: number, w: (n: V3) => W): THREE.BufferGeometry {
  const pos: number[] = [], wt: number[] = [], wt2: number[] = [], idx: number[] = [];
  for (let j = 0; j <= nLat; j++) {
    const th = (j / nLat) * Math.PI, y = Math.cos(th), s = Math.sin(th);
    // with three or four bands the crown came to a point, like an onion: the poles are pressed down and the bands moved toward them
    const few = nLat === 3 || nLat === 4, pole = j === 0 || j === nLat, tall = !few ? 1 : pole ? 0.92 : nLat === 3 ? 1.14 : 1;
    for (let i = 0; i < nLon; i++) {
      const ph = (i / nLon) * Math.PI * 2 + Math.PI / 2, n: V3 = [Math.cos(ph) * s, y, Math.sin(ph) * s];
      pos.push(c[0] + n[0] * r[0], c[1] + y * r[1] * tall, c[2] + n[2] * r[2]); const k = w(n); wt.push(k[0], k[1], k[2], k[3]); wt2.push(k[4]);
    }
  }
  for (let j = 0; j < nLat; j++) for (let i = 0; i < nLon; i++) {
    const a = j * nLon + i, b = j * nLon + (i + 1) % nLon, c2 = (j + 1) * nLon + (i + 1) % nLon, e = (j + 1) * nLon + i;
    if (j > 0) idx.push(a, b, c2); if (j < nLat - 1) idx.push(a, c2, e);
  }
  return finish(pos, wt, wt2, idx);
}
function finish(pos: number[], wt: number[], wt2: number[], idx: number[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('cw', new THREE.Float32BufferAttribute(wt, 4));
  g.setAttribute('cw2', new THREE.Float32BufferAttribute(wt2, 1));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const mix = (a: W, b: W, t: number): W => a.map((x, i) => x * (1 - t) + b[i] * t) as W;
const sstep = (e0: number, e1: number, x: number) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };

const cache = registerCache(new Map<string, THREE.BufferGeometry>());
/** Swinging limbs for people on foot: each vertex carries [limb, pivot height], limb 1 or -1 a leg (left, right), 2 or -2 an
 *  arm, 0 the rest; the walker shader (seating.ts walkerMaterial) turns the limbs about the hip or shoulder. */
function limb(g: THREE.BufferGeometry, k: number, pivot: number): THREE.BufferGeometry {
  const n = g.attributes.position.count, a = new Float32Array(n * 2); for (let i = 0; i < n; i++) { a[i * 2] = k; a[i * 2 + 1] = pivot; }
  g.setAttribute('limb', new THREE.BufferAttribute(a, 2)); return g;
}
/** The figure for someone a long way off, some 55 triangles: the trunk, the head, the arms and the lap, each one plain shape, in
 *  the same clothes. Far enough away (seating.ts REACH) it cannot be told from the others. */
function farGeometry(pose: Pose, head: Head, sleeves: boolean): THREE.BufferGeometry {
  const key = ['mini', pose, head, sleeves].join('|'), hit = cache.get(key); if (hit) return hit;
  const lean = pose === 'lean' ? 0.22 : 0.06, hz = 0.05 + lean * 1.15, hy = 2.4 - (pose === 'lean' ? 0.06 : 0), up = pose === 'stand' || pose === 'standDrink', parts: THREE.BufferGeometry[] = [];
  parts.push(tube([{ c: [0, 0.02, -0.05], ru: 0.6, rv: 0.44 }, { c: [0, 0.34, -0.05], ru: 0.6, rv: 0.42 }, { c: [0, 1.62, -0.03 + lean], ru: 0.72, rv: 0.42 }], 4, p => p[1] < 0.3 ? PANTS : SHIRT, { capA: false }));
  parts.push(ellipsoid([0, hy, hz], [0.33, 0.42, 0.37], 4, 3, nv => {
    if (head === 'cap' || head === 'brim') return nv[1] > 0.3 ? HAT : mix(SKIN, HAIR, sstep(-0.05, 0.25, -nv[2] + nv[1] * 0.4));
    return mix(SKIN, HAIR, sstep(head === 'long' ? 0.0 : 0.12, head === 'long' ? 0.2 : 0.35, nv[1] + Math.max(0, -nv[2]) * 0.75));
  }));
  if (head === 'brim') parts.push(tube([{ c: [0, hy + 0.1, hz], ru: 0.6, rv: 0.64 }, { c: [0, hy + 0.17, hz], ru: 0.6, rv: 0.64 }], 5, HAT, { dome: 0 }));
  for (const s of [-1, 1]) parts.push(tube([{ c: [s * 0.62, 1.55, lean], ru: 0.2, rv: 0.2 }, { c: up ? [s * 0.7, 0.1, 0.1] : pose === 'lean' ? [s * 0.4, 0.5, 1.0] : pose === 'crossed' ? [s * 0.4, 1.0, 0.45] : [s * 0.5, 0.72, 0.7], ru: 0.15, rv: 0.15 }], 3, p => p[1] < 1.2 && !sleeves ? SKIN : SHIRT, { capA: false, capB: false }));
  parts.push(up ? tube([{ c: [0, 0.2, 0], ru: 0.55, rv: 0.34 }, { c: [0, -2.9, 0.02], ru: 0.46, rv: 0.24 }], 4, PANTS, { capA: false, capB: false })
    : tube([{ c: [0, 0.24, 0], ru: 0.6, rv: 0.26 }, { c: [0, 0.3, 1.5], ru: 0.56, rv: 0.2 }], 4, PANTS, { capA: false }));
  const g = mergeGeometries(parts)!; if (!up) g.setAttribute('iSit', new THREE.BufferAttribute(new Uint8Array(g.attributes.position.count).fill(1), 1)); cache.set(key, g); return g;
}
/** Farther still (seating.ts SPECK), where a person is some 8 px high on a phone: 24 triangles, the trunk with the arms in it, the
 *  head, and the lap or the legs, in the same clothes. */
export function speckGeometry(pose: Pose, head: Head, sleeves: boolean): THREE.BufferGeometry {
  const key = ['speck', pose, head, sleeves].join('|'), hit = cache.get(key); if (hit) return hit;
  const up = pose === 'stand' || pose === 'standDrink', hy = 2.4, hz = 0.12, parts: THREE.BufferGeometry[] = [];
  parts.push(tube([{ c: [0, 0.1, -0.05], ru: 0.72, rv: 0.44 }, { c: [0, 1.66, 0.03], ru: 0.78, rv: 0.42 }], 4, p => p[1] < 1 && !sleeves ? mix(SHIRT, SKIN, 0.36) : SHIRT, { capA: false, dome: 0.4 }));
  parts.push(ellipsoid([0, hy, hz], head === 'brim' ? [0.5, 0.44, 0.52] : [0.36, 0.45, 0.4], 3, 2, nv => head === 'cap' || head === 'brim' ? nv[1] > 0.3 ? HAT : mix(SKIN, HAIR, sstep(-0.05, 0.25, -nv[2])) : mix(SKIN, HAIR, sstep(0.12, 0.35, nv[1] + Math.max(0, -nv[2]) * 0.75))));
  parts.push(up ? tube([{ c: [0, 0.2, 0], ru: 0.56, rv: 0.34 }, { c: [0, -2.9, 0.02], ru: 0.46, rv: 0.24 }], 3, PANTS, { capA: false, capB: false })
    : tube([{ c: [0, 0.24, 0], ru: 0.62, rv: 0.28 }, { c: [0, 0.26, 1.55], ru: 0.6, rv: 0.24 }], 3, PANTS, { capA: false, capB: false }));
  const g = mergeGeometries(parts)!; if (!up) g.setAttribute('iSit', new THREE.BufferAttribute(new Uint8Array(g.attributes.position.count).fill(1), 1)); cache.set(key, g); return g;
}
/** The figure for one pose and headwear. `far`: a long way off (above). `sleeves`: long sleeves or jackets (before the war). `lite`: phones. 'walk' is the
 *  standing figure with its limbs tagged for the walker shader. */
export function personGeometry(pose: Pose, head: Head, sleeves: boolean, lite: boolean, close = false, far = false): THREE.BufferGeometry {
  if (far) return farGeometry(pose, head, sleeves);
  const key = [pose, head, sleeves, lite, close].join('|'); const hit = cache.get(key); if (hit) return hit;
  const parts: THREE.BufferGeometry[] = [];
  const lean = pose === 'lean' ? 0.22 : 0.06; // forward shift of the shoulders, ft
  // hips and trousers seat
  parts.push(tube([{ c: [0, -0.02, -0.04], ru: 0.56, rv: 0.42 }, { c: [0, 0.42, -0.06], ru: 0.52, rv: 0.38 }], lite ? 4 : 6, PANTS, { capA: false }));
  // torso: waist, chest, shoulders, shoulder top
  const torso = [{ c: [0, 0.36, -0.06] as V3, ru: 0.5, rv: 0.36 }, { c: [0, 1.15, -0.04 + lean * 0.5] as V3, ru: 0.6, rv: 0.42 }, { c: [0, 1.68, -0.03 + lean] as V3, ru: 0.64, rv: 0.36 }, { c: [0, 1.92, -0.02 + lean] as V3, ru: 0.3, rv: 0.22 }];
  parts.push(tube(lite ? [torso[0], torso[2], torso[3]] : torso, close ? 14 : lite ? 4 : 6, SHIRT, { capA: false }));
  const headStart = parts.length;
  // head, set a little forward of the shoulders
  const hz = 0.05 + lean * 1.15, hy = 2.4 - (pose === 'lean' ? 0.06 : 0);
  const hairW = (nv: V3): W => {
    // hair over the crown and the back of the head, the face and ears bare
    const top = nv[1] + Math.max(0, -nv[2]) * 0.75;
    if (head === 'cap') return nv[1] > 0.3 ? HAT : mix(SKIN, HAIR, sstep(-0.05, 0.25, -nv[2] + nv[1] * 0.4));
    if (head === 'brim') return mix(SKIN, HAIR, sstep(0.25, 0.5, top));
    return mix(SKIN, HAIR, sstep(head === 'long' ? 0.0 : 0.12, head === 'long' ? 0.2 : 0.35, top));
  };
  parts.push(ellipsoid([0, hy, hz], [0.29, 0.37, 0.33], close ? 16 : lite ? 5 : 6, close ? 10 : lite ? 3 : 4, hairW));
  if (close) {
    parts.push(tube([{ c:[0,1.82,hz], ru:0.19,rv:0.18 }, { c:[0,hy-0.23,hz],ru:0.16,rv:0.16 }], 9, SKIN));
    for (const side of [-1,1]) {
      parts.push(ellipsoid([side*0.28,hy-0.035,hz],[0.05,0.095,0.05],6,4,()=>SKIN));
      parts.push(ellipsoid([side*0.108,hy+0.065,hz+0.299],[0.065,0.014,0.018],6,4,()=>HAIR));
      parts.push(ellipsoid([side*0.11,hy+0.01,hz+0.306],[0.037,0.017,0.012],6,4,()=>HAIR));
    }
    parts.push(ellipsoid([0,hy-0.153,hz+0.299],[0.075,0.013,0.009],8,4,()=>mix(SKIN,HAIR,0.62)));
    parts.push(ellipsoid([0,hy-0.04,hz+0.322],[0.048,0.082,0.057],8,5,()=>SKIN));
    if (head === 'cap') {
      parts.push(tube([{c:[0,hy+0.09,hz],ru:0.315,rv:0.36},{c:[0,hy+0.27,hz],ru:0.28,rv:0.31},{c:[0,hy+0.38,hz],ru:0.15,rv:0.16}],14,HAT));
      parts.push(ellipsoid([0,hy+0.39,hz],[0.045,0.03,0.045],6,4,()=>HAT));
    }
  }
  if (close && head === 'long') {
    parts.push(tube([
      {c:[0,hy-0.78,hz-0.31], ru:0.33,rv:0.12},
      {c:[0,hy-0.3,hz-0.21], ru:0.34,rv:0.22},
      {c:[0,hy+0.1,hz-0.13], ru:0.305,rv:0.24},
      {c:[0,hy+0.28,hz-0.09], ru:0.22,rv:0.18},
    ],12,HAIR));
  } else if (head === 'long') parts.push(tube([{ c: [0, hy + 0.05, hz - 0.18], ru: 0.3, rv: 0.12 }, { c: [0, hy - 0.8, hz - 0.26], ru: 0.3, rv: 0.08 }], 4, HAIR, { up: [0, 0, 1] }));
  if (head === 'cap') { // peaked cap: the bill, both faces
    const y = hy + 0.12, z0 = hz + 0.22, b = new THREE.BufferGeometry();
    const p = [-0.24, y, z0, 0.24, y, z0, 0.2, y - 0.06, z0 + 0.34, -0.2, y - 0.06, z0 + 0.34];
    b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setIndex([0, 2, 1, 0, 3, 2, 0, 1, 2, 0, 2, 3]);
    b.setAttribute('cw', new THREE.Float32BufferAttribute(Array(4).fill([0, 0, 1, 0]).flat(), 4)); b.setAttribute('cw2', new THREE.Float32BufferAttribute([0, 0, 0, 0], 1)); b.computeVertexNormals(); parts.push(b);
  }
  if (head === 'brim') { // felt hat or straw boater: a crown and a brim all round
    parts.push(tube([{ c: [0, hy + 0.12, hz], ru: 0.31, rv: 0.34 }, { c: [0, hy + 0.42, hz], ru: 0.28, rv: 0.31 }], close ? 14 : lite ? 6 : 8, HAT, { capA: false, dome: 0.12 })); // flat on top: a full dome here made every hat a cone
    parts.push(tube([{ c: [0, hy + 0.1, hz], ru: 0.56, rv: 0.6 }, { c: [0, hy + 0.15, hz], ru: 0.56, rv: 0.6 }], close ? 18 : lite ? 7 : 10, HAT, { dome: 0 }));
  }
  const headEnd = parts.length;
  // arms: shoulder, elbow, wrist
  const fore: W = sleeves ? SHIRT : SKIN, walk = pose === 'walk';
  for (const sx of [-1, 1]) {
    const sh: V3 = [sx * 0.6, 1.62, -0.02 + lean], armFrom = parts.length;
    let el: V3 = [sx * 0.66, 0.92, 0.24 + lean * 0.6], wr: V3 = [sx * 0.3, 0.7, 0.98];
    if (pose === 'drink' && sx === 1) { el = [0.68, 0.98, 0.32]; wr = [0.42, 1.72, 0.52 + lean]; }
    if (pose === 'crossed') { el = [sx * 0.64, 0.98, 0.28 + lean * 0.6]; wr = [-sx * 0.34, 1.12, 0.5 + lean * 0.6]; }
    if (pose === 'lean') { el = [sx * 0.62, 0.42, 0.88]; wr = [sx * 0.2, 0.62, 1.18]; }
    if (pose === 'stand' || walk || (pose === 'standDrink' && sx === -1)) { el = [sx * 0.7, 0.62, 0.04]; wr = [sx * 0.66, -0.2, 0.14]; } // arms at the sides
    if (pose === 'standDrink' && sx === 1) { el = [0.7, 0.66, 0.16]; wr = [0.44, 1.3, 0.52]; } // a cup or a hot dog in hand
    if (close) {
      parts.push(ellipsoid(sh,[0.18,0.178,0.18],8,5,()=>SHIRT));
      parts.push(ellipsoid(el,[0.139,0.14,0.14],8,5,()=>fore));
    }
    if (lite) { parts.push(tube([{ c: sh, ru: 0.17, rv: 0.17 }, { c: el, ru: 0.14, rv: 0.14 }, { c: wr, ru: 0.1, rv: 0.1 }], 3, (p: V3) => p[1] < el[1] + 0.05 && !sleeves && (p[2] > el[2] - 0.05) ? SKIN : SHIRT, { capA: false })); if (walk) limb(parts[parts.length - 1], 2 * sx, sh[1]); continue; }
    parts.push(tube([{ c: sh, ru: 0.17, rv: 0.17 }, { c: el, ru: 0.14, rv: 0.14 }], close ? 9 : 4, SHIRT, { capA: false }));
    parts.push(tube([{ c: el, ru: 0.13, rv: 0.13 }, { c: wr, ru: 0.11, rv: 0.11 }], close ? 8 : 3, fore, { capA: false }));
    if (close) parts.push(ellipsoid(wr,[0.11,0.15,0.115],7,5,()=>SKIN));
    if ((pose === 'drink' || pose === 'standDrink') && sx === 1) parts.push(tube([{ c: [wr[0], wr[1] - 0.1, wr[2] + 0.05], ru: 0.11, rv: 0.11 }, { c: [wr[0], wr[1] + 0.3, wr[2] + 0.05], ru: 0.13, rv: 0.13 }], 5, SHIRT));
    if (walk) for (let i = armFrom; i < parts.length; i++) limb(parts[i], 2 * sx, sh[1]);
  }
  // legs: seated, thigh forward over the seat and shin down to the floor; standing, straight down 2.9 ft to the floor
  const standing = pose === 'stand' || pose === 'standDrink' || walk;
  for (const sx of [-1, 1]) {
    const legFrom = parts.length;
    const hip: V3 = [sx * 0.27, 0.22, 0.05], knee: V3 = standing ? [sx * 0.28, -1.3, 0.1] : [sx * 0.31, 0.3, 1.42], ankle: V3 = standing ? [sx * 0.29, -2.8, 0.02] : [sx * 0.33, -1.15, 1.5];
    parts.push(tube([{ c: hip, ru: 0.26, rv: 0.24 }, { c: knee, ru: 0.2, rv: 0.19 }], close ? 8 : lite ? 3 : 4, PANTS, { capA: false }));
    if (standing || close) parts.push(ellipsoid([sx * 0.29, standing ? -2.81 : -1.17, ankle[2]+0.18], [0.175,0.14,0.38],8,4,()=>PANTS));
    if (!lite || standing) parts.push(tube([{ c: knee, ru: 0.17, rv: 0.17 }, { c: ankle, ru: 0.13, rv: 0.13 }], close ? 8 : 3, PANTS, { capA: false }));
    if (walk) for (let i = legFrom; i < parts.length; i++) limb(parts[i], sx, hip[1]);
  }
  if (close) {
    // Tag torso, head pivot and sleeves for the close crowd shader.
    parts.forEach((part, i) => {
      const weight = part.attributes.cw;
      const tag = new Float32Array(weight.count * 2);
      for (let j = 0; j < weight.count; j++) {
        tag[2*j] = i === 1 ? 1 : i >= headStart && i < headEnd ? 2
          : i >= headEnd && weight.getX(j) === 1 ? 3 : 0;
        tag[2*j+1] = hz;
      }
      part.setAttribute('uv', new THREE.BufferAttribute(tag, 2));
    });
  }
  if (walk) for (const p of parts) if (!p.attributes.limb) limb(p, 0, 0);
  const g = mergeGeometries(parts, false)!; if (!standing) g.setAttribute('iSit', new THREE.BufferAttribute(new Uint8Array(g.attributes.position.count).fill(1), 1)); // seated: gets up at a cheer (seating.ts CROWD_MOTION)
  cache.set(key, g); return g;
}
