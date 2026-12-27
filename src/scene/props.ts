import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { P2, hash } from './geom';
import { registerCache } from './cache';
import { painted } from './canvas';

/** Accumulates quads, polygons and whole geometries into one buffer with position, uv and vertex colour. */
export class GB {
  pos: number[] = []; uv: number[] = []; col: number[] = []; idx: number[] = [];
  get empty() { return this.idx.length === 0; }
  /** Four corners in order a, b (bottom), c, d (top): two triangles a-b-c and b-d-c. */
  quad(a: number[], b: number[], c: number[], d: number[], uv: number[], k: THREE.Color) {
    const n = this.pos.length / 3; this.pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2]);
    this.uv.push(uv[0], uv[1], uv[2], uv[1], uv[0], uv[3], uv[2], uv[3]);
    for (let i = 0; i < 4; i++) this.col.push(k.r, k.g, k.b);
    this.idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
  }
  /** Vertical wall from field point a to b; faces right of the direction of travel (outward for a counter-clockwise footprint). */
  wall(a: P2, b: P2, y0: number, y1: number, u0: number, u1: number, v0: number, v1: number, k: THREE.Color) {
    this.quad([a[0], y0, -a[1]], [b[0], y0, -b[1]], [a[0], y1, -a[1]], [b[0], y1, -b[1]], [u0, v0, u1, v1], k);
  }
  /** Flat polygon facing up, planar UVs from `uvOf`. */
  poly(p: P2[], y: number, k: THREE.Color, uvOf: (q: P2) => P2) {
    const n = this.pos.length / 3; const tris = THREE.ShapeUtils.triangulateShape(p.map(q => new THREE.Vector2(q[0], q[1])), []);
    for (const q of p) { this.pos.push(q[0], y, -q[1]); const t = uvOf(q); this.uv.push(t[0], t[1]); this.col.push(k.r, k.g, k.b); }
    for (const t of tris) this.idx.push(n + t[0], n + t[1], n + t[2]);
  }
  /** Any triangle list given as field-space corner triples [u, y, v]. */
  tri(a: number[], b: number[], c: number[], k: THREE.Color, uv: number[] = [0, 0, 1, 0, 0.5, 1]) {
    const n = this.pos.length / 3; this.pos.push(a[0], a[1], -a[2], b[0], b[1], -b[2], c[0], c[1], -c[2]); this.uv.push(...uv);
    for (let i = 0; i < 3; i++) this.col.push(k.r, k.g, k.b); this.idx.push(n, n + 1, n + 2);
  }
  add(g: THREE.BufferGeometry, k?: THREE.Color) {
    const n = this.pos.length / 3, p = g.attributes.position, u = g.attributes.uv, c = g.attributes.color;
    for (let i = 0; i < p.count; i++) {
      this.pos.push(p.getX(i), p.getY(i), p.getZ(i)); this.uv.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0);
      if (k) this.col.push(k.r, k.g, k.b); else if (c) this.col.push(c.getX(i), c.getY(i), c.getZ(i)); else this.col.push(1, 1, 1);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.idx.push(n + g.index.getX(i)); else for (let i = 0; i < p.count; i++) this.idx.push(n + i);
  }
  /** Box centred at field (u, v), sitting on y0, long axis w turned by `ang` (radians, in the field plane). */
  box(u: number, v: number, y0: number, w: number, h: number, d: number, ang: number, k: THREE.Color, uvs?: BoxUV) {
    const g = new THREE.BoxGeometry(w, h, d); if (uvs) boxUV(g, uvs); g.rotateY(ang); g.translate(u, y0 + h / 2, -v); this.add(g, k);
  }
  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3)); g.setIndex(this.idx); g.computeVertexNormals();
    return g;
  }
}

export interface BoxUV { side: readonly number[]; end: readonly number[]; roof: readonly number[]; under?: readonly number[] }
/** Remap a BoxGeometry's faces into regions of one texture: long sides (±z), ends (±x), top and bottom. */
export function boxUV(g: THREE.BoxGeometry, m: BoxUV) {
  const uv = g.attributes.uv as THREE.BufferAttribute; const faces = [m.end, m.end, m.roof, m.under ?? m.roof, m.side, m.side];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i, r = faces[f]; uv.setXY(k, r[0] + uv.getX(k) * (r[2] - r[0]), r[1] + uv.getY(k) * (r[3] - r[1])); }
}

