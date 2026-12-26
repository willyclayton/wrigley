import * as THREE from 'three';
import { DAY } from './daylight';

// What is behind a shop's window. The fronts of the shops on Clark and Addison are pictures on flat walls (contextTextures.ts,
// context.ts), and their glass was a dark panel. Now the look goes on through the glass into a room, worked out in the shader: a
// floor, a ceiling with lamps, shelves along the walls, a counter, and goods standing in the window, all of which shift against
// the frame as one walks by. No geometry is added. After dark six shops in ten have a light on.
// The glass itself mirrors the sky above and the dark street below, as the cars' does (cars.ts).
// The rooms and the goods are made up: no photograph looks into one of these shops. Nothing in them carries words.

export const ROOM = /* glsl */`
  uniform float shopNight;
  float sh1(vec2 p) { p = fract(p * vec2(0.1031, 0.1131)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 17.17); }
  const vec3 WARES[7] = vec3[7](vec3(0.40, 0.09, 0.06), vec3(0.50, 0.32, 0.09), vec3(0.09, 0.22, 0.13), vec3(0.52, 0.47, 0.35), vec3(0.10, 0.15, 0.27), vec3(0.23, 0.13, 0.07), vec3(0.50, 0.49, 0.46));
  vec3 goodsK(vec2 c) { return WARES[int(sh1(c) * 6.99)] * (0.45 + 0.75 * sh1(c + 7.3)); }
  /** A wall with goods on it, s along it and y up; px: the size of a pixel there, in feet. Shop kind: 0 shelves from the floor
   *  up (a grocer, a druggist), 1 bottles behind a bar over dark panelling, 2 a rail of clothes, 3 pictures on a bare wall. */
  vec3 shelves(float s, float y, float kind, float seed, float px, vec3 wall) {
    if (kind < 0.5) {
      if (y > 7.6 || y < 0.5) return wall; float row = floor(y / 1.27), f = fract(y / 1.27), w = 0.55 + 0.5 * sh1(vec2(row, seed)); vec2 c = vec2(floor(s / w), row + seed * 61.0), run = vec2(floor(s / 2.9), row + seed * 37.0);
      vec3 g = f > 0.92 ? wall * 0.7 : f < 0.35 + 0.45 * sh1(c + 11.0) && fract(s / w) > 0.08 ? mix(goodsK(run), goodsK(c), 0.35) : vec3(0.022);
      return mix(g, vec3(0.105, 0.095, 0.08), smoothstep(0.25, 0.8, px)); }
    if (kind < 1.5) {
      vec3 wood = vec3(0.115, 0.062, 0.034) * (fract(s / 2.4) < 0.04 ? 0.6 : 1.0); if (y < 3.9) return wood; if (y > 7.2) return wall; float f = fract((y - 3.9) / 1.1), w = 0.30; vec2 c = vec2(floor(s / w), floor((y - 3.9) / 1.1) + seed * 53.0);
      vec3 g = f > 0.92 ? wood * 1.6 : f < 0.5 + 0.3 * sh1(c + 5.0) && abs(fract(s / w) - 0.5) < (f < 0.45 ? 0.36 : 0.14) ? goodsK(c) * vec3(1.0, 0.85, 0.55) : vec3(0.20, 0.21, 0.21); // a mirror behind the bottles
      return mix(g, vec3(0.13, 0.115, 0.09), smoothstep(0.12, 0.4, px)); }
    if (kind < 2.5) { float w = 0.34; vec2 c = vec2(floor(s / w), seed * 71.0); return y < 5.6 && y > 1.9 + 1.4 * sh1(vec2(floor(s / 3.1), seed)) ? mix(goodsK(c) * (0.7 + 0.5 * abs(fract(s / w) - 0.5)), vec3(0.12, 0.11, 0.10), smoothstep(0.15, 0.5, px)) : y < 5.75 && y > 5.6 ? vec3(0.4) : wall; }
    float c = floor(s / 3.6), h = sh1(vec2(c, seed * 19.0)); vec2 q = abs(vec2(fract(s / 3.6) * 3.6 - 1.8, y - 5.6)) - vec2(0.7 + 0.5 * h, 0.6 + 0.5 * sh1(vec2(c, seed * 23.0))); float e = max(q.x, q.y); return e > 0.0 || h < 0.25 ? wall * (y < 3.0 ? 0.62 : 1.0) : e > -0.12 ? vec3(0.05) : goodsK(vec2(c, seed * 31.0)) * 1.2;
  }
  /** From p on the glass (feet from the room's left wall and floor) along d (along the wall, up, inward). rgb: colour; a: how lit. */
  vec4 shopRoom(vec2 p, vec3 d, float W, float H, float seed, float modern, float px) {
    const float DEEP = 17.0; float now = min(modern, 1.0); d += vec3(1e-4, 1e-4, 1e-4); d.z = max(d.z, 1e-3); vec3 o = vec3(p, 0.0);
    float tx = ((d.x > 0.0 ? W : 0.0) - p.x) / d.x, ty = ((d.y > 0.0 ? H : 0.0) - p.y) / d.y, tz = DEEP / d.z, t = max(0.0, min(tx, min(ty, tz))); vec3 q = o + d * t, c;
    float s1 = sh1(vec2(seed, 1.7)), s2 = sh1(vec2(seed, 5.1)), glow = 0.0; vec3 wall = mix(mix(vec3(0.36, 0.33, 0.26), vec3(0.24, 0.29, 0.25), s1), mix(vec3(0.46), vec3(0.23, 0.14, 0.085), step(0.5, s1)), now);
    px *= 1.0 + t * 0.06; float k0 = sh1(vec2(seed, 7.7)), kind = modern > 1.5 ? (k0 < 0.5 ? 1.0 : 3.0) : modern > 0.5 ? (k0 < 0.45 ? 1.0 : k0 < 0.6 ? 2.0 : 3.0) : k0 < 0.45 ? 0.0 : k0 < 0.72 ? 1.0 : k0 < 0.86 ? 2.0 : 3.0;
    if (ty <= min(tx, tz)) {
      if (d.y < 0.0) { float b = fract(q.x / mix(0.5, 1.0, s2)); c = mix(vec3(0.15, 0.10, 0.065), vec3(0.20, 0.19, 0.17), step(0.55, s2)) * (b < 0.06 && px < 0.25 ? 0.6 : 1.0); }
      else { vec2 l = (fract(vec2(q.x / (W * 0.5), q.z / 5.5)) - 0.5) * vec2(W * 0.5, 5.5); glow = 1.0 - smoothstep(0.32, 0.42 + px, length(l)); c = mix(vec3(0.40, 0.38, 0.33), vec3(0.10), now * 0.8); }
    } else if (tx < tz) c = shelves(q.z, q.y, kind == 1.0 && (d.x > 0.0) == (s2 > 0.5) ? 3.0 : kind, seed + 0.31 * step(0.0, d.x), px, wall); // the bar runs down one side
    else { float door = step(abs(q.x - W * (0.25 + 0.5 * s2)), 1.6) * step(q.y, 7.0); c = mix(shelves(q.x, q.y, kind == 1.0 ? 3.0 : kind, seed + 0.77, px, wall), vec3(0.03), door); }
    float shade = exp(-q.z * 0.075);
    // the counter, or in a new building tables, across part of the room
    float r = (7.5 + 3.0 * s1) / d.z; if (r < t) { vec3 h = o + d * r; if (h.y < 3.4 && abs(h.x - W * (0.3 + 0.4 * s2)) < W * 0.24) { c = mix(vec3(0.11, 0.062, 0.035), vec3(0.17, 0.15, 0.13), now) * (h.y > 3.2 ? 1.9 : 1.0); shade = exp(-h.z * 0.075); t = r; glow = 0.0; } }
    // what stands in the window
    r = 1.3 / d.z; if (r < t) { vec3 h = o + d * r; float cell = floor(h.x / 1.35), k = sh1(vec2(cell, seed * 43.0)), tall = 1.75 + (0.35 + 1.75 * k * k) * (1.0 - 0.6 * now), w = 0.20 + 0.40 * sh1(vec2(cell, seed * 29.0 + 1.0)), x = abs(fract(h.x / 1.35) - 0.5) * 1.35, top = tall - (sh1(vec2(cell, 3.3)) > 0.5 ? 0.35 * smoothstep(w * 0.55, w, x) : 0.0);
      if (h.y < 1.75) { c = wall * 0.6; shade = 0.9; glow = 0.0; } else if (h.y < top && x < w && k > (kind < 0.5 ? 0.16 : 0.62)) { c = goodsK(vec2(cell, seed * 97.0)) * (0.85 + 0.3 * smoothstep(tall - 0.5, tall, h.y)); shade = 0.95; glow = 0.0; } }
    return vec4(c * shade, glow);
  }`;

