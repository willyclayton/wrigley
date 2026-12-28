import * as THREE from 'three';
import { DAY, skyNow } from './daylight';
import { EXPOSURE, HDR, TO_SCENE } from './light';

// The sky: the photo-matched colours by sun height (daylight.ts), the sun, stars, and clouds with depth.
// The clouds are fair-weather cumulus: heaps with a flat base at 4,000 ft, where rising air reaches its dew point, and a
// billowing top as high as the heap is wide. `heaps` draws where they stand and how high they reach, as a map seen from
// above; noise then swells and frays the edge. They are walked through ray by ray with light coming in from the sun. That
// is far too much work for every frame, so it is done once for a place of the sun, into a round map of the whole sky, a
// strip a frame, and done again when the sun has moved 1.5 degrees. The map holds how much sunlight and skylight each cloud sends to the eye and
// how much sky it hides; the colours are put on when it is drawn, so they follow the time of day at once.
// How much cloud there is comes from Retrosheet's word for the game (DAY.cover); where the heaps stand is made up, from the date of
// the year's game: every year has its own sky, and the same one each time. (Until 25 Dec 2026 all 112 years had one and the same.)
// A game down as "sunny" has few heaps or none, and often thin streaks of ice cloud at 30,000 ft: 2007_clark_addison_overall_
// highsm64239.jpg (streaks, no heaps), bleacher-gate-2012.jpg (the same), first-base-grandstand-2012.jpg and
// aerial-clark-addison-2022.jpg (nothing at all). How much of each a year gets is made up, from the date.
//
// The light inside a cloud (`many` in the baker) is adapted from @takram/three-clouds 0.7.6, src/shaders/clouds.frag
// (approximateMultipleScattering, after Wrenninge and others, "Oz: the great and volumetric"):
//   The MIT License (MIT). Copyright (c) 2024 Shota Matsuda
//   Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation
//   files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy,
//   modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the
//   Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice
//   shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY
//   OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR
//   PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
//   LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR
//   THE USE OR OTHER DEALINGS IN THE SOFTWARE.

const NOISE = 64, STRIPS = 24, SPAN = 118000, HEAPS = 768;
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quadScene = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
quad.frustumCulled = false; quadScene.add(quad);
const VERT = 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }';

/** Tiling 3D noise: r billows (broad), g finer billows, b the finest. Drawn on the graphics card, slice by slice. */
function noiseVolume(r: THREE.WebGLRenderer): THREE.WebGL3DRenderTarget {
  const rt = new THREE.WebGL3DRenderTarget(NOISE, NOISE, NOISE, { type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false });
  rt.texture.wrapS = rt.texture.wrapT = (rt.texture as THREE.Data3DTexture).wrapR = THREE.RepeatWrapping;
  const m = new THREE.ShaderMaterial({ vertexShader: VERT, uniforms: { z: { value: 0 } }, depthTest: false, depthWrite: false, fragmentShader: /* glsl */`
    uniform float z;
    vec3 h33(vec3 p, float n) { p = mod(p, n); uvec3 q = uvec3(ivec3(p)) * uvec3(1597334673u, 3812015801u, 2798796415u); q = (q.x ^ q.y ^ q.z) * uvec3(1597334673u, 3812015801u, 2798796415u); return vec3(q) / 4294967295.0; }
    float worley(vec3 p, float n) { p *= n; vec3 i = floor(p), f = fract(p); float d = 1.0; for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) for (int c = -1; c <= 1; c++) { vec3 o = vec3(float(a), float(b), float(c)), g = o + h33(i + o, n) - f; d = min(d, dot(g, g)); } return 1.0 - sqrt(d); }
    float grad(vec3 p, float n) { p *= n; vec3 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); float s = 0.0;
      for (int k = 0; k < 8; k++) { vec3 o = vec3(float(k & 1), float((k >> 1) & 1), float((k >> 2) & 1)); vec3 w = mix(1.0 - u, u, o); s += w.x * w.y * w.z * dot(h33(i + o, n) * 2.0 - 1.0, f - o); } return s; }
    void main() { vec3 p = vec3(gl_FragCoord.xy, z) / ${NOISE}.0;
      float pf = 0.5 + 0.5 * (grad(p, 4.0) + grad(p, 8.0) * 0.5 + grad(p, 16.0) * 0.25) * 1.5;
      float w0 = worley(p, 4.0) * 0.625 + worley(p, 8.0) * 0.25 + worley(p, 16.0) * 0.125, w1 = worley(p, 8.0) * 0.6 + worley(p, 16.0) * 0.4;
      gl_FragColor = vec4(clamp(mix(w0, 1.0, pf * 0.75) - 0.25, 0.0, 1.0), w1, worley(p, 16.0), pf); }` });
  quad.material = m; for (let i = 0; i < NOISE; i++) { m.uniforms.z.value = i + 0.5; r.setRenderTarget(rt, i); r.render(quadScene, quadCam); }
  m.dispose(); return rt;
}