const C = (hex: number) => new THREE.Color(hex);
const paint = (g: THREE.BufferGeometry, k: THREE.Color, shade?: (y: number) => number) => {
  const n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const s = shade ? shade(g.attributes.position.getY(i)) : 1; a[i * 3] = k.r * s; a[i * 3 + 1] = k.g * s; a[i * 3 + 2] = k.b * s; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
};
function fuse(parts: THREE.BufferGeometry[]): THREE.BufferGeometry { const b = new GB(); for (const p of parts) b.add(p); const g = b.build(); g.deleteAttribute('uv'); return g; }

const protos = registerCache(new Map<string, THREE.BufferGeometry>());
const proto = (key: string, make: () => THREE.BufferGeometry) => { let g = protos.get(key); if (!g) { g = make(); protos.set(key, g); } return g; };

/** A street tree in two parts, bark and leaves, about 34 ft tall at scale 1 (trunk base at the origin). The limbs branch three
 *  times; leaf clusters (crossed cards with a cut-out leaf texture) sit at the ends of the last limbs and along the ones before.
 *  `vase` gives the American elm: a short trunk that splits into steep limbs arching out into a high, wide crown with drooping
 *  edges, `round` the rounder crown of the lindens, honey locusts and maples planted since, `column` the narrow upright tree
 *  in leaf almost to the ground that stands in the brick beds on Gallagher Way (2018, 2024 photographs; planting.ts). */
