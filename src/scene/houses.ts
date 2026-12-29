import * as THREE from 'three';
import { registerCache } from './cache';
import { DAY } from './daylight';
import { dist, hash, type P2 } from './geom';
import { GB } from './props';
import { RELIEF } from './textures';

// The flats and houses round the park. Until 26 Dec 2026 each front was one flat wall with a picture of a front on it, bay, windows,
// steps and all, in bricks twice their true height, and the side walls were a second, paler picture. Now
//  - the shape is built: bays stand out from the wall, the raised basement, the steps to the door, the cornice (`layout`, `Walls`);
//  - the surface is worked out in the shader in feet (`houseMat`): bricks 8 1/2 by 2 2/3 in, windows set back in the wall with the sun's
//    shadow in the reveal, two sashes, a blind or curtains and a dim room behind the glass. No picture is held for any of it.
// What it rests on: the bays that the map's own outlines show (3617-3651 N Sheffield, 1040-42 W Waveland); the photographs of
// 1978 (research/img/neighborhood/wc_Wrigley_Rooftops_780819b.jpg), June 2006 (research/img/p2/outfield/ov_169954834.jpg,
// ov_169955121.jpg), 2009 (ov_3614953812.jpg), 2010 (ov_4564379664.jpg) and 2022 (research/img/p2/flickr/51816012305.jpg):
// three-sided bays the full height of the front, a stone basement, a flight of steps to a door with a stone surround, a heavy
// cornice, wide windows of three lights beside single ones. Where a building has no photograph of its own, which of these it has
// is made up, and so is everything behind the glass. No words are drawn.

/** What one storey of one stretch of wall carries. */
export const OPEN = { none: 0, one: 1, wide: 2, two: 3, door: 4, side: 5, cellar: 6, porch: 7, french: 8, loft: 9 } as const;
/** What a wall is made of. */
export const WALL = { red: 0, brown: 1, stone: 2, buff: 3, common: 4, board: 5, base: 6, trim: 7, metal: 8, cream: 9, salmon: 10, umber: 11, sand: 12 } as const;

/** Lightest and darkest brick or block and the joint, for each wall; the means are those of the pictures they replace (FACE_K in
 *  context.ts, read from photographs: research/catalog/outfield.md B6, B9). */
