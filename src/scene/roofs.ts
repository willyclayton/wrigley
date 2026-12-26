import * as THREE from 'three';
import { pointInPoly, type P2 } from './geom';
import type { GB } from './props';

// Flat roofs, as one sees them from the upper deck, the rooftops and the air. The 2022 photograph from over the hotel
// (research/img/1988-2025/Wrigley_Field_NE_(Gallagher_Way_1).jpg) and the 2022 aerial crops show plain sheets, gray or nearly white,
// with laps, patches and marks where water has stood, and boxes of machinery in loose rows; the 1951 aerial
// (research/img/neighborhood/loc_1951_aerial_grogan_full.jpg) dark tarred felt with patches, pipes and skylights. Which roof has
// what, and where on it, is made up; the machines are drawn from 1972, an assumption.

/** Laps, patches and water marks over a roof's own colour, in the feet of the city's grid, so that nothing repeats. */
export function roofDetail(m: THREE.MeshStandardMaterial): THREE.MeshStandardMaterial {
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRf;').replace('#include <project_vertex>', '#include <project_vertex>\nvRf = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vRf;
      float rfh(vec2 p) { p = fract(p * vec2(0.1031, 0.1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.3); }
      float rfn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(rfh(i), rfh(i + vec2(1, 0)), f.x), mix(rfh(i + vec2(0, 1)), rfh(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        {
          vec2 g = mat2(0.99645, 0.0842, -0.0842, 0.99645) * vRf.xz + floor(vRf.y) * 37.0, w = max(fwidth(g), vec2(1e-3)); float pale = smoothstep(0.18, 0.45, vColor.g), px = max(w.x, w.y);
          float wide = mix(3.2, 9.6, pale), r = floor(g.y / wide), e = abs(fract(g.y / wide) - 0.5) * wide, seam = clamp((e - (wide * 0.5 - 0.09)) / w.y + 0.5, 0.0, 1.0) * min(1.0, 0.36 / max(0.18, w.y));
          float x = g.x / mix(34.0, 52.0, pale) + rfh(vec2(r, 3.0)), lap = clamp((abs(fract(x) - 0.5) * 50.0 - 24.85) / w.x + 0.5, 0.0, 1.0) * min(1.0, 0.3 / max(0.15, w.x));
          float sheet = rfh(vec2(r, floor(x + 0.5) + 9.0)) - 0.5, big = rfn(g / 41.0) * 0.6 + rfn(g / 17.0 + 5.0) * 0.4, wet = rfn(g / 23.0 + 40.0) * 0.72 + rfn(g / 6.0) * 0.28;
          vec2 c = floor(g / 19.0), o = (fract(g / 19.0) - 0.5) * 19.0 - 5.0 * vec2(rfh(c) - 0.5, rfh(c + 7.0) - 0.5), s = vec2(1.5 + 3.5 * rfh(c + 2.0), 1.2 + 2.6 * rfh(c + 4.0)); float patchy = step(rfh(c + 1.0), 0.16) * step(abs(o.x), s.x) * step(abs(o.y), s.y);
          float t = 1.0 + 0.07 * sheet + 0.16 * (big - 0.5); t *= 1.0 - (seam * 0.20 + lap * 0.14); t *= 1.0 + patchy * (rfh(c + 6.0) - 0.62) * 0.36;
          float pool = smoothstep(0.60, 0.68, wet); t *= 1.0 - 0.10 * pool - 0.10 * pool * (1.0 - smoothstep(0.68, 0.73, wet)); // a tide mark round it
          diffuseColor.rgb *= t; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.97, 0.94, 0.87), pool * 0.7);
        }`);
  };
  m.customProgramCacheKey = () => 'roof-v1'; return m;
}

const hash = (x: number) => { const s = Math.sin(x * 127.1) * 43758.5453; return s - Math.floor(s); };
const K = (h: number) => new THREE.Color(h);
/** An air handler: a body of folded panels on a kerb, louvres down one side, one or two fans under rings on top, its duct going down beside it. */
function handler(pl: GB, c: P2, y: number, ang: number, w: number, seed: number) {
  const d = 5.2, h = 3.8 + hash(seed) * 1.2, ca = Math.cos(ang), sa = Math.sin(ang), at = (a: number, b: number): P2 => [c[0] + ca * a - sa * b, c[1] + sa * a + ca * b], body = K([0xb4b8b8, 0xc3bfb2, 0xa5abad][Math.floor(hash(seed * 3.1) * 3)]), dark = K(0x3a3f42);
  const box = (a: number, b: number, y0: number, bw: number, bh: number, bd: number, k: THREE.Color) => { const q = at(a, b); pl.box(q[0], q[1], y + y0, bw, bh, bd, ang, k); };
  box(0, 0, 0, w - 0.6, 0.8, d - 0.6, K(0x7f8284)); box(0, 0, 0.8, w, h, d, body); box(0, 0, 0.8 + h, w + 0.2, 0.12, d + 0.2, body);
  box(-w * 0.22, d / 2, 1.3, w * 0.42, h * 0.62, 0.12, dark); box(w * 0.26, d / 2, 1.1, 0.08, h * 0.8, 0.1, dark); box(w / 2 + 1, 0, 0, 2, h * 0.7, 2.4, body);
  for (let i = 0, n = w > 9 ? 2 : 1; i < n; i++) { const q = at(n === 2 ? (i ? 1 : -1) * w * 0.23 : -w * 0.14, 0), r = 1.5, o = new THREE.CylinderGeometry(r, r, 0.5, 14, 1, true), f = new THREE.CircleGeometry(r, 14); o.translate(q[0], y + 1.15 + h, -q[1]); f.rotateX(-Math.PI / 2); f.translate(q[0], y + 1.2 + h, -q[1]); pl.add(o, K(0x8d9294)); pl.add(f, dark); }
}
/** What stands on a flat roof: machines in a loose row down its length, pipes, a hatch. `clear`: the least distance from an edge at a place. */
export function roofKit(pl: GB, o: { p: P2[]; c: P2; ax: P2; bx: P2; hl: number; hs: number; y: number; area: number; year: number; modern: boolean; id: number; clear: (q: P2) => number }) {
  const at = (a: number, b: number): P2 => [o.c[0] + o.ax[0] * a + o.bx[0] * b, o.c[1] + o.ax[1] * a + o.bx[1] * b], ang = Math.atan2(o.ax[1], o.ax[0]), h = (k: number) => hash(o.id * 0.317 + k * 1.73), ok = (q: P2, m: number) => pointInPoly(q, o.p) && o.clear(q) > m;
  if (o.year >= 1972 && o.area > 1500 && (o.modern || h(1) > 0.4)) {
    const n = o.modern ? Math.min(7, 1 + Math.floor(o.area / 3600)) : o.area > 6000 ? 3 : 1, b = (h(2) - 0.5) * o.hs * 0.7;
    for (let i = 0; i < n; i++) { const q = at(((i + 0.5) / n - 0.5) * o.hl * 1.5 + (h(i + 5) - 0.5) * 7, b + (h(i + 9) - 0.5) * 3); if (ok(q, 7)) handler(pl, q, o.y, ang + (h(i + 13) < 0.2 ? Math.PI / 2 : 0), 6.5 + 5 * h(i + 17), o.id + i); }
  }
  if (o.area < 700) return;
  for (let i = 0, n = Math.min(6, 2 + Math.floor(o.area / 1500)); i < n; i++) { const q = at((h(i + 21) - 0.5) * o.hl * 1.7, (h(i + 27) - 0.5) * o.hs * 1.6), t = h(i + 33); if (!ok(q, 2.5)) continue; if (t < 0.7) pl.box(q[0], q[1], o.y, 0.34, 1.4 + t, 0.34, 0, K(0x6a6c6c)); else { pl.box(q[0], q[1], o.y, 0.9, 1.3, 0.9, 0, K(0x9a9e9f)); pl.box(q[0], q[1], o.y + 1.3, 1.8, 0.5, 1.8, 0, K(0xa7abac)); } }
  if (o.modern && o.area > 2500) { const q = at(-o.hl * 0.55, o.hs * 0.35); if (ok(q, 4)) { pl.box(q[0], q[1], o.y, 3.4, 1.1, 2.8, ang, K(0x8f9495)); pl.box(q[0], q[1], o.y + 1.1, 3.7, 0.15, 3.1, ang, K(0xb2b6b7)); } }
}