export type TreeKind = 'round' | 'elm' | 'column';
function treeParts(form: TreeKind): { wood: THREE.BufferGeometry; leaves: THREE.BufferGeometry } {
  const vase = form === 'elm', column = form === 'column', key = 'tree5' + form, hit = protos.get(key);
  if (hit) return { wood: hit, leaves: protos.get(key + 'L')! };
  let sd = vase ? 1234567 : 7654321; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const V = THREE.Vector3, bark = C(0x463a30), wp: number[] = [], wc: number[] = [], wi: number[] = [];
  const tips: { p: THREE.Vector3; s: number; d: THREE.Vector3 }[] = [];
  /** A tapered tube from a to b. */
  const tube = (a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number, n: number) => {
    const ax = b.clone().sub(a).normalize(), ref = Math.abs(ax.y) > 0.9 ? new V(1, 0, 0) : new V(0, 1, 0);
    const e1 = new V().crossVectors(ax, ref).normalize(), e2 = new V().crossVectors(ax, e1), base = wp.length / 3;
    for (const [c, rr, sh] of [[a, ra, 0.75], [b, rb, 0.95]] as [THREE.Vector3, number, number][]) for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2, q = c.clone().addScaledVector(e1, Math.cos(t) * rr).addScaledVector(e2, Math.sin(t) * rr);
      wp.push(q.x, q.y, q.z); const k = sh * (0.85 + 0.15 * Math.cos(t)); wc.push(bark.r * k, bark.g * k, bark.b * k);
    }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; wi.push(base + i, base + j, base + n + j, base + i, base + n + j, base + n + i); }
  };
  /** Turn a direction away from itself by `tilt`, round it by `az`. */
  const turn = (d: THREE.Vector3, tilt: number, az: number) => {
    const ref = Math.abs(d.y) > 0.9 ? new V(1, 0, 0) : new V(0, 1, 0), e1 = new V().crossVectors(d, ref).normalize(), e2 = new V().crossVectors(d, e1);
    return d.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(e1, Math.sin(tilt) * Math.cos(az)).addScaledVector(e2, Math.sin(tilt) * Math.sin(az)).normalize();
  };
  // shape of each order of limb: [children, tilt from the parent, length, radius at the base, sides]
  const plan = vase
    ? [[5, 0.42, 15, 0.62, 5], [3, 0.5, 10.5, 0.36, 4], [3, 0.62, 7, 0.2, 3]]
    : [[3, 0.72, 10, 0.5, 5], [3, 0.6, 8.5, 0.3, 4], [3, 0.62, 6, 0.17, 3]];
  const grow = (p: THREE.Vector3, d: THREE.Vector3, order: number) => {
    const [nk, tilt, len, rad, sides] = plan[order], az0 = r() * Math.PI * 2;
    for (let i = 0; i < nk; i++) {
      let dir = turn(d, tilt * (0.75 + 0.5 * r()), az0 + (i / nk) * Math.PI * 2 + (r() - 0.5) * 0.9);
      if (dir.y < 0.15) dir = dir.setY(0.15).normalize();
      const L = len * (0.8 + 0.4 * r());
      // each limb in two pieces, bending outward and (for the elm's outer twigs) down
      const mid = p.clone().addScaledVector(dir, L * 0.5), out = new V(dir.x, 0, dir.z).normalize();
      const d2 = dir.clone().addScaledVector(out, 0.35).add(new V(0, vase && order === 2 ? -0.35 : order === 2 ? -0.1 : 0, 0)).normalize();
      const end = mid.clone().addScaledVector(d2, L * 0.5);
      tube(p, mid, rad, rad * 0.8, sides); tube(mid, end, rad * 0.8, rad * 0.55, sides);
      if (order < plan.length - 1) { grow(end, d2, order + 1); if (order > 0) tips.push({ p: mid, s: 0.8, d: d2 }); }
      else { tips.push({ p: end, s: 1, d: d2 }); tips.push({ p: mid.clone().lerp(end, 0.3), s: 0.85, d: d2 }); }
    }
  };
  if (column) {
    // one straight leader, 34 ft at scale 1, with short steep limbs all the way up it
    tube(new V(0, -0.5, 0), new V(0.1, 16, 0.1), 0.5, 0.34, 6); tube(new V(0.1, 16, 0.1), new V(0, 31, 0), 0.34, 0.08, 5);
    for (let y = 3; y < 31; y += 1.9) { const t = (y - 3) / 28, wide = 5.6 * Math.min(1, 0.5 + t * 2.6) * Math.pow(1 - t, 0.62) + 0.5, az0 = r() * 6.3;
      for (let i = 0; i < 5; i++) { const az = az0 + i * 1.257 + (r() - 0.5) * 0.7, R = wide * (0.72 + 0.4 * r()), a = new V(0, y, 0), d = new V(Math.cos(az), 1.1 + r() * 0.5, Math.sin(az)).normalize(), b = new V(Math.cos(az) * R, y + R * (0.7 + 0.4 * r()), Math.sin(az) * R); tube(a, b, 0.12, 0.05, 3); tips.push({ p: b, s: 0.46 + 0.16 * r(), d }); if (i % 2) tips.push({ p: a.clone().lerp(b, 0.45), s: 0.5, d }); } }
  } else {
  const trunkH = vase ? 11 : 8, top = new V(0.4, trunkH, -0.2);
  tube(new V(0, -0.5, 0), new V(0.15, trunkH * 0.5, -0.05), vase ? 1.25 : 0.85, vase ? 0.95 : 0.65, 7);
  tube(new V(0.15, trunkH * 0.5, -0.05), top, vase ? 0.95 : 0.65, vase ? 0.8 : 0.55, 7);
  grow(top, new V(0.04, 1, -0.02).normalize(), 0);
  }
  const wood = new THREE.BufferGeometry();
  wood.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wood.setAttribute('color', new THREE.Float32BufferAttribute(wc, 3)); wood.setIndex(wi); wood.computeVertexNormals();
  // leaves: three crossed cards per cluster; normals point out from the middle of the crown so the whole crown shades as one
  // mass, and the colour darkens toward the inside and the underside
  const box = new THREE.Box3(); for (const t of tips) box.expandByPoint(t.p);
  const cen = box.getCenter(new V()), R = box.getSize(new V()).multiplyScalar(0.5);
  const lp: number[] = [], ln: number[] = [], lu: number[] = [], lc: number[] = [], li: number[] = [];
  for (const t of tips) {
    const warm = r() * 2 - 1, cs = (vase ? 4.6 : 4.4) * t.s * (0.8 + 0.4 * r()), c = t.p.clone().addScaledVector(t.d, cs * 0.35);
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6.3, r() * 6.3, r() * 6.3));
    const axes = [new V(1, 0, 0), new V(0, 1, 0), new V(0, 0, 1)].map(a => a.applyQuaternion(q));
    for (let k = 0; k < 3; k++) {
      const a = axes[k], b = axes[(k + 1) % 3], base = lp.length / 3, u0 = r() < 0.5 ? 0 : 1;
      for (const [sa, sb] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const v = c.clone().addScaledVector(a, sa * cs).addScaledVector(b, sb * cs); lp.push(v.x, v.y, v.z);
        const rel = new V((v.x - cen.x) / R.x, (v.y - cen.y) / Math.max(R.y, 1) + 0.35, (v.z - cen.z) / R.z), n = rel.clone().normalize(); ln.push(n.x, n.y, n.z);
        lu.push(sa > 0 ? 1 - u0 : u0, sb > 0 ? 1 : 0);
        const reach = Math.min(1, rel.length() * 0.9), k2 = (0.5 + 0.5 * reach) * (0.78 + 0.22 * Math.max(-1, Math.min(1, rel.y))) * (0.9 + 0.2 * r());
        { const w = warm * reach; lc.push(k2 * (1 + 0.16 * w), k2 * (1 + 0.04 * w), k2 * (1 - 0.12 * w)); }
      }
      li.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }
  const leaves = new THREE.BufferGeometry();
  leaves.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); leaves.setAttribute('normal', new THREE.Float32BufferAttribute(ln, 3));
  leaves.setAttribute('uv', new THREE.Float32BufferAttribute(lu, 2)); leaves.setAttribute('color', new THREE.Float32BufferAttribute(lc, 3)); leaves.setIndex(li);
  protos.set(key, wood); protos.set(key + 'L', leaves);
  return { wood, leaves };
}
let leafTexV: THREE.CanvasTexture | null = null;
/** A spray of leaves on a clear ground: twigs reaching out from the middle, each with its leaves, about nine feet across, so
 *  that a leaf comes out near its real size. Ragged at the edge and open enough to see sky through. */
