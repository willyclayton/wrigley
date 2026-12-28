import * as THREE from 'three';

// How much of the sky each point of a year's park and streets can see, worked out once per year on the graphics card and
// read by every lit surface (light.ts, part 2). It is what makes it dim under the upper deck, in the concourse and down an
// alley, and open on the field, without any light being placed by hand.
//
// The solid parts of the model are drawn as depth from DIRS directions spread evenly over the sky, one small tile each in a
// single depth sheet (one a frame). Then (over eight frames) every cell of a 3D grid asks, for each direction, whether anything stands between
// it and the sky, and keeps the share it can see and the mean direction of that share. It does not depend on the time of
// day: the sky's brightness and colour come from daylight.ts.

const DIRS = 32, COLS = 8, ROWS = DIRS / COLS, LAYER = 5, FILLS = 8;
/** The space covered, feet, three.js frame: the park and the streets round it. */
export const BOX = new THREE.Box3(new THREE.Vector3(-570, -8, -870), new THREE.Vector3(870, 120, 570));
/** Anything this far above the box still shades it. */
const ABOVE = 260;

/** Directions toward the sky, evenly over the half-sphere (a spiral), kept off the very horizon. */
const dirs = Array.from({ length: DIRS }, (_, i) => {
  const y = 0.03 + 0.97 * (i + 0.5) / DIRS, r = Math.sqrt(1 - y * y), a = i * 2.399963;
  return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
});

let depthM: THREE.MeshBasicMaterial | null = null, open: THREE.Data3DTexture | null = null;
let fillScene: THREE.Scene | null = null, fillM: THREE.ShaderMaterial | null = null;
const fillCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

function filler(): THREE.ShaderMaterial {
  if (fillM) return fillM;
  fillM = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { sheet: { value: null }, mats: { value: dirs.map(() => new THREE.Matrix4()) }, dirs: { value: dirs }, lo: { value: BOX.min }, hi: { value: BOX.max }, y: { value: 0 }, n: { value: 1 }, bias: { value: dirs.map(() => 0) } },
    vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: /* glsl */`
      uniform highp sampler2DShadow sheet; uniform mat4 mats[${DIRS}]; uniform vec3 dirs[${DIRS}]; uniform float bias[${DIRS}]; uniform vec3 lo, hi; uniform float y, n;
      void main() {
        vec2 uv = gl_FragCoord.xy / n; vec3 cell = vec3((hi.xz - lo.xz) / n, 0.0);
        float a = 0.0; vec3 b = vec3(0.0);
        for (int i = 0; i < ${DIRS}; i++) {
          float s = 0.0;
          // two places in the cell, crossed, so that a deck's edge comes out soft
          for (int k = 0; k < 2; k++) {
            float o = k == 0 ? -0.25 : 0.25, w = mod(float(i), 2.0) < 0.5 ? o : -o;
            vec3 p = vec3(mix(lo.x, hi.x, uv.x) + o * cell.x, y, mix(lo.z, hi.z, uv.y) + w * cell.y);
            vec3 c = (mats[i] * vec4(p, 1.0)).xyz * 0.5 + 0.5;
            c.xy = clamp(c.xy, 0.004, 0.996);
            vec2 t = (c.xy + vec2(mod(float(i), ${COLS}.0), floor(float(i) / ${COLS}.0))) / vec2(${COLS}.0, ${ROWS}.0);
            s += texture(sheet, vec3(t, c.z - bias[i])) * 0.5;
          }
          a += s; b += s * dirs[i];
        }
        gl_FragColor = vec4(a / ${DIRS}.0, b / ${DIRS}.0 * 0.5 + 0.5);
      }`,
  });
  fillScene = new THREE.Scene(); const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), fillM); m.frustumCulled = false; fillScene.add(m);
  return fillM;
}
/** One cell that sees the whole sky, shown until a year's own volume is ready. */
function openSky(): THREE.Data3DTexture {
  if (open) return open;
  open = new THREE.Data3DTexture(new Uint8Array([255, 128, 191, 128]), 1, 1, 1);
  open.minFilter = open.magFilter = THREE.LinearFilter; open.needsUpdate = true; return open;
}

/** A year's volume. It stands in the scene as a light of the kind three.js calls a probe grid (see light.ts). */
export class SkyVis extends THREE.Light {
  readonly isLightProbeGrid = true;
  texture: THREE.Data3DTexture = openSky(); boundingBox = BOX; priority = 0;
  /** What light.ts reads: how far off the surface to ask, ft; how much of the effect is in; the light left in deep shade (only a start: engine.ts draw() sets 0.25 by day, 0.45 at night). */
  resolution = new THREE.Vector3(5, 0, 0.45);
  private sheet: THREE.WebGLRenderTarget | null = null; private vol: THREE.WebGL3DRenderTarget | null = null;
  private step = 0; private cams = dirs.map(() => new THREE.OrthographicCamera());
  readonly tile: number; readonly n: number; readonly layers3 = 32;
  constructor(private root: THREE.Object3D, small: boolean) { super(0xffffff, 1); this.tile = small ? 256 : 512; this.n = small ? 128 : 224; }
  get done() { return this.step > DIRS + FILLS; }