const KS: [string, string, string][] = [
  ['#7c3528', '#a24e3a', '#6a5048'], ['#5a372b', '#7d5040', '#4a3a33'], ['#aea796', '#c6c0b0', '#8d887b'], ['#ad8f60', '#cbb083', '#94846a'], ['#7f6250', '#b49a7e', '#8f8474'],
  ['#dedcd6', '#eceae4', '#8f8d88'], ['#958e7e', '#aca595', '#736d61'], ['#c3bcab', '#d0c9b8', '#8d887b'], ['#4b5248', '#5d655a', '#2f352e'], ['#d2cab8', '#dcd5c5', '#9a9484'],
  // the smooth salmon brick of the 1990s rooftop buildings and the brown-red of 1040-42 W Waveland, and the pale buff of 1032, set against the 2012 photograph from the
  // upper deck (research/catalog/outfield.md, "Waveland row measured")
  ['#97614f', '#b37a68', '#9c8a7c'], ['#745046', '#8d6459', '#665650'], ['#b8a48a', '#cfbda3', '#a3927b'],
];
const vec = (hex: string) => { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
const list = (name: string, i: number) => `const vec3 ${name}[${KS.length}] = vec3[${KS.length}](${KS.map(k => vec(k[i])).join(', ')});`;

const GLSL = /* glsl */`
  varying vec2 vHs; flat varying vec4 vWl, vWk; uniform vec3 houseSun; uniform float houseNight;
  ${list('HLO', 0)} ${list('HHI', 1)} ${list('HMO', 2)}
  float hh(vec2 p) { p = fract(p * vec2(0.1031, 0.1131)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 17.17); }
  float hn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); }
  /** How much of a pixel w wide at p lies in the box round c. */
  float hbox(vec2 p, vec2 c, vec2 h, vec2 w) { vec2 a = clamp((h - abs(p - c)) / w + 0.5, 0.0, 1.0); return a.x * a.y; }
  bool brick(int m) { return m < 2 || m == 3 || m == 4 || m > 9; }
  /** The wall itself at q (feet along and up), rel: how far it stands out, in feet. */
  vec3 masonry(vec2 q, int m, vec2 w, float sd, out float rel) {
    rel = 0.0; vec3 lo = HLO[m], hi = HHI[m], mo = HMO[m], c; float px = max(w.x * 0.35, w.y);
    if (brick(m)) { // brick; every sixth course of the common brick shows its ends
      float r = floor(q.y / 0.2222), bw = m == 4 && mod(r, 6.0) > 4.5 ? 0.354 : 0.7083, x = q.x / bw + 0.5 * mod(r, 2.0), i = floor(x);
      vec2 f = vec2(fract(x) * bw, fract(q.y / 0.2222) * 0.2222), e = min(f, vec2(bw, 0.2222) - f), k = clamp((e - 0.017) / w + 0.5, 0.0, 1.0); float a = hh(vec2(i, r)), b = hh(vec2(r + 5.3, i));
      float fade = smoothstep(0.05, 0.17, px), in1 = k.x * k.y; vec3 brick = mix(lo, hi, a) * (b > 0.94 ? 0.6 : b < 0.05 ? 1.18 : 1.0);
      vec3 far = mix(mo, (lo + hi) * 0.47, 0.80); if (m == 4) { float pt = hn(q * vec2(0.45, 1.1) + sd * 40.0) * 0.45 + hn(q * vec2(1.6, 4.1)) * 0.55; brick = mix(brick, hi * 0.95, 0.5 * smoothstep(0.55, 0.8, pt)) * mix(1.0, 0.72, smoothstep(0.5, 0.2, pt)); far *= 0.80 + 0.38 * pt; }
      c = mix(mix(mo, brick, in1), far, fade); rel = in1 * 0.022 * (1.0 - fade);
    } else if (m == 2 || m == 6 || m == 9) { // cut stone; the basement's blocks are longer and rougher
      float ch = m == 6 ? 0.95 : 1.02, r = floor(q.y / ch), len = m == 9 ? 4.0 : 2.1 + 1.3 * hh(vec2(r, sd)), x = q.x / len + hh(vec2(r, sd + 3.0)), i = floor(x);
      vec2 f = vec2(fract(x) * len, fract(q.y / ch) * ch), e = min(f, vec2(len, ch) - f), k = clamp((e - 0.02) / w + 0.5, 0.0, 1.0);
      float fade = smoothstep(0.15, 0.6, px), grit = m == 6 ? hn(q * 3.1) * 0.6 + hn(q * 7.7) * 0.4 : hn(q * 5.0) * 0.3 + 0.35;
      c = mix(mo, mix(lo, hi, hh(vec2(i, r))) * (0.88 + 0.24 * grit), k.x * k.y); c = mix(c, (lo + hi) * 0.495, fade); rel = (k.x * k.y * 0.03 + (m == 6 ? grit * 0.05 : 0.0)) * (1.0 - fade);
    } else if (m == 5) { // clapboards, four inches to the weather, each with a thin shadow under its edge
      float f = fract(q.y / 0.36), r = floor(q.y / 0.36), fade = smoothstep(0.06, 0.25, w.y), e = min(f, 1.0 - f) * 0.36; c = mix(lo, hi, hh(vec2(r, floor(q.x / 11.0 + hh(vec2(r, 1.0))))));
      c = mix(c * (1.0 - 0.55 * clamp((0.017 - e) / w.y + 0.5, 0.0, 1.0) * min(1.0, 0.034 / w.y)) * (1.0 - 0.16 * smoothstep(0.55, 1.0, f) * (1.0 - fade)), (lo + hi) * 0.46, fade);
    } else c = mix(lo, hi, hn(q * 1.7)); // smooth trim, painted metal
    if (brick(m)) { // each building was laid from its own lot of brick: darker or paler, toward plum or toward orange
      float a = fract(sd * 37.13) - 0.5, b = fract(sd * 71.7) - 0.5; c *= vec3(1.0 + 0.34 * a + 0.07 * b, 1.0 + 0.34 * a - 0.05 * b, 1.0 + 0.30 * a - 0.20 * b);
      if (m == 4) { // side and back walls: a lower part once painted and worn off, and stretches pointed again in pale mortar
        float worn = hn(q * vec2(0.8, 0.5) + sd * 11.0) * 0.6 + hn(q * vec2(3.1, 2.3)) * 0.4, top = 9.5 + 9.0 * fract(sd * 13.7); if (fract(sd * 19.3) < 0.24) c = mix(c, vec3(0.50, 0.48, 0.43) * (0.8 + 0.3 * worn), smoothstep(0.36, 0.50, worn) * smoothstep(0.1, -0.1, q.y - top) * 0.75);
        vec2 z = floor(q / vec2(13.0, 7.0) + sd); if (hh(z + 3.3) < 0.14) c = mix(c, vec3(0.46, 0.41, 0.35), 0.35 * smoothstep(0.42, 0.52, hn(q * vec2(0.35, 0.45) + sd * 5.0)));
      } }
    return c;
  }
  /** The opening nearest p in a stretch W wide and H high: centre, half its size, its kind (0 none) and how deep it is set back. */
  float opening(int k, vec2 p, float W, float H, float sd, out vec2 c, out vec2 h, out float dep) {
    float t = 1.0, sill = 2.6, head = min(H - 1.7, 9.2); dep = 0.45; c = vec2(W * 0.5, 0.0); h = vec2(0.1);
    if (k == 0) return 0.0;
    if (k == 1) h.x = min(1.45, W * 0.5 - 0.6);
    else if (k == 2) { h.x = min(3.7, W * 0.5 - 0.75); t = h.x > 2.4 ? 2.0 : 1.0; }
    else if (k == 3) { c.x = p.x < W * 0.5 ? W * 0.27 : W * 0.73; h.x = min(1.45, W * 0.25 - 0.6); }
    else if (k == 4) { h.x = min(2.1, W * 0.5 - 0.6); sill = 0.0; head = min(H - 1.6, 9.0); dep = 0.9; t = 3.0; }
    else if (k == 5) { float n = max(1.0, floor(W / 9.0)), cw = W / n, i = clamp(floor(p.x / cw), 0.0, n - 1.0); c.x = (i + 0.5 + (hh(vec2(i, sd * 91.0)) - 0.5) * 0.3) * cw; h.x = min(1.3, cw * 0.5 - 0.5); head = 8.4; dep = 0.35; t = hh(vec2(i + 7.0, sd * 57.0)) < 0.3 ? 0.0 : 1.0; }
    else if (k == 6) { float n = max(1.0, floor(W / 7.0)), cw = W / n, i = clamp(floor(p.x / cw), 0.0, n - 1.0); c.x = (i + 0.5) * cw; h.x = min(1.4, cw * 0.5 - 0.6); sill = 1.1; head = H - 0.75; t = 4.0; }
    else if (k == 7) { h.x = W * 0.5 - 1.0; sill = 0.25; head = H - 1.3; dep = 5.0; t = 5.0; }
    else if (k == 8) { h.x = min(3.3, W * 0.5 - 1.0); sill = 0.2; t = 6.0; }
    else { h.x = W * 0.5 - 1.2; sill = 2.0; t = 2.0; }
    if (h.x < 0.45) return 0.0;
    h.y = (head - sill) * 0.5; c.y = (head + sill) * 0.5; return t;
  }
  /** What a window shows at q (feet from the lower left of an opening S in size), the look going on along d.
   *  c: colour, em: light from inside, g: how much of it is glass. */
  void sash(vec2 q, vec2 S, float t, vec3 d, vec2 w, float sd, float on, vec3 paint, out vec3 c, out vec3 em, out float g, out float pane) {
    float a = 0.0, b = S.x, bar = 0.17, y0 = 0.14, y1 = S.y - 0.14, id = 0.0; vec3 leaf = paint;
    if (t == 2.0) { a = q.x < S.x * 0.25 ? 0.0 : q.x < S.x * 0.75 ? S.x * 0.25 : S.x * 0.75; b = a == 0.0 ? S.x * 0.25 : a < S.x * 0.5 ? S.x * 0.75 : S.x; id = floor(a / S.x * 4.0); }
    else if (t == 3.0) { float dn = step(3.3, S.x); id = dn * step(S.x * 0.5, q.x); a = id * S.x * 0.5; b = dn > 0.5 ? a + S.x * 0.5 : S.x; bar = 0.42; leaf = mix(vec3(0.045, 0.022, 0.012), vec3(0.03, 0.035, 0.03), step(0.6, hh(vec2(sd, 4.4)))); }
    else if (t == 4.0 || t == 6.0) { float n = t == 4.0 ? 2.0 : max(2.0, floor(S.x / 1.6 + 0.5)); id = clamp(floor(q.x / S.x * n), 0.0, n - 1.0); a = id * S.x / n; b = a + S.x / n; bar = t == 4.0 ? 0.1 : 0.22; }
    float mid = S.y * 0.5, up = step(mid, q.y);
    if (t < 2.5) { y0 = up > 0.5 ? mid + 0.07 : 0.2; y1 = up > 0.5 ? S.y - 0.16 : mid - 0.07; }
    else if (t == 3.0) { mid = S.y - 1.7; up = step(mid, q.y); y0 = up > 0.5 ? mid + 0.2 : 2.6; y1 = up > 0.5 ? S.y - 0.2 : mid - 0.4; if (up > 0.5) { a = 0.0; b = S.x; bar = 0.2; leaf = paint; } }
    vec2 mc = vec2(a + b, y0 + y1) * 0.5, mh = vec2((b - a) * 0.5 - bar, (y1 - y0) * 0.5); g = hbox(q, mc, mh, w); pane = id * 2.0 + up;
    c = leaf * (t == 3.0 && up < 0.5 && g < 0.5 ? 0.8 + 0.4 * step(0.12, abs(fract(q.y / 1.1) - 0.5)) : 1.0); em = vec3(0.0); if (g <= 0.0) return;
    // behind the glass: a blind or curtains a hand's breadth in, and the room
    vec2 r1 = q + d.xy / d.z * 0.35; float sh = hh(vec2(sd + id * 0.13, 2.2)), drop = sh < 0.34 ? 0.0 : sh < 0.42 ? 0.95 : 0.12 + 0.5 * hh(vec2(sd, id + 8.8)), drape = step(0.62, hh(vec2(sd, 6.1)));
    vec3 cloth = mix(vec3(0.60, 0.54, 0.40), vec3(0.66, 0.66, 0.62), hh(vec2(sd, 1.1))), warm = mix(vec3(1.0, 0.60, 0.28), vec3(1.0, 0.80, 0.56), hh(vec2(sd, 3.7)));
    float dw = S.y * drop, covered = t < 2.5 ? smoothstep(-0.03, 0.03, r1.y - (S.y - dw)) : t == 3.0 || t == 4.0 ? step(0.6, sh) : 0.0;
    float edge = abs(r1.x - S.x * 0.5) / (S.x * 0.5), fold = drape * smoothstep(0.52, 0.56, edge + 0.08 * (1.0 - r1.y / S.y)) * step(t, 2.5);
    // the room: twelve feet deep, its side walls some feet beyond the window
    vec3 o = vec3(q.x + 3.0, q.y + 2.6, 0.0), sz = vec3(S.x + 6.0, 10.2, 12.0), e = d + vec3(1e-4, 1e-4, 1e-4); vec3 tt = vec3(((e.x > 0.0 ? sz.x : 0.0) - o.x) / e.x, ((e.y > 0.0 ? sz.y : 0.0) - o.y) / e.y, sz.z / max(e.z, 1e-3));
    float tm = max(0.0, min(tt.x, min(tt.y, tt.z))); vec3 h = o + e * tm, wall = mix(vec3(0.42, 0.38, 0.28), vec3(0.30, 0.36, 0.34), hh(vec2(sd, 5.9))), in1 = tm == tt.y ? (e.y > 0.0 ? vec3(0.5) : vec3(0.13, 0.08, 0.05)) : wall * (tm == tt.z && abs(h.x - sz.x * 0.35) < 1.3 && abs(h.y - 5.6) < 0.9 ? 0.35 : 1.0);
    vec3 lamp = h - vec3(sz.x * 0.5, 8.6, 6.0); float glow = 1.0 / (1.0 + dot(lamp, lamp) * 0.06);
    c = mix(c, mix(in1 * 0.16 * exp(-h.z * 0.10), cloth * mix(0.55, 0.50 + 0.07 * sin(r1.x * 15.0 + 3.0 * hn(vec2(r1.x * 2.0, sd * 9.0))), fold), max(covered, fold)), g);
    em = g * on * warm * mix(in1 * glow * 1.5, cloth * (0.34 + 0.05 * sin(r1.x * 15.0) * fold) * (1.0 - 0.25 * abs(r1.y / S.y - 0.5)), max(covered, fold));
  }`;

const MAIN = /* glsl */`
  float hGlass = 0.0, hSun = 1.0, hSky = 1.0, reliefH = 0.0, hRough = 0.93; vec3 hEm = vec3(0.0), hN = vec3(0.0);
  {
    vec2 p = vHs, w = max(fwidth(vHs), vec2(1e-3)); int kind = int(vWk.x + 0.5), m = int(vWk.y + 0.5); float W = vWl.x, H = vWl.y, sd = vWl.w, bld = vWk.w;
    vec3 P = -vViewPosition, U = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), N = normalize(vNormal), R = normalize(cross(U, N) + 1e-5), D = normalize(P), S = normalize((viewMatrix * vec4(houseSun, 0.0)).xyz);
    vec3 d = vec3(dot(D, R), dot(D, U), max(-dot(D, N), 0.02)), s = vec3(dot(S, R), dot(S, U), dot(S, N));
    vec2 q = vec2(p.x + vWk.z, p.y + vWl.z); float rel; vec3 c = masonry(q, m, w, bld, rel);
    // weather: broad stains, streaks running down, splash at the foot
    float st = hn(q * vec2(0.23, 0.19) + bld * 7.0) * 0.6 + hn(q * vec2(1.9, 0.13) + bld * 3.0) * 0.4; c *= (m == 5 || m == 8 ? 0.95 : 0.87) + 0.24 * st; c *= 1.0 - 0.22 * (1.0 - smoothstep(-0.6, 1.8, q.y + st));
    vec3 trim = m == 5 ? vec3(0.80, 0.79, 0.74) : m == 2 ? c * 1.06 : m == 4 ? vec3(0.36, 0.33, 0.27) : mix(HLO[7], HHI[7], hn(q * 3.0)) * (0.86 + 0.2 * st);
    // a band of stone at the floor line on half of the fronts
    if (kind > 0 && kind != 5 && kind != 6 && (m < 4 || m > 9) && fract(bld * 7.31) < 0.55) { float b = hbox(vec2(0.0, p.y), vec2(0.0, 0.28), vec2(9.0, 0.28), w); c = mix(c, trim, b); rel = mix(rel, 0.12, b); }
    vec2 oc, oh; float dep, t = opening(kind, p, W, H, sd, oc, oh, dep);
    if (kind == 5 && t < 0.5 && oh.y > 1.0) { // a window long bricked up: newer brick in the old opening, its lintel and sill left
      float in1 = hbox(p, oc, oh, w), edge = in1 - hbox(p, oc, oh - 0.07, w), l = hbox(p, vec2(oc.x, oc.y + oh.y + 0.36), vec2(oh.x + 0.02, 0.36), w), z = hbox(p, vec2(oc.x, oc.y - oh.y - 0.17), vec2(oh.x + 0.32, 0.17), w), r0;
      vec3 k = masonry(q + vec2(0.31, 0.1), hh(vec2(sd, bld)) < 0.3 ? 1 : 4, w, fract(bld + 0.37 + sd * 0.2), r0); c = mix(c, mix(k * 0.94, HMO[4] * 0.6, edge * 0.8), in1); c = mix(c, HLO[4] * 0.84 * (0.85 + 0.3 * step(0.12, fract(q.x / 0.24))), l); c = mix(c, trim, z); rel = mix(rel, 0.15, z); }
    if (t > 0.5) {
      vec2 lo = oc - oh, hi = oc + oh; float in1 = hbox(p, oc, oh, w);
      if (m == 5) { float b = hbox(p, oc + vec2(0.0, 0.08), oh + vec2(0.42, 0.5), w); c = mix(c, trim, b); rel = mix(rel, 0.07, b); }
      else if (t < 4.5) {
        float ext = m == 4 ? 0.02 : 0.38, b = hbox(p, vec2(oc.x, hi.y + 0.36), vec2(oh.x + ext, 0.36), w); vec3 lin = m == 4 ? HLO[4] * 0.86 * (0.85 + 0.3 * step(0.12, fract(q.x / 0.24))) : trim; c = mix(c, lin, b); rel = mix(rel, 0.06, b);
        if (t != 3.0) { b = hbox(p, vec2(oc.x, lo.y - 0.17), vec2(oh.x + 0.32, 0.17), w); c = mix(c, trim * 1.05, b); rel = mix(rel, 0.18, b);
          // the sill's own shadow, and the dirt that runs off its ends
          float under = lo.y - 0.34 - p.y, inX = clamp((oh.x + 0.32 - abs(p.x - oc.x)) / w.x + 0.5, 0.0, 1.0); if (under > 0.0) { hSun *= 1.0 - inX * step(under, 0.24 * max(s.y, 0.0) / max(s.z, 0.05)) * step(0.0, s.z); c *= 1.0 - inX * 0.22 * exp(-under * 0.9) * (0.4 + st); } }
      }
      if (in1 > 0.0) {
        // follow the look into the opening: to its side, its head or sill, or the frame set back in the wall
        vec2 a = clamp(p, lo, hi); vec3 t3 = vec3((d.x > 0.0 ? hi.x - a.x : lo.x - a.x) / (abs(d.x) < 1e-4 ? 1e-4 : d.x), (d.y > 0.0 ? hi.y - a.y : lo.y - a.y) / (abs(d.y) < 1e-4 ? 1e-4 : d.y), dep / d.z);
        float tm = max(0.0, min(t3.x, min(t3.y, t3.z))), z, g = 0.0, pane = 0.0, ro = 0.9, sky = 1.0; vec2 h = a + d.xy * tm; z = d.z * tm; vec3 k, em = vec3(0.0), nn = N; float flat_ = hh(vec2(sd * 31.0, bld * 17.0)), on = step(0.55, flat_) * smoothstep(0.25, 0.85, houseNight);
        vec3 paint = m == 5 ? vec3(0.78, 0.77, 0.72) : mix(mix(vec3(0.50, 0.46, 0.36), vec3(0.11, 0.09, 0.07), step(0.45, fract(bld * 3.7))), vec3(0.055, 0.075, 0.06), step(0.8, fract(bld * 3.7)));
        if (t3.x <= min(t3.y, t3.z)) { float r0; k = t == 5.0 || m != 5 ? masonry(vec2(z, h.y + vWl.z), m, w, bld, r0) * 0.92 : trim; nn = d.x > 0.0 ? -R : R; sky = 0.75; }
        else if (t3.y <= t3.z) { k = d.y > 0.0 ? trim * 0.8 : t == 5.0 ? vec3(0.22, 0.21, 0.19) : trim; nn = d.y > 0.0 ? -U : U; sky = d.y > 0.0 ? 0.5 : 0.9; }
        else if (t == 5.0) { // the back wall of a porch: brick with a glazed door and a window
          float r0; vec2 b = h - lo; k = masonry(h + vec2(0.0, vWl.z), m, w, bld, r0) * 0.92; float W2 = oh.x * 2.0, left = step(b.x, W2 * 0.46); vec2 c0 = left > 0.5 ? vec2(W2 * 0.24, 3.55) : vec2(W2 * 0.7, 5.2), h0 = left > 0.5 ? vec2(min(1.5, W2 * 0.2), 3.55) : vec2(min(3.0, W2 * 0.23), 2.7), l0 = c0 - h0;
          float b1 = hbox(b, c0, h0 + 0.2, w); k = mix(k, paint, b1); if (hbox(b, c0, h0, w) > 0.5) { sash(b - l0, h0 * 2.0, left > 0.5 ? 6.0 : 2.0, d, w, sd + left, on, paint, k, em, g, pane); } sky = 0.42; em += k * vec3(1.0, 0.7, 0.4) * 0.10 * step(0.6, hh(vec2(sd, 9.2))) * smoothstep(0.25, 0.85, houseNight);
        }
        else { sash(h - lo, oh * 2.0, t, d, w, sd, on, paint, k, em, g, pane); sky = 0.86; }
        // the sun reaches this point only if the way back to it leaves through the opening
        float sun = 1.0; if (s.z > 0.0) { vec2 b = h + s.xy / max(s.z, 0.02) * z; sun = hbox(b, oc, oh, max(w, vec2(0.02 + z * 0.02))); }
        // a rail across a porch, in the plane of the wall
        if (t == 5.0 || t == 6.0) { vec2 b = p - lo; float rail = max(hbox(b, vec2(oh.x, 3.35), vec2(oh.x + 1.0, 0.07), w), hbox(b, vec2(oh.x, 0.45), vec2(oh.x + 1.0, 0.05), w)); float x = fract(b.x / 0.42) * 0.42 - 0.21; rail = max(rail, clamp((0.035 - abs(x)) / w.x + 0.5, 0.0, 1.0) * min(1.0, 0.07 / w.x) * step(b.y, 3.35) * step(0.45, b.y));
          k = mix(k, vec3(0.012), rail); em *= 1.0 - rail; g *= 1.0 - rail; sun = mix(sun, 1.0, rail); sky = mix(sky, 1.0, rail); nn = rail > 0.5 ? N : nn; }
        c = mix(c, k, in1); rel = mix(rel, -0.03, in1); hSun = mix(hSun, sun, in1); hSky = mix(1.0, sky, in1); hEm = em * in1; hGlass = g * in1; hRough = mix(hRough, mix(0.75, 0.04, g), in1);
        // no pane hangs quite true, so each mirrors its own piece of the sky
        if (in1 > 0.5) hN = g > 0.5 ? normalize(N + R * (hh(vec2(pane + 1.0, sd * 77.0)) - 0.5) * 0.05 + U * (hh(vec2(pane + 9.0, sd * 33.0)) - 0.5) * 0.05) : nn;
      }
    }
    if (m == 8 && kind == 0 && H > 0.9 && H < 1.6) { float x = fract(q.x / 1.6); c *= x < 0.24 && p.y > H * 0.2 ? 0.55 : 1.0; } // the brackets of a metal cornice, seen as dark gaps between
    diffuseColor.rgb *= c; reliefH = rel * (1.0 - smoothstep(0.02, 0.12, max(w.x, w.y)));
  }`;

const held = registerCache(new Map<string, THREE.Material>());
/** The one material of every house wall; `Walls` gives it what it needs to know at each corner. */
export function houseMat(): THREE.Material {
  const hit = held.get('house'); if (hit) return hit;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.93, metalness: 0 });
  m.onBeforeCompile = sh => {
    sh.uniforms.houseSun = DAY.sun; sh.uniforms.houseNight = DAY.night;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 wl, wk; varying vec2 vHs; flat varying vec4 vWl, vWk;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvHs = uv; vWl = wl; vWk = wk;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + MAIN)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = hRough;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\nif (dot(hN, hN) > 0.0) normal = hN; else ${RELIEF}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += hEm;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.directDiffuse *= mix(hSun, hSun * 0.5, hGlass); reflectedLight.directSpecular *= hSun; reflectedLight.indirectDiffuse *= hSky;
        // glass at street level mirrors the sky only above the roofs and trees across the way
        if (hGlass > 0.0) { vec3 rw = inverseTransformDirection(reflect(-geometryViewDir, normal), viewMatrix); float az = atan(rw.z, rw.x) * 9.0, top = 0.12 + 0.16 * hn(vec2(az, 1.5)) + 0.05 * hn(vec2(az * 5.0, 8.0)); reflectedLight.indirectSpecular *= mix(1.0, mix(0.35, 2.1, smoothstep(top - 0.02, top + 0.02, rw.y)), hGlass); }`);
  };
  m.customProgramCacheKey = () => 'houses-v3'; held.set('house', m); return m;
}

/** Collects walls for `houseMat`. Every corner knows the size of its stretch of wall, what opens in it and what it is made of. */
export class Walls extends GB {
  wl: number[] = []; wk: number[] = [];
  private tag(L: number, H: number, y: number, seed: number, open: number, wall: number, x: number, bld: number) { while (this.wl.length < this.pos.length / 3 * 4) { this.wl.push(L, H, y, seed); this.wk.push(open, wall, x, bld); } }
  /** One storey of wall from a to b (outward on the right), x: feet along the wall so far, so that the courses run on. */
  panel(a: P2, b: P2, y0: number, y1: number, open: number, wall: number, k: THREE.Color, bld: number, seed = 0.5, x = 0) {
    const L = dist(a, b); super.wall(a, b, y0, y1, 0, L, 0, y1 - y0, k); this.tag(L, y1 - y0, y0, seed, open, wall, x, bld);
  }
  /** A stretch of wall whose top slopes from ya over a to yb over b. */
  slope(a: P2, b: P2, y0: number, ya: number, yb: number, open: number, wall: number, k: THREE.Color, bld: number, seed = 0.5) {
    const L = dist(a, b), H = Math.max(ya, yb) - y0, n = this.pos.length / 3; this.quad([a[0], y0, -a[1]], [b[0], y0, -b[1]], [a[0], ya, -a[1]], [b[0], yb, -b[1]], [0, 0, L, H], k); this.uv[(n + 2) * 2 + 1] = ya - y0; this.uv[(n + 3) * 2 + 1] = yb - y0; this.tag(L, H, y0, seed, open, wall, 0, bld);
  }
  /** A ledge, cornice or step running along a line of field points: `prof` gives its section as [out from the wall, height], from the
   *  wall's foot of it round to the top. The ends are closed. */
  run(line: P2[], prof: [number, number][], wall: number, k: THREE.Color, bld: number, closed = false) {
    const n = line.length, off = (o: number): P2[] => line.map((p, i) => {
      const a = i ? line[i - 1] : closed ? line[n - 1] : null, c = i < n - 1 ? line[i + 1] : closed ? line[0] : null, N = (s: P2, e: P2): P2 => { const l = dist(s, e) || 1; return [(e[1] - s[1]) / l, -(e[0] - s[0]) / l]; };
      const n1 = a ? N(a, p) : N(p, c!), n2 = c ? N(p, c) : n1, q = Math.max(0.35, 1 + n1[0] * n2[0] + n1[1] * n2[1]); return [p[0] + (n1[0] + n2[0]) / q * o, p[1] + (n1[1] + n2[1]) / q * o]; });
    const rows = prof.map(q => off(q[0])), m = closed ? n : n - 1;
    for (let j = 0; j < prof.length - 1; j++) { let x = 0;
      for (let i = 0; i < m; i++) { const e = (i + 1) % n, a = rows[j][i], b = rows[j][e], c = rows[j + 1][i], d = rows[j + 1][e], L = dist(line[i], line[e]), H = Math.hypot(prof[j + 1][0] - prof[j][0], prof[j + 1][1] - prof[j][1]);
        this.quad([a[0], prof[j][1], -a[1]], [b[0], prof[j][1], -b[1]], [c[0], prof[j + 1][1], -c[1]], [d[0], prof[j + 1][1], -d[1]], [0, 0, L, H], k); this.tag(L, H, prof[j][1], 0.5, 0, wall, x, bld); x += L; } }
    if (!closed) for (const [e, s] of [[0, 1], [n - 1, -1]]) for (let j = 1; j < prof.length - 1; j++) { const p = [0, j, j + 1].map(i => [rows[i][e][0], prof[i][1], rows[i][e][1]]); if (s > 0) this.tri(p[0], p[1], p[2], k); else this.tri(p[0], p[2], p[1], k); this.tag(3, 1, 0, 0.5, 0, wall, 0, bld); }
  }
  /** A block standing against the wall from a to b, `out` deep. */
  block(a: P2, b: P2, out: number, y0: number, y1: number, wall: number, k: THREE.Color, bld: number) { this.run([a, b], [[0, y0], [out, y0], [out, y1], [0, y1]], wall, k, bld); }
  /** The triangle of wall under a gable, from a to b along its foot (outward on the right), its point over the middle. */
  gable(a: P2, b: P2, y0: number, top: number, wall: number, k: THREE.Color, bld: number) {
    const L = dist(a, b), H = top - y0; this.tri([a[0], y0, a[1]], [b[0], y0, b[1]], [(a[0] + b[0]) / 2, top, (a[1] + b[1]) / 2], k, [0, 0, L, 0, L / 2, H]); this.tag(L, H, y0, 0.5, OPEN.none, wall, 0, bld);
  }
  build() { const g = super.build(); g.setAttribute('wl', new THREE.Float32BufferAttribute(this.wl, 4)); g.setAttribute('wk', new THREE.Float32BufferAttribute(this.wk, 4)); return g; }
}

/** A stretch of front: what opens in it upstairs, on the ground floor and in the basement. `steps`: a flight leads to its door. */
export interface Bay { a: P2; b: P2; up: number; gr: number; low: number; door: boolean; top?: number }
export interface Plan { /** the outline with any bays added */ p: P2[]; /** for each side of it, its stretches, or null where it is no front */ sides: (Bay[] | null)[] }

/** Divides the outline of a house into fronts and other walls and its fronts into stretches.
 *  `face`: the sides on a street; `yard`: feet from each side to the sidewalk; `bays`: whether three-sided bays may be added to a
 *  plain front (an outline that already shows its bays keeps them). */
export function layout(p: P2[], face: boolean[], yard: number[], id: number, bays: boolean): Plan {
  const n = p.length, L = p.map((q, i) => dist(q, p[(i + 1) % n])), front = face.slice(), h = (k: number) => hash(id * 0.37 + k * 5.1);
  // the short sides of a bay or a recess in a front belong to the front
  if (face.some(Boolean)) for (let i = 0; i < n; i++) if (face[i]) { let j = (i + 1) % n, sum = 0; const run: number[] = []; while (!face[j] && run.length < n) { run.push(j); sum += L[j]; j = (j + 1) % n; } if (run.length && run.length < 6 && sum < 24 && j !== i) for (const k of run) front[k] = true; }
  const out: P2[] = [], sides: (Bay[] | null)[] = [], put = (a: P2, s: Bay[] | null) => { out.push(a); sides.push(s); };
  const at = (i: number, s: number, o = 0): P2 => { const a = p[i], b = p[(i + 1) % n], t = [(b[0] - a[0]) / L[i], (b[1] - a[1]) / L[i]]; return [a[0] + t[0] * s + t[1] * o, a[1] + t[1] * s - t[0] * o]; };
  const O = OPEN, one = (a: P2, b: P2, up: number, gr = up, low: number = O.none, door = false): Bay => ({ a, b, up, gr, low, door });
  for (let i = 0; i < n; i++) {
    const w = L[i], prev = (i + n - 1) % n, next = (i + 1) % n; if (w < 0.05) continue;
    if (!front[i]) { put(p[i], null); continue; }
    if (w < 9.5 || !face[i]) { // a side of a bay, its middle, or the jamb of a recess
      const mid = face[i] && w > 5.5 && w < 16 && (!face[prev] || !face[next]); put(p[i], [one(p[i], p[next], w < 2.8 ? O.none : mid ? O.wide : w < 12 ? O.one : O.two, undefined, w > 5.5 ? O.cellar : O.none)]); continue;
    }
    const alone = !front[prev] && !front[next];
    if (bays && alone && w >= 15 && w <= 72 && yard[i] > 3.4) {
      // one or more houses in the front, each with a three-sided bay the height of the wall beside its door
      const k = Math.max(1, Math.round(w / 25)), u = w / k, first = h(1) < 0.5;
      for (let j = 0; j < k; j++) {
        const flip = (j % 2 === 0) === first, bw = Math.min(12.5, u * 0.52), cant = 2.3, o = 2.4, g = Math.min(1.4, u * 0.05), dw = Math.min(7, u - bw - g), s0 = j * u, bx = flip ? s0 + u - g - bw : s0 + g, rest = u - g - bw;
        const bay = () => { put(at(i, bx), [one(at(i, bx), at(i, bx + cant, o), O.one)]); put(at(i, bx + cant, o), [one(at(i, bx + cant, o), at(i, bx + bw - cant, o), O.wide, O.wide, O.cellar)]); put(at(i, bx + bw - cant, o), [one(at(i, bx + bw - cant, o), at(i, bx + bw), O.one)]); };
        const wall = (x0: number) => { const x1 = x0 + rest, c: Bay[] = [], d0 = flip ? x0 : x1 - dw; if (rest - dw > 4.5) { const w0 = flip ? x0 + dw : x0, w1 = flip ? x1 : x1 - dw; c.push(one(at(i, w0), at(i, w1), O.one, O.one, O.cellar)); } const db = one(at(i, rest - dw > 4.5 ? d0 : x0), at(i, rest - dw > 4.5 ? d0 + dw : x1), O.one, O.door, O.none, true); if (flip) c.unshift(db); else c.push(db); put(at(i, x0), c); };
        const gap = (x0: number) => put(at(i, x0), [one(at(i, x0), at(i, x0 + g), O.none)]);
        if (flip) { wall(s0); bay(); gap(s0 + u - g); } else { gap(s0); bay(); wall(bx + bw); }
      }
      continue;
    }
    // a flat front: wide windows and single ones by turns, a door under every second single one
    const c: Bay[] = [], k = w < 14 ? 1 : Math.max(2, Math.round(w / 9.6)), wd = Array.from({ length: k }, (_, j) => (k === 1 ? 1 : j % 2 ? 0.8 : 1.2)), sum = wd.reduce((a, b) => a + b, 0); let s = 0;
    for (let j = 0; j < k; j++) { const e = s + wd[j] / sum * w, door = k > 1 && j % 4 === 1; c.push(one(at(i, s), at(i, e), k === 1 ? O.two : j % 2 ? O.one : O.wide, door ? O.door : undefined, door ? O.none : O.cellar, door)); s = e; }
    put(p[i], c);
  }
  return { p: out, sides };
}