function leafTex(): THREE.CanvasTexture {
  if (leafTexV) return leafTexV;
  const S = 512, t = painted(S, S, x => {
  let sd = 99; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const leaf = (px: number, py: number, rot: number, L: number, l: number) => {
    x.fillStyle = `hsl(${78 + r() * 28},${34 + r() * 22}%,${l}%)`;
    const c = Math.cos(rot), s = Math.sin(rot), w = L * (0.34 + r() * 0.2); // narrower where it is seen edge on
    x.beginPath(); x.moveTo(px - c * L, py - s * L); x.quadraticCurveTo(px - s * w, py + c * w, px + c * L, py + s * L); x.quadraticCurveTo(px + s * w, py - c * w, px - c * L, py - s * L); x.fill();
  };
  // shaded leaves behind, sunlit ones in front
  for (let pass = 0; pass < 3; pass++) for (let i = 0; i < 46; i++) {
    const a0 = r() * Math.PI * 2, reach = S * (0.26 + 0.22 * Math.sqrt(r())), bend = (r() - 0.5) * 0.9; let px = S / 2 + (r() - 0.5) * S * 0.22, py = S / 2 + (r() - 0.5) * S * 0.22;
    const n = 20; x.strokeStyle = 'rgba(62,50,34,0.9)'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(px, py);
    const at: [number, number, number][] = []; for (let k = 0; k < n; k++) { const a = a0 + bend * k / n; px += Math.cos(a) * reach / n; py += Math.sin(a) * reach / n; if (Math.hypot(px - S / 2, py - S / 2) > S * 0.485) break; at.push([px, py, a]); x.lineTo(px, py); }
    if (pass < 2) x.stroke();
    for (const [qx, qy, a] of at) for (const side of [-1, 1]) { if (r() < 0.12) continue; const L = 5.5 + r() * 5, rot = a + side * (0.6 + r() * 0.7), l = 15 + pass * 7 + r() * 13; leaf(qx + Math.cos(rot) * L, qy + Math.sin(rot) * L, rot, L, l); }
  }
  }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (leafTexV = t);
}
let treeMatsV: { bark: THREE.MeshStandardMaterial; leaf: THREE.MeshStandardMaterial; depth: THREE.MeshDepthMaterial } | null = null;
function treeMats() {
  if (treeMatsV) return treeMatsV;
  const bark = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
  const leaf = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, map: leafTex(), alphaTest: 0.42, alphaToCoverage: true, side: THREE.DoubleSide });
  leaf.defines = { ...leaf.defines, LEAFY: '' }; // the lamps after dark (light.ts)
  // keep the crown's own normals on both faces of a card
  leaf.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', '')
      // each card tips the crown's normal a little its own way, so that leaves catch the light one by one
      + '\n{ vec3 card = normalize( cross( dFdx( vViewPosition ), dFdy( vViewPosition ) ) ); normal = normalize( normal + card * ( dot( card, normal ) < 0.0 ? -0.55 : 0.55 ) ); }')
      // far off, where the leaves run together in the smaller copies of the map, keep the crown as full as it is close to
      .replace('#include <map_fragment>', `#include <map_fragment>
        { vec2 tx = vMapUv * 512.0, ax = dFdx( tx ), ay = dFdy( tx ); diffuseColor.rgb *= vec3( 1.36, 1.40, 1.22 ); diffuseColor.a *= 1.0 + 0.32 * max( 0.0, 0.5 * log2( max( dot( ax, ax ), dot( ay, ay ) ) ) ); }`)
      // light through the leaves: seen from the shaded side, a crown glows yellow-green with the sun behind it
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
        { vec3 sd = directionalLights[ 0 ].direction; float thru = pow( max( dot( - normalize( vViewPosition ), sd ), 0.0 ), 3.0 ) * 0.8 + 0.22 * max( 0.35 - dot( normal, sd ), 0.0 );
          reflectedLight.directDiffuse += directionalLights[ 0 ].color * diffuseColor.rgb * vec3( 1.05, 1.0, 0.42 ) * thru * 0.42 * vColor.r; }
        #endif`); };
  leaf.customProgramCacheKey = () => 'leaf-v6';
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: leafTex(), alphaTest: 0.42, side: THREE.DoubleSide });
  return (treeMatsV = { bark, leaf, depth });
}
/** Instanced street trees: bark and leaves, the leaves casting dappled shadows. */
export function treeMeshes(form: TreeKind, places: Place[], feature: string): THREE.InstancedMesh[] {
  const p = treeParts(form), m = treeMats(), out: THREE.InstancedMesh[] = [], N = places.length > 30 ? 5 : 1, by: Place[][] = Array.from({ length: N }, () => []);
  // in sectors round the park, so that those behind the viewer are left out: all together they are some 370,000 triangles
  for (const q of places) by[Math.min(N - 1, Math.floor((Math.atan2(q.v - 150, q.u - 150) / (2 * Math.PI) + 0.5) * N))].push(q);
  for (const at of by) {
    const w = instances(p.wood, m.bark, at, feature), l = instances(p.leaves, m.leaf, at, feature); if (!w || !l) continue;
    l.customDepthMaterial = m.depth; for (const o of [w, l]) { o.computeBoundingSphere(); o.boundingSphere!.radius += 3; /* they sway */ o.frustumCulled = true; out.push(o); }
  }
  return out;
}

