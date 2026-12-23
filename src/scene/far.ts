import * as THREE from 'three';
import { hash } from './geom';
import { NEAR } from './context';
import { DAY } from './daylight';
import { EXPOSURE, TO_SCENE } from './light';
import { TOWERS } from '../data/towers';

// The city beyond the modelled blocks, out to the haze: the land with its street grid, Lincoln Park and the lake; the
// two- and three-flats, courtyard buildings, shops and garages of Lake View block by block, with their trees; the 'L'
// embankment; the towers along the lake; and the downtown skyline five miles to the south-south-east.
// The low city is not modelled building by building. It follows the street grid (Sheffield, Addison and the 323.5 ft by
// 656 ft blocks round the park) and the Lake View building stock (25 ft lots, brick two- and three-flats, frame cottages,
// courtyard apartments of the 1910s and '20s, shops along the arterials). The high-rises are real: footprints and heights
// from OpenStreetMap, dates and colours from documents and photographs (src/data/towers.ts, research/catalog/towers.md).
// Everything here uses its own shader: the renderer's model-edge clipping does not apply to a ShaderMaterial, and the
// far city must not be cut away there.

const LITE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const GE = [0.9964, -0.0842], GN = [0.0842, 0.9964];
/** Grid feet (east, north of home plate) to a three.js point. */
const P = (e: number, n: number, y: number) => new THREE.Vector3(e * GE[0] + n * GN[0], y, -(e * GE[1] + n * GN[1]));
const SHEFFIELD_E = 402, ADDISON_N = -251, BLOCK_E = 323.5, BLOCK_N = 656;
/** Clark Street's centre line: grid east at a given north (it runs north-north-west). */
const clarkE = (n: number) => -271 - (n + 122) * 0.569;
const CLARK_K = 1 / Math.hypot(1, 0.569);
const L_E = 595; // the 'L' embankment and structure, north-south past the park
const PARK_E = 4050; // Lake Shore Drive and Lincoln Park east of here (the shore is about a mile from the park)
const PARK_C = [150, 150];
/** Arterials on the grid: N-S street indices east of Sheffield, E-W street indices north of Addison. */
const ART_E = new Set([4, -4, -8, -12]); // Halsted, Racine, Southport, Ashland
const ART_N = new Set([0, 4, -4, 8, -8]); // Addison, Irving Park, Belmont, Montrose, Diversey
/** Horizon colour as the sky draws it, and as linear light before tone mapping (exposure 0.62, ACES). */
export const HAZE = new THREE.Color(0.80, 0.87, 0.93), HAZE_LIN = new THREE.Color(0.771, 1.404, 2.538);
// The haze's density is set by the sky (daylight.ts FOG_DENSITY and WX), through DAY.fogD.
// The haze itself, for every material, is in light.ts (part 4); `finish` below is the same haze for the shaders here.

const common = /* glsl */`
  uniform vec3 sun; uniform vec3 haze, hazeL; uniform float fogD; uniform float dayAmb, sunK, night; uniform vec3 sunCol;
  float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  ${TO_SCENE}
  /** A colour painted for the screen, with the haze over it, as light. */
  vec4 finish(vec3 c, vec3 w) { vec3 r = w - cameraPosition; float f = 1.0 - exp(-length(r) * fogD), s = max(dot(normalize(r), sun), 0.0);
    vec3 h = hazeL + toScene(sunCol * 0.9) * sunK * (0.06 * pow(s, 4.0) + 0.17 * pow(s, 24.0)); return vec4(mix(toScene(c), h, f), 1.0); }`;