  /** Do the next piece of work: one direction, or (at the end) the volume. Returns true while there is more to do. */
  advance(renderer: THREE.WebGLRenderer, scene: THREE.Scene): boolean {
    if (this.done) return false;
    const rt0 = renderer.getRenderTarget(), auto = renderer.autoClear, sm = renderer.shadowMap, need = sm.needsUpdate, bg = scene.background, om = scene.overrideMaterial;
    sm.needsUpdate = false;
    if (this.step === 0) this.pickSolids();
    if (this.step < DIRS) this.drawDepth(renderer, scene, this.step); else if (this.step < DIRS + FILLS) this.fill(renderer, this.step - DIRS);
    else { this.sheet?.dispose(); this.sheet?.depthTexture?.dispose(); this.sheet = null; }
    this.step++;
    scene.overrideMaterial = om; scene.background = bg; renderer.setRenderTarget(rt0); renderer.autoClear = auto; sm.needsUpdate = need;
    return !this.done;
  }

  /** What blocks the sky: the solid model. Not people, cars, glass, netting, leaves or flags, nor the far city. */
  private pickSolids() {
    this.root.traverse(o => {
      const m = o as THREE.Mesh; if (!m.isMesh) return;
      const mats = Array.isArray(m.material) ? m.material : [m.material], f = String(o.userData.feature ?? '');
      const solid = mats.every(x => !(x as THREE.ShaderMaterial).isShaderMaterial && !x.transparent && !(x.alphaTest > 0))
        && !o.userData.crowd && !o.userData.noShade && !o.userData.player && o.name !== 'crowd' && !/flag|people|crowd|player|vehicle|traffic/i.test(f) && !(m as unknown as THREE.SkinnedMesh).isSkinnedMesh;
      if (solid) o.layers.enable(LAYER); else o.layers.disable(LAYER);
    });
  }

  private drawDepth(renderer: THREE.WebGLRenderer, scene: THREE.Scene, i: number) {
    const T = this.tile;
    if (!this.sheet) {
      const d = new THREE.DepthTexture(T * COLS, T * ROWS, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter;
      this.sheet = new THREE.WebGLRenderTarget(T * COLS, T * ROWS, { depthTexture: d, format: THREE.RedFormat, type: THREE.UnsignedByteType, generateMipmaps: false });
    }
    // a camera out along the direction, framing the box exactly
    const cam = this.cams[i], d = dirs[i], c = BOX.getCenter(new THREE.Vector3());
    cam.position.copy(c).addScaledVector(d, 1500); cam.up.set(0, 1, 0); if (d.y > 0.99) cam.up.set(0, 0, 1); cam.lookAt(c); cam.updateMatrixWorld();
    const inv = cam.matrixWorld.clone().invert(), b = new THREE.Box3(), p = new THREE.Vector3();
    for (let k = 0; k < 8; k++) b.expandByPoint(p.set(k & 1 ? BOX.min.x : BOX.max.x, k & 2 ? BOX.min.y : BOX.max.y, k & 4 ? BOX.min.z : BOX.max.z).applyMatrix4(inv));
    cam.left = b.min.x; cam.right = b.max.x; cam.bottom = b.min.y; cam.top = b.max.y; cam.near = Math.max(1, -b.max.z - ABOVE); cam.far = -b.min.z + 5; cam.updateProjectionMatrix();
    cam.layers.set(LAYER);
    const u = filler().uniforms; (u.mats.value as THREE.Matrix4[])[i].multiplyMatrices(cam.projectionMatrix, inv); (u.bias.value as number[])[i] = 1.5 / (cam.far - cam.near);
    depthM ??= new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false, fog: false });
    const s = this.sheet; renderer.autoClear = false; s.scissorTest = false;
    if (i === 0) { s.viewport.set(0, 0, T * COLS, T * ROWS); renderer.setRenderTarget(s); renderer.clear(true, true, false); }
    s.viewport.set((i % COLS) * T, Math.floor(i / COLS) * T, T, T); s.scissor.copy(s.viewport); s.scissorTest = true; renderer.setRenderTarget(s);
    const vis = this.root.visible, sib = scene.children.filter(o => o !== this.root && o.visible); sib.forEach(o => { o.visible = false; }); this.root.visible = true;
    scene.background = null; scene.overrideMaterial = depthM; renderer.render(scene, cam);
    this.root.visible = vis; sib.forEach(o => { o.visible = true; });
  }

  /** One part in FILLS of the volume's layers. */
  private fill(renderer: THREE.WebGLRenderer, part: number) {
    const N = this.n, L = this.layers3, m = filler();
    this.vol ??= new THREE.WebGL3DRenderTarget(N, N, L, { type: THREE.UnsignedByteType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false });
    m.uniforms.sheet.value = this.sheet!.depthTexture; m.uniforms.n.value = N;
    // each year keeps its own cameras; the matrices in the shared material are this year's only if no other year came between
    this.cams.forEach((c, i) => { (m.uniforms.mats.value as THREE.Matrix4[])[i].multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse.copy(c.matrixWorld).invert()); (m.uniforms.bias.value as number[])[i] = 1.5 / (c.far - c.near); });
    renderer.autoClear = false;
    for (let l = part * L / FILLS; l < (part + 1) * L / FILLS; l++) { m.uniforms.y.value = THREE.MathUtils.lerp(BOX.min.y, BOX.max.y, (l + 0.5) / L); renderer.setRenderTarget(this.vol, l); renderer.render(fillScene!, fillCam); }
    if (part === FILLS - 1) this.texture = this.vol.texture as THREE.Data3DTexture;
  }
  /** Ease the effect in once it is ready. Returns true while it is still moving. */
  ease(dt: number, now = false): boolean {
    if (!this.done || !this.vol || this.resolution.y >= 1) return false;
    this.resolution.y = now ? 1 : Math.min(1, this.resolution.y + dt * 1.6); return true;
  }
  free() { this.sheet?.depthTexture?.dispose(); this.sheet?.dispose(); this.vol?.dispose(); this.sheet = null; this.vol = null; this.texture = openSky(); }
}