const cyl = (r0: number, r1: number, h: number, y: number, k: THREE.Color, seg = 10) => { const g = new THREE.CylinderGeometry(r0, r1, h, seg, 1, true); g.translate(0, y + h / 2, 0); return paint(g, k); };
const bx = (w: number, h: number, d: number, x: number, y: number, z: number, k: THREE.Color) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return paint(g, k); };

export type LampKind = 'post' | 'cobra' | 'acorn' | 'davitG' | 'davitB' | 'davitN' | 'scroll';
/** Where the light of each kind of lamp sits, in the lamp's own frame (x toward the roadway). */
export const LAMP_HEAD: Record<LampKind, [number, number]> = { post: [0, 13.9], acorn: [0, 13.9], cobra: [8.6, 29.3], davitG: [8.4, 28.7], davitB: [8.4, 28.7], davitN: [8.4, 28.7], scroll: [4.3, 22.4] };
/** Street lamps. The arm or lantern reaches toward +x (the roadway). */
export function lampGeo(kind: LampKind): THREE.BufferGeometry {
  return proto('lamp' + kind, () => {
    if (kind === 'davitG' || kind === 'davitB' || kind === 'davitN') {
      // Clark and Addison from 2007: a tall davit pole, its arm curving out to a cobra head, a white acorn lantern lower on the pole
      // and a pair of banners on brackets across it. Green with purple banners in 2007-10 (research/img/p2/clark/957976020.jpg,
      // 957978570.jpg, research/img/p2/flickr/4515963344.jpg); black with red banners in 2016 (research/img/p2/flickr/
      // 23967798635.jpg); black and bare between the scroll-arm lamps in 2018 (research/img/p2/clark/42488124325.jpg).
      // The banners' words are not drawn.
      const k = C(kind === 'davitG' ? 0x2f5a40 : 0x17191b), g: THREE.BufferGeometry[] = [cyl(0.28, 0.42, 27, 0, k), cyl(0.62, 0.72, 2.6, 0, k)];
      const a1 = bx(4.2, 0.3, 0.3, 2.1, 0, 0, k); a1.rotateZ(0.42); a1.translate(0, 27.4, 0); g.push(a1); // rises to (3.8, 29.1)
      g.push(bx(4.6, 0.3, 0.3, 5.9, 29.1, 0, k), bx(2.6, 0.5, 1.1, 8.3, 29.1, 0, k), bx(1.8, 0.12, 0.8, 8.4, 28.8, 0, C(0xf2efdc)));
      if (kind !== 'davitN') {
        g.push(bx(1.7, 0.2, 0.2, -0.85, 13.2, 0, k)); const gl = new THREE.SphereGeometry(0.7, 14, 8); gl.scale(1, 1.35, 1); gl.translate(-1.7, 14.2, 0); g.push(paint(gl, C(0xf4eed8)), bx(1.3, 0.3, 1.3, -1.7, 15.2, 0, k));
        const bn = C(kind === 'davitG' ? 0x3d3a78 : 0xb3242a);
        g.push(bx(4.6, 0.12, 0.12, 0, 22.6, 0, k), bx(4.6, 0.12, 0.12, 0, 16.8, 0, k), bx(1.8, 5.6, 0.06, -1.35, 19.7, 0, bn), bx(1.8, 5.6, 0.06, 1.35, 19.7, 0, bn));
      }
      return fuse(g);
    }
    if (kind === 'scroll') {
      // Clark and Addison in 2018: a black post with a scroll arm and a hanging acorn lantern, a pair of blue banners across it
      // (research/img/p2/clark/42675599654.jpg, 42488124325.jpg); the banners' words are not drawn
      // a tall post with a finial; the lantern hangs at about 22 ft, well above the 12-14 ft signal heads (42488124325)
      const k = C(0x17191b), bn = C(0x1f3c8c), g: THREE.BufferGeometry[] = [cyl(0.2, 0.34, 24.5, 0, k), cyl(0.55, 0.65, 2.4, 0, k), cyl(0.02, 0.18, 1.6, 24.5, k), bx(4.4, 0.18, 0.18, 2.2, 24, 0, k)];
      const curl = new THREE.TorusGeometry(0.9, 0.07, 6, 16, Math.PI * 1.5); curl.translate(1.3, 23, 0); g.push(paint(curl, k));
      const gl = new THREE.SphereGeometry(0.6, 14, 8); gl.scale(1, 1.3, 1); gl.translate(4.3, 22.4, 0); g.push(paint(gl, C(0xf4eed8)), bx(1.1, 0.35, 1.1, 4.3, 23.3, 0, k), bx(0.12, 0.6, 0.12, 4.3, 23.7, 0, k));
      g.push(bx(4.2, 0.1, 0.1, 0, 14.6, 0, k), bx(4.2, 0.1, 0.1, 0, 9.6, 0, k), bx(1.6, 4.9, 0.06, -1.25, 12.1, 0, bn), bx(1.6, 4.9, 0.06, 1.25, 12.1, 0, bn));
      return fuse(g);
    }
    if (kind === 'cobra') {
      // the arm leaves the top of the pole and bends out over the street (2006, 2017 photographs research/img/p2/outfield/
      // ov_169955121.jpg, ov_34097114982.jpg); until 26 Dec 2026 it hung a foot clear of the pole
      const k = C(0x8d9396), a1 = bx(5.4, 0.3, 0.3, 2.6, 0, 0, k), a2 = bx(3.2, 0.28, 0.28, 1.5, 0, 0, k); a1.rotateZ(0.32); a1.translate(0, 27.8, 0); a2.rotateZ(0.08); a2.translate(4.95, 29.45, 0);
      return fuse([cyl(0.28, 0.42, 28, 0, k), a1, a2, bx(2.6, 0.45, 1.0, 8.6, 29.72, 0, C(0x9ea4a6)), bx(1.8, 0.12, 0.8, 8.7, 29.46, 0, C(0xf2efdc)), cyl(0.6, 0.7, 2.4, 0, C(0x6e7477))]);
    }
    const k = kind === 'post' ? C(0x1f2a24) : C(0x17191b), g: THREE.BufferGeometry[] = [cyl(0.22, 0.34, 12.5, 0, k), cyl(0.5, 0.62, 2.2, 0, k), cyl(0.42, 0.22, 0.6, 12.5, k)];
    const globe = new THREE.SphereGeometry(kind === 'post' ? 0.95 : 0.8, 16, 10); globe.scale(1, kind === 'post' ? 1 : 1.35, 1); globe.translate(0, 13.9, 0); g.push(paint(globe, C(0xf4eed8)));
    if (kind === 'acorn') g.push(cyl(0.1, 0.7, 0.5, 14.9, k));
    return fuse(g);
  });
}
/** Wooden line pole with two cross-arms; `span` arms reach along ±z. */
export function poleGeo(kind: 'utility' | 'trolley'): THREE.BufferGeometry {
  return proto('pole' + kind, () => {
    // a plain pole at the kerb carrying a span wire across the street (1935 photograph research/img/p2/flickr/33922350116.jpg)
    if (kind === 'trolley') { const k = C(0x2b2f2c); return fuse([cyl(0.22, 0.4, 24, 0, k), cyl(0.3, 0.3, 0.6, 21.6, k)]); }
    const k = C(0x4a3b2c);
    return fuse([cyl(0.36, 0.55, 34, 0, k, 5), bx(0.35, 0.4, 8, 0, 31.5, 0, C(0x3f3226)), bx(0.35, 0.4, 6.4, 0, 28.8, 0, C(0x3f3226)), cyl(0.9, 0.9, 2.6, 23.5, C(0x5d6466), 6).translate(0.9, 0, 0)]);
  });
}