/** The windows drawn on a wall's picture open into rooms. `at`: GLSL that sets `vec2 rp` (feet from the room's left wall and floor),
 *  `rw` (its width), `rh` (its height), `rn` (which room on this wall), `rm` (how much of the pixel is its glass) and `rk` (0 an old
 *  shop, 1 in a building of today, 2 one that only holds places to eat and a bank) from `vMapUv`. `ft`: feet across the picture. */
export function shopWindows<T extends THREE.MeshStandardMaterial>(m: T, key: string, ft: number, at: string): T {
  if (m.userData.shops) return m; m.userData.shops = true;
  m.onBeforeCompile = sh => {
    sh.uniforms.shopNight = DAY.night;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + ROOM)
      .replace('void main() {', 'float shopGlass = 0.0;\nvoid main() {\nvec3 shopLit = vec3(0.0);')
      .replace('#include <map_fragment>', `#include <map_fragment>
        { vec2 rp = vec2(0.0); float rw = 12.0, rh = 10.5, rn = 0.0, rm = 0.0, rk = 0.0; vec2 du = fwidth(vMapUv * ${ft.toFixed(1)}); ${at}
          vec3 P = -vViewPosition, U = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), N = normalize(vNormal); if (dot(N, P) > 0.0) N = -N; vec3 R = normalize(cross(U, N)), D = normalize(P);
          float way = dFdx(vMapUv.x) * dot(dFdx(P), R) + dFdy(vMapUv.x) * dot(dFdy(P), R) < 0.0 ? -1.0 : 1.0, seed = fract(rn * 0.3719 + 0.17);
          #ifdef USE_COLOR
            seed = fract(seed + floor(vColor.r * 255.0 + 0.5) * 0.1373 + floor(vColor.b * 255.0 + 0.5) * 0.0717); // every building has a tint of its own
          #endif
          if (rm > 0.02) {
            vec4 room = shopRoom(rp, vec3(dot(D, R) * way, dot(D, U), -dot(D, N)), rw, rh, seed, rk, du.x);
            // the lamps: barely seen by day; after dark six in ten are left on
            float on = step(0.4, sh1(vec2(seed, 9.4))), dark = smoothstep(0.15, 0.8, shopNight); vec3 warm = mix(vec3(1.0, 0.72, 0.42), vec3(1.0, 0.86, 0.68), min(rk, 1.0));
            shopLit = rm * warm * mix(room.rgb * 0.10 + room.a * 0.55, room.rgb * 1.5 + room.a * 2.2, dark) * mix(1.0, on, dark);
            diffuseColor.rgb = mix(diffuseColor.rgb, room.rgb * 0.8, rm); shopGlass = rm;
          } }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.05, shopGlass);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += shopLit;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        // the sun on the wall's face does not lie on what is behind the glass; and glass mirrors sky over a dark street
        if (shopGlass > 0.0) { reflectedLight.directDiffuse *= 1.0 - 0.85 * shopGlass; vec3 rw = inverseTransformDirection(reflect(-geometryViewDir, normal), viewMatrix); reflectedLight.indirectSpecular *= mix(1.0, mix(0.5, 2.2, smoothstep(0.02, 0.30, rw.y)), shopGlass); }`);
  };
  m.customProgramCacheKey = () => 'shops-v3-' + key;
  return m;
}
