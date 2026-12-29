import * as THREE from 'three';
import { hash } from './geom';
import { sectors } from './batch';
import { NEAR } from './context';
import { DAY } from './daylight';
import { EXPOSURE, TO_SCENE } from './light';
import { TOWERS } from '../data/towers';
import { season } from './trees';
import { busyAt, city, lots, mask, within } from './lowcity';

// The city beyond the modelled blocks, out to the haze: the land with its street grid, Lincoln Park and the lake; the
// two- and three-flats, courtyard buildings, shops and garages of Lake View block by block, with their trees; the 'L'
// embankment; the towers along the lake; and the downtown skyline five miles to the south-south-east.
// To 5,900 ft every building stands on its own footprint with its storeys and year from the City of Chicago's survey (lowcity.ts,
// scripts/build-city.py); brick, roofs, windows and gables are made up in the manner of the 2022 aerials. Past that the low
// city is repeated blocks: the street grid (Sheffield, Addison and the 323.5 ft by 656 ft blocks round the park) and the Lake
// View building stock (25 ft lots, brick two- and three-flats, frame cottages, courtyard apartments, shops along the arterials). The high-rises are real: footprints and heights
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
/** Lincoln Park and the lake, by grid north: [north, shore, Lake Shore Drive, the park's west edge], all grid east, feet. Points
 *  set by hand along the lakefront from the Loop to Evanston, good to a few hundred feet, in today's outline (the fill north of
 *  Montrose came by stages to the 1950s: an assumption for the years before). Every high-rise of towers.ts stands west of it. */
const LAKE = [[-56000, 21000, 20300, 19900], [-43200, 13200, 12500, 12200], [-27000, 11100, 10100, 9600], [-22000, 11900, 10900, 10500], [-16900, 9050, 8750, 8550], [-14500, 8650, 8150, 7000],
  [-12360, 8400, 7600, 5650], [-8350, 7500, 6250, 5250], [-5600, 6800, 5500, 5300], [-2700, 5750, 4650, 4500], [0, 5300, 4120, 4000], [2000, 5200, 3300, 3150], [3500, 5300, 2950, 2800], [5500, 6250, 2750, 2600],
  [7500, 4500, 2350, 2150], [9000, 3500, 1950, 1750], [11000, 2100, 1400, 1250], [13500, 1150, 950, 850], [18800, 700, 600, 600], [26500, -2200, -2300, -2300], [37000, -4700, -4800, -4800], [60000, -12500, -12600, -12600]];