/** A horse and coal wagon, about 20 ft long, nose toward +x. */
export function wagonGeo(): THREE.BufferGeometry {
  return proto('wagon', () => {
    const wood = C(0x4a3626), dark = C(0x191817), horse = C(0x3a2a1e), g: THREE.BufferGeometry[] = [];
    g.push(bx(9, 2.6, 4.6, -4, 4.4, 0, wood), bx(8.4, 0.5, 4, -4, 5.9, 0, dark), bx(1.4, 1.2, 4, 0.8, 5.2, 0, wood));
    for (const x of [-6.6, -1.2]) { const w = new THREE.CylinderGeometry(x < -4 ? 2.3 : 1.8, x < -4 ? 2.3 : 1.8, 5.4, 8, 1); w.rotateX(Math.PI / 2); w.translate(x, x < -4 ? 2.3 : 1.8, 0); g.push(paint(w, C(0x2a211a))); }
    g.push(bx(6.2, 2.4, 1.9, 6.4, 4.5, 0, horse), bx(1.3, 2.6, 1.2, 9.6, 5.9, 0, horse).rotateZ(0), bx(2.2, 1.1, 1, 10.7, 6.9, 0, horse));
    for (const x of [4, 8.8]) for (const z of [-0.6, 0.6]) g.push(bx(0.5, 3.4, 0.5, x, 1.7, z, horse));
    g.push(bx(5, 0.2, 0.2, 2.6, 3.6, 1.2, wood), bx(5, 0.2, 0.2, 2.6, 3.6, -1.2, wood));
    return fuse(g);
  });
}

export interface Place { u: number; v: number; ang: number; s?: number; sy?: number; y?: number; color?: number }
/** Instanced copies of a prototype. They cast shadows but are skipped by picking and by the walk-mode ground probe. */
export function instances(geo: THREE.BufferGeometry, material: THREE.Material, places: Place[], feature: string, cast = true): THREE.InstancedMesh | null {
  if (!places.length) return null;
  const m = new THREE.InstancedMesh(geo, material, places.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), k = new THREE.Color();
  places.forEach((p, i) => {
    q.setFromAxisAngle(up, p.ang); M.compose(new THREE.Vector3(p.u, p.y ?? 0, -p.v), q, new THREE.Vector3(p.s ?? 1, p.sy ?? p.s ?? 1, p.s ?? 1)); m.setMatrixAt(i, M);
    if (p.color !== undefined) m.setColorAt(i, k.setHex(p.color));
  });
  m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  m.userData.feature = feature; m.castShadow = cast; m.receiveShadow = true; m.raycast = () => {}; m.frustumCulled = false;
  return m;
}
