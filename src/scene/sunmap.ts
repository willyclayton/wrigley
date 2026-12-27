import * as THREE from 'three';

// The sun's shadow map in two parts. It was drawn afresh for every tick of the scene, some 680 drawings and a million triangles,
// though all but the players, the vendors and the traffic stand still. Now the still part is kept: a tick copies it into the map
// and draws only what moves on top. It is drawn again when the sun, the year or the model changes.

/** Layers of the still and the moving shadow casters (layer 0 stays on, so nothing else notices; skyvis.ts uses 5). */
const STILL = 1 << 3, MOVES = 1 << 4;
const ONE = new THREE.Vector4(0, 0, 1, 1);
const target = (side: number) => {
  // the depth is all that is read; the color a render target must have is one byte instead of three.js's four
  const d = new THREE.DepthTexture(side, side, THREE.UnsignedIntType); d.format = THREE.DepthFormat; d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter;
  return new THREE.WebGLRenderTarget(side, side, { depthTexture: d, format: THREE.RedFormat, type: THREE.UnsignedByteType, generateMipmaps: false });
};

/** How many things have been said to move, so that a new one is noticed. */
let said = 0;
/** Say that this, and all it holds, moves by itself, comes and goes, or changes shape: its shadow is drawn afresh with every tick. A
 *  caster that is not marked keeps the shadow it had when the still part was last drawn. */
export const moves = <T extends THREE.Object3D>(o: T): T => { o.userData.moves = true; said++; return o; };

/** Set when something still has been given another shape (a parked car near the visitor), so that the kept part is out of date. */
export const still = { changed: false };

export class SunMap {
  /** The next drawing of the map draws the still part too; and whether a still part is kept at all. */
  private all = true; private on = false;
  private kept: THREE.WebGLRenderTarget | null = null; private frustum: () => THREE.Frustum;
  constructor(private r: THREE.WebGLRenderer, private s: THREE.DirectionalLightShadow) {
    const cam = s.camera; this.frustum = s.getFrustum.bind(s);
    // three.js draws a shadow map once for each of its viewports, asking for the frustum just before: here the first drawing is
    // the still part (or a copy of it) and the second what moves, over the same map
    s.getViewportCount = () => this.on && this.all ? 2 : 1;
    s.getViewport = () => ONE;
    (s as unknown as { getFrustum: (i: number) => THREE.Frustum }).getFrustum = i => {
      if (this.on) {
        if (i === 0 && this.all) cam.layers.mask = STILL;
        else { const live = s.map as THREE.WebGLRenderTarget; if (i === 1) this.copy(live, this.kept!); else this.copy(this.kept!, live); r.setRenderTarget(live); cam.layers.mask = MOVES; }
      }
      return this.frustum();
    };
  }
  private copy(a: THREE.WebGLRenderTarget, b: THREE.WebGLRenderTarget) { this.r.initRenderTarget(b); this.r.copyTextureToTexture(a.depthTexture!, b.depthTexture!); }
  /** Before a draw that redraws the map: `whole` for everything, otherwise only what moves is known to have changed. `split`
   *  keeps the still part (it costs a second map in memory). `root`: the year drawn. */
  ready(whole: boolean, split: boolean, root: THREE.Object3D) {
    const s = this.s, side = s.mapSize.x, cam = s.camera.layers;
    if (!s.map) { s.map = target(side) as never; s.camera.updateProjectionMatrix(); }
    if (split) {
      if (!this.on || !this.kept || this.kept.width !== side || s.map!.width !== side) { whole = true; this.kept ??= target(side); if (this.kept.width !== side) this.kept.setSize(side, side); }
      if (whole || this.known !== said) this.sort(root); else for (const o of this.movers) mark(o);
    } else this.free();
    this.on = split; this.all = whole; cam.mask = split ? STILL : 1;
  }
  private movers: THREE.Object3D[] = []; private known = -1;
  private sort(root: THREE.Object3D) {
    this.movers.length = 0; this.known = said;
    const walk = (o: THREE.Object3D) => { if (o.userData.moves) { this.movers.push(o); mark(o); return; } if (o.castShadow) o.layers.mask = o.layers.mask & ~MOVES | STILL; for (const c of o.children) walk(c); };
    walk(root);
  }
  /** The graphics card was lost, or the map is no longer kept. */
  free() { this.kept?.depthTexture?.dispose(); this.kept?.dispose(); this.kept = null; this.movers.length = 0; }
}
/** Things come and go among what moves (a player is made when first wanted), so they are marked each time. */
const mark = (o: THREE.Object3D) => { o.layers.mask = o.layers.mask & ~STILL | MOVES; for (const c of o.children) mark(c); };