function farMaterial(kind: 'bld' | 'tree' | 'sky'): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { sceneExposure: EXPOSURE, hazeL: DAY.hazeL, sun: DAY.sun, haze: DAY.haze, fogD: DAY.fogD, dayAmb: DAY.amb, sunK: DAY.sunK, night: DAY.night, sunCol: DAY.sunCol },
    vertexShader: /* glsl */`
      attribute vec3 color; attribute vec3 wall; varying vec3 vC; varying vec3 vN; varying vec3 vW; varying vec3 vWall;
      void main() { vec4 p = modelMatrix * vec4(position, 1.0); vW = p.xyz; vN = normalize(mat3(modelMatrix) * normal); vC = color; vWall = wall;
        gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: common + /* glsl */`
      varying vec3 vC; varying vec3 vN; varying vec3 vW; varying vec3 vWall;
      void main() {
        vec3 n = normalize(vN), c = vC, lamp = vec3(1.0,0.78,0.48); float glow = 0.0;
        ${kind === 'bld' || kind === 'sky' ? `
        // windows: wall.x along the wall, wall.y up it (feet), wall.z the kind of wall (0 roof, 1 flats, 2 shop fronts, 3 tower)
        if (vWall.z > 0.5) {
          vec2 q = vWall.xy; bool tower = vWall.z > 2.5;
          vec2 cell = tower ? vec2(8.0, 9.6) : vec2(8.5, 10.5);
          vec2 f = fract(q / cell); vec2 fw = fwidth(q / cell);
          float wx = smoothstep(0.26 - fw.x, 0.26 + fw.x, f.x) * (1.0 - smoothstep(0.74 - fw.x, 0.74 + fw.x, f.x));
          float wy = smoothstep(0.34 - fw.y, 0.34 + fw.y, f.y) * (1.0 - smoothstep(0.8 - fw.y, 0.8 + fw.y, f.y));
          if (tower) wx = smoothstep(0.06 - fw.x, 0.06 + fw.x, f.x) * (1.0 - smoothstep(0.94 - fw.x, 0.94 + fw.x, f.x));
          float win = wx * wy * step(${kind === 'sky' ? '-1.0' : '3.5'}, q.y);
          if (vWall.z > 1.5 && vWall.z < 2.5 && q.y < 11.0) win = wx * smoothstep(1.5, 2.5, q.y) * (1.0 - smoothstep(9.0, 10.0, q.y)) * 1.2;
          float far = smoothstep(0.25, 0.6, max(fw.x, fw.y));
          // On a foreshortened face the vertical bays can disappear while the floors are
          // still distinct. Filter the two axes independently instead of flattening both.
          if (tower) {
            vec2 footprint = max(fw * 0.36, vec2(0.001));
            vec2 edge = abs(f - 0.5);
            vec2 pane = 1.0 - smoothstep(vec2(0.40, 0.32) - footprint, vec2(0.40, 0.32) + footprint, edge);
            pane = mix(pane, vec2(0.80, 0.64), smoothstep(vec2(0.52), vec2(1.1), fw));
            win = pane.x * pane.y;
            float room = hh(floor(q / cell));
            float band = hh(vec2(floor(q.x / 24.0), floor(q.y / 38.4)));
            vec3 glass = vec3(0.064,0.106,0.148) + vec3(0.19,0.2,0.21) *
              (mix(room, 0.48, far) + (band - 0.5) * 0.6);
            c = mix(c, glass, win);
          } else {
          win = mix(win, 0.24, far);
          c = mix(c, vec3(0.13, 0.15, 0.18) + 0.12 * max(n.y, 0.0), clamp(win, 0.0, 1.0) * 0.8);
          }
          // after dark about a third of the windows are lit; from far off, an even glow
          float on = step(0.64, hh(floor(q / cell) + floor(vW.xz / 97.0)));
          glow = clamp(win, 0.0, 1.0) * mix(on, 0.36, far) * (vWall.z > 1.5 && vWall.z < 2.5 && q.y < 11.0 ? 1.6 : 1.0);
          if (tower && night > 0.0) {
            // Preserve groups of lit apartments when individual window bays
            // fall below pixel size. A broad floor pattern fades out last.
            vec2 unit = vec2(floor(q.x / 24.0),floor(q.y / 9.6)) + floor(vW.xz / 181.0);
            float occupied = hh(unit);
            float warm = hh(unit + 13.4);
            float blur = smoothstep(.55,1.35,max(fw.x / 3.0,fw.y));
            float lit = mix(smoothstep(.56,.74,occupied),.35,blur);
            lamp = mix(vec3(.64,.78,1.),vec3(1.,.75,.42),smoothstep(.1,.52,warm));
            lamp = mix(lamp,vec3(.9,.77,.6),blur);
            glow = win * lit * mix(mix(.78,1.7,warm),1.24,blur) * 2.15;
          }
        }` : ''}
        float sunL = max(dot(n, sun), 0.0);
        ${kind === 'tree' ? 'float amb = 0.5 + 0.22 * n.y;' : 'float amb = 0.52 + 0.14 * n.y;'}
        c *= amb * dayAmb + 0.82 * sunL * sunK * sunCol;
        ${kind === 'bld' ? 'c = mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, 0.8) * mix(1.0, 1.3, sunK); // under a bright sky the walls and roofs light one another' : ''}
        c += lamp * glow * night * ${kind === 'sky' ? '0.55' : '0.62'};
        ${kind === 'bld' ? 'c *= 0.82 + 0.18 * smoothstep(-1.0, 14.0, vW.y);' : ''}
        ${kind === 'sky' ? 'c = mix(c, haze, 0.55);' : ''}
        // The haze uniform is already display-referred. Lift the shaded masonry
        // before blending it into the sky, keeping the darker base of each tower.
        if (vWall.z > 2.5) {
          c = pow(max(c, vec3(0.0)), vec3(0.76)) * (0.81 + 0.19 * smoothstep(20.0, 350.0, vW.y));
          c = mix(c, haze, 0.18 * smoothstep(800.0, 3500.0, length(vW - cameraPosition)));
        }
        gl_FragColor = finish(c, vW);
      }`,
  });
}

/** Accumulates boxes, gables and blobs with position, normal, colour and a wall attribute for the window pattern. */
class FB {
  pos: number[] = []; nor: number[] = []; col: number[] = []; wall: number[] = []; idx: number[] = [];
  private quad(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, k: THREE.Color, w0: number, w1: number, h0: number, h1: number, kind: number) {
    const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(d, a)).normalize(), i = this.pos.length / 3;
    [[a, w0, h0], [b, w1, h0], [c, w1, h1], [d, w0, h1]].forEach(([p, wx, wy]) => { const v = p as THREE.Vector3; this.pos.push(v.x, v.y, v.z); this.nor.push(n.x, n.y, n.z); this.col.push(k.r, k.g, k.b); this.wall.push(wx as number, wy as number, kind); });
    this.idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  private tri(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, k: THREE.Color) {
    const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize(), i = this.pos.length / 3;
    for (const v of [a, b, c]) { this.pos.push(v.x, v.y, v.z); this.nor.push(n.x, n.y, n.z); this.col.push(k.r, k.g, k.b); this.wall.push(0, 0, 0); }
    this.idx.push(i, i + 1, i + 2);
  }
  /** A building on the grid: centre (e, n), `w` across (grid east), `d` deep (grid north), turned by `rot` radians;
   *  flat roof with a parapet line, or a gable with its ridge along d. */
  box(e: number, n: number, w: number, d: number, h: number, rot: number, wallK: THREE.Color, roofK: THREE.Color, kind: number, gable = 0, front = -1) {
    const c = Math.cos(rot), s = Math.sin(rot), y0 = -1.5;
    const corner = (i: number, j: number, y: number) => { const x = i * w / 2, z = j * d / 2; return P(e + x * c - z * s, n + x * s + z * c, y); };
    const ring: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let k = 0; k < 4; k++) {
      const [i0, j0] = ring[k], [i1, j1] = ring[(k + 1) % 4], len = k % 2 ? d : w;
      const kk = kind === 2 && k !== front ? 1 : kind; // shop windows on the street front only
      this.quad(corner(i0, j0, y0), corner(i1, j1, y0), corner(i1, j1, h), corner(i0, j0, h), wallK, 0, len, 0, h + 1.5, kk);
    }
    if (!gable) this.quad(corner(-1, -1, h), corner(1, -1, h), corner(1, 1, h), corner(-1, 1, h), roofK, 0, 0, 0, 0, 0);
    else {
      const r = h + gable, ridge = (j: number) => { const z = j * d / 2; return P(e - z * s, n + z * c, r); };
      this.quad(corner(1, -1, h), corner(1, 1, h), ridge(1), ridge(-1), roofK, 0, 0, 0, 0, 0);
      this.quad(corner(-1, 1, h), corner(-1, -1, h), ridge(-1), ridge(1), roofK, 0, 0, 0, 0, 0);
      this.tri(corner(-1, -1, h), corner(1, -1, h), ridge(-1), wallK); this.tri(corner(1, 1, h), corner(-1, 1, h), ridge(1), wallK);
    }
  }
  /** A block on a footprint (grid e,n pairs, counter-clockwise) from y0 to y1, with a flat roof. */
  prism(p: number[], y0: number, y1: number, wallK: THREE.Color, roofK: THREE.Color, kind: number) {
    const m = p.length / 2, base = y0 > 0 ? y0 : -1.5; let s = 0;
    for (let i = 0; i < m; i++) {
      const j = (i + 1) % m, len = Math.hypot(p[2 * j] - p[2 * i], p[2 * j + 1] - p[2 * i + 1]);
      this.quad(P(p[2 * i], p[2 * i + 1], base), P(p[2 * j], p[2 * j + 1], base), P(p[2 * j], p[2 * j + 1], y1), P(p[2 * i], p[2 * i + 1], y1), wallK, s, s + len, base + 1.5, y1 + 1.5, kind);
      // Relief on the nearest lakefront slabs. Grid of light masonry and recessed
      // glass as in the 1988 and 1995 outfield views (catalog/towers.md). Bay spacing
      // and depth are illustrative. Batch the returns into the existing tower mesh.
      if (kind === 3 && len > 38 && y1 - base > 85 && Math.hypot(p[2*i], p[2*i+1]) < 4900) {
        const dx = (p[2*j] - p[2*i]) / len, dz = (p[2*j+1] - p[2*i+1]) / len;
        const pt = (x: number, h: number, out: number) =>
          P(p[2*i] + dx*x + dz*out, p[2*i+1] + dz*x - dx*out, h);
        const rib = wallK.clone().multiplyScalar(1.38);
        const strip = (x: number, a: number, b: number, y: number) =>
          this.quad(pt(x,base,a),pt(y,base,b),pt(y,y1,b),pt(x,y1,a),rib,0,0,0,0,0);
        const bays = Math.round(len / 23);
        for (let k = 0; k <= bays; k++) {
          const left = k * (len - 2.6) / bays, right = left + 2.6;
          strip(left,0,1.3,left); strip(left,1.3,1.3,right); strip(right,1.3,0,right);
        }
        this.quad(pt(0,y1-4,1.4), pt(len,y1-4,1.4), pt(len,y1,1.4), pt(0,y1,1.4), rib,0,0,0,0,0);
      }
      s += len;
    }
    const pts = Array.from({ length: m }, (_, i) => new THREE.Vector2(p[2 * i], p[2 * i + 1]));
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(pts, [])) {
      const A = P(pts[a].x, pts[a].y, y1), B = P(pts[b].x, pts[b].y, y1), Cc = P(pts[c].x, pts[c].y, y1);
      if (new THREE.Vector3().subVectors(B, A).cross(new THREE.Vector3().subVectors(Cc, A)).y >= 0) this.tri(A, B, Cc, roofK); else this.tri(A, Cc, B, roofK);
    }
  }
  /** A tree crown: a lumpy icosahedron, its normals pointing out from the middle so it shades as one soft mass. */
  blob(x: number, y: number, z: number, rx: number, ry: number, k: THREE.Color, sd: number) {
    const g = BLOB, p = g.attributes.position, base = this.pos.length / 3;
    for (let i = 0; i < p.count; i++) {
      const j = 0.82 + 0.36 * hash(sd * 3.7 + i * 1.3), px = p.getX(i), py = p.getY(i), pz = p.getZ(i);
      this.pos.push(x + px * rx * j, y + py * ry * j * (py < 0 ? 0.65 : 1), z + pz * rx * j);
      const nn = new THREE.Vector3(px, py + 0.35, pz).normalize(); this.nor.push(nn.x, nn.y, nn.z);
      const sh = 0.7 + 0.3 * (py * 0.5 + 0.5); this.col.push(k.r * sh, k.g * sh, k.b * sh); this.wall.push(0, 0, 0);
    }
    for (let i = 0; i < g.index!.count; i++) this.idx.push(base + g.index!.getX(i));
  }
  /** A square trunk, faces outward. */
  trunk(x: number, z: number, h: number, r: number, k: THREE.Color) {
    const q = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
    for (let i = 0; i < 4; i++) { const [ax, az] = q[i], [bx, bz] = q[(i + 1) % 4];
      this.quad(new THREE.Vector3(x + ax * r, -1.5, z + az * r), new THREE.Vector3(x + bx * r, -1.5, z + bz * r), new THREE.Vector3(x + bx * r, h, z + bz * r), new THREE.Vector3(x + ax * r, h, z + az * r), k, 0, 0, 0, 0, 0); }
  }
  mesh(m: THREE.Material): THREE.Mesh | null {
    if (!this.idx.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3)); g.setAttribute('wall', new THREE.Float32BufferAttribute(this.wall, 3));
    g.setIndex(this.pos.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.idx, 1) : new THREE.Uint16BufferAttribute(this.idx, 1));
    g.computeBoundingSphere();
    const me = new THREE.Mesh(g, m); me.raycast = () => {}; me.matrixAutoUpdate = false; return me;
  }
}
const BLOB = (() => { const g = new THREE.IcosahedronGeometry(1, 0); g.deleteAttribute('uv'); g.deleteAttribute('normal'); const m = (() => { const p = g.attributes.position, key = new Map<string, number>(), pos: number[] = [], idx: number[] = []; for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(3) + ',' + p.getY(i).toFixed(3) + ',' + p.getZ(i).toFixed(3); let j = key.get(k); if (j === undefined) { j = pos.length / 3; key.set(k, j); pos.push(p.getX(i), p.getY(i), p.getZ(i)); } idx.push(j); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setIndex(idx); return o; })(); return m; })();

const C = (h: number) => new THREE.Color(h);
const BRICK = [0x84503f, 0x774638, 0x8f5d4a, 0x6c4a3c, 0x996a52, 0x805643, 0xb39a78, 0xc2ab86, 0x9e8b6c, 0xa9a394].map(C);
const FRAME = [0xd9d6cc, 0xb8bfb6, 0xc9c2a8, 0x9aa7a6, 0xd2c6b0].map(C);
const ROOF_OLD = [0x55534f, 0x4a4845, 0x605b55, 0x6b6660].map(C), ROOF_NEW = [0x55534f, 0x8c8b87, 0xa9a8a2, 0x6b6660].map(C);
let ROOF = ROOF_OLD; const SHINGLE = [0x3f3b38, 0x4c4540, 0x5a4b42, 0x3a3d40].map(C);
const LEAF = [0x3f5a2e, 0x4a6534, 0x37522c, 0x51693a, 0x445e30].map(C);

/** The far city for one year. */
export function buildFar(year: number): THREE.Group {
  const g = new THREE.Group(); g.name = 'far-' + year;
  g.add(land(year)); ROOF = year >= 1975 ? ROOF_NEW : ROOF_OLD;
  const bld = new FB(), trees = new FB(), hi = new FB(), R = LITE ? 3300 : 4800;
  const inNear = (e: number, n: number, pad: number) => e > NEAR.e0 - pad && e < NEAR.e1 + pad && n > NEAR.n0 - pad && n < NEAR.n1 + pad;
  const clark = (e: number, n: number) => Math.abs(e - clarkE(n)) * CLARK_K;
  const r2 = (e: number, n: number) => Math.hypot(e - PARK_C[0], n - PARK_C[1]);
  const vacant = year < 1916 ? 0.14 : year < 1930 ? 0.06 : 0.02, garages = year >= 1922, courts = year < 1912 ? 0.03 : year < 1930 ? 0.1 : 0.12;
  // street trees: young in 1914, full elms by mid-century, thinned by Dutch elm disease in the 1970s, replanted since
  const tS = year < 1920 ? 0.5 : year < 1932 ? 0.75 : year < 1968 ? 1.1 : year < 1992 ? 0.72 : year < 2008 ? 0.88 : 1;
  const tD = year < 1920 ? 0.55 : year < 1968 ? 0.9 : year < 1992 ? 0.45 : 0.8, elm = year < 1975;
  const trunkK = C(0x3d342c);
  const tree = (e: number, n: number, s: number, sd: number) => {
    const p = P(e, n, 0), sc = s * tS * (0.8 + 0.4 * hash(sd * 1.7)), h = (elm ? 32 : 25) * sc, rx = (elm ? 19 : 15) * sc;
    trees.trunk(p.x, p.z, h * 0.8, 0.9 * sc, trunkK); // well into the crown, or it floats
    trees.blob(p.x, h, p.z, rx, rx * (elm ? 0.62 : 0.8), LEAF[Math.floor(hash(sd * 2.3) * LEAF.length)], sd);
  };
  // the high-rises standing this year (src/data/towers.ts), hashed by 400 ft cells so the flats keep off their lots
  const tall = TOWERS.filter(t => year >= t.from && (t.to === undefined || year <= t.to)), cells = new Map<string, [number, number, number][]>();
  for (const t of tall) {
    const m = t.p.length / 2; let e = 0, n = 0, r = 0;
    for (let i = 0; i < m; i++) { e += t.p[2 * i] / m; n += t.p[2 * i + 1] / m; }
    for (let i = 0; i < m; i++) r = Math.max(r, Math.hypot(t.p[2 * i] - e, t.p[2 * i + 1] - n));
    const key = Math.floor(e / 400) + ',' + Math.floor(n / 400); if (!cells.has(key)) cells.set(key, []); cells.get(key)!.push([e, n, r * 0.85]);
  }
  const nearTall = (e: number, n: number, rad: number) => {
    const ci = Math.floor(e / 400), cj = Math.floor(n / 400);
    for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) for (const t of cells.get(i + ',' + j) ?? []) if (Math.hypot(e - t[0], n - t[1]) < t[2] + rad + 6) return true;
    return false;
  };
  /** True where a footprint would sit on Clark, the 'L', the lake front, the modelled blocks or a high-rise's lot. */
  const blocked = (e: number, n: number, rad: number) => inNear(e, n, rad + 2) || clark(e, n) < 112 + rad || Math.abs(e - L_E) < 32 + rad || e > PARK_E - 140 - rad
    || nearTall(e, n, rad);
  let sd = 0;
  const k0 = Math.floor((PARK_C[0] - R - SHEFFIELD_E) / BLOCK_E) - 1, k1 = Math.ceil((PARK_C[0] + R - SHEFFIELD_E) / BLOCK_E);
  const j0 = Math.floor((PARK_C[1] - R - ADDISON_N) / BLOCK_N) - 1, j1 = Math.ceil((PARK_C[1] + R - ADDISON_N) / BLOCK_N);
  for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) {
    const eW = SHEFFIELD_E + k * BLOCK_E, eE = eW + BLOCK_E, nS = ADDISON_N + j * BLOCK_N, nN = nS + BLOCK_N;
    if (r2((eW + eE) / 2, (nS + nN) / 2) > R) continue;
    const hwW = ART_E.has(k) ? 40 : 33, hwE = ART_E.has(k + 1) ? 40 : 33, hwS = ART_N.has(j) ? 40 : 33, hwN = ART_N.has(j + 1) ? 40 : 33;
    const eMid = (eW + eE) / 2, nA = nS + hwS, nB = nN - hwN;
    // two rows of lots, back to back on the alley, fronting the north-south streets
    for (const side of [-1, 1]) {
      // dir: from the front of the lot toward the alley
      const art = side < 0 ? ART_E.has(k) : ART_E.has(k + 1), front = side < 0 ? eW + hwW : eE - hwE, dir = -side, back = eMid - dir * 8; // property line, alley line
      const depth = Math.abs(back - front);
      let n = nA + (ART_N.has(j) ? 70 : 0); const nEnd = nB - (ART_N.has(j + 1) ? 70 : 0);
      while (n < nEnd - 18) {
        sd++; const r = hash(sd * 1.913);
        let lot = 25, w: number, d: number, h: number, kind = 1, wallK: THREE.Color, roofK: THREE.Color, gable = 0, set: number;
        if (art) { lot = 25 + Math.floor(hash(sd * 2.2) * 3) * 25; w = lot - 0.5; d = 60 + hash(sd * 3.1) * 30; h = 22 + Math.floor(hash(sd * 4.3) * 3) * 11; kind = 2; set = 0; wallK = BRICK[Math.floor(hash(sd * 5.1) * BRICK.length)]; roofK = ROOF[sd % ROOF.length]; }
        else if (r < courts) { lot = 75 + Math.floor(hash(sd * 2.2) * 3) * 25; w = lot - 6; d = Math.min(depth - 30, 95); h = 34 + hash(sd * 4.3) * 10; set = 12; wallK = BRICK[Math.floor(hash(sd * 5.1) * 7)]; roofK = ROOF[sd % ROOF.length]; }
        else if (r < courts + vacant) { n += 25; if (hash(sd * 8.1) < 0.6) { const q = front + dir * (40 + hash(sd) * 40); if (!blocked(q, n - 12, 6)) tree(q, n - 12, 0.8, sd); } continue; }
        else if (r < courts + vacant + (year < 1940 ? 0.3 : 0.2)) { w = 20; d = 36 + hash(sd * 3.1) * 14; h = 15 + hash(sd * 4.3) * 5; gable = 8 + hash(sd) * 3; set = 18; wallK = FRAME[Math.floor(hash(sd * 5.1) * FRAME.length)]; roofK = SHINGLE[sd % SHINGLE.length]; }
        else { w = 21 + hash(sd * 6.6) * 2; d = 55 + hash(sd * 3.1) * 25; h = hash(sd * 4.3) < 0.55 ? 25 + hash(sd) * 4 : 34 + hash(sd) * 4; set = 14 + hash(sd * 7.7) * 8; wallK = BRICK[Math.floor(hash(sd * 5.1) * BRICK.length)]; roofK = ROOF[sd % ROOF.length]; }
        const cn = n + lot / 2, ce = front + dir * (set + d / 2), rad = Math.max(w, d) / 2;
        if (!blocked(ce, cn, rad) && r2(ce, cn) < R) {
          // the building's long side runs east-west (across the lot), its front on the street
          // the building's long side runs east-west (back from the street); frame cottages have a gable to the street
          if (gable) bld.box(ce, cn, w, d, h, Math.PI / 2, wallK, roofK, kind, gable);
          else bld.box(ce, cn, d, w, h, 0, wallK, roofK, kind, 0, side < 0 ? 3 : 1);
          if (garages && !art && hash(sd * 9.3) < 0.6) { const ge = back - dir * 11; if (!blocked(ge, cn, 12)) bld.box(ge, cn, 20, 20, 10, 0, BRICK[(sd * 3) % 6], ROOF[0], 0); }
          if (!art && hash(sd * 4.9) < tD * 0.95) tree(front - dir * 8, cn + (hash(sd * 1.1) - 0.5) * 8, 1, sd + 7);
          if (!art && hash(sd * 6.1) < tD * 0.55) tree(ce + dir * (d / 2 + 16), cn, 0.85, sd + 11);
        }
        n += lot;
      }
    }
    // parkway trees along the east-west streets
    for (const [ny, hw, art, s] of [[nS, hwS, ART_N.has(j), 1], [nN, hwN, ART_N.has(j + 1), -1]] as [number, number, boolean, number][]) {
      if (art) continue;
      for (let e = eW + hwW + 18; e < eE - hwE - 10; e += 28) { sd++; const q = ny + s * (hw - 8); if (hash(sd * 3.3) < tD && !blocked(e, q, 6) && r2(e, q) < R) tree(e, q, 1, sd); }
    }
    // shops on the corners of east-west arterials
    for (const [ny, s] of [[nS, 1], [nN, -1]] as [number, number][]) {
      const jj = s > 0 ? j : j + 1; if (!ART_N.has(jj)) continue;
      for (const [ea, eb] of [[eW + hwW, eMid - 8], [eMid + 8, eE - hwE]]) for (let e = ea; e < eb - 20; e += 50) {
        sd++; const ce = e + 24, cn = ny + s * (40 + 32), h = 22 + Math.floor(hash(sd * 4.4) * 3) * 11;
        if (!blocked(ce, cn, 34) && r2(ce, cn) < R) bld.box(ce, cn, 48, 64, h, 0, BRICK[Math.floor(hash(sd * 5.5) * BRICK.length)], ROOF[sd % 4], 2, 0, s > 0 ? 0 : 2);
      }
    }
  }
  // shops along Clark, both sides, turned to the street
  const ang = Math.atan2(1, -0.569); // the street's direction measured from grid east: the shops' fronts run along it
  for (let n = -4600; n < 4600; n += 30) for (const s of [-1, 1]) {
    sd++; const off = s * (40 + 35), e = clarkE(n) + off / CLARK_K, h = 22 + Math.floor(hash(sd * 4.4) * 3) * 11;
    if (inNear(e, n, 60) || r2(e, n) > R || Math.abs(e - L_E) < 70 || hash(sd * 2.9) < 0.08 || nearTall(e, n, 35)) continue;
    bld.box(e, n, 30, 70, h, ang, BRICK[Math.floor(hash(sd * 5.5) * BRICK.length)], ROOF[sd % 4], 2, 0, s > 0 ? 2 : 0);
  }
  // the 'L': an embankment with retaining walls, later the steel structure, past the modelled blocks
  for (const [a, b] of [[-4800, NEAR.n0 - 2], [NEAR.n1 + 2, 4800]]) {
    for (let n = a; n < b; n += 200) { const n2 = Math.min(b, n + 200), c = (n + n2) / 2; if (r2(L_E, c) > R) continue; bld.box(L_E, c, 34, n2 - n, 17, 0, C(0x6c6258), C(0x4e4a44), 0); bld.box(L_E, c, 30, n2 - n, 19.5, 0, C(0x3b3d3c), C(0x3a3836), 0); }
  }
  // the high-rises: beyond 10,500 ft from the park (Uptown and Edgewater) they are drawn nearer and scaled about the park
  // so each keeps its true size in the view, as the downtown skyline is: the camera sees no further than 12,000 ft.
  // Checked against the photographs from the park with fitted cameras (research/catalog/towers.md): Park Place Tower behind
  // the scoreboard and Gill Park to its right in 1988 and 1995, the four towers of 3550 and 3600 N Lake Shore Drive in 1970,
  // and the row along the lake in the 2022 aerial.
  for (const t of tall) {
    const m = t.p.length / 2; let e = 0, n = 0; for (let i = 0; i < m; i++) { e += t.p[2 * i] / m; n += t.p[2 * i + 1] / m; }
    const d = r2(e, n), s = d > 10500 ? 10500 / d : 1;
    const q = s === 1 ? t.p : t.p.map((v, i) => (i % 2 ? PARK_C[1] + (v - PARK_C[1]) * s : PARK_C[0] + (v - PARK_C[0]) * s));
    hi.prism(q, t.y0 * s, t.y1 * s, C(t.k), ROOF[1], t.y1 < 40 ? 0 : 3);
  }
  for (const m of [bld.mesh(farMaterial('bld')), trees.mesh(farMaterial('tree'))]) if (m) { m.updateMatrix(); g.add(m); }
  // the high-rises can be picked for their note (features.ts: skyline)
  const hm = hi.mesh(farMaterial('bld')); if (hm) { hm.updateMatrix(); hm.userData.feature = 'skyline'; hm.raycast = THREE.Mesh.prototype.raycast; g.add(hm); }
  const sky = skyline(year); if (sky) g.add(sky);
  return g;
}

/** The downtown skyline, five miles off to the south-south-east, drawn at a nearer distance and scaled so each tower keeps
 *  its true size in the view. Heights are to the roof; masts and spires added where they stand. */
function skyline(year: number): THREE.Mesh | null {
  const D = 5600, b = new FB();
  // [name, latitude, longitude, height ft, width ft, depth ft, from, colour, mast ft]
  const T: [string, number, number, number, number, number, number, number, number][] = [
    ['Masonic Temple', 41.8847, -87.6277, 302, 170, 115, 1892, 0x9c8f7c, 0],
    ['Chicago Temple', 41.8836, -87.6309, 568, 110, 160, 1924, 0xb3a68e, 0],
    ['Wrigley Building', 41.8893, -87.6249, 425, 110, 90, 1924, 0xe8e4da, 0],
    ['Tribune Tower', 41.8904, -87.6234, 462, 100, 100, 1925, 0xc8bea8, 0],
    ['Pittsfield', 41.8820, -87.6262, 557, 70, 70, 1927, 0xb1a690, 0],
    ['Mather Tower', 41.8879, -87.6248, 521, 60, 60, 1928, 0xc9c2b2, 0],
    ['Palmolive', 41.8996, -87.6243, 565, 160, 120, 1929, 0xc9c0ab, 0],
    ['Carbide and Carbon', 41.8865, -87.6247, 503, 70, 70, 1929, 0x22372c, 0],
    ['Merchandise Mart', 41.8885, -87.6354, 343, 600, 320, 1930, 0xa89a82, 0],
    ['Board of Trade', 41.8779, -87.6324, 605, 170, 140, 1930, 0xb8b2a4, 0],
    ['Prudential', 41.8851, -87.6227, 601, 200, 130, 1955, 0xd4cfc4, 312],
    ['Marina City', 41.8881, -87.6287, 587, 110, 110, 1964, 0xe2ded2, 0],
    ['Lake Point Tower', 41.8916, -87.6110, 645, 200, 200, 1968, 0x2b2a2a, 0],
    ['John Hancock Center', 41.8988, -87.6229, 1128, 260, 160, 1969, 0x1c1c1e, 350],
    ['Aon Center', 41.8853, -87.6216, 1136, 194, 194, 1973, 0xe8e6e0, 0],
    ['Sears Tower', 41.8789, -87.6359, 1450, 225, 225, 1974, 0x18181a, 280],
    ['Water Tower Place', 41.8977, -87.6230, 859, 160, 120, 1976, 0xcfc8ba, 0],
    ['One Magnificent Mile', 41.9009, -87.6247, 673, 120, 120, 1983, 0xc8b8a8, 0],
    ['Olympia Centre', 41.8966, -87.6237, 725, 100, 100, 1986, 0xb8907a, 0],
    ['900 North Michigan', 41.8994, -87.6248, 871, 150, 150, 1989, 0xc4beae, 0],
    ['Two Prudential', 41.8848, -87.6217, 995, 140, 140, 1990, 0xc9c6c0, 0],
    ['311 South Wacker', 41.8772, -87.6359, 961, 160, 160, 1990, 0xc7a888, 0],
    ['AT&T Corporate Center', 41.8797, -87.6337, 1007, 170, 170, 1989, 0xa6a39c, 0],
    ['Park Tower', 41.8963, -87.6251, 844, 120, 110, 2000, 0xc9c4b8, 0],
    ['Trump Tower', 41.8889, -87.6264, 1171, 200, 140, 2009, 0x8fa0b0, 218],
    ['Aqua', 41.8863, -87.6200, 859, 160, 120, 2009, 0xd4dcdc, 0],
    ['Legacy', 41.8829, -87.6253, 822, 110, 110, 2010, 0x5c6a78, 0],
    ['One Bennett Park', 41.8925, -87.6187, 836, 120, 110, 2019, 0xd0cbbf, 0],
    ['St. Regis', 41.8869, -87.6187, 1191, 160, 110, 2020, 0x6f8ea6, 0],
    ['Salesforce Tower', 41.8873, -87.6383, 850, 150, 150, 2023, 0xa8b8c4, 0],
  ];
  const lat0 = 41.9484, lon0 = -87.6553, kx = 82.9e3 / 0.3048, ky = 111.1e3 / 0.3048; // feet per degree
  let any = false;
  for (const [, lat, lon, h, w, d, from, col, mast] of T) {
    if (year < from) continue; any = true;
    const ee = (lon - lon0) * kx, nn = (lat - lat0) * ky, dist = Math.hypot(ee, nn), s = D / dist, e = PARK_C[0] + ee * s, n = PARK_C[1] + nn * s;
    const k = C(col), rot = 0;
    if (h > 900) { // set back in two stages
      b.box(e, n, w * s, d * s, h * 0.55 * s, rot, k, k, 3); b.box(e, n, w * 0.8 * s, d * 0.8 * s, h * s, rot, k, k, 3);
    } else b.box(e, n, w * s, d * s, h * s, rot, k, k, year < 1950 ? 1 : 3);
    if (mast) for (const o of [-0.2, 0.2]) b.box(e + o * w * s, n, 6 * s, 6 * s, (h + mast) * s, 0, C(0x2a2a2a), C(0x2a2a2a), 0);
  }
  if (!any) return null;
  const m = b.mesh(farMaterial('sky')); if (m) m.updateMatrix(); return m;
}

/** Flat ground under and beyond the modelled blocks: yards, streets and alleys on the grid, Clark, the park and the lake. */
function land(year: number): THREE.Mesh {
  const g = new THREE.CircleGeometry(11000, 128); g.rotateX(-Math.PI / 2);
  const m = new THREE.ShaderMaterial({
    uniforms: { sceneExposure: EXPOSURE, hazeL: DAY.hazeL, haze: DAY.haze, fogD: DAY.fogD, sun: DAY.sun, early: { value: year < 1930 ? 1 : 0 }, dayAmb: DAY.amb, sunK: DAY.sunK, night: DAY.night, sunCol: DAY.sunCol, lamps: { value: year < 1956 ? 0.6 : 1 } },
    vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.0); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: common + /* glsl */`
      varying vec3 w; uniform float early, lamps;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      /** Coverage of a band of half-width hw round a line at distance d, smoothed over a pixel. */
      float band(float d, float hw, float fw) { return 1.0 - smoothstep(hw - fw, hw + fw, abs(d)); }
      void main(){
        vec2 f = vec2(w.x, -w.z), q = f - vec2(150.0, 150.0); float r = length(q);
        float e = f.x * ${GE[0]} + f.y * ${GE[1]}, n = f.x * ${GN[0]} + f.y * ${GN[1]};
        float fwE = fwidth(e) * 0.7, fwN = fwidth(n) * 0.7;
        // yards: grass, dirt and shade
        vec3 c = mix(vec3(0.40, 0.45, 0.35), vec3(0.47, 0.47, 0.40), n2(f / 40.0)) * (0.92 + 0.12 * n2(f / 9.0));
        // the grid: streets every block, alleys down the middle of each block
        float de = mod(e - ${SHEFFIELD_E.toFixed(1)}, ${BLOCK_E}), dn = mod(n - ${ADDISON_N.toFixed(1)}, ${BLOCK_N.toFixed(1)});
        de = min(de, ${BLOCK_E} - de); dn = min(dn, ${BLOCK_N.toFixed(1)} - dn);
        float dAl = abs(mod(e - ${SHEFFIELD_E.toFixed(1)}, ${BLOCK_E}) - ${(BLOCK_E / 2).toFixed(2)});
        float dCl = (e - (-271.0 - (n + 122.0) * 0.569)) * ${CLARK_K.toFixed(4)};
        vec3 asphalt = vec3(0.33, 0.34, 0.35), walk = vec3(0.63, 0.62, 0.59), alley = mix(vec3(0.42, 0.41, 0.39), vec3(0.50, 0.46, 0.40), early);
        float sw = max(max(band(de - 22.0, 2.5, fwE), band(de + 22.0, 2.5, fwE)), max(band(dn - 22.0, 2.5, fwN), band(dn + 22.0, 2.5, fwN)));
        c = mix(c, walk, max(sw * (1.0 - band(de, 18.0, fwE)), sw * (1.0 - band(dn, 18.0, fwN))));
        c = mix(c, alley, band(dAl, 8.0, fwE));
        float road = max(max(band(de, 16.0, fwE), band(dn, 16.0, fwN)), band(dCl, 26.0, max(fwE, fwN)));
        c = mix(c, asphalt * (0.95 + 0.08 * n2(f / 30.0)), road);
        // beyond the modelled city, a carpet of roofs and trees
        float carpet = smoothstep(4500.0, 5200.0, r);
        vec3 city = mix(vec3(0.42, 0.40, 0.38), vec3(0.33, 0.42, 0.28), n2(f / 70.0)) * (0.85 + 0.25 * h2(floor(f / 26.0)));
        c = mix(c, city, carpet);
        // Lake Shore Drive, Lincoln Park, the shore and the lake
        float shore = 5300.0 + 220.0 * sin(n / 2100.0 + 1.0);
        if (e > ${PARK_E.toFixed(1)}) c = mix(vec3(0.36, 0.47, 0.30), vec3(0.30, 0.40, 0.26), n2(f / 55.0));
        c = mix(c, asphalt, band(e - ${(PARK_E + 70).toFixed(1)}, 50.0, fwE));
        // sand and water by how much of the pixel each covers: from the air the beach is thinner than one, and a hard edge broke into dashes
        float ew = max(fwidth(e), 4.0), inSand = clamp((e - shore + 60.0) / ew + 0.5, 0.0, 1.0), inLake = clamp((e - shore) / ew + 0.5, 0.0, 1.0);
        c = mix(mix(c, vec3(0.78, 0.74, 0.62), inSand), vec3(0.34, 0.50, 0.62) + 0.05 * n2(f / 90.0), inLake);
        c *= dayAmb * (0.6 + 0.4 * sunK);
        // street lights after dark: sodium orange on the grid and the arterials (incandescent before the 1950s), a glow
        // over the far carpet of the city
        vec3 lampC = mix(vec3(1.0, 0.82, 0.55), vec3(1.0, 0.62, 0.28), lamps);
        c += lampC * night * (road * 0.46 + sw * 0.16 + carpet * 0.10 * (0.6 + 0.4 * h2(floor(f / 60.0)))) * (1.0 - step(shore, e));
        c = mix(c, haze, smoothstep(8000.0, 10800.0, r));
        gl_FragColor = finish(c, w); }`,
  });
  const land = new THREE.Mesh(g, m); land.position.set(150, -1.5, -150); land.renderOrder = -1; land.raycast = () => {};
  return land;
}