/** Cumulus seen from above, a tile SPAN ft wide: how high each heap reaches, as a share of the layer, falling below zero
 *  outside it. Each is several domes run together, the tallest near the middle; they gather in fields with clear sky between. */
function heaps(r: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const rt = new THREE.WebGLRenderTarget(HEAPS, HEAPS, { type: HDR ? THREE.HalfFloatType : THREE.UnsignedByteType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: false });
  const m = new THREE.ShaderMaterial({ vertexShader: VERT, depthTest: false, depthWrite: false, fragmentShader: /* glsl */`
    const float N = 15.0;
    vec4 h42(vec2 p, float s) { p = mod(p, N); uvec2 q = uvec2(ivec2(p)) * uvec2(1597334673u, 3812015801u); uint n = (q.x ^ q.y) * 1597334673u + uint(s) * 2798796415u; uvec4 k = n * uvec4(1597334673u, 3812015801u, 2798796415u, 1979697957u); k ^= k >> 15; k *= 2246822519u; k ^= k >> 13; return vec4(k) / 4294967295.0; }
    float field(vec2 p, float n) { p *= n; vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 j = mod(i + 1.0, n);
      return mix(mix(h42(i, 77.0).x, h42(vec2(j.x, i.y), 77.0).x, f.x), mix(h42(vec2(i.x, j.y), 77.0).x, h42(j, 77.0).x, f.x), f.y); }
    void main() { vec2 uv = gl_FragCoord.xy / ${HEAPS}.0, p = uv * N, c0 = floor(p); float a = -1.0, b = -1.0;
      for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) {
        vec2 c = c0 + vec2(float(x), float(y)); vec4 q = h42(c, 1.0), w = h42(c, 2.0);
        float gather = field(mod(c, N) / N, 4.0), size = mix(0.13, 0.62, pow(q.w, 1.9)), turn = w.x * 3.14159; vec2 at = c + 0.15 + 0.7 * q.xy, ax = vec2(cos(turn), sin(turn));
        float h = -1.0;
        for (int k = 0; k < 8; k++) { vec4 e = h42(c, 10.0 + float(k)); float far = k == 0 ? 0.0 : sqrt(e.x), rr = size * (k == 0 ? 0.58 : mix(0.50, 0.22, far * far)), t = e.y * 6.2832;
          vec2 o = at + size * far * (ax * cos(t) * 1.25 + vec2(-ax.y, ax.x) * sin(t) * 0.7); float u = length(p - o) / rr, top = min(rr * mix(0.75, 1.5, e.z), 0.62) * (1.0 - 0.3 * far);
          float d = top * (1.0 - u * u * mix(u, 1.0, 0.25)); h = max(h, d) + 0.05 * smoothstep(-0.2, 0.2, min(h, d)) * step(-0.9, h); }
        // fewer, smaller heaps in the clear stretches: x for a fair day, y for a cloudy one
        a = max(a, h - 1.6 * step(0.30 + 0.55 * gather, q.z + 0.12)); b = max(b, h * 1.25 + 0.05 - 1.6 * step(0.62 + 0.55 * gather, q.z)); }
      gl_FragColor = vec4(${HDR ? 'clamp(a, -1.0, 1.0), clamp(b, -1.0, 1.0)' : 'clamp(a, -1.0, 1.0) * 0.5 + 0.5, clamp(b, -1.0, 1.0) * 0.5 + 0.5'}, 0.0, 1.0); }` });
  quad.material = m; r.setRenderTarget(rt); r.render(quadScene, quadCam); m.dispose(); return rt;
}

