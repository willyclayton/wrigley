import * as THREE from 'three';
import { DAY, skyNow } from './daylight';
import { EXPOSURE, HDR, TO_SCENE } from './light';

// The sky: the photo-matched colours by sun height (daylight.ts), the sun, stars, and clouds with depth.
// The clouds are a layer of vapour from 4,000 to 7,000 ft, walked through ray by ray with light coming in from the sun. That
// is far too much work for every frame, so it is done once for a place of the sun, into a round map of the whole sky, a
// strip a frame, and done again when the sun has moved 1.5 degrees. The map holds how much sunlight and skylight each cloud sends to the eye and
// how much sky it hides; the colours are put on when it is drawn, so they follow the time of day at once.
// How much cloud there is comes from Retrosheet's word for the game (DAY.cover); where the puffs stand is made up.

const NOISE = 64, STRIPS = 8;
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
      hide = k.a * smoothstep(0.012, 0.10, n.y) * (1.0 - deck);
      vec3 lit = toScene(cloud * 0.955) * 1.12, shade = mix(toScene(mix(zen, low, 0.75)), vec3(dot(toScene(low), vec3(0.3333))), 0.55);
      vec3 body = (lit * k.r + shade * k.g) / max(k.a, 0.02);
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
  readonly mesh: THREE.Mesh; private m: THREE.ShaderMaterial; private noise: THREE.WebGL3DRenderTarget | null = null;
  private maps: THREE.WebGLRenderTarget[] = []; private shown = 0; private strip = -1; private bake: THREE.ShaderMaterial | null = null;
  private forSun = new THREE.Vector3(); private forCover = -1;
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

  /** The sun or the weather may have moved: begin a new map if it has by enough. */
  ask(now = false) {
    const cover = skyNow() === 'cloudy' ? 0.56 : 0.34, sun = DAY.sun.value;
    if (DAY.cover.value > 0.99) return;
    if (this.forCover === cover && this.forSun.dot(sun) > Math.cos(THREE.MathUtils.degToRad(1.5))) return;
    if (this.strip >= 0 && !now) return; // one at a time; the last one asked for is picked up when it is done
    this.forCover = cover; this.forSun.copy(sun); this.strip = 0; if (now) while (this.advance());
  }
  /** Draw the next strip. Returns true when a map has just been finished and shown (or while there is more, when looped). */
  advance(): boolean {
    if (this.strip < 0) return false;
    const r = this.r, rt0 = r.getRenderTarget(), auto = r.autoClear, need = r.shadowMap.needsUpdate, tm = r.toneMapping; r.autoClear = false; r.shadowMap.needsUpdate = false; r.toneMapping = THREE.NoToneMapping;
    this.noise ??= noiseVolume(r);
    if (!this.maps.length) for (let i = 0; i < 2; i++) this.maps.push(new THREE.WebGLRenderTarget(this.size, this.size, { type: THREE.UnsignedByteType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }));
    const b = this.bake ??= this.baker(), to = this.maps[1 - this.shown], S = this.size, y0 = Math.floor(this.strip * S / STRIPS), y1 = Math.floor((this.strip + 1) * S / STRIPS);
    b.uniforms.noise.value = this.noise.texture; b.uniforms.sun.value.copy(this.forSun); if (b.uniforms.sun.value.y < 0.03) { b.uniforms.sun.value.y = 0.03; b.uniforms.sun.value.normalize(); }
    b.uniforms.cover.value = this.forCover;
    to.scissorTest = true; to.scissor.set(0, y0, S, y1 - y0); to.viewport.set(0, 0, S, S);
    quad.material = b; r.setRenderTarget(to); r.render(quadScene, quadCam);
    r.setRenderTarget(rt0); r.autoClear = auto; r.shadowMap.needsUpdate = need; r.toneMapping = tm;
    if (++this.strip >= STRIPS) { this.strip = -1; this.shown = 1 - this.shown; this.m.uniforms.clouds.value = to.texture; this.m.uniforms.hasClouds.value = 1; return false; }
    return true;
  }
  get busy() { return this.strip >= 0; }
  /** The graphics card lost what was drawn on it: draw it again. */
  lost() { this.noise?.dispose(); this.noise = null; this.maps.forEach(m => m.dispose()); this.maps = []; this.m.uniforms.hasClouds.value = 0; this.forCover = -1; this.strip = -1; }

  private baker() {
    return new THREE.ShaderMaterial({ vertexShader: VERT, depthTest: false, depthWrite: false, uniforms: { noise: { value: null }, sun: { value: new THREE.Vector3() }, cover: { value: 0.4 }, size: { value: this.size } }, fragmentShader: /* glsl */`
      precision highp sampler3D; uniform sampler3D noise; uniform vec3 sun; uniform float cover, size;
      const float LO = 4000.0, HI = 7000.0, RE = 20900000.0;
      float remap(float x, float a, float b) { return clamp((x - a) / (b - a), 0.0, 1.0); }
      float dens(vec3 p, bool fine) {
        float h = (p.y - LO) / (HI - LO); if (h < 0.0 || h > 1.0) return 0.0;
        // where the puffs stand: broad patches of cloud and of clear sky, flat at the base, rounded and thinner at the top
        float w = textureLod(noise, vec3(p.xz / 52000.0, 0.31), 0.0).a, v = textureLod(noise, vec3(p.zx / 21000.0, 0.77), 0.0).a;
        float cov = clamp(cover + (w - 0.5) * 0.75 + (v - 0.5) * 0.5, 0.0, 1.0);
        float shape = textureLod(noise, p / vec3(11500.0, 9000.0, 11500.0), 0.0).r * smoothstep(0.0, 0.07, h) * (1.0 - smoothstep(0.15 + cov * 0.55, 0.45 + cov * 0.75, h));
        float d = remap(shape, 1.0 - cov, 1.0); if (d <= 0.0) return 0.0;
        if (fine) { vec4 f = textureLod(noise, p / 2600.0, 0.0); float e = f.g * 0.65 + f.b * 0.35; d = remap(d, mix(e, 1.0 - e, clamp(h * 4.0, 0.0, 1.0)) * 0.42, 1.0); }
        return d;
      }
      float hg(float c, float g) { return (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5) * 0.0795775; }
      void main() {
        vec2 q = gl_FragCoord.xy / size * 2.0 - 1.0; float r2 = dot(q, q); gl_FragColor = vec4(0.0);
        vec3 n = vec3(2.0 * q.x, 1.0 - r2, 2.0 * q.y) / (1.0 + r2); if (n.y < 0.008) return;
        // the layer curves with the earth, so clouds come down to the horizon
        float b = RE * n.y, t0 = -b + sqrt(b * b + 2.0 * RE * LO), t1 = -b + sqrt(b * b + 2.0 * RE * HI); t1 = min(t1, t0 + 26000.0);
        const int N = 44; float dt = (t1 - t0) / float(N), j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        float T = 1.0, sunS = 0.0, skyS = 0.0, c = dot(n, sun), ph = mix(hg(c, 0.72), hg(c, -0.18), 0.45) * 7.5;
        for (int i = 0; i < N; i++) {
          float t = t0 + (float(i) + j) * dt; vec3 p = n * t; p.y += (p.x * p.x + p.z * p.z) / (2.0 * RE);
          float s = dens(p, true); if (s <= 0.0) continue;
          float od = 0.0, l = 130.0; vec3 lp = p; for (int k = 0; k < 5; k++) { lp += sun * l; od += dens(lp, k < 2) * l; l *= 1.75; }
          float h = clamp((p.y - LO) / (HI - LO), 0.0, 1.0), sig = s * 0.0062, x = od * 0.0062;
          // light straight from the sun, light scattered many times inside, and the dark edge seen from the sun's side
          float beer = exp(-x) * ph + exp(-x * 0.28) * 0.42 + exp(-x * 0.09) * 0.16; beer *= mix(1.0, 1.0 - exp(-x * 2.0 - s * 1.6), 0.35 * clamp(0.5 - 0.5 * c + 0.3, 0.0, 1.0));
          float a = 1.0 - exp(-sig * dt); sunS += T * a * beer; skyS += T * a * (0.42 + 0.58 * h); T *= 1.0 - a; if (T < 0.01) break;
        }
        gl_FragColor = vec4(min(sunS * 0.9, 1.0), min(skyS * 0.62, 1.0), 0.0, 1.0 - T);
      }` });
  }
}
