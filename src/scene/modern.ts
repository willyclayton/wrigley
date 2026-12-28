import * as THREE from 'three';
import { registerCache } from './cache';
import { DAY } from './daylight';
import { ROOM } from './shops';
import { RELIEF } from './textures';

// The walls of the buildings put up round the park since the 1990s: the office on Gallagher Way, Hotel Zachary, Addison & Clark and
// the newer infill. Until 26 Dec 2026 they were pictures 24 ft wide, repeated, with nothing behind the glass and no light after dark.
// Now the surface is worked out in the shader in feet, as houses.ts does for the older houses, on the same geometry class (`Walls`):
//  - what the wall is made of (`SKIN`): bronze panels with standing ribs, terracotta boards, brick, grey fascia;
//  - what opens in it (`PANE`): panes in true sizes between thin bars, set back in the wall, each hung a hair out of true;
//  - what is behind the glass: a room with a lit ceiling, desks, blinds, a hotel's curtains, a shop (shops.ts).
// Photographs: the office from the plaza, June 2017 (research/img/p2/facade-new/2017_plaza-office-videoboard_185029.jpg) and summer
// 2018 (2018_plaza-office-banks-statue_42488187655.jpg), from Clark and Waveland, 2022 (research/img/p2/gallagher/51816013785.jpg);
// the hotel, 2018 (research/img/p2/clark/42675599654.jpg) and 2022 (research/img/p2/zachary/2022_Hotel_Zachary_Chicago.jpg, on Commons
// as Hotel_Zachary_Chicago.jpg).
// Everything behind the glass, and which rooms are lit, is made up. No words are drawn here.

/** What one storey of one stretch of wall carries. `curtain`: glass from edge to edge, floors showing as dark bands; `strip`: a window
 *  filling the panel, set back; `room`: a hotel floor under a grey fascia, with curtains; `shop`: a shop front; `sash`: a window of
 *  small panes in a wall; `ribbon`: a wide one with a louvre beside it; `slot`: a tall narrow one; `balcony`: a recess with a glass
 *  rail; `crown`: pale glass with the sky behind it; `loft`: a wide window of large panes
 *  in black frames; `suite`: one pane of a hotel room, curtained, the fascias built round it; `open`: a window or a front folded away,
 *  no glass; `hall`: tall clear glass with round columns inside it; `grid`: glass from edge to edge in small squares, bluer; `tower`: pale
 *  glass in tall narrow panes; `wide`: a wide window with a narrow row of panes at its head and its foot. */
export const PANE = { none: 0, curtain: 1, strip: 2, room: 3, shop: 4, sash: 5, ribbon: 6, slot: 7, balcony: 8, crown: 9, loft: 10, suite: 11, open: 12, hall: 13, grid: 14, tower: 15, wide: 16 } as const;
/** What a wall is made of. */
export const SKIN = { bronze: 0, terra: 1, brick: 2, fascia: 3, charcoal: 4, groove: 5, dark: 6, rib: 7, precast: 8, buff: 9, black: 10, trim: 11 } as const;

/** Darkest and lightest unit and the joint. Bronze, boards and brick are read from the summer 2018 photograph of the office in sun
 *  (panels #4e4e4e to #4b4440, boards #a6745f, brick #9f6f55), taken down by the light on them; the hotel's from 2018 and 2022. */