const SKY_FRAG = /* glsl */`varying vec3 d; uniform vec3 sun, zen, low, haze, sunSky, cloud, gnd, ovc; uniform float night, dusk, cover, forEnv, hasClouds; uniform sampler2D clouds;
  ${TO_SCENE}
  float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * n2(p); p = p * 2.03 + 17.0; a *= 0.5; } return s; }
  void main(){ vec3 n = normalize(d); float h = clamp(n.y, 0.0, 1.0);
    vec3 c = mix(low, zen, pow(h, 0.5));
    // the sunset band on the sun's side of the sky
    float side = max(dot(normalize(sun.xz + vec2(1e-4)), normalize(n.xz + vec2(1e-4))), 0.0);
    float deck = smoothstep(0.55, 1.0, cover);
    c = mix(c, sunSky, dusk * pow(side, 3.0) * pow(1.0 - h, 5.0) * 0.85 * (1.0 - 0.85 * deck));
    // a few stars over the city glow
    if (night > 0.01) { vec3 p = n * 340.0, i = floor(p); float s = h3(i); vec3 f = fract(p) - 0.5;
      c += vec3(0.85, 0.88, 1.0) * night * (1.0 - cover) * step(0.9972, s) * smoothstep(0.32, 0.05, length(f)) * smoothstep(0.08, 0.35, n.y) * (0.35 + 0.65 * h3(i + 7.0)); }
    // an overcast deck: grey, darker where it is thick, paler toward the horizon
    vec2 q = n.xz / (n.y + 0.12) * 1.4;
    vec3 o = ovc * (0.80 + 0.40 * fbm(q * 0.55 + 11.0));
    c = mix(c, mix(o, haze, pow(1.0 - h, 3.0) * 0.85), deck);
    vec3 L = toScene(c);
    float up = smoothstep(-0.02, 0.02, sun.y) * (1.0 - night) * (1.0 - deck), sd = max(dot(n, sun), 0.0);
    vec3 warm = toScene(sunSky * 0.96);
    // the bright air round the sun
    L += warm * (pow(sd, 8.0) * 0.07 + pow(sd, 90.0) * 0.30 + pow(sd, 900.0) * 1.1) * up;
    float hide = 0.0;
    if (hasClouds > 0.5 && n.y > 0.0) {
      vec4 k = texture2D(clouds, n.xz / (1.0 + n.y) * 0.5 + 0.5);
      // the ice cloud, behind the heaps: thin, so the sky shows through, and brighter toward the sun
      float ice = k.b * smoothstep(0.02, 0.22, n.y) * (1.0 - deck) * (1.0 - 0.8 * night);
      L = mix(L, toScene(cloud * 0.93) * (0.80 + 0.5 * pow(sd, 6.0)), ice * 0.62 * (1.0 - night)) + toScene(haze) * 0.12 * ice * night;
      hide = k.a * smoothstep(0.012, 0.10, n.y) * (1.0 - deck);
      vec3 lit = toScene(cloud * 0.955) * 1.12, shade = mix(toScene(mix(zen, low, 0.62)), vec3(dot(toScene(low), vec3(0.3333))), 0.45);
      vec3 body = (lit * k.r + shade * k.g) / max(k.a, 0.02);
      // after dark the city lights them from below: a little paler and warmer than the sky, thickest where the cloud is
      // under the lamps' exposure the night sky is nearly black, #090a0c to #12141b, clouds or none (night-from-rooftop-2004.jpg)
      if (night > 0.01) { body = mix(body, toScene(haze * vec3(0.52, 0.53, 0.60)) * (0.86 + 0.55 * k.a), night); hide *= mix(1.0, 0.72, night); }
      // far clouds sink into the same haze as the city
      body = mix(toScene(haze), body, smoothstep(0.0, 0.26, n.y) * 0.9 + 0.1);
      L = mix(L, body, hide);
    }
    ${HDR ? 'L += (1.0 - forEnv) * toScene(vec3(0.97)) * sunSky * smoothstep(0.99996, 0.999975, dot(n, sun)) * 40.0 * up * (1.0 - hide) * (1.0 - hide);' : ''}
    L = mix(L, toScene(haze), smoothstep(0.07, 0.0, n.y));
    L = mix(L, toScene(gnd), smoothstep(0.0, -0.45, n.y));
    // the light the sky sheds on things: a little less blue than it looks, as a camera set for daylight sees it
    if (forEnv > 0.5) L = min(mix(L, vec3(dot(L, vec3(0.2126, 0.7152, 0.0722))), 0.35), vec3(9.0));
    gl_FragColor = vec4(L, 1.0); }`;

