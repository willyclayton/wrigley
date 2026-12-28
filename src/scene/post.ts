import * as THREE from 'three';

// What happens to the picture between the model and the screen. The renderer draws the scene as linear light into a
// multisampled half-float buffer (engine.ts: outputBufferType) and hands it here; the tone curve comes after.
//  - contact shading: creases and the ground under things go darker, from the depth buffer;
//  - glow round what is very bright: lamps, the sun on metal, the sky past a dark roof;
//  - the eye adjusting: a dark concourse opens up, and the field beyond it burns out a little;
//  - a slight fall-off to the corners, a little contrast, and grain too fine to see, which keeps the sky free of bands.

const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const VERT = 'varying vec2 uv0; void main() { uv0 = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const pass = (frag: string, uniforms: Record<string, THREE.IUniform>, extra: THREE.ShaderMaterialParameters = {}) =>
  new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, ...extra });
const half = (w: number, h: number, format: THREE.PixelFormat = THREE.RGBAFormat, type: THREE.TextureDataType = THREE.HalfFloatType) =>
  new THREE.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), { type, format, depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
const IGN = 'float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }';
const MIPS = 6;

export class Post {
  enabled = true; needsSwap = true; needsDepthTexture: boolean;
  /** Set by the engine before each draw. */
  camera!: THREE.PerspectiveCamera;
  /** Contact shading on; how strong the glow is; 0 by day, 1 at night; seconds since the last frame (0: adjust at once). */
  ao = true; glow = 0.045; night = 0; dt = 0;
  /** Keep the brightness the last picture settled on (the second half of a split view, so that the two match). */ hold = false;
  private quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); private scene = new THREE.Scene();
  private w = 1; private h = 1; private aoA = half(1, 1); private aoB = half(1, 1); private mips: THREE.WebGLRenderTarget[] = []; private ups: THREE.WebGLRenderTarget[] = [];
  private eye = [half(1, 1), half(1, 1)]; private eyeI = 0; private eyeFresh = true;
  private white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);

  private mAO = pass(/* glsl */`
    varying vec2 uv0; uniform highp sampler2D depthT; uniform vec4 proj; uniform vec2 px, nf; uniform float radius;
    ${IGN}
    float lin(float d) { return nf.x * nf.y / (nf.y - d * (nf.y - nf.x)); }
    vec3 at(vec2 uv) { float z = lin(textureLod(depthT, uv, 0.0).r); return vec3((uv * 2.0 - 1.0 + proj.zw) * proj.xy * z, z); }
    void main() {
      vec3 P = at(uv0);
      if (P.z > 1500.0) { gl_FragColor = vec4(1.0, min(P.z, 3e4), 0.0, 1.0); return; } // a half float ends at 65,504, and the camera sees further
      // the surface's normal, from whichever neighbours lie on the same surface
      vec3 l = P - at(uv0 - vec2(px.x, 0.0)), r = at(uv0 + vec2(px.x, 0.0)) - P, d = P - at(uv0 - vec2(0.0, px.y)), u = at(uv0 + vec2(0.0, px.y)) - P;
      vec3 N = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(d.z) < abs(u.z) ? d : u)); if (N.z > 0.0) N = -N;
      // two scales: the crease where things touch, and the lee of larger things
      float a = ign(gl_FragCoord.xy) * 6.2831853, sum = 0.0;
      float R = radius * (1.0 + P.z / 160.0), rp = min(R / (P.z * proj.y * 2.0), 0.16);
      if (rp < px.y * 1.5) { gl_FragColor = vec4(1.0, P.z, 0.0, 1.0); return; }
      float eps = 0.02 + P.z * 0.0009;
      for (int i = 0; i < 14; i++) {
        float t = (float(i) + 0.6) / 14.0, g = a + float(i) * 2.399963; t *= t;
        vec2 o = vec2(cos(g), sin(g)) * max(t * rp, px.y * 1.5); o.x *= px.x / px.y;
        vec3 v = at(uv0 + o) - P; float vv = dot(v, v), vn = dot(v, N) - eps;
        float f = max(1.0 - vv / (R * R), 0.0);
        sum += f * max(vn, 0.0) / sqrt(vv + 0.0004);
      }
      gl_FragColor = vec4(clamp(1.0 - sum * 2.3 / 14.0, 0.0, 1.0), P.z, 0.0, 1.0);
    }`, { depthT: { value: null }, proj: { value: new THREE.Vector4() }, px: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2() }, radius: { value: 2.6 } });
  private mBlur = pass(/* glsl */`
    varying vec2 uv0; uniform sampler2D t; uniform vec2 step1;
    void main() { vec2 c = texture2D(t, uv0).rg; float s = c.r, w = 1.0;
      for (int i = -3; i <= 3; i++) { if (i == 0) continue; vec2 q = texture2D(t, uv0 + step1 * float(i)).rg; float k = exp(-float(i * i) * 0.16) * exp(-abs(q.g - c.g) * 30.0 / (c.g + 1.0)); s += q.r * k; w += k; }
      gl_FragColor = vec4(s / w, c.g, 0.0, 1.0); }`, { t: { value: null }, step1: { value: new THREE.Vector2() } });
  private mDown = pass(/* glsl */`
    varying vec2 uv0; uniform sampler2D t; uniform vec2 px; uniform float first;
    vec3 s(float x, float y) { vec3 c = texture2D(t, uv0 + vec2(x, y) * px).rgb; if (!(dot(c, vec3(1.0)) < 1e5)) c = vec3(0.0); return first > 0.5 ? min(c, vec3(60.0)) : c; }
    vec3 k(vec3 c) { return first > 0.5 ? c / (1.0 + dot(c, vec3(0.2126, 0.7152, 0.0722)) * 0.25) : c; }
    void main() {
      vec3 a = s(-1.0, -1.0), b = s(1.0, -1.0), c = s(-1.0, 1.0), d = s(1.0, 1.0), e = s(0.0, 0.0);
      vec3 o = (k(a) + k(b) + k(c) + k(d)) * 0.125 + k(s(-2.0, 0.0)) * 0.0625 + k(s(2.0, 0.0)) * 0.0625 + k(s(0.0, -2.0)) * 0.0625 + k(s(0.0, 2.0)) * 0.0625
        + k(e) * 0.125 + (k(s(-2.0, -2.0)) + k(s(2.0, -2.0)) + k(s(-2.0, 2.0)) + k(s(2.0, 2.0))) * 0.03125;
      gl_FragColor = vec4(max(o, 0.0), 1.0); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } });
  private mUp = pass(/* glsl */`
    varying vec2 uv0; uniform sampler2D t, big; uniform vec2 px; uniform float k;
    void main() { vec3 o = vec3(0.0);
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { float w = (x == 0 ? 2.0 : 1.0) * (y == 0 ? 2.0 : 1.0); o += texture2D(t, uv0 + vec2(float(x), float(y)) * px).rgb * w; }
      gl_FragColor = vec4(mix(texture2D(big, uv0).rgb, o / 16.0, k), 1.0); }`, { t: { value: null }, big: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 0.62 } });
  // the eye: the middle of the picture counts most
  private mEye = pass(/* glsl */`
    uniform sampler2D t, was; uniform float k;
    void main() { float s = 0.0, w = 0.0;
      for (int y = 0; y < 8; y++) for (int x = 0; x < 12; x++) { vec2 u = (vec2(float(x), float(y)) + 0.5) / vec2(12.0, 8.0), c = (u - vec2(0.5, 0.45)) * vec2(1.2, 1.5); float g = exp(-dot(c, c) * 2.2);
        s += log(0.004 + dot(texture2D(t, u).rgb, vec3(0.2126, 0.7152, 0.0722))) * g; w += g; }
      gl_FragColor = vec4(mix(texture2D(was, vec2(0.5)).r, s / w, k), 0.0, 0.0, 1.0); }`, { t: { value: null }, was: { value: null }, k: { value: 1 } });
  private mEnd = pass(/* glsl */`
    varying vec2 uv0; uniform sampler2D t, aoT, glowT, eyeT; uniform vec2 px; uniform float glow, aoK, night, aspect, eyeDay;
    ${IGN}
    void main() {
      vec3 c = texture2D(t, uv0).rgb;
      // depth-aware shading was worked out at half size; shade the light, warm in the crease rather than black
      float a = mix(1.0, texture2D(aoT, uv0).r, aoK); c *= mix(vec3(a), pow(vec3(a), vec3(0.82, 0.95, 1.05)), 0.6);
      vec3 b = texture2D(glowT, uv0).rgb; c = mix(c, b, glow);
      float seen = exp(texture2D(eyeT, vec2(0.5)).r), want = mix(eyeDay, 0.16, night);
      c *= clamp(pow(want / max(seen, 0.002), 0.42), 0.88, mix(2.1, 1.35, night));
      // a little more contrast about middle grey, a little more colour (more by night, where the lamps make the turf and the clay
      // burn: night-from-rooftop-2004.jpg); and the foot of the tone curve, which takes nine tenths of the light from the deepest
      // shade, opened by up to two fifths, so that seats and trusses show in it (first-base-grandstand-2012.jpg)
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, mix(1.06, 1.20, night)); c = max(c, 0.0); float l1 = max(l, 1e-4); c *= pow(l1 / 0.45, 0.055) * (1.0 + (1.0 - night) * 0.4 * 0.03 / (l1 + 0.03));
      vec2 v = (uv0 - 0.5) * vec2(min(aspect, 1.4), 1.0); c *= 1.0 - 0.24 * smoothstep(0.12, 0.95, dot(v, v));
      c *= 1.0 + (ign(gl_FragCoord.xy) - 0.5) * 0.016;
      gl_FragColor = vec4(c, 1.0); }`, { t: { value: null }, aoT: { value: null }, glowT: { value: null }, eyeT: { value: null }, px: { value: new THREE.Vector2() }, glow: { value: 0 }, aoK: { value: 1 }, night: { value: 0 }, aspect: { value: 1 }, eyeDay: { value: 0.3 } });
  private depth: THREE.DepthTexture | null = null;

  constructor(depth: boolean) { this.needsDepthTexture = depth; this.quad.frustumCulled = false; this.scene.add(this.quad); this.white.needsUpdate = true; }
  setDepthTexture(t: THREE.DepthTexture) { this.depth = t; }
  setSize(w: number, h: number) {
    this.w = w; this.h = h; const hw = Math.ceil(w / 2), hh = Math.ceil(h / 2); this.aoA.setSize(hw, hh); this.aoB.setSize(hw, hh);
    for (let i = 0; i < MIPS; i++) { const a = Math.max(1, w >> (i + 1)), b = Math.max(1, h >> (i + 1)); (this.mips[i] ??= half(a, b)).setSize(a, b); if (i < MIPS - 1) (this.ups[i] ??= half(a, b)).setSize(a, b); }
  }
  /** The next frame's brightness is taken as it is, without easing (a cut to another place or year). */
  cut() { this.eyeFresh = true; }
  private draw(r: THREE.WebGLRenderer, m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget) { this.quad.material = m; r.setRenderTarget(to); r.render(this.scene, quadCam); }

  render(r: THREE.WebGLRenderer, write: THREE.WebGLRenderTarget, read: THREE.WebGLRenderTarget) {
    const info = r.info.render, calls = info.calls, tris = info.triangles, need = r.shadowMap.needsUpdate, auto = r.autoClear, tm = r.toneMapping; r.shadowMap.needsUpdate = false; r.autoClear = false; r.toneMapping = THREE.NoToneMapping;
    const useAO = this.ao && this.needsDepthTexture && !!this.depth;
    if (useAO) {
      const u = this.mAO.uniforms, c = this.camera, e = c.projectionMatrix.elements; u.depthT.value = this.depth; u.px.value.set(1 / this.aoA.width, 1 / this.aoA.height); u.nf.value.set(c.near, c.far);
      u.proj.value.set(1 / e[0], 1 / e[5], e[8], e[9]); this.draw(r, this.mAO, this.aoA);
      const b = this.mBlur.uniforms; b.t.value = this.aoA.texture; b.step1.value.set(1 / this.aoA.width, 0); this.draw(r, this.mBlur, this.aoB);
      b.t.value = this.aoB.texture; b.step1.value.set(0, 1 / this.aoA.height); this.draw(r, this.mBlur, this.aoA);
    }
    let src = read; this.mips.forEach((m, i) => { const u = this.mDown.uniforms; u.t.value = src.texture; u.px.value.set(1 / src.width, 1 / src.height); u.first.value = i ? 0 : 1; this.draw(r, this.mDown, m); src = m; });
    const e = this.mEye.uniforms, old = this.eye[this.eyeI], nw = this.hold ? old : this.eye[1 - this.eyeI];
    if (!this.hold) { e.t.value = this.mips[3].texture; e.was.value = old.texture; e.k.value = this.eyeFresh || !this.dt ? 1 : 1 - Math.exp(-this.dt * 2.2); this.eyeFresh = false; this.draw(r, this.mEye, nw); this.eyeI = 1 - this.eyeI; }
    for (let i = MIPS - 2; i >= 0; i--) { const u = this.mUp.uniforms; u.t.value = src.texture; u.px.value.set(1 / src.width, 1 / src.height); u.big.value = this.mips[i].texture; this.draw(r, this.mUp, this.ups[i]); src = this.ups[i]; }
    const u = this.mEnd.uniforms; u.t.value = read.texture; u.aoT.value = useAO ? this.aoA.texture : this.white; u.aoK.value = useAO ? 0.9 : 0; u.glowT.value = src.texture; u.eyeT.value = nw.texture; u.px.value.set(1 / this.w, 1 / this.h);
    u.glow.value = this.glow + 0.075 * this.night; u.night.value = this.night; u.aspect.value = this.w / this.h; this.draw(r, this.mEnd, write);
    r.shadowMap.needsUpdate = need; r.autoClear = auto; r.toneMapping = tm; info.calls = calls; info.triangles = tris;
  }
}