const KS: [string, string, string][] = [
  ['#4c4a45', '#5f5f5a', '#262421'], ['#865b48', '#9e725c', '#483228'], ['#8d4f34', '#b06c49', '#a08a78'], ['#868b8d', '#979c9e', '#5d6163'], ['#655d5c', '#847a78', '#8b8480'], ['#8d4f34', '#b06c49', '#a08a78'],
  ['#5a3328', '#7a4a3a', '#5a4a42'], ['#535054', '#636064', '#2b2b2c'], ['#aaa598', '#c2bdb1', '#77736a'], ['#ad9268', '#c7ad86', '#8f7e66'], ['#191b1e', '#212428', '#0f1012'], ['#b9b3a2', '#cfc8b6', '#8d887b'],
];
const vec = (hex: string) => { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
const list = (name: string, i: number) => `const vec3 ${name}[${KS.length}] = vec3[${KS.length}](${KS.map(k => vec(k[i])).join(', ')});`;

const GLSL = /* glsl */`
  varying vec2 vHs; flat varying vec4 vWl, vWk; uniform vec3 houseSun; uniform float mirrorYear;
  ${list('MLO', 0)} ${list('MHI', 1)} ${list('MMO', 2)}
  float hh(vec2 p) { p = fract(p * vec2(0.1031, 0.1131)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 17.17); }
  float hn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); }
  /** How much of a pixel w wide at p lies in the box round c. */
  float hbox(vec2 p, vec2 c, vec2 h, vec2 w) { vec2 a = clamp((h - abs(p - c)) / w + 0.5, 0.0, 1.0); return a.x * a.y; }
  /** How much of a pixel w wide, d from its middle, a line h to each side covers. */
  float hline(float d, float h, float w) { return clamp((h - abs(d)) / w + 0.5, 0.0, 1.0) * min(1.0, 2.0 * h / w); }
  /** The wall itself at q (feet along and up); rel: how far it stands out, in feet; ro: how rough. */
  vec3 skin(vec2 q, int m, vec2 w, float sd, out float rel, out float ro) {
    rel = 0.0; ro = 0.92; vec3 lo = MLO[m], hi = MHI[m], mo = MMO[m], c; float px = max(w.x * 0.35, w.y);
    if (m == 2 || m == 4 || m == 5 || m == 6 || m == 9) { // brick, 8 by 2 2/3 in; six joints run behind the hotel's name (17 June 2022)
      float r = floor(q.y / 0.2222), x = q.x / 0.6667 + 0.5 * mod(r, 2.0), i = floor(x); vec2 f = vec2(fract(x) * 0.6667, fract(q.y / 0.2222) * 0.2222), e = min(f, vec2(0.6667, 0.2222) - f), k = clamp((e - 0.016) / w + 0.5, 0.0, 1.0);
      float fade = smoothstep(0.05, 0.17, px), b = hh(vec2(r + 5.3, i)); c = mix(mix(mo, mix(lo, hi, hh(vec2(i, r))) * (b > 0.93 ? 0.72 : 1.0), k.x * k.y), mix(mo, (lo + hi) * 0.485, 0.84), fade); rel = k.x * k.y * 0.02 * (1.0 - fade);
      if (m == 5) { float g = hline((fract((q.y - 81.5) / 1.42 + 0.5) - 0.5) * 1.42, 0.10, w.y) * step(80.8, q.y) * step(q.y, 89.3); c *= 1.0 - 0.62 * g; rel -= 0.05 * g; }
    } else if (m == 1) { // boards of terracotta a foot high and five long, with open joints
      float r = floor(q.y), x = q.x / 5.0 + 0.37 * mod(r, 3.0), i = floor(x), g = max(hline(fract(q.y) - 0.03, 0.03, w.y), hline(fract(x) * 5.0 - 0.02, 0.02, w.x)); c = mix(lo, hi, 0.3 + 0.5 * hh(vec2(i, r)) + 0.2 * hn(q * vec2(0.6, 7.0))); c = mix(c, mo, g); rel = -0.04 * g; ro = 0.8;
    } else if (m == 0) { // bronze panels four feet wide with a standing rib at each joint (2018)
      float x = q.x / 4.0, i = floor(x), d = (fract(x) - 0.5) * 4.0; d = 2.0 - abs(d); float g = hline(d, 0.07, w.x); c = mix(lo, hi, 0.25 + 0.5 * hh(vec2(i, floor(vWl.z * 1.7))) + 0.25 * hn(q * vec2(0.8, 0.3))); c = mix(c, hi * 1.2, g * 0.6); c *= 1.0 - 0.62 * hline(d - 0.15, 0.08, w.x); rel = g * 0.1; ro = 0.46;
    } else if (m == 7) { // the ribbed box on the roof
      float f = fract(q.y / 0.95), fade = smoothstep(0.1, 0.5, w.y); c = mix(lo, hi, 0.5) * mix(mix(0.62, 1.18, smoothstep(0.08, 0.3, f) * (1.0 - smoothstep(0.86, 0.98, f))), 1.02, fade); rel = smoothstep(0.05, 0.2, f) * (1.0 - smoothstep(0.86, 0.98, f)) * 0.12 * (1.0 - fade); ro = 0.5;
    } else if (m == 8) { float r = floor(q.y / 5.0), x = q.x / 8.0 + 0.5 * mod(r, 2.0), g = max(hline(fract(q.y / 5.0) * 5.0 - 0.04, 0.04, w.y), hline(fract(x) * 8.0 - 0.04, 0.04, w.x)); c = mix(mix(lo, hi, 0.6 * hh(vec2(floor(x), r)) + 0.4 * hn(q * 1.3)), mo, g); rel = -0.04 * g; ro = 0.85;
    } else { c = mix(lo, hi, m == 3 ? 0.35 + 0.3 * hn(q * vec2(0.3, 0.5)) : hn(q * vec2(0.7, 1.9))); float g = hline(fract(q.x / 10.0) * 10.0 - 0.03, 0.03, w.x); if (m == 3) c = mix(c, mo, g); ro = m == 11 ? 0.88 : m == 3 ? 0.6 : 0.42; }
    return c;
  }
  /** How far along d from o a box stands (its corner c, its long side along a; how far it runs along it and across, and how high); 1e5 if it is missed.
   *  y: how much of the pixel it fills, falling off over a foot or so at its edges, as old mirrors do. */
  vec2 hmass(vec3 o, vec3 d, vec2 c, vec2 a, vec4 r, float top) {
    vec2 b = vec2(a.y, -a.x), l = o.xz - c; vec3 p = vec3(dot(l, a), o.y, dot(l, b)), e = vec3(dot(d.xz, a), d.y, dot(d.xz, b)); e += (1.0 - step(1e-5, abs(e))) * 1e-5;
    vec3 t0 = (vec3(r.x, -5.0, r.z) - p) / e, t1 = (vec3(r.y, top, r.w) - p) / e, lo = min(t0, t1), hi = max(t0, t1); float n = max(lo.x, max(lo.y, lo.z)); float m = min(hi.x, min(hi.y, hi.z)); return n > 2.0 && n < m ? vec2(n, clamp((m - n) / 2.4, 0.0, 1.0)) : vec2(1e5, 0.0);
  }
  vec2 nearer(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
  /** What stands before a pane, seen from o along d (grid feet, y up): the ballpark, the hotel from 2018, the office from 2017. rgb: its
   *  light as a share of the sky's, a: how much of the pane it fills. The hotel by heights, from the tall windows of the office in 2018
   *  (2018_plaza-office-banks-statue_42488187655.jpg): dark over 95 ft, a green-blue band from 81 to 95, dark rooms below, brick to the north. */
  vec4 across_(vec3 o, vec3 d) {
    float hotel = 0.0; vec2 q = nearer(hmass(o, d, vec2(-218.0, -130.0), vec2(0.0, 1.0), vec4(0.0, 340.0, 0.0, 70.0), 74.0), hmass(o, d, vec2(-160.0, -217.0), vec2(1.0, 0.0), vec4(0.0, 410.0, -70.0, 0.0), 74.0));
    if (mirrorYear > 2017.5) { vec2 z = nearer(hmass(o, d, vec2(-275.4, -182.5), vec2(-0.4945, 0.8692), vec4(-45.0, 350.0, -100.0, -25.0), 100.0), hmass(o, d, vec2(-275.4, -182.5), vec2(-0.4945, 0.8692), vec4(0.0, 340.0, -121.0, 0.0), 32.0)); if (z.x < q.x) { q = z; hotel = 1.0; } }
    if (mirrorYear > 2016.5) { vec2 z = hmass(o, d, vec2(-460.0, 281.0), vec2(1.0, 0.0), vec4(0.0, 211.0, -108.0, 0.0), 76.0); if (z.x < q.x) { q = z; hotel = 0.0; } }
    if (q.x > 1e4) return vec4(0.0);
    vec3 h = o + d * q.x; vec3 face = vec3(0.24) * (0.55 + 0.5 * step(0.5, fract(h.y / 13.0)) * hn(vec2(h.x + h.z, h.y) * 0.09));
    if (hotel > 0.5) { float s = dot(h.xz - vec2(-275.4, -182.5), vec2(-0.4945, 0.8692)), row = fract((h.y - 33.5) / 10.6), north = step(199.0, s);
      face = vec3(0.07, 0.085, 0.09) + 0.10 * step(row, 0.28) + 0.07 * hn(vec2(s * 0.4, h.y * 0.3)); face = mix(face, vec3(0.20, 0.34, 0.36), smoothstep(80.5, 81.5, h.y) * (1.0 - north)); face = mix(face, vec3(0.30, 0.17, 0.13), smoothstep(78.4, 79.4, h.y) * north); face = mix(face, vec3(0.06), smoothstep(94.5, 95.5, h.y)); }
    return vec4(face, q.y);
  }
  /** A room behind the glass, W wide and H high: seen from p on the glass along d. t: 0 office, 1 bedroom, 2 flat. a: how much is lamp. */
  vec4 inside(vec2 p, vec3 d, float W, float H, float sd, float t) {
    float DEEP = t < 0.5 ? 30.0 : 15.0; vec3 e = d + vec3(1e-4), o = vec3(p, 0.0), sz = vec3(W, H, DEEP), tt = vec3(((e.x > 0.0 ? W : 0.0) - o.x) / e.x, ((e.y > 0.0 ? H : 0.0) - o.y) / e.y, DEEP / max(e.z, 1e-3)); float tm = max(0.0, min(tt.x, min(tt.y, tt.z))), lamp = 0.0; vec3 h = o + e * tm, c;
    if (tt.y <= min(tt.x, tt.z)) { if (e.y > 0.0) { c = vec3(0.52); vec2 g = t < 0.5 ? vec2(fract(h.x / 6.5 + 0.5 * sd) - 0.5, fract(h.z / 9.0) - 0.45) : vec2((h.x - W * 0.5) / 6.0, (h.z - 6.0) / 9.0); lamp = t < 0.5 ? step(abs(g.x), 0.055) * step(abs(g.y), 0.33) : step(length(g * vec2(6.0, 9.0)), 0.7); } else c = t < 0.5 ? vec3(0.10, 0.105, 0.115) : vec3(0.16, 0.11, 0.075); }
    else { vec3 wall = t < 0.5 ? mix(vec3(0.44), vec3(0.22, 0.26, 0.33), step(0.72, hh(vec2(sd, 5.9)))) : mix(vec3(0.46, 0.42, 0.34), vec3(0.34, 0.36, 0.36), hh(vec2(sd, 5.9))); c = wall; if (tt.z < tt.x) c *= abs(h.x - W * (0.3 + 0.4 * hh(vec2(sd, 2.4)))) < 1.6 && h.y < 7.0 ? 0.4 : 1.0; }
    // desks and screens, or a bed's head and a lamp, a few feet in
    float r = (t < 0.5 ? 6.0 : 9.0) / max(e.z, 1e-3); if (r < tm) { vec3 b = o + e * r; float n = floor(b.x / (t < 0.5 ? 5.0 : 7.0)), k = hh(vec2(n, sd * 41.0)), x = fract(b.x / (t < 0.5 ? 5.0 : 7.0)) - 0.5; bool hit = t < 0.5 ? (b.y < 2.4 && k < 0.8) || (b.y < 3.9 && b.y > 2.5 && abs(x + 0.1) < 0.19 && k < 0.6) : b.y < 3.2 && k < 0.6 && abs(x) < 0.36; if (hit) { c = b.y > 2.45 ? vec3(0.03, 0.035, 0.045) : mix(vec3(0.11, 0.10, 0.09), vec3(0.30, 0.29, 0.27), k); lamp = 0.0; h = b; } }
    return vec4(c * exp(-h.z * (t < 0.5 ? 0.028 : 0.055)), lamp);
  }`;

const MAIN = /* glsl */`
  vec3 hTint = vec3(0.90, 1.0, 1.06); float hGlass = 0.0, hCoat = 0.04, hSun = 1.0, hSky = 1.0, reliefH = 0.0, hRough = 0.92; vec3 hEm = vec3(0.0), hN = vec3(0.0);
  {
    vec2 p = vHs, w = max(fwidth(vHs), vec2(1e-3)); int kind = int(vWk.x + 0.5), m = int(vWk.y + 0.5); float W = vWl.x, H = vWl.y, sd = vWl.w, bld = vWk.w;
    vec3 P = -vViewPosition, U = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), N = normalize(vNormal), R = normalize(cross(U, N) + 1e-5), D = normalize(P), S = normalize((viewMatrix * vec4(houseSun, 0.0)).xyz);
    vec3 d = vec3(dot(D, R), dot(D, U), max(-dot(D, N), 0.02)), s = vec3(dot(S, R), dot(S, U), dot(S, N));
    vec2 q = vec2(p.x + vWk.z, p.y + vWl.z); float rel, ro; vec3 c = skin(q, m, w, bld, rel, ro); hRough = ro;
    float st = hn(q * vec2(0.21, 0.17) + bld * 7.0) * 0.6 + hn(q * vec2(1.7, 0.11) + bld * 3.0) * 0.4; c *= m == 3 ? 0.965 + 0.065 * st : 0.93 + 0.13 * st; c *= 1.0 - 0.16 * (1.0 - smoothstep(-0.6, 1.2, q.y + st));
    if (kind > 0) {
      // the opening, its panes, how deep it is set, the size of the rooms, how strongly the glass mirrors
      vec2 lo = vec2(0.0), hi = vec2(W, H), cell = vec2(3.2, 4.4); float bar = 0.075, dep = 0.12, floorH = H / max(1.0, floor(H / 13.5 + 0.5)), roomW = 19.5, t = 0.0, coat = m == 0 || m == 3 ? 0.42 : 0.10; if (coat > 0.2) hTint = vec3(1.10, 1.06, 0.74); bool tall = m == 0 && kind < 3; // the office's front, where every bar keeps to one rhythm
      vec3 frame = vec3(0.022, 0.024, 0.026);
      if (kind == 2) { dep = 0.6; cell = vec2(m == 0 ? 4.0 : 3.2, H < 9.0 ? H * 0.5 : 5.0); } else if (tall) cell.x = 2.4;
      else if (kind == 3) { hi.y = H - 1.7; cell = vec2(5.0, H); dep = 0.35; bar = 0.09; roomW = 15.0; t = 1.0; coat = 0.06; frame = vec3(0.19, 0.20, 0.205); floorH = H; }
      else if (kind == 4) { lo = vec2(min(1.0, W * 0.06), 1.2); hi = vec2(W - lo.x, m == 10 ? H - 0.4 : min(H - 2.6, 13.5)); cell = vec2(5.4, 20.0); dep = 0.7; bar = 0.11; coat = 0.045; floorH = H; }
      else if (kind == 5) { float hx = min(4.6, W * 0.5 - 1.1); lo = vec2(W * 0.5 - hx, 2.7); hi = vec2(W * 0.5 + hx, H - 1.7); cell = vec2(3.0, 2.4); dep = 0.45; bar = 0.07; t = 2.0; coat = 0.05; floorH = H; roomW = W; }
      else if (kind == 6) { lo = vec2(1.3, 3.0); hi = vec2(W - 1.3, H - 2.0); cell = vec2(2.9, 20.0); dep = 0.6; coat = 0.09; floorH = H; }
      else if (kind == 7) { lo = vec2(W * 0.5 - 1.35, 2.6); hi = vec2(W * 0.5 + 1.35, H - 1.6); cell = vec2(9.0, 4.5); dep = 0.5; coat = 0.09; floorH = H; }
      else if (kind == 8) { lo = vec2(0.6, 0.0); hi = vec2(W - 0.6, H - 1.0); dep = 5.0; t = 1.0; coat = 0.05; floorH = H; }
      else if (kind == 9) { cell = vec2(3.2, 4.4); coat = 0.08; }
      else if (kind == 10) { float hx = W * 0.5 - max(1.3, W * 0.08); lo = vec2(W * 0.5 - hx, 2.6); hi = vec2(W * 0.5 + hx, H - 2.4); cell = vec2(3.7, 3.4); dep = 0.5; bar = 0.1; coat = 0.06; floorH = H; t = m == 2 || m == 4 ? 0.0 : 2.0; }
      else if (kind == 11) { cell = vec2(100.0); bar = 0.09; roomW = 13.1; t = 1.0; coat = 0.2; frame = vec3(0.36, 0.38, 0.385); floorH = H; }
      else if (kind == 12) { cell = vec2(100.0); bar = 0.15; dep = 0.8; coat = 0.0; floorH = H; }
      else if (kind == 13) { cell = vec2(100.0); bar = 0.07; roomW = 19.0; coat = 0.08; floorH = H; }
      else if (kind == 14) { cell = vec2(2.46, 3.03); coat = 0.42; hTint = vec3(0.37, 0.64, 0.62); }
      else if (kind == 15) { cell = vec2(2.75, 7.8); coat = 0.08; }
      else if (kind == 16) { lo = vec2(1.3, 3.0); hi = vec2(W - 1.3, H - 2.0); cell = vec2(3.4, 20.0); dep = 0.6; coat = 0.30; hTint = vec3(1.10, 1.06, 0.74); floorH = H; }
      vec2 oc = (lo + hi) * 0.5, oh = (hi - lo) * 0.5; float in1 = oh.x > 0.3 && oh.y > 0.3 ? hbox(p, oc, oh, w) : 0.0;
      if (kind == 5 || kind == 7) { float b = hbox(p, vec2(oc.x, lo.y - 0.18), vec2(oh.x + 0.3, 0.18), w); c = mix(c, mix(MLO[11], MHI[11], st), b); rel = mix(rel, 0.15, b); }
      if (kind == 3) { float b = hbox(p, vec2(W * 0.5, H - 0.85), vec2(W, 0.85), w); float r1, r2; c = mix(c, skin(q, 3, w, bld, r1, r2), b); hRough = mix(hRough, r2, b); rel = mix(rel, 0.1, b); }
      if (in1 > 0.0) {
        vec2 a = clamp(p, lo, hi); vec3 t3 = vec3((d.x > 0.0 ? hi.x - a.x : lo.x - a.x) / (abs(d.x) < 1e-4 ? 1e-4 : d.x), (d.y > 0.0 ? hi.y - a.y : lo.y - a.y) / (abs(d.y) < 1e-4 ? 1e-4 : d.y), dep / d.z);
        float tm = max(0.0, min(t3.x, min(t3.y, t3.z))), g = 0.0, sky = 1.0, r0, r1 = 0.5; vec2 h = a + d.xy * tm; float z = d.z * tm; vec3 k = frame, em = vec3(0.0), nn = N; vec2 id = vec2(0.0); float far = 0.0;
        if (t3.x <= min(t3.y, t3.z) && dep > 0.2) { k = kind == 2 || kind == 4 ? frame * 1.6 : skin(vec2(z, h.y + vWl.z), m, w, bld, r0, r1) * 0.9; nn = d.x > 0.0 ? -R : R; sky = 0.75; }
        else if (t3.y <= t3.z && dep > 0.2) { k = d.y < 0.0 ? vec3(0.30, 0.29, 0.27) : c * 0.6; nn = d.y > 0.0 ? -U : U; sky = d.y > 0.0 ? 0.5 : 0.9; }
        else {
          vec2 b = h - lo, sz = hi - lo; bool vent = kind == 6 && b.x < sz.x * 0.24;
          if (kind == 8) { k = skin(h + vec2(0.0, vWl.z), m, w, bld, r0, r1) * 0.9; float x0 = sz.x * 0.12; lo += vec2(x0, 0.0); sz = vec2(sz.x - 2.0 * x0, sz.y - 0.8); b.x -= x0; cell = vec2(sz.x * 0.25, 20.0); }
          if (kind == 6) { lo.x += sz.x * 0.24; b.x -= sz.x * 0.24; sz.x *= 0.76; }
          if (vent) k = frame * mix(0.7, 2.2, 1.0 - abs(fract(h.y / 0.45) * 2.0 - 1.0)); // louvres beside the window
          else if (b.x > 0.0 && b.x < sz.x && b.y < sz.y) {
            vec2 n = max(vec2(1.0), floor(sz / cell + 0.5)), u = sz / n; id = clamp(floor(b / u), vec2(0.0), n - 1.0); vec2 mid = (id + 0.5) * u;
            // the office's front: bars 0, 1.8, 6.3 and 8.1 ft up each storey of 13.3, all storeys counted from 36.4 ft (2018)
            if (tall) { float o = 36.4 - vWl.z - lo.y, r = floor((b.y - o) / 13.3), f = b.y - o - r * 13.3; vec2 e = f < 1.8 ? vec2(0.0, 1.8) : f < 6.3 ? vec2(1.8, 6.3) : f < 8.1 ? vec2(6.3, 8.1) : vec2(8.1, 13.3); id.y = r * 5.0 + e.x; e = clamp(e + o + r * 13.3, 0.0, sz.y); u.y = max(0.3, e.y - e.x); mid.y = (e.x + e.y) * 0.5; }
            else if (kind == 16) { vec2 e = b.y < 1.7 ? vec2(0.0, 1.7) : b.y > sz.y - 1.7 ? vec2(sz.y - 1.7, sz.y) : vec2(1.7, sz.y - 1.7); id.y = e.x; u.y = e.y - e.x; mid.y = (e.x + e.y) * 0.5; }
            float cut = kind == 4 ? hbox(b, vec2(sz.x * 0.5, sz.y - 3.0), vec2(sz.x, 0.12), w) : 0.0;
            far = smoothstep(0.3, 1.1, max(w.x / u.x, w.y / u.y)); g = mix(hbox(b, mid, u * 0.5 - bar, w), (1.0 - 2.0 * bar / u.x) * (1.0 - 2.0 * bar / u.y), far) * (1.0 - cut); 
            // behind it
            float fl = kind == 1 || kind == 2 || kind == 9 || kind == 14 || kind == 15 ? floor(h.y / floorH) : 0.0, fb = fl * floorH; if (tall) { fl = floor((h.y + vWl.z - 36.4) / 13.3); fb = 34.9 - vWl.z + fl * 13.3; }
            float ly = max(0.0, h.y - fb), rx = (h.x + vWk.z) / roomW, ri = floor(rx), rid = hh(vec2(ri * 1.37 + bld * 91.0, (vWl.z + fb) * 0.173 + sd * 13.0)), dark = smoothstep(0.2, 0.85, shopNight); vec3 cl = vec3(0.0);
            float ceil_ = tall ? 9.6 : kind == 1 || kind == 2 || kind == 14 ? floorH - 2.4 : kind == 3 ? H - 2.0 : kind == 11 || kind == 13 ? H + 0.6 : floorH - 1.2;
            if (kind == 9 || kind == 15) { cl = mix(vec3(0.30, 0.37, 0.37), vec3(0.46, 0.53, 0.52), hh(id + 3.0) * 0.4 + 0.6 * smoothstep(0.0, 1.0, p.y / H)); em = cl * dark * 0.10; }
            else if (kind == 4 || kind == 12) { float rn = fract(floor((h.x + vWk.z) / 27.0) * 0.3719 + bld * 0.713 + 0.17); vec4 rm = shopRoom(vec2(fract((h.x + vWk.z) / 27.0) * 27.0, h.y), d, 27.0, 14.5, rn, 1.0, w.x); float on = step(0.3, sh1(vec2(rn, 9.4))); cl = rm.rgb * 0.8; em = vec3(1.0, 0.86, 0.68) * mix(rm.rgb * 0.10 + rm.a * 0.45, rm.rgb * 1.0 + rm.a * 1.7, dark) * mix(1.0, on, dark); if (kind == 12) cl *= 0.42; }
            else if (ly > ceil_ && kind != 3) { cl = vec3(0.030, 0.036, 0.040); } // the edge of a floor behind dark glass
            else {
              vec4 rm = inside(vec2(fract(rx) * roomW, ly), d, roomW, ceil_, rid, t); float on = step(t < 0.5 ? 0.52 : 0.5, hh(vec2(rid, 4.1))); vec3 warm = t < 0.5 ? mix(vec3(1.0, 0.90, 0.76), vec3(0.90, 0.96, 1.0), hh(vec2(rid, 8.8))) : mix(vec3(1.0, 0.62, 0.32), vec3(1.0, 0.80, 0.56), hh(vec2(rid, 8.8)));
              cl = rm.rgb * (coat > 0.2 ? 0.13 : 0.20); em = warm * mix(rm.rgb * 0.02 + rm.a * (coat > 0.2 ? 0.012 : 0.05) * step(0.6, rid), (rm.rgb * (t < 0.5 ? 0.40 : 0.42) + rm.a * 1.2) * on, dark);
              // blinds drawn part way, or a hotel's long curtains, green-blue and white by turns (2018)
              float bk = kind == 11 ? hh(vec2(floor(vWk.z * 1.3), vWl.z + bld * 9.0)) : hh(vec2(floor(id.x * (t < 0.5 ? 0.5 : 1.0)) + rid * 57.0, fl + bld * 9.0)); vec2 b1 = h + d.xy / d.z * 0.3;
              if (t > 0.5 && t < 1.5) { float x = fract((b1.x - lo.x) / u.x), sh = step(bk, kind == 11 ? 0.88 : 0.68) * smoothstep(-0.02, 0.02, (bk < (kind == 11 ? 0.44 : 0.40) ? 1.1 : 0.62) - (hh(vec2(bk, 1.0)) < 0.5 ? x : 1.0 - x)), fold = 0.88 + 0.12 * mix(sin(b1.x * 14.0 + 2.0 * hn(vec2(b1.x * 1.3, rid * 9.0))), 0.0, smoothstep(0.2, 0.7, w.x)); vec3 cloth = mix(vec3(0.075, 0.22, 0.19), vec3(0.36, 0.43, 0.39), step(0.55, hh(vec2(bk, 7.0)))); cl = mix(cl, cloth * fold * 0.8, sh); em = mix(em, warm * cloth * fold * 0.55 * on * dark, sh); }
              else { float dr = bk < (kind == 13 ? 0.0 : coat > 0.2 ? 0.10 : 0.42) ? (0.15 + 0.6 * hh(vec2(bk, 3.0))) : 0.0, sh = smoothstep(-0.03, 0.03, b1.y - fb - ceil_ * (1.0 - dr)) * step(0.01, dr); vec3 cloth = t < 0.5 ? vec3(0.30, 0.31, 0.31) : vec3(0.46, 0.43, 0.36); cl = mix(cl, cloth * 0.7, sh); em = mix(em, warm * cloth * 0.5 * on * dark, sh); }
              if (kind == 13) cl = mix(cl, vec3(0.24, 0.29, 0.26), step(abs(fract((h.x + vWk.z + d.x / d.z * 2.5) / 19.0) - 0.5) * 19.0, 0.8)); // the drum's columns (2022)
            }
            k = mix(frame, cl, g); em *= g; if (kind == 12) g = 0.0; sky = 0.9;
          }
        }
        float sun = 1.0; if (s.z > 0.0) { vec2 b = h + s.xy / max(s.z, 0.02) * z; sun = hbox(b, oc, oh, max(w, vec2(0.02 + z * 0.02))); } if (kind == 1 || kind == 9 || kind == 14 || kind == 15) sun = 1.0;
        if (kind == 8) { vec2 b = p - vec2(0.6, 0.0); float rail = hline(b.y - 3.5, 0.08, w.y) + hbox(b, vec2(W * 0.5, 0.35), vec2(W, 0.35), w), pane = step(b.y, 3.5) * 0.35; k = mix(k, vec3(0.30, 0.36, 0.36), pane); em *= 1.0 - pane * 0.5; k = mix(k, vec3(0.30), min(1.0, rail)); em *= 1.0 - min(1.0, rail); sun = mix(sun, 1.0, max(pane, min(1.0, rail))); }
        c = mix(c, k, in1); rel = mix(rel, -0.03, in1); hSun = mix(hSun, sun, in1); hSky = mix(1.0, sky, in1); hEm = em * in1; hGlass = g * in1; hCoat = coat; hRough = mix(hRough, mix(max(r1, 0.4), 0.035, g), in1);
        // each pane hangs a little out of true and is a little bowed, which draws what it mirrors out into flat pools (the tall windows in 2018)
        if (in1 > 0.5) { if (g > 0.5) { float still = 1.0 - far; vec2 v = vec2(hh(id * 1.7 + sd * 7.0 + vWl.z) - 0.5, hh(id * 2.9 + sd * 3.0 + vWl.z + 9.0) - 0.5) * 0.010 + (vec2(hn(h * vec2(0.35, 0.7) + id * 3.0), hn(h * vec2(0.22, 0.95) + id * 5.0 + 40.0)) - 0.5) * 0.010; hN = normalize(N + (R * v.x + U * v.y) * still); } else hN = nn; }
      }
    }
    diffuseColor.rgb *= c; reliefH = rel * (1.0 - smoothstep(0.03, 0.2, max(w.x, w.y)));
  }`;

/** The year whose buildings the glass mirrors; set by context.ts. */
export const MIRROR = { value: 2025 };
const held = registerCache(new Map<string, THREE.Material>());
/** The one material of every modern wall; use it with `Walls` (houses.ts), giving `PANE` and `SKIN` where a house has `OPEN` and `WALL`. */
export function modernMat(): THREE.Material {
  const hit = held.get('modern'); if (hit) return hit;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
  m.onBeforeCompile = sh => {
    sh.uniforms.houseSun = DAY.sun; sh.uniforms.mirrorYear = MIRROR; sh.uniforms.shopNight = DAY.night;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 wl, wk; varying vec2 vHs; flat varying vec4 vWl, vWk;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvHs = uv; vWl = wl; vWk = wk;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + ROOM + GLSL)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + MAIN)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = hRough;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\nif (dot(hN, hN) > 0.0) normal = hN; else ${RELIEF}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += hEm;')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n{ vec3 mirror = hCoat * hTint; material.specularColor = mix(material.specularColor, mirror, hGlass); material.specularColorBlended = mix(material.specularColorBlended, mirror, hGlass); }')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.directDiffuse *= mix(hSun, hSun * 0.35, hGlass); reflectedLight.directSpecular *= hSun; reflectedLight.indirectDiffuse *= hSky;
        // what the glass mirrors (hCoat: how much of it, coated glass four times as much as plain). The scene's environmentIntensity
        // (0.26 by day) is set for how the sky lights a wall; a mirror shows the sky itself, so that is divided out again: in the summer
        // 2018 photograph the office's glass gives back a third of the sky's light. In it stand the ballpark, the hotel and the
        // office as plain masses where they stand, low roofs and trees elsewhere, the sky over them. In 2018 the office's tall windows
        // are dark with the hotel, the row above looks over its roof, and the glass at the west end past its corner
        if (hGlass > 0.0) { vec3 rw = inverseTransformDirection(reflect(-geometryViewDir, normal), viewMatrix), wp = cameraPosition + (vec4(-vViewPosition, 0.0) * viewMatrix).xyz;
          float az = atan(rw.z, rw.x) * 9.0, top = max(0.02, (34.0 - wp.y) / 280.0) + 0.06 * hn(vec2(az, 1.5)), full = 1.0;
          #ifdef USE_ENVMAP
            full = 1.0 / max(envMapIntensity, 0.02);
          #endif
          vec4 ac = across_(vec3(wp.x * 0.9964 + wp.z * 0.0842, wp.y, wp.x * 0.0842 - wp.z * 0.9964), vec3(rw.x * 0.9964 + rw.z * 0.0842, rw.y, rw.x * 0.0842 - rw.z * 0.9964));
          vec3 sp = reflectedLight.indirectSpecular * full, low = dot(sp, vec3(0.2126, 0.7152, 0.0722)) * vec3(0.88, 1.0, 1.0);
          reflectedLight.indirectSpecular = mix(reflectedLight.indirectSpecular, mix(mix(low * 0.13, sp, smoothstep(top - 0.015, top + 0.015, rw.y)), low * ac.rgb, ac.a), hGlass); }`);
  };
  m.customProgramCacheKey = () => 'modern-v7'; held.set('modern', m); return m;
}