export class Sky {
  readonly mesh: THREE.Mesh; private m: THREE.ShaderMaterial; private noise: THREE.WebGL3DRenderTarget | null = null; private heaps: THREE.WebGLRenderTarget | null = null;
  private maps: THREE.WebGLRenderTarget[] = []; private shown = 0; private strip = -1; private bake: THREE.ShaderMaterial | null = null;
  private forSun = new THREE.Vector3(); private forCover = -1; private at = new THREE.Vector2(0.13, 0.41); private forAt = new THREE.Vector2();
  /** For a day down as sunny: how far the heaps are cut back (0.10 a few, 0.6 none) and how much ice cloud there is, 0 to 1. */
  private few = 0.2; private ice = 0.5;
  constructor(private r: THREE.WebGLRenderer, private size: number) {
    this.m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { sun: DAY.sun, zen: DAY.zen, low: DAY.low, haze: DAY.haze, sunSky: DAY.sunSky, cloud: DAY.cloud, gnd: DAY.gnd, night: DAY.night, dusk: DAY.dusk, cover: DAY.cover, ovc: DAY.ovc, sceneExposure: EXPOSURE, forEnv: { value: 0 }, clouds: { value: null }, hasClouds: { value: 0 } },
      vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: SKY_FRAG });
    const s = new THREE.Mesh(new THREE.SphereGeometry(7000, 48, 24), this.m); s.frustumCulled = false; s.renderOrder = -2; s.raycast = () => {};
    // the dome travels with the camera, so its horizon stays level with the eye wherever the camera is
    s.onBeforeRender = (_r, _s, cam) => { s.position.copy(cam.position); s.updateMatrixWorld(); }; this.mesh = s;
  }
  /** Drawing the sky as a light (engine.ts env): without the sun itself, which is a light of its own. */
  set lighting(on: boolean) { this.m.uniforms.forEnv.value = on ? 1 : 0; }

  /** Whose sky it is, by the date of the game: another part of the field of heaps overhead. Drawn at the next `ask`. */
  day(date: string) { let h = 2166136261; for (const c of date) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; this.at.set((h & 1023) / 1024, (h >>> 10 & 1023) / 1024);
    const a = (Math.imul(h, 2654435761) >>> 16 & 255) / 255, b = (Math.imul(h, 2654435761) >>> 24) / 255; this.few = a < 0.45 ? 0.6 : 0.08 + 0.2 * (a - 0.45); this.ice = b < 0.62 ? 0 : (b - 0.62) / 0.38 * 0.7; }
  /** The sun or the weather may have moved: begin a new map if it has by enough. */
  ask(now = false) {
    const cover = skyNow() === 'cloudy' ? 1 : 0, sun = DAY.sun.value;
    if (DAY.cover.value > 0.99) return;
    if (this.forCover === cover && this.forAt.equals(this.at) && this.forSun.dot(sun) > Math.cos(THREE.MathUtils.degToRad(1.5))) return;
    if (this.strip >= 0 && !now) return; // one at a time; the last one asked for is picked up when it is done
    this.forCover = cover; this.forAt.copy(this.at); this.forSun.copy(sun); this.strip = 0; if (now) while (this.advance());
  }
  /** Draw the next strip. Returns true when a map has just been finished and shown (or while there is more, when looped). */
  advance(): boolean {
    if (this.strip < 0) return false;
    const r = this.r, rt0 = r.getRenderTarget(), auto = r.autoClear, need = r.shadowMap.needsUpdate, tm = r.toneMapping; r.autoClear = false; r.shadowMap.needsUpdate = false; r.toneMapping = THREE.NoToneMapping;
    this.noise ??= noiseVolume(r); this.heaps ??= heaps(r);
    if (!this.maps.length) for (let i = 0; i < 2; i++) this.maps.push(new THREE.WebGLRenderTarget(this.size, this.size, { type: THREE.UnsignedByteType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }));
    const b = this.bake ??= this.baker(), to = this.maps[1 - this.shown], S = this.size, y0 = Math.floor(this.strip * S / STRIPS), y1 = Math.floor((this.strip + 1) * S / STRIPS);
    b.uniforms.noise.value = this.noise.texture; b.uniforms.heaps.value = this.heaps.texture; b.uniforms.sun.value.copy(this.forSun); if (b.uniforms.sun.value.y < 0.03) { b.uniforms.sun.value.y = 0.03; b.uniforms.sun.value.normalize(); }
    b.uniforms.cover.value = this.forCover; b.uniforms.at.value.copy(this.forAt);
    b.uniforms.few.value = this.forCover ? 0 : this.few; b.uniforms.ice.value = this.forCover ? this.ice * 0.5 : this.ice;
    to.scissorTest = true; to.scissor.set(0, y0, S, y1 - y0); to.viewport.set(0, 0, S, S);
    quad.material = b; r.setRenderTarget(to); r.render(quadScene, quadCam);
    r.setRenderTarget(rt0); r.autoClear = auto; r.shadowMap.needsUpdate = need; r.toneMapping = tm;
    if (++this.strip >= STRIPS) { this.strip = -1; this.shown = 1 - this.shown; this.m.uniforms.clouds.value = to.texture; this.m.uniforms.hasClouds.value = 1; return false; }
    return true;
  }
  get busy() { return this.strip >= 0; }
  /** The graphics card lost what was drawn on it: draw it again. */
  lost() { this.noise?.dispose(); this.noise = null; this.heaps?.dispose(); this.heaps = null; this.maps.forEach(m => m.dispose()); this.maps = []; this.m.uniforms.hasClouds.value = 0; this.forCover = -1; this.strip = -1; }

  private baker() {
    return new THREE.ShaderMaterial({ vertexShader: VERT, depthTest: false, depthWrite: false, uniforms: { noise: { value: null }, heaps: { value: null }, sun: { value: new THREE.Vector3() }, cover: { value: 0.4 }, at: { value: new THREE.Vector2() }, few: { value: 0 }, ice: { value: 0 }, size: { value: this.size } }, fragmentShader: /* glsl */`
      precision highp sampler3D; uniform sampler3D noise; uniform sampler2D heaps; uniform vec3 sun; uniform vec2 at; uniform float cover, size, few, ice;
      const float LO = 4000.0, HI = 9000.0, RE = 20900000.0;
      /** How deep inside a heap a point is, before the noise: a share of the layer, below zero outside. */
      float heap(vec3 p) { vec4 t = textureLod(heaps, p.xz / ${SPAN}.0 + at, 0.0); float f = mix(t.x, t.y, cover); return ${HDR ? 'f' : 'f * 2.0 - 1.0'} - few; }
      float dens(vec3 p, bool fine) {
        float h = (p.y - LO) / (HI - LO); if (h < -0.01 || h > 1.0) return 0.0;
        float f = heap(p), x = f - max(h, 0.0); if (x < -0.32) return 0.0;
        // billows: round lumps a quarter mile across, smaller ones on those, and a fray at the edge
        vec4 b = textureLod(noise, p / vec3(5600.0, 5000.0, 5600.0), 0.0); float up = smoothstep(0.0, 0.10, h);
        x += ((b.r - 0.52) * 0.46 + (b.g - 0.5) * 0.20) * mix(0.5, 1.0, up);
        if (fine) { vec4 e = textureLod(noise, p / 1500.0 + 0.37, 0.0);
          // the top edge boils in small hard lumps; the lee and the foot come apart in wisps
          x += ((e.g - 0.5) * 0.12 + (e.b - 0.5) * 0.07) * mix(1.5, 1.0, up); }
        return clamp(x * mix(2.2, 6.0, up), 0.0, 1.0) * smoothstep(-0.005, 0.03 + 0.03 * b.g, h);
      }
      float hg(float c, float g) { return (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5) * 0.0795775; }
      /** Sunlight that has met cloud of depth x on its way, scattered again and again: each round reaches twice as deep, holds
       *  half as much, and has half as much of a direction left. two() is worked out once a ray. */
      float two(float c, float a) { return a * mix(hg(c, 0.70 * a), hg(c, -0.20 * a), 0.5); }
      float many(float x, vec4 ph) { return dot(ph, exp(-x * vec4(1.0, 0.5, 0.25, 0.10))); }
      /** Ice cloud: streaks drawn out by the wind, in patches. */
      float streaks(vec2 px) {
        vec2 q = px / size * 2.0 - 1.0; float r2 = dot(q, q); if (r2 > 0.96 || ice <= 0.0) return 0.0;
        vec2 p = 2.0 * q / (1.0 - r2 + 0.10 * (1.0 + r2)); float t = at.x * 6.2832; p = mat2(cos(t), sin(t), -sin(t), cos(t)) * p;
        p += (vec2(textureLod(noise, vec3(p * 0.11 + at, 0.3), 0.0).a, textureLod(noise, vec3(p * 0.11 + at.yx, 0.6), 0.0).a) - 0.5) * vec2(0.9, 0.75);
        float field = textureLod(noise, vec3(p * 0.085 + at.yx, 0.7), 0.0).a, s = 0.0, a = 0.5, f = 1.0, w = 0.0;
        for (int i = 0; i < 5; i++) { s += a * textureLod(noise, vec3(p * vec2(0.085, 0.40) * f + at * 3.0, 0.11 + 0.17 * float(i)), 0.0).a; w += a; f *= 2.1; a *= 0.62; }
        float x = max(s / w - 0.51 - (0.5 - field) * 0.8, 0.0) * 4.5;
        return (1.0 - exp(-x)) * smoothstep(0.36, 0.62, field + 0.12 * ice) * mix(0.35, 1.0, ice);
      }
      vec4 walk(vec2 px, float j) {
        vec2 q = px / size * 2.0 - 1.0; float r2 = dot(q, q);
        vec3 n = vec3(2.0 * q.x, 1.0 - r2, 2.0 * q.y) / (1.0 + r2); if (n.y < 0.008) return vec4(0.0);
        // the layer curves with the earth, so clouds come down to the horizon
        float b = RE * n.y, t0 = -b + sqrt(b * b + 2.0 * RE * LO), t1 = -b + sqrt(b * b + 2.0 * RE * HI); t1 = min(t1, t0 + 60000.0);
        float dt = max(70.0, (t1 - t0) / 90.0), t = t0 + j * dt;
        float T = 1.0, sunS = 0.0, skyS = 0.0, c = dot(n, sun); vec4 ph = vec4(two(c, 1.0), two(c, 0.5), two(c, 0.25), two(c, 0.10) * 1.6);
        for (int i = 0; i < 96; i++) {
          if (t > t1) break; vec3 p = n * t; p.y += (p.x * p.x + p.z * p.z) / (2.0 * RE);
          float s = dens(p, true); if (s <= 0.0) { t += dt; continue; }
          float od = 0.0, l = 110.0; vec3 lp = p; for (int k = 0; k < 5; k++) { lp += sun * l; od += dens(lp, k < 2) * l; l *= 1.8; }
          float h = clamp((p.y - LO) / (HI - LO), 0.0, 1.0), sig = s * 0.0085, x = od * 0.0085;
          // light straight from the sun, light scattered many times inside, and the dark edge seen from the sun's side
          float beer = many(x, ph) * 5.2; beer *= mix(1.0, 1.0 - exp(-x * 2.0 - s * 1.6), 0.45 * clamp(0.5 - 0.5 * c + 0.3, 0.0, 1.0));
          float a = 1.0 - exp(-sig * dt); sunS += T * a * beer;
          // skylight comes from above: less of it in the creases and under the heap
          float roof = dens(p + vec3(0.0, 170.0, 0.0), false) * 230.0 + dens(p + vec3(0.0, 520.0, 0.0), false) * 420.0;
          skyS += T * a * (0.24 + 0.76 * exp(-roof * 0.0028)); T *= 1.0 - a; if (T < 0.01) break; t += dt;
        }
        return vec4(min(sunS * 0.9, 1.0), min(skyS * 0.62, 1.0), 0.0, 1.0 - T);
      }
      void main() {
        // four walks a point, each from its own corner and starting depth: one alone leaves a grain on every edge
        float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); vec4 s = vec4(0.0);
        for (int i = 0; i < 4; i++) { float k = float(i); s += walk(gl_FragCoord.xy + (vec2(mod(k, 2.0), floor(k / 2.0)) - 0.5) * 0.9, fract(j + k * 0.25)); }
        s *= 0.25; s.b = streaks(gl_FragCoord.xy); gl_FragColor = s;
      }` });
  }
}