/** The west edge of Lincoln Park (or the shore, where there is no park) at a grid north. */
const parkE = (n: number) => { let i = 0; while (i < LAKE.length - 2 && n > LAKE[i + 1][0]) i++; const a = LAKE[i], b = LAKE[i + 1], k = Math.max(0, Math.min(1, (n - a[0]) / (b[0] - a[0]))); return a[3] + (b[3] - a[3]) * k; };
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
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); }
  float h3(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  float vn3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
  ${TO_SCENE}
  /** A colour painted for the screen, with the haze over it, as light. */
  vec4 finish(vec3 c, vec3 w) { vec3 r = w - cameraPosition; float f = 1.0 - exp(-length(r) * fogD), s = max(dot(normalize(r), sun), 0.0);
    vec3 h = hazeL + toScene(sunCol * 0.9) * sunK * (0.06 * pow(s, 4.0) + 0.17 * pow(s, 24.0)); return vec4(mix(toScene(c), h, f), 1.0); }`;

function farMaterial(kind: 'bld' | 'tree' | 'sky' | 'block'): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { sceneExposure: EXPOSURE, hazeL: DAY.hazeL, sun: DAY.sun, haze: DAY.haze, fogD: DAY.fogD, dayAmb: DAY.amb, sunK: DAY.sunK, night: DAY.night, sunCol: DAY.sunCol, thin: { value: 0 } },
    vertexShader: /* glsl */`
      attribute vec3 color; attribute vec3 wall; varying vec3 vC; varying vec3 vN; varying vec3 vW; varying vec3 vWall;
      #ifdef USE_INSTANCING
      attribute vec2 ctr;
      #endif
      void main() { vec4 p = vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vC = color; vWall = wall;
      #ifdef USE_INSTANCING
        // a block of the outer city: what would stand on Clark Street is folded away, and each block has its own tone
        vec3 o = instanceMatrix[3].xyz; float ge = o.x * ${GE[0]} - o.z * ${GE[1]} + ctr.x, gn = o.x * ${GN[0]} - o.z * ${GN[1]} + ctr.y;
        if (abs(ge + 271.0 + (gn + 122.0) * 0.569) < 95.0) p.xyz = vec3(0.0, -400.0, 0.0);
        p = instanceMatrix * p; vC *= 0.88 + 0.24 * fract(sin(dot(o.xz + ctr, vec2(12.9898, 78.233))) * 43758.5453);
      #endif
        p = modelMatrix * p; vW = p.xyz;
        gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: common + /* glsl */`
      varying vec3 vC; varying vec3 vN; varying vec3 vW; varying vec3 vWall; uniform float thin;
      void main() {
        vec3 n = normalize(vN), c = vC, lamp = vec3(1.0,0.78,0.48); float glow = 0.0; bool rib = abs(vWall.z) < 0.5 && vWall.y < -8.0, high = vWall.z > 2.5 || rib; bool tree = ${kind === 'tree' ? 'true' : 'vWall.z < -0.5'};
        if (tree) { // leaves: clumps of light and dark at three sizes, each fading out where it gets too small to see
          float px = length(fwidth(vW)), f1 = 1.0 - smoothstep(0.5, 1.6, px), f2 = 1.0 - smoothstep(1.6, 5.0, px), f3 = 1.0 - smoothstep(5.0, 16.0, px);
          float a = f1 > 0.0 ? mix(0.5, vn3(vW * 1.15), f1) : 0.5, b = f2 > 0.0 ? mix(0.5, vn3(vW.zxy * 0.42), f2) : 0.5, d = mix(0.5, vn3(vW * 0.14), f3), b2 = f2 > 0.0 ? vn3(vW.zxy * 0.42 + 9.0) : 0.5;
          ${kind === 'tree' ? `// the edge of a crown is ragged and lets the sky through: past the noise nothing is drawn (2022 aerial)
          float rim = dot(n, normalize(cameraPosition - vW)); if (rim < (0.60 * b + 0.62 * a - 0.12) * (0.25 + 0.75 * f2) * (0.55 + thin) || a * 0.45 + b * 0.55 < thin * 0.55) discard;` : ''}
          float deep = a * 0.46 + b * 0.32 + d * 0.22; c *= 1.52 * (0.50 + 0.86 * smoothstep(0.16, 0.8, deep)) * mix(vec3(0.93, 0.97, 1.08), vec3(1.04, 1.01, 1.02), smoothstep(0.2, 0.75, deep));
          n = normalize(n + (vec3(b, d, b2) - 0.5) * 1.9 * f2 + (a - 0.5) * 0.7 * f1);
        } else if (vWall.z < 0.5 && n.y > 0.9) { // flat roofs: patches, ponding and seams
          float fine = 1.0 - smoothstep(2.0, 9.0, length(fwidth(vW)));
          c *= 0.92 + 0.28 * mix(0.5, vn(vW.xz / 13.0) * 0.65 + vn(vW.xz / 3.7) * 0.35, fine);
          if (vWall.z > 0.0) { // a box's roof: vWall.xy is feet from its middle, vWall.z holds its half sizes. Its parapet from above: the coping, the dark at its foot, and marks where vents, hatches and machines stand
            float v = floor(vWall.z * 655360.0 + 0.5), hz = floor(v / 512.0), hx = v - hz * 512.0; vec2 e2 = vec2(hx, hz) - abs(vWall.xy); float e = min(e2.x, e2.y), w = max(length(fwidth(vW.xz)), 0.01), near = 1.0 - smoothstep(1.0, 5.0, w);
            float cop = clamp((1.1 - e) / w + 0.5, 0.0, 1.0) * min(1.0, 2.2 / w); vec2 sd2 = normalize(vec2(sun.x * ${GE[0]} - sun.z * ${GE[1]}, sun.x * ${GN[0]} - sun.z * ${GN[1]}) + 1e-4);
            float thrown = 2.6 * length(sun.xz) / max(sun.y, 0.15); vec2 se = vec2(hx, hz) - vWall.xy * sign(sd2) - 1.1; float sh = max(clamp((thrown * abs(sd2.x) - se.x) / w + 0.5, 0.0, 1.0), clamp((thrown * abs(sd2.y) - se.y) / w + 0.5, 0.0, 1.0)) * sunK;
            vec2 g = vWall.xy / 9.0 + hx * 3.7, i = floor(g), o = (fract(g) - 0.5) * 9.0 - 3.5 * vec2(hh(i) - 0.5, hh(i + 5.0) - 0.5); float k = hh(i + 9.0), s1 = 0.6 + 1.7 * hh(i + 2.0), mk = step(k, 0.30) * step(3.5, e) * clamp((s1 - max(abs(o.x), abs(o.y))) / w + 0.5, 0.0, 1.0) * near;
            c = mix(c, c * 0.50, sh * 0.9 * min(1.0, 3.0 / w)); c = mix(c, hh(i + 1.0) < 0.5 ? vec3(0.27, 0.26, 0.24) : vec3(0.62, 0.62, 0.59), mk * 0.7); c = mix(c, vec3(0.62, 0.58, 0.52), cop * 0.85);
          }
        }
        ${kind !== 'tree' ? `
        // windows: wall.x along the wall, wall.y up it (feet), wall.z the kind of wall (0 roof, 1 flats, 2 shop fronts, 3 tower)
        if (vWall.z > 1.1 && vWall.z < 1.3) { // open timber back porches: posts, floors and rails with the dark between
          vec2 q = vWall.xy, w = max(fwidth(q), vec2(0.01)); float y = mod(q.y - 3.0, 10.5), x = mod(q.x + 0.4, 9.0), bar = clamp((0.45 - min(y, 10.5 - y)) / w.y + 0.5, 0.0, 1.0), post = clamp((0.35 - min(x, 9.0 - x)) / w.x + 0.5, 0.0, 1.0), rail = step(y, 3.6) * 0.45;
          float f = smoothstep(2.0, 6.0, max(w.x, w.y)); c = mix(c * 0.22, c, mix(max(max(bar, post), rail), 0.42, f)); }
        else if (vWall.z > 0.5) {
          vec2 q = vWall.xy; bool side = vWall.z > 1.3 && vWall.z < 1.5; float kindOf = mod(floor(q.x / 1000.0), 3.0); bool tower = vWall.z > 2.5;
          // the faces of the high-rises: 0 wide windows between slabs, 1 windows punched in masonry, 2 ribbons, 3 a skin of glass, 4 bays of balconies, 5 wide panes between close ribs, 6 a blank wall with a double column of small windows, 7 a blank wall
          float ty = tower ? floor((vWall.z - 3.0) * 10.0 + 0.5) : 0.0;
          vec2 cell = !tower ? vec2(side ? 9.5 : kindOf < 0.5 ? 8.5 : kindOf < 1.5 ? 6.6 : 11.0, 10.8) : ty == 1.0 ? vec2(9.5, 10.4) : ty == 2.0 ? vec2(20.0, 9.8) : ty == 3.0 ? vec2(5.0, 12.4) : ty == 5.0 ? vec2(12.8, 9.7) : ty > 5.5 ? vec2(8.0, 9.7) : vec2(8.0, 9.6), pn = ty == 1.0 ? vec2(0.23, 0.29) : ty == 2.0 ? vec2(0.485, 0.27) : ty == 3.0 ? vec2(0.45, 0.42) : ty == 5.0 ? vec2(0.40, 0.30) : ty > 5.5 ? vec2(0.17, 0.22) : vec2(0.40, 0.32);
          vec2 f = fract(q / cell); vec2 fw = fwidth(q / cell);
          float wx = smoothstep(0.26 - fw.x, 0.26 + fw.x, f.x) * (1.0 - smoothstep(0.74 - fw.x, 0.74 + fw.x, f.x));
          float wy = smoothstep(0.34 - fw.y, 0.34 + fw.y, f.y) * (1.0 - smoothstep(0.8 - fw.y, 0.8 + fw.y, f.y));
          if (tower) wx = smoothstep(0.06 - fw.x, 0.06 + fw.x, f.x) * (1.0 - smoothstep(0.94 - fw.x, 0.94 + fw.x, f.x));
          float win = wx * wy * step(${kind === 'sky' ? '-1.0' : '3.5'}, q.y);
          if (vWall.z > 1.5 && vWall.z < 2.5 && q.y < 11.0) win = wx * smoothstep(1.5, 2.5, q.y) * (1.0 - smoothstep(9.0, 10.0, q.y)) * 1.2;
          float some = 1.0; if (side) { some = step(0.48, hh(floor(q / cell) * vec2(1.0, 0.37) + 3.0)); win *= some; } // a side wall has a few windows, a party wall none
          float far = smoothstep(0.25, 0.6, max(fw.x, fw.y));
          if (!tower) { // masonry seen from the stand: stained and patched courses, a pale sill and lintel at each window, soot below the coping
            float px = max(fwidth(q.x), fwidth(q.y)), nr = 1.0 - smoothstep(0.5, 2.2, px), co = 1.0 - smoothstep(0.12, 0.4, px);
            c *= 1.0 + nr * (0.34 * (vn(q * vec2(0.09, 0.05)) - 0.5) + 0.20 * (vn(q * vec2(0.7, 1.9)) - 0.5)) + co * 0.16 * (hh(floor(vec2(q.x * 1.4 + 0.5 * mod(floor(q.y * 3.0), 2.0), q.y * 3.0))) - 0.5);
            float sill = smoothstep(0.27, 0.29, f.y) * (1.0 - smoothstep(0.33, 0.35, f.y)) + smoothstep(0.79, 0.81, f.y) * (1.0 - smoothstep(0.86, 0.88, f.y));
            c = mix(c, vec3(0.50, 0.47, 0.42), sill * step(abs(f.x - 0.5), 0.29) * some * step(3.5, q.y) * nr * 0.6 * (1.0 - far));
          }
          // On a foreshortened face the vertical bays can disappear while the floors are
          // still distinct. Filter the two axes independently instead of flattening both.
          if (tower) {
            vec2 footprint = max(fw * 0.36, vec2(0.001));
            vec2 edge = abs(f - 0.5);
            vec2 pane = 1.0 - smoothstep(pn - footprint, pn + footprint, edge);
            pane = mix(pane, pn * 2.0, smoothstep(vec2(0.52), vec2(1.1), fw));
            win = pane.x * pane.y;
            if (ty > 5.5) { float col = mod(floor(q.x / 8.0), 11.0); win *= ty > 6.5 ? 0.0 : step(abs(abs(col - 5.0) - 1.0), 0.1); }
            float room = hh(floor(q / cell));
            float band = hh(vec2(floor(q.x / 24.0), floor(q.y / 38.4)));
            vec3 glass = vec3(0.064,0.106,0.148) + vec3(0.19,0.2,0.21) *
              (mix(room, 0.48, far) + (band - 0.5) * 0.6);
            if (ty == 4.0) { // one bay in three stands open: the slab's edge, a rail, and the shade behind
              float bay = step(mod(floor(q.x / 8.0), 3.0), 0.5), slab = 1.0 - smoothstep(0.10 - fw.y, 0.10 + fw.y, f.y), rail = 1.0 - smoothstep(0.42 - fw.y, 0.42 + fw.y, f.y); vec3 o = mix(mix(glass * 0.55, c * 0.55, rail), c * 1.18, slab); o = mix(o, c * 0.6, smoothstep(0.52, 1.1, fw.y)); glass = mix(glass, o, bay); win = mix(win, 1.0, bay * smoothstep(1.2, 0.5, fw.x)); }
            c = mix(c, glass, win);
          } else {
          win = mix(win, side ? 0.08 : 0.24, far);
          c = mix(c, vec3(0.085, 0.09, 0.095) + 0.12 * max(n.y, 0.0), clamp(win, 0.0, 1.0) * 0.8);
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
        float amb = tree ? 0.92 + 0.22 * n.y : high ? 0.60 + 0.10 * n.y : 0.82 - 0.06 * n.y; // the flats' shaded walls against the 17 June 2022 aerial
        c *= amb * dayAmb * (high ? vec3(1.0) : tree ? vec3(1.06, 1.0, 1.34) : vec3(0.97, 1.0, 1.07)) + (tree ? 0.62 + 0.38 * n.y : 1.0) * 0.82 * sunL * sunK * sunCol;
        ${kind === 'bld' || kind === 'block' ? 'c = mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, tree ? 0.70 : 0.7); if (tree) c *= mix(1.0, 1.2, sunK); else c *= mix(1.0, n.y > 0.9 && vWall.z < 0.5 ? 1.25 : high ? 1.35 : 1.8, sunK); // under a bright sky the walls and roofs light one another' : ''}
        c += lamp * glow * night * ${kind === 'sky' ? '0.55' : '0.62'};
        ${kind === 'bld' || kind === 'block' ? 'c *= 0.82 + 0.18 * smoothstep(-1.0, 14.0, vW.y);' : ''}
        // The haze uniform is already display-referred. Lift the shaded masonry
        // before blending it into the sky, keeping the darker base of each tower.
        if (high) {
          c = pow(max(c, vec3(0.0)), vec3(0.90)) * (0.81 + 0.19 * smoothstep(20.0, 350.0, vW.y));
          c = mix(c, haze, 0.12 * smoothstep(800.0, 3500.0, length(vW - cameraPosition)));
        }
        gl_FragColor = finish(c, vW);
      }`,
  });
}

/** Accumulates boxes, gables and blobs with position, normal, colour and a wall attribute for the window pattern. */
class FB {
  pos: number[] = []; nor: number[] = []; col: number[] = []; wall: number[] = []; idx: number[] = []; ctr: number[] = [];
  /** Everything added since the last call belongs to the building or tree at (e, n) of its block. */
  mark(e: number, n: number) { while (this.ctr.length / 2 < this.pos.length / 3) this.ctr.push(e, n); }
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
  /** A building on the grid, its sides and back in the paler common brick when it has a `front`: centre (e, n), `w` across (grid east), `d` deep (grid north), turned by `rot` radians;
   *  flat roof with a parapet line, or a gable with its ridge along d. */
  box(e: number, n: number, w: number, d: number, h: number, rot: number, wallK: THREE.Color, roofK: THREE.Color, kind: number, gable = 0, front = -1, rim = 0, y0 = -1.5) {
    const c = Math.cos(rot), s = Math.sin(rot);
    const corner = (i: number, j: number, y: number) => { const x = i * w / 2, z = j * d / 2; return P(e + x * c - z * s, n + x * s + z * c, y); };
    const ring: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let k = 0; k < 4; k++) {
      const [i0, j0] = ring[k], [i1, j1] = ring[(k + 1) % 4], len = k % 2 ? d : w;
      const kk = kind === 2 && k !== front ? 1 : kind; // shop windows on the street front only
      this.quad(corner(i0, j0, y0), corner(i1, j1, y0), corner(i1, j1, h + rim), corner(i0, j0, h + rim), front >= 0 && k !== front ? COMMON[Math.floor(Math.abs(e * 0.13 + n * 0.07)) % COMMON.length] : wallK, 0, len, 0, h + rim + 1.5, kk);
      if (rim) { // the parapet's inner face and its coping
        const a = 1 - 2 / w, b = 1 - 2 / d, p0 = corner(i0 * a, j0 * b, h + rim), p1 = corner(i1 * a, j1 * b, h + rim);
        this.quad(corner(i0, j0, h + rim), corner(i1, j1, h + rim), p1, p0, COPING, 0, 0, 0, 0, 0); this.quad(p0, p1, corner(i1 * a, j1 * b, h), corner(i0 * a, j0 * b, h), wallK, 0, 0, 0, 0, 0);
      }
    }
    if (!gable) this.quad(corner(-1, -1, h), corner(1, -1, h), corner(1, 1, h), corner(-1, 1, h), roofK, -w / 2, w / 2, -d / 2, d / 2, w > 14 && d > 14 && w < 600 && d < 600 && !rot ? (Math.round(w / 2) + 512 * Math.round(d / 2)) / 655360 : 0);
    else {
      const r = h + gable, ridge = (j: number) => { const z = j * d / 2; return P(e - z * s, n + z * c, r); };
      this.quad(corner(1, -1, h), corner(1, 1, h), ridge(1), ridge(-1), roofK, 0, 0, 0, 0, 0);
      this.quad(corner(-1, 1, h), corner(-1, -1, h), ridge(-1), ridge(1), roofK, 0, 0, 0, 0, 0);
      this.tri(corner(-1, -1, h), corner(1, -1, h), ridge(-1), wallK); this.tri(corner(1, 1, h), corner(-1, 1, h), ridge(1), wallK);
    }
  }
  /** A gable roof over a rectangle, its front (a, b) and back (c, d) corners on the grid; the ridge runs from front to back. */
  gable(a: number[], b: number[], c: number[], d: number[], h: number, rise: number, roofK: THREE.Color, wallK: THREE.Color) {
    const q = (p: number[], y: number) => P(p[0], p[1], y), f = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], r = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2], y = h - 0.4;
    this.quad(q(b, y), q(c, y), q(r, y + rise), q(f, y + rise), roofK, 0, 0, 0, 0, 0); this.quad(q(d, y), q(a, y), q(f, y + rise), q(r, y + rise), roofK, 0, 0, 0, 0, 0);
    this.tri(q(a, y), q(b, y), q(f, y + rise), wallK); this.tri(q(c, y), q(d, y), q(r, y + rise), wallK);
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
      if (kind >= 3 && kind < 3.55 && len > 38 && y1 - base > 85 && Math.hypot(p[2*i], p[2*i+1]) < 4900) {
        const dx = (p[2*j] - p[2*i]) / len, dz = (p[2*j+1] - p[2*i+1]) / len;
        const pt = (x: number, h: number, out: number) =>
          P(p[2*i] + dx*x + dz*out, p[2*i+1] + dz*x - dx*out, h); // the -9 below marks these faces for the shader: lit as the tower they stand on, not as a house wall
        const rib = wallK.clone().multiplyScalar(1.25);
        const strip = (x: number, a: number, b: number, y: number) =>
          this.quad(pt(x,base,a),pt(y,base,b),pt(y,y1,b),pt(x,y1,a),rib,0,0,-9,-9,0);
        const bays = Math.round(len / (kind > 3.45 ? 12.8 : 23));
        for (let k = 0; k <= bays; k++) {
          const left = k * (len - 2.6) / bays, right = left + 2.6;
          strip(left,0,1.3,left); strip(left,1.3,1.3,right); strip(right,1.3,0,right);
        }
        this.quad(pt(0,y1-4,1.4), pt(len,y1-4,1.4), pt(len,y1,1.4), pt(0,y1,1.4), rib,0,0,-9,-9,0);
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
      const sh = 0.7 + 0.3 * (py * 0.5 + 0.5); this.col.push(k.r * sh, k.g * sh, k.b * sh); this.wall.push(0, 0, -1);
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
    const me = new THREE.Mesh(this.geo(), m); me.raycast = () => {}; me.matrixAutoUpdate = false; return me;
  }
  /** A building on its own footprint (grid e,n, counter-clockwise): shops or flats on the front wall, few windows on the others. `rim`: a parapet with its coping. */
  lot(p: number[], h: number, front: number, frontKind: number, wallK: THREE.Color, sideK: THREE.Color, roofK: THREE.Color, rim: number, u: number, all = false) {
    const m = p.length / 2, y0 = -1.5, top = h + rim, pts: THREE.Vector2[] = [];
    for (let i = 0; i < m; i++) pts.push(new THREE.Vector2(p[2 * i], p[2 * i + 1]));
    const inn = rim ? pts.map((b, i) => { // a foot in from each corner, square to both its walls
      const a = pts[(i + m - 1) % m], c = pts[(i + 1) % m], l1 = b.distanceTo(a) || 1, l2 = c.distanceTo(b) || 1, n1 = [-(b.y - a.y) / l1, (b.x - a.x) / l1], n2 = [-(c.y - b.y) / l2, (c.x - b.x) / l2], d = Math.max(0.35, 1 + n1[0] * n2[0] + n1[1] * n2[1]);
      return new THREE.Vector2(b.x + (n1[0] + n2[0]) / d, b.y + (n1[1] + n2[1]) / d); }) : pts;
    let s = 1000 * (u % 3) + 19 * (u % 41);
    for (let i = 0; i < m; i++) {
      const j = (i + 1) % m, a = pts[i], b = pts[j], len = a.distanceTo(b), f = i === front;
      this.quad(P(a.x, a.y, y0), P(b.x, b.y, y0), P(b.x, b.y, top), P(a.x, a.y, top), f ? wallK : sideK, f ? s - (s % 1000) : s, (f ? s - (s % 1000) : s) + len, 0, top + 1.5, f ? frontKind : len > 9 ? (all ? 1 : 1.4) : 0);
      if (rim) { const c = inn[i], d = inn[j];
        this.quad(P(a.x, a.y, top), P(b.x, b.y, top), P(d.x, d.y, top), P(c.x, c.y, top), COPING, 0, 0, 0, 0, 0); this.quad(P(c.x, c.y, top), P(d.x, d.y, top), P(d.x, d.y, h), P(c.x, c.y, h), sideK, 0, 0, 0, 0, 0); }
      s += len;
    }
    if (m === 4) { const q = inn.map(v => P(v.x, v.y, h)); this.quad(q[0], q[1], q[2], q[3], roofK, 0, 0, 0, 0, 0); return; }
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(inn, [])) this.tri(P(inn[a].x, inn[a].y, h), P(inn[b].x, inn[b].y, h), P(inn[c].x, inn[c].y, h), roofK);
  }
  geo(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry(); if (this.ctr.length) g.setAttribute('ctr', new THREE.Float32BufferAttribute(this.ctr, 2));
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3)); g.setAttribute('wall', new THREE.Float32BufferAttribute(this.wall, 3));
    g.setIndex(this.pos.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.idx, 1) : new THREE.Uint16BufferAttribute(this.idx, 1));
    g.computeBoundingSphere(); return g;
  }
}
const BLOB = (() => { const g = new THREE.IcosahedronGeometry(1, 0); g.deleteAttribute('uv'); g.deleteAttribute('normal'); const m = (() => { const p = g.attributes.position, key = new Map<string, number>(), pos: number[] = [], idx: number[] = []; for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(3) + ',' + p.getY(i).toFixed(3) + ',' + p.getZ(i).toFixed(3); let j = key.get(k); if (j === undefined) { j = pos.length / 3; key.set(k, j); pos.push(p.getX(i), p.getY(i), p.getZ(i)); } idx.push(j); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setIndex(idx); return o; })(); return m; })();

const C = (h: number) => new THREE.Color(h);
const BRICK = [0x84503f, 0x774638, 0x8f5d4a, 0x6c4a3c, 0x996a52, 0x805643, 0xb39a78, 0xc2ab86, 0x9e8b6c, 0xa9a394].map(C);
// new flats and houses since the 1980s: dark red, buff, grey and cream (aerial-from-center-field-2022.jpg)
const BRICK_NOW = [0x6f4038, 0x7d5145, 0xb5a78f, 0x8f8a83, 0xc9c0ac, 0x5f4a42, 0xa79a88].map(C);
const FRAME = [0xc9c6bd, 0xa3aaa2, 0xb8b098, 0x8a9594, 0xbfb4a0].map(C);
// Flat roofs. 1951 aerial (research/img/neighborhood/loc_1951_aerial_grogan_full.jpg): about two in three of the flats' roofs are
// pale gravel, near white in the sun, the rest dark tar; every one has a brick parapet with a lighter coping, and chimneys along
// the party walls. 2022 aerials (public/photos/aerial-from-center-field-2022.jpg): white and silver membranes, pale gravel, some
// still dark. The change is spread from 1975, an assumption; before 1951 the same mix is held.
const ROOF_OLD = /* six in eight pale gravel, 1951 aerial */ [0x999489, 0x4a4744, 0x908b81, 0x9e998f, 0x95908a, 0x6b6660, 0x8b867d, 0x96918a].map(C), ROOF_NEW = [0x8f8d88, 0xa3a4a1, 0x504e4c, 0x85837e, 0xabacaa, 0x63615d, 0x979692, 0x787570].map(C), ROOF_NOW = [0xb8b6ae, 0xd4d2cb, 0xdedcd5, 0xa5a198, 0xc6c4bc, 0x77736c, 0xd6d4cd, 0x9a968d, 0xb4b0a6, 0xd0cec6].map(C), COPING = C(0x9c958a), COMMON = [0x9c8a76, 0x8d7b69, 0xaa9a85, 0x867769, 0x74594d, 0xb5a994].map(C);
/** How far the low city is built: every lot to here, then repeated blocks, then blocks in outline; beyond, painted. */
const OUTER = LITE ? 9500 : 13500, MIDDLE = LITE ? 5500 : 8200;
let ROOF = ROOF_OLD; const SHINGLE = [0x4f4a46, 0x5c544d, 0x6a5a50, 0x4a4d50].map(C);
// dark olive, some bluer, some yellower (public/photos/aerial-clark-addison-2022.jpg)
const GREEN = [0x596b41, 0x62703f, 0x4f6236, 0x6b7444, 0x566a42, 0x646c42].map(C); let LEAF = GREEN;

/** The far city for one year. */
export function buildFar(year: number, date?: string): THREE.Group {
  const g = new THREE.Group(); g.name = 'far-' + year;
  const when = season(date), bareK = C(0x64594a), goldK = C(0x9a8236), freshK = C(0x8a9a4c); // the leaves suit the day of the game
  LEAF = GREEN.map((k, i) => k.clone().lerp(freshK, when.fresh * 0.6).lerp(goldK, Math.min(1, when.turn * (0.5 + 0.25 * (i % 4)))).lerp(bareK, 1 - when.full));
  g.add(land(year)); ROOF = year >= 2008 ? ROOF_NOW : year >= 1975 ? ROOF_NEW : ROOF_OLD; // white membranes on about half by the 2022 aerial; from 2008 is an assumption
  const bld = new FB(), trees = new FB(), hi = new FB(), R = LITE ? 3300 : city() ? 5880 : 4800;
  const inNear = (e: number, n: number, pad: number) => e > NEAR.e0 - pad && e < NEAR.e1 + pad && n > NEAR.n0 - pad && n < NEAR.n1 + pad;
  const clark = (e: number, n: number) => Math.abs(e - clarkE(n)) * CLARK_K;
  const r2 = (e: number, n: number) => Math.hypot(e - PARK_C[0], n - PARK_C[1]);
  const vacant = year < 1916 ? 0.14 : year < 1930 ? 0.06 : 0.02, garages = year >= 1922, courts = year < 1912 ? 0.03 : year < 1930 ? 0.1 : 0.12;
  // street trees: young in 1914, full elms by mid-century, thinned by Dutch elm disease in the 1970s, replanted since
  const tS = year < 1920 ? 0.5 : year < 1932 ? 0.75 : year < 1968 ? 1.1 : year < 1992 ? 0.72 : year < 2008 ? 0.98 : year < 2015 ? 1.12 : 1.24; // 2022 aerial: crowns stand above the three-flats' roofs and cover close to half the view
  const tD = year < 1920 ? 0.55 : year < 1968 ? 0.9 : year < 1992 ? 0.45 : year < 2015 ? 0.8 : 0.9, elm = year < 1975;
  const trunkK = C(0x3d342c);
  const tree = (e: number, n: number, s: number, sd: number, to = trees, bare = false, fine = false) => {
    const p = P(e, n, 0), sc = s * tS * (0.5 + 0.95 * hash(sd * 1.7) ** 1.3), h = (elm ? 28 : 24) * sc, rx = (elm ? 19 : 15) * sc * (0.82 + 0.36 * hash(sd * 3.9)), k = LEAF[Math.floor(hash(sd * 2.3) * LEAF.length)];
    if (!bare) to.trunk(p.x, p.z, h * 0.7, 0.8 * sc, trunkK); // well into the crown, or it floats
    if (!fine) { to.blob(p.x, h * 0.86, p.z, rx * 1.08, rx * (elm ? 0.74 : 0.98), k, sd); return; }
    // near the park a crown is several masses of leaves, not one ball
    for (let i = 0; i < (LITE ? 3 : 5); i++) { const a = i * 1.57 + hash(sd * 5.3) * 6, q = i ? 0.55 * rx : 0; to.blob(p.x + Math.cos(a) * q, h * 0.9 + (i ? (hash(sd * 7.1 + i) - 0.75) * rx * 0.7 : rx * 0.24), p.z + Math.sin(a) * q, rx * (i ? 0.62 : 0.72), rx * (elm ? 0.52 : 0.64), k, sd + i * 13); }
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
  const blocked = (e: number, n: number, rad: number) => inNear(e, n, rad + 2) || clark(e, n) < 112 + rad || Math.abs(e - L_E) < 32 + rad || e > parkE(n) - 20 - rad
    || nearTall(e, n, rad);
  let sd = 0;
  const k0 = Math.floor((PARK_C[0] - R - SHEFFIELD_E) / BLOCK_E) - 1, k1 = Math.ceil((PARK_C[0] + R - SHEFFIELD_E) / BLOCK_E);
  const j0 = Math.floor((PARK_C[1] - R - ADDISON_N) / BLOCK_N) - 1, j1 = Math.ceil((PARK_C[1] + R - ADDISON_N) / BLOCK_N);
  /** One block, its south-west corner at (eW, nS): two rows of lots back to back on the alley, trees, shops on the arterials.
   *  `art`: which of its streets are arterials (west, east, south, north). `level` 0: everything; 1: without trunks and small
   *  things; 2: whole runs of lots as single buildings, for the edge of sight. */
  const fill = (b: FB, tr: FB, eW: number, nS: number, art: boolean[], ok: (e: number, n: number, rad: number) => boolean, level: number, rich: (e: number, n: number) => boolean) => {
    const eE = eW + BLOCK_E, nN = nS + BLOCK_N, hw = art.map(a => (a ? 40 : 33)), eMid = (eW + eE) / 2, nA = nS + hw[2], nB = nN - hw[3], one = b === tr;
    const mark = (e: number, n: number) => { if (one) b.mark(e - eW, n - nS); };
    const plant = (e: number, n: number, s: number, q: number) => { if (hash(q * 7.7) < (level === 0 ? 1 : level === 1 ? 0.55 : 0.3)) { tree(e, n, level < 2 ? s : s * 1.3, q, tr, level > 0, level === 0 && rich(e, n)); mark(e, n); } };
    for (const side of [-1, 1]) {
      // dir: from the front of the lot toward the alley; property line, alley line
      const shop = side < 0 ? art[0] : art[1], front = side < 0 ? eW + hw[0] : eE - hw[1], dir = -side, back = eMid - dir * 8, depth = Math.abs(back - front), K = level === 2 ? 3 : 1;
      let n = nA + (art[2] ? 70 : 0); const nEnd = nB - (art[3] ? 70 : 0);
      while (n < nEnd - 18) {
        sd++; const r = hash(sd * 1.913), roofK = ROOF[Math.floor(hash(sd * 6.9) * ROOF.length)];
        let lot = 25 * K, w: number, d: number, h: number, kind = 1, wallK: THREE.Color, rk = roofK, gable = 0, set: number;
        if (shop) { lot = (25 + Math.floor(hash(sd * 2.2) * 3) * 25) * (K > 1 ? 1.5 : 1); w = lot - 0.5; d = 60 + hash(sd * 3.1) * 30; h = 22 + Math.floor(hash(sd * 4.3) * 3) * 11; kind = 2; set = 0; wallK = BRICK[Math.floor(hash(sd * 5.1) * BRICK.length)]; }
        else if (r < courts) { lot = 75 + Math.floor(hash(sd * 2.2) * 3) * 25; w = lot - 6; d = Math.min(depth - 30, 95); h = 34 + hash(sd * 4.3) * 10; set = 12; wallK = BRICK[Math.floor(hash(sd * 5.1) * 7)]; }
        else if (r < courts + vacant) { n += 25; if (hash(sd * 8.1) < 0.6) { const q = front + dir * (40 + hash(sd) * 40); if (ok(q, n - 12, 6)) plant(q, n - 12, 0.8, sd); } continue; }
        else if (K === 1 && r < courts + vacant + (year < 1940 ? 0.3 : 0.2)) { w = 20; d = 36 + hash(sd * 3.1) * 14; h = 15 + hash(sd * 4.3) * 5; gable = 8 + hash(sd) * 3; set = 18; wallK = FRAME[Math.floor(hash(sd * 5.1) * FRAME.length)]; rk = SHINGLE[sd % SHINGLE.length]; }
        else { w = lot - 4 + hash(sd * 6.6) * 2; d = 55 + hash(sd * 3.1) * 25; h = hash(sd * 4.3) < 0.55 ? 25 + hash(sd) * 4 : 34 + hash(sd) * 4; set = 14 + hash(sd * 7.7) * 8; wallK = BRICK[Math.floor(hash(sd * 5.1) * BRICK.length)]; }
        wallK = wallK.clone().multiplyScalar(0.78 + 0.42 * hash(sd * 11.3));
        const cn = Math.min(n + lot / 2, nB - w / 2), ce = front + dir * (set + d / 2), rad = Math.max(w, d) / 2;
        if (ok(ce, cn, rad)) {
          // the building's long side runs east-west (back from the street); frame cottages have a gable to the street
          const near = level === 0 && rich(ce, cn);
          if (gable) b.box(ce, cn, w, d, h, Math.PI / 2, wallK, rk, kind, gable);
          else b.box(ce, cn, d, w, h, 0, wallK, rk, kind, 0, side < 0 ? 3 : 1, near ? 2.4 : 0);
          if (near && !gable) { // chimneys on the party wall, a hatch or skylight; plant on the roof from the 1970s (2022 aerials)
            for (const c of w > 40 ? [-0.32, 0.3] : [hash(sd * 1.3) - 0.5]) b.box(ce + c * d * 0.8, cn + (w / 2 - 1.6) * (hash(sd * 2.7 + c) < 0.5 ? -1 : 1), 3.4, 2.4, h + 6 + 2 * hash(sd * 3.3 + c), 0, wallK, trunkK, 0, 0, -1, 0, h);
            if (hash(sd * 4.7) < 0.6) b.box(ce + (hash(sd * 5.9) - 0.5) * d * 0.5, cn, 5, 4, h + 1.5, 0, C(0x8f9698), C(0x7d8a90), 0, 0, -1, 0, h);
            if (year >= 1975 && hash(sd * 8.3) < (year >= 2000 ? 0.7 : 0.3)) b.box(ce + (hash(sd * 9.7) - 0.5) * d * 0.6, cn + (hash(sd * 1.9) - 0.5) * w * 0.4, 4, 4, h + 4, 0, C(0xa3a8a9), C(0xb8bcbc), 0, 0, -1, 0, h);
          }
          // back porches and, on some, a bay the height of the front, so that a row of flats is not a row of boxes (1951 and 2022 aerials)
          if (level === 0 && !gable && !shop && w < 30 && r2(ce, cn) < (LITE ? 1500 : 3600)) {
            if (hash(sd * 7.9) < 0.8) b.box(ce + dir * (d / 2 + 3.6), cn, 7.2, w * (0.5 + 0.35 * hash(sd * 2.1)), h - 2, 0, C([0x8f8779, 0x7a7468, 0x9aa09c, 0x6f5c4a][sd % 4]), C(0x5a5650), 1.2);
            if (hash(sd * 5.3) < 0.55) b.box(ce - dir * (d / 2 + 1.5), cn + (hash(sd * 3.9) < 0.5 ? -1 : 1) * w * 0.22, 3, w * 0.42, h + (near ? 2.4 : 0), 0, wallK, COPING, 1);
          }
          mark(ce, cn);
          if (garages && !shop && level < 2 && hash(sd * 9.3) < 0.6) { const ge = back - dir * 11; if (ok(ge, cn, 12)) { b.box(ge, cn, 20, 20, 10, 0, BRICK[(sd * 3) % 6], ROOF[(sd * 7) % ROOF.length], 0); mark(ge, cn); } }
          if (!shop && hash(sd * 4.9) < tD * 0.95) plant(front - dir * 8, cn + (hash(sd * 1.1) - 0.5) * 8, 1, sd + 7);
          if (!shop && hash(sd * 6.1) < tD * (year >= 1992 ? 0.8 : 0.55)) plant(ce + dir * (d / 2 + 16), cn, 0.85, sd + 11);
        }
        n += lot;
      }
    }
    // parkway trees along the east-west streets, and shops on the corners of their arterials
    ([[nS, 1, 2], [nN, -1, 3]] as [number, number, number][]).forEach(([ny, s, a]) => {
      if (!art[a]) { for (let e = eW + hw[0] + 18; e < eE - hw[1] - 10; e += 28) { sd++; const q = ny + s * (hw[a] - 8); if (hash(sd * 3.3) < tD && ok(e, q, 6)) plant(e, q, 1, sd); } return; }
      for (const [ea, eb] of [[eW + hw[0], eMid - 8], [eMid + 8, eE - hw[1]]]) for (let e = ea; e < eb - 20; e += 50) {
        sd++; const ce = e + 24, cn = ny + s * (40 + 32), h = 22 + Math.floor(hash(sd * 4.4) * 3) * 11;
        if (ok(ce, cn, 34)) { b.box(ce, cn, 48, 64, h, 0, BRICK[Math.floor(hash(sd * 5.5) * BRICK.length)], ROOF[Math.floor(hash(sd * 6.9) * ROOF.length)], 2, 0, s > 0 ? 0 : 2, level === 0 && rich(ce, cn) ? 2.4 : 0); mark(ce, cn); }
      }
    });
  };
  /** Every building within R where it stands. One the survey dates later than this year is not there yet: before 1930 its lot is empty, and after
   *  that an older building of two or three storeys stands on the same ground (an assumption: the district was built out by then). */
  const real = () => {
    // looking south-west in the aerial of 17 June 2022 (aerial-bleachers-2022) leaves cover two fifths of the city half a mile off and less beyond, not half
    const thinT = (r: number) => 1 - 0.55 * Math.min(1, Math.max(0, (r - 800) / 1600)) /* June 2022 aerial: green fills a third of the middle distance, an eighth of the far */;
    const M = mask(6400, LITE ? 1024 : 1536)!, RICHR = LITE ? 1500 : 2600;
    lots().forEach((l, i) => {
      const u = i + 1, r = r2(l.e, l.n); if (r > R) return;
      const h1 = hash(u * 1.913), h2 = hash(u * 4.31), h3 = hash(u * 5.17), h4 = hash(u * 6.93), h5 = hash(u * 8.37), near = r < RICHR;
      if (l.kind === 1) { // garages: from 1916, most by 1940 (assumed)
        if (year < 1916 + h1 * 24) return;
        const k = (h2 < 0.45 ? FRAME[Math.floor(h3 * FRAME.length)] : COMMON[Math.floor(h3 * COMMON.length)]).clone().multiplyScalar(0.7 + 0.35 * h4), rk = (h5 < 0.4 ? SHINGLE[u % SHINGLE.length] : ROOF[Math.floor(h4 * ROOF.length)]);
        bld.lot(l.p, 9.5 + 2 * h5, -1, 0, k, k, rk, 0, u); return;
      }
      let { st, yr, kind } = l; const old = yr === 0 ? 1895 + Math.floor(h1 * 30) : yr;
      if (year < old) { if (old < 1930) return; st = kind === 3 ? 2 : 2 + (h2 < 0.5 ? 1 : 0); yr = 1905; } else yr = old;
      const gable = kind === 4 && (l.yr ? yr < 1900 || year < l.yr ? h3 < 0.92 : yr < 1925 && h3 < (st === 1 ? 0.6 : 0.1) : yr < 1925 && h3 < (st === 1 ? 0.8 : 0.5)); // by the build year, as the 1951 aerial has it (survey.ts)
      const h = gable ? (st === 1 ? 12 + 3 * h1 : 20 + 4 * h1) : kind === 3 && st === 1 ? 18 + 6 * h1 : st === 1 ? 13 + 3 * h1 : st === 2 ? 24 + 5 * h1 : st === 3 ? 35 + 5 * h1 : 5 + 10.7 * st;
      const frame = gable || (kind === 4 && h3 > 0.86), tone = 0.78 + 0.55 * h4, wallK = (frame ? FRAME[Math.floor(h2 * FRAME.length)] : (yr >= 1985 ? BRICK_NOW : BRICK)[Math.floor(h2 * (yr >= 1985 ? BRICK_NOW : BRICK).length)]).clone().multiplyScalar(tone), sideK = frame ? wallK : yr >= 1985 && h5 < 0.6 ? wallK : COMMON[Math.floor(h5 * COMMON.length)].clone().multiplyScalar(0.72 + 0.5 * h3);
      const roofK = gable ? SHINGLE[Math.floor(h5 * SHINGLE.length)] : ROOF[Math.floor(hash(u * 6.9) * ROOF.length)].clone().multiplyScalar(0.95 + 0.4 * h1), m = l.p.length / 2, f = l.front, rim = gable || !near ? 0 : 0.9 + h2;
      if (kind === 3 && st >= 8) { // an outline over the whole lot with the tower's count: two storeys and one slab, as in build-towers.py
        const xs = l.p.filter((_, j) => !(j % 2)), ys = l.p.filter((_, j) => j % 2), a = Math.max(...xs) - Math.min(...xs), b = Math.max(...ys) - Math.min(...ys);
        bld.lot(l.p, 24, f, 1, wallK, wallK, roofK, rim, u, true); bld.box(l.e, l.n, a > b ? a * 0.8 : 75, a > b ? 75 : b * 0.8, h, 0, wallK, roofK, 1); return;
      }
      bld.lot(l.p, h, f, kind === 2 ? 2 : 1, wallK, kind === 3 && h5 < 0.6 ? wallK : sideK, roofK, rim, u, kind === 3 || st > 4);
      if (f < 0) return;
      const ax = l.p[2 * f], ay = l.p[2 * f + 1], bx = l.p[2 * ((f + 1) % m)], by = l.p[2 * ((f + 1) % m) + 1], len = Math.hypot(bx - ax, by - ay) || 1, tx = (bx - ax) / len, ty = (by - ay) / len, nx = ty, ny = -tx, rot = Math.atan2(ty, tx); // n points to the street
      let back = 0, lo = 1e9, hi = -1e9; for (let k = 0; k < m; k++) { const x = l.p[2 * k] - ax, y = l.p[2 * k + 1] - ay; back = Math.max(back, -(x * nx + y * ny)); lo = Math.min(lo, x * tx + y * ty); hi = Math.max(hi, x * tx + y * ty); }
      const at = (along: number, deep: number): [number, number] => [ax + tx * along - nx * deep, ay + ty * along - ny * deep], w = hi - lo, mid = (lo + hi) / 2;
      if (gable) { bld.gable(at(lo - 0.8, -0.8), at(hi + 0.8, -0.8), at(hi + 0.8, back + 0.8), at(lo - 0.8, back + 0.8), h, 0.42 * w, roofK, wallK); }
      else if (near) {
        const put = (along: number, deep: number, a: number, d: number, y: number, k: number, rk: number) => { const [e, n] = at(along, deep); if (within(l.p, e, n)) bld.box(e, n, a, d, h + y, rot, C(k), C(rk), 0, 0, -1, 0, h); };
        if (yr < 1950) for (let k = 0; k < (back > 45 ? 2 : 1); k++) { const [e, n] = at(h4 < 0.5 ? lo + 2.4 : hi - 2.4, back * (0.25 + 0.5 * k + 0.1 * h1)); if (within(l.p, e, n)) bld.box(e, n, 2.4, 3.6, h + 5 + 2 * h2, rot, sideK, trunkK, 0, 0, -1, 0, h); }
        if (h5 < 0.7) put(mid + (h1 - 0.5) * w * 0.3, back * (0.35 + 0.4 * h3), 3.4, 4.6, 1.6, 0x8f9698, 0x7d8a90);
        if (year >= 1975) for (let k = 0, c = kind === 3 ? 9 : year >= 2000 ? 1 + Math.floor(h3 * 3) : h3 < 0.3 ? 1 : 0; k < c; k++) { const a = hash(u * 3.3 + k), b = hash(u * 7.1 + k), z = kind === 3 ? 6 + 7 * a : 3.2; put(lo + w * (0.15 + 0.7 * a), back * (0.12 + 0.76 * b), z, z, kind === 3 ? 5 : 3.6, 0x8b9091, 0x9da1a1); }
        if (year >= 2005 && st >= 3 && kind !== 3 && h2 > 0.86) { put(mid, back * 0.72, w * 0.6, 12, 9, 0x8c8378, 0x9b9890); } // stair heads of roof decks (2022 aerials)
      }
      // grey timber porches up the back of the flats (1951 and 2022 aerials)
      if (kind !== 3 && !gable && st > 1 && st < 5 && yr < 1945 && w > 17 && h4 < 0.8 && r < (LITE ? 1500 : 3600)) { const [e, n] = at(mid, back + 3.4); if (busyAt(M, e - nx * 5, n - ny * 5, 0) !== 1) bld.box(e, n, w * (0.5 + 0.35 * h1), 6.8, h - 2, rot, C([0x8f8779, 0x7a7468, 0x9aa09c, 0x6f5c4a][u % 4]), C(0x5a5650), 1.2); }
      // a tree in the yard behind
      if (kind !== 3 && hash(u * 6.1) < tD * (year >= 1992 ? 0.62 : 0.42) * thinT(r)) { const [e, n] = at(mid + (h2 - 0.5) * w, back + 14 + 10 * h3); if (!busyAt(M, e, n, 5) && !inNear(e, n, 0)) tree(e, n, 0.85, u + 11, trees, r > 3000, near); }
    });
    // the parkways: a tree about every 30 ft on both sides of the residential streets, fewer on the arterials
    let q = 0; const free = (e: number, n: number) => r2(e, n) < R && !inNear(e, n, 4) && !busyAt(M, e, n, 3) && !nearTall(e, n, 4);
    for (const s of city()!.s) { const hw = s[0]; if (hw === 8 || hw > 30) continue;
      for (let k = 1; k + 3 < s.length; k += 2) { const dx = s[k + 2] - s[k], dy = s[k + 3] - s[k + 1], L = Math.hypot(dx, dy); if (L < 30) continue;
        for (const side of [-1, 1]) for (let t = 26; t < L - 20; t += 29) { q++; if (hash(q * 3.3) > tD * (hw > 24 ? 0.3 : hw > 16 ? 0.6 : 0.95) * thinT(r2(s[k], s[k + 1]))) continue;
          const x = t + 8 * (hash(q * 1.7) - 0.5), o = side * (hw + 7), e = s[k] + dx / L * x - dy / L * o, n = s[k + 1] + dy / L * x + dx / L * o, r = r2(e, n); if (free(e, n)) tree(e, n, 1, q + 7, trees, r > 3000, r < RICHR); } } }
    for (const g of city()!.g) { if (g[0] === 2) continue; const p = g.slice(1), xs = p.filter((_, i) => !(i % 2)), ys = p.filter((_, i) => i % 2), step = g[0] ? 62 : 48; // the cemeteries are wooded, the parks open with trees about them (2022 aerials)
      for (let x = Math.min(...xs); x < Math.max(...xs); x += step) for (let y = Math.min(...ys); y < Math.max(...ys); y += step) { q++; const e = x + step * hash(q * 2.9), n = y + step * hash(q * 4.7); if (hash(q * 1.3) < (g[0] ? 0.4 : 0.72) && e < parkE(n) && within(p, e, n) && free(e, n)) tree(e, n, 1.15, q + 5, trees, true, r2(e, n) < RICHR); } }
    const T = city()!.t; for (let i = 0; i < T.length; i += 2) if (free(T[i], T[i + 1])) tree(T[i], T[i + 1], 0.9, i + 3, trees, r2(T[i], T[i + 1]) > 3000, r2(T[i], T[i + 1]) < RICHR);
    // the 'L' on its line, the Ravenswood branch from 1907
    city()!.l.forEach((s, j) => { if (j && year < 1907) return; for (let k = 0; k + 3 < s.length; k += 2) { const dx = s[k + 2] - s[k], dy = s[k + 3] - s[k + 1], L = Math.hypot(dx, dy), N = Math.ceil(L / 200);
      for (let i = 0; i < N; i++) { const e = s[k] + dx * (i + 0.5) / N, n = s[k + 1] + dy * (i + 0.5) / N; if (r2(e, n) > R || (Math.abs(e - L_E) < 60 && n > NEAR.n0 - 100 && n < NEAR.n1 + 100)) continue;
        const rot = Math.atan2(-dx, dy), w = j ? 27 : 50; bld.box(e, n, w, L / N + 3, 17, rot, C(0x6c6258), C(0x4e4a44), 0); bld.box(e, n, w - 4, L / N + 3, 19.5, rot, C(0x3b3d3c), C(0x4a4642), 0); } } });
    for (const [a, b] of [[NEAR.n0 - 100, NEAR.n0 - 2], [NEAR.n1 + 2, NEAR.n1 + 100]]) { bld.box(L_E, (a + b) / 2, 34, b - a, 17, 0, C(0x6c6258), C(0x4e4a44), 0); bld.box(L_E, (a + b) / 2, 30, b - a, 19.5, 0, C(0x3b3d3c), C(0x3a3836), 0); }
  };
  const RICH = LITE ? 1500 : 2600, rich = (e: number, n: number) => r2(e, n) < RICH, arts = (k: number, j: number) => [ART_E.has(k), ART_E.has(k + 1), ART_N.has(j), ART_N.has(j + 1)];
  const inR = (k: number, j: number) => r2(SHEFFIELD_E + (k + 0.5) * BLOCK_E, ADDISON_N + (j + 0.5) * BLOCK_N) <= R + (city() ? 190 : 0);
  if (city()) real(); else for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) if (inR(k, j)) fill(bld, trees, SHEFFIELD_E + k * BLOCK_E, ADDISON_N + j * BLOCK_N, arts(k, j), (e, n, rad) => !blocked(e, n, rad), 0, rich);

  // The outer city, to two and a half miles: a few blocks of the same stock, each drawn many times over (the 2022 aerials show
  // it running to the horizon). It is seen only from high up (engine.ts hides it from eye level); past it the land is painted.
  const outer = new THREE.Group(); outer.name = 'outer-city'; g.add(outer);
  const kinds: boolean[][] = [[false, false, false, false], [false, false, false, false], [false, false, false, false], [true, false, false, false], [false, true, false, false], [false, false, true, false], [false, false, false, true]], SECT = 6;
  const blockM = farMaterial('block'), put = new Map<string, THREE.Matrix4[]>(), J = Math.ceil(OUTER / BLOCK_N) + 1, Kn = Math.ceil(OUTER / BLOCK_E) + 1;
  for (let k = -Kn; k <= Kn; k++) for (let j = -J; j <= J; j++) {
    const e = SHEFFIELD_E + k * BLOCK_E, n = ADDISON_N + j * BLOCK_N, ce = e + BLOCK_E / 2, cn = n + BLOCK_N / 2, d = r2(ce, cn);
    if (inR(k, j) || d > OUTER || e + BLOCK_E > parkE(cn) - 10 || nearTall(ce, cn, 90)) continue;
    const far = d > MIDDLE ? 1 : 0, q = [k, k + 1, j, j + 1].map(v => v % 4 === 0), v = far || !q.includes(true) ? Math.floor(hash(k * 3.1 + j * 7.7) * 3) : 3 + q.indexOf(true);
    const s = Math.floor((Math.atan2(cn - PARK_C[1], ce - PARK_C[0]) / (2 * Math.PI) + 0.5) * SECT) % SECT, key = far + ',' + v + ',' + s; if (!put.has(key)) put.set(key, []);
    put.get(key)!.push(new THREE.Matrix4().setPosition(P(e, n, 0)));
  }
  const made = new Map<string, THREE.BufferGeometry>();
  for (const [key, at] of put) {
    const [far, v] = key.split(',').map(Number), id = far + ',' + v; let geo = made.get(id);
    if (!geo) { sd = 5000 + v * 977 + far * 311; const b = new FB(); fill(b, b, 0, 0, kinds[v], () => true, 1 + far, () => false); geo = b.geo(); made.set(id, geo); }
    const m = new THREE.InstancedMesh(geo, blockM, at.length); at.forEach((M, i) => m.setMatrixAt(i, M)); m.computeBoundingSphere(); m.raycast = () => {}; m.matrixAutoUpdate = false; outer.add(m);
  }
  // shops along Clark, both sides, turned to the street
  const ang = Math.atan2(1, -0.569); // the street's direction measured from grid east: the shops' fronts run along it
  if (!city()) for (let n = -4600; n < 4600; n += 30) for (const s of [-1, 1]) {
    sd++; const off = s * (40 + 35), e = clarkE(n) + off / CLARK_K, h = 22 + Math.floor(hash(sd * 4.4) * 3) * 11;
    if (inNear(e, n, 60) || r2(e, n) > R || Math.abs(e - L_E) < 70 || hash(sd * 2.9) < 0.08 || nearTall(e, n, 35)) continue;
    bld.box(e, n, 30, 70, h, ang, BRICK[Math.floor(hash(sd * 5.5) * BRICK.length)], ROOF[Math.floor(hash(sd * 6.9) * ROOF.length)], 2, 0, s > 0 ? 2 : 0, rich(e, n) ? 2.4 : 0);
  }
  // the 'L': an embankment with retaining walls, later the steel structure, past the modelled blocks
  if (!city()) for (const [a, b] of [[-4800, NEAR.n0 - 2], [NEAR.n1 + 2, 4800]]) {
    for (let n = a; n < b; n += 200) { const n2 = Math.min(b, n + 200), c = (n + n2) / 2; if (r2(L_E, c) > R) continue; bld.box(L_E, c, 34, n2 - n, 17, 0, C(0x6c6258), C(0x4e4a44), 0); bld.box(L_E, c, 30, n2 - n, 19.5, 0, C(0x3b3d3c), C(0x3a3836), 0); }
  }
  // the high-rises, each where it stands.
  // Checked against the photographs from the park with fitted cameras (research/catalog/towers.md): Park Place Tower behind
  // the scoreboard and Gill Park to its right in 1988 and 1995, the four towers of 3550 and 3600 N Lake Shore Drive in 1970,
  // and the row along the lake in the 2022 aerial.
  for (const t of tall) {
    // How each is faced follows its age and colour: punched masonry before the war, glass skins on the dark ones, then slabs, ribbons
    // and balconies in turn. Which of the last three a building has is made up unless towers.md says.
    const m = t.p.length / 2, k = C(t.k), lum = k.r * 0.3 + k.g * 0.59 + k.b * 0.11, u = hash(t.n * 3.7 + 1), type = t.f ?? (t.from < 1946 ? 1 : lum < 0.07 ? 3 : u < 0.36 ? 4 : u < 0.55 ? 2 : u < 0.68 ? 1 : 0);
    hi.prism(t.p, t.y0, t.y1, k, ROOF[1 + t.n % 4], t.y1 < 40 ? 0 : 3 + type / 10);
    // the lift house and plant on the roof (generic; every high-rise in the 2022 aerials has one)
    // but not on the blank end walls and cores that were added by hand (types 6 and 7)
    if (t.y1 > 90 && !(type >= 6)) {
      let e = 0, n = 0, e0 = 1e9, e1 = -1e9, n0 = 1e9, n1 = -1e9; for (let i = 0; i < m; i++) { const x = t.p[2 * i], y = t.p[2 * i + 1]; e += x / m; n += y / m; e0 = Math.min(e0, x); e1 = Math.max(e1, x); n0 = Math.min(n0, y); n1 = Math.max(n1, y); }
      const inside = (x: number, y: number) => { let c = false; for (let i = 0, j = m - 1; i < m; j = i++) { const ax = t.p[2 * i], ay = t.p[2 * i + 1], bx = t.p[2 * j], by = t.p[2 * j + 1]; if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) c = !c; } return c; };
      const w = (e1 - e0) * (0.26 + 0.2 * u), d = (n1 - n0) * (0.3 + 0.16 * hash(t.n * 5.1)), hs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      if (hs.every(([i, j]) => inside(e + i * w / 2, n + j * d / 2)) && !tall.some(o => o !== t && o.y1 > t.y1 && Math.hypot(o.p[0] - e, o.p[1] - n) < Math.max(e1 - e0, n1 - n0))) {
        const top = t.y1 + 11 + 9 * hash(t.n * 2.9); hi.box(e, n, w, d, top, 0, t.r ? C(t.r) : k.clone().multiplyScalar(0.8), ROOF[2], 0, 0, -1, 0, t.y1);
        hi.box(e + w * 0.2, n - d * 0.1, w * 0.34, d * 0.4, top + 7, 0, C(0x8c8f90), ROOF[3], 0, 0, -1, 0, top);
      }
    }
  }
  const leafy = farMaterial('tree'); leafy.uniforms.thin.value = 0.9 * (1 - when.full);
  for (const m of [bld.mesh(farMaterial('bld')), trees.mesh(leafy)]) if (m) { m.updateMatrix(); g.add(...sectors(m, 150, -150, 8)); } // 365,000 triangles on a phone, most of them behind the viewer
  // the high-rises can be picked for their note (features.ts: skyline)
  const hm = hi.mesh(farMaterial('bld')); if (hm) { hm.updateMatrix(); hm.userData.feature = 'skyline'; hm.raycast = THREE.Mesh.prototype.raycast; g.add(hm); }
  const sky = skyline(year); if (sky) g.add(sky);
  return g;
}

/** The downtown skyline, five miles off to the south-south-east, each tower at its true place and size
 *  (from each one's latitude and longitude). Heights are to the roof; masts and spires added where they stand. */
function skyline(year: number): THREE.Mesh | null {
  const b = new FB();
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
    const ee = (lon - lon0) * kx, nn = (lat - lat0) * ky, s = 1, e = ee, n = nn;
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
  // rings, so no one triangle spans from underfoot to the horizon
  const g = new THREE.RingGeometry(0, 4, 96, 4), gp = g.attributes.position, RINGS = [0, 2500, 9000, 25000, 62000];
  for (let i = 0; i < gp.count; i++) { const l = Math.hypot(gp.getX(i), gp.getY(i)), r = RINGS[Math.round(l)]; gp.setXYZ(i, l ? gp.getX(i) / l * r : 0, 0, l ? -gp.getY(i) / l * r : 0); }
  g.computeBoundingSphere();
  const m = new THREE.ShaderMaterial({
    uniforms: { sceneExposure: EXPOSURE, hazeL: DAY.hazeL, haze: DAY.haze, fogD: DAY.fogD, sun: DAY.sun, early: { value: year < 1930 ? 1 : 0 }, dayAmb: DAY.amb, sunK: DAY.sunK, night: DAY.night, sunCol: DAY.sunCol, lamps: { value: year < 1956 ? 0.6 : 1 }, real: { value: city() ? 1 : 0 }, plan: { value: mask(6400, LITE ? 1024 : 1536)?.tex ?? null }, treed: { value: year < 1920 ? -0.12 : year < 1968 ? 0.06 : year < 1992 ? -0.05 : 0.03 } },
    vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.0); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: common + /* glsl */`
      varying vec3 w; uniform float early, lamps, treed, real; uniform sampler2D plan;
      const vec4 LK[${LAKE.length}] = vec4[${LAKE.length}](${LAKE.map(q => 'vec4(' + q.map(v => v.toFixed(1)).join(',') + ')').join(', ')});
      /** The shore, the Drive and the park's west edge at a grid north. */
      vec3 lake(float n) { vec3 r = LK[0].yzw; for (int i = 0; i < ${LAKE.length - 1}; i++) if (n >= LK[i].x) r = mix(LK[i].yzw, LK[i + 1].yzw, clamp((n - LK[i].x) / (LK[i + 1].x - LK[i].x), 0.0, 1.0)); return r; }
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
        // to 5,900 ft the streets, alleys, parks and paved lots are the real ones (lowcity.ts)
        vec4 pl = texture2D(plan, (vec2(e, n) - 150.0) / 12800.0 + 0.5); float fwP = max(fwidth(e) + fwidth(n), 0.5) * 0.7, dR = (0.5 - pl.r) * 80.0, dA = (0.5 - pl.g) * 80.0, inn = real * (1.0 - step(${(LITE ? 3400 : 5950).toFixed(1)}, length(vec2(e, n) - 150.0)));
        if (inn > 0.5) {
          c = mix(vec3(0.40, 0.45, 0.35), vec3(0.47, 0.47, 0.40), n2(f / 40.0)) * (0.92 + 0.12 * n2(f / 9.0));
          c = mix(c, vec3(0.33, 0.44, 0.25) * (0.88 + 0.24 * n2(f / 60.0)), pl.b); c = mix(c, vec3(0.42, 0.42, 0.41) * (0.94 + 0.1 * n2(f / 25.0)), pl.a);
          c = mix(c, alley, 1.0 - smoothstep(-fwP, fwP, dA)); c = mix(c, walk, (1.0 - smoothstep(-fwP, fwP, abs(dR - 13.0) - 2.7)) * (1.0 - pl.b));
          c = mix(c, asphalt * (0.95 + 0.08 * n2(f / 30.0)), 1.0 - smoothstep(-fwP, fwP, dR)); }
        // beyond the last blocks: roofs, walls and trees too small to tell apart, in patches; each scale of patch fades out
        // as it shrinks below a pixel
        float carpet = smoothstep(${(OUTER - 700).toFixed(1)}, ${(OUTER + 200).toFixed(1)}, r), px = max(length(dFdx(f)), length(dFdy(f)));
        float t1 = mix(0.5, n2(f / 70.0), 1.0 - smoothstep(30.0, 140.0, px)), t2 = mix(0.5, n2(f / 260.0 + 7.0), 1.0 - smoothstep(110.0, 520.0, px)), t3 = n2(f / 1500.0 + 3.0);
        float leafy = smoothstep(0.30, 0.68, t1 * 0.45 + t2 * 0.35 + t3 * 0.2 + treed), pale = smoothstep(0.55, 0.85, mix(0.45, h2(floor(f / vec2(75.0, 60.0))), 1.0 - smoothstep(30.0, 150.0, px)));
        vec3 city = mix(mix(vec3(0.40, 0.33, 0.29), vec3(0.72, 0.69, 0.64), pale * 0.8), vec3(0.25, 0.34, 0.19), leafy * 0.5);
        c = mix(c, city, carpet);
        // Lake Shore Drive, Lincoln Park, the shore and the lake
        vec3 L = lake(n); float shore = L.x + 60.0 * sin(n / 610.0);
        c = mix(c, mix(vec3(0.36, 0.47, 0.27), vec3(0.24, 0.34, 0.18), smoothstep(0.35, 0.7, n2(f / 120.0) * 0.6 + n2(f / 34.0) * 0.4)), step(L.z, e));
        c = mix(c, asphalt, inn > 0.5 ? 1.0 - smoothstep(-fwP, fwP, dR) : band(e - L.y, 50.0, fwE) * step(n, 13600.0));
        // sand and water by how much of the pixel each covers: from the air the beach is thinner than one, and a hard edge broke into dashes
        float ew = max(fwidth(e), 4.0), inSand = clamp((e - shore + 60.0) / ew + 0.5, 0.0, 1.0), inLake = clamp((e - shore) / ew + 0.5, 0.0, 1.0);
        c = mix(mix(c, vec3(0.78, 0.74, 0.62), inSand), mix(vec3(0.38, 0.60, 0.70), vec3(0.22, 0.46, 0.68), smoothstep(0.0, 2600.0, e - shore)) + 0.04 * n2(f / 400.0), inLake);
        c *= dayAmb * (0.6 + 0.4 * sunK);
        // street lights after dark: sodium orange on the grid and the arterials (incandescent before the 1950s), a glow
        // over the far carpet of the city
        vec3 lampC = mix(vec3(1.0, 0.82, 0.55), vec3(1.0, 0.62, 0.28), lamps);
        // pools under the lamps, about 130 ft apart, that run together with distance
        vec2 lp = vec2(mod(e, 130.0), mod(n, 130.0)) - 65.0; float run = smoothstep(20.0, 90.0, px);
        float pool = max(band(dn, 40.0, fwN) * mix(exp(-lp.x * lp.x / 900.0), 0.42, run), band(de, 40.0, fwE) * mix(exp(-lp.y * lp.y / 900.0), 0.42, run));
        pool = max(pool, band(dCl, 40.0, max(fwE, fwN)) * 0.6) * (1.0 - carpet); if (inn > 0.5) { pool = 0.42 * (1.0 - smoothstep(0.0, 26.0, dR)); de = dn = max(dR + 16.0, 0.0); }
        c += lampC * night * (pool * (0.12 + 0.26 * (1.0 - smoothstep(14.0, 38.0, min(min(de, dn), abs(dCl))))) + carpet * 0.16 * (0.5 + 0.7 * h2(floor(f / vec2(210.0, 180.0))) * (1.0 - smoothstep(150.0, 600.0, px)))) * (1.0 - step(L.z, e));
        c = mix(c, haze * vec3(0.61, 0.67, 0.73), smoothstep(6000.0, 30000.0, r)); c = mix(c, haze, smoothstep(45000.0, 90000.0, r)); // the aerial of 17 June 2022 looking south-west: the last of the ground is blue haze, a third darker than the sky over it
        gl_FragColor = finish(c, w); }`,
  });
  const land = new THREE.Mesh(g, m); land.position.set(150, -1.5, -150); land.renderOrder = -1; land.raycast = () => {};
  return land;
}
