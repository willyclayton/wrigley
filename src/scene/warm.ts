import * as THREE from 'three';

// Shaders made before they are needed. A shader is built when something is first drawn with it, and the picture stands still
// meanwhile: on the owner's iPhone (test page, 27 December 2026) the first look from home plate took 1.4 s, for the 2 shaders of the
// players close up, and the first from the upper deck 0.9 s, for the 4 of the detailed crowd. So once a year is on the screen, whatever
// in it has not been drawn yet has its shader built behind the scenes, and is then drawn once at no size, since the graphics card
// finishes its own part only when something is drawn.

/** Materials looked at in one frame; ms between two things drawn at no size; ms between two looks round, and how many looks. */
const LOT = 10, GAP = 150, LOOK = 500, LOOKS = 24;

type Program = { id: number; isReady(): boolean };
type Known = { currentProgram?: Program; __version?: number };
type Drawn = THREE.Mesh<THREE.BufferGeometry, THREE.Material | THREE.Material[]>;

export class Warmer {
  private readonly r: THREE.WebGLRenderer; private readonly scene: THREE.Scene;
  // a target of the kind the park is drawn to: a shader is made for the colors it hands over
  private readonly to = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });
  private looks = LOOKS; private at = 0; private stood = 0;
  private todo: [Drawn, THREE.Material][] = []; private wait: { o: Drawn; m: THREE.Material; p: Program }[] = []; private stand: THREE.Object3D | null = null;
  /** Shaders drawn with or made here; and the kinds of things each material was asked for. */
  private readonly known = new Set<number>(); private asked = new WeakMap<THREE.Material, Set<string>>();
  constructor(r: THREE.WebGLRenderer, scene: THREE.Scene) { this.r = r; this.scene = scene; }

  /** Things to come that are not in the park yet. */
  also: THREE.Object3D[] = [];
  /** Something new came (a year, the detailed people): look round again for a while. */
  again() { this.looks = LOOKS; this.todo.length = 0; this.asked = new WeakMap(); }
  /** Whether nothing is left to do. */
  get idle() { return !this.looks && !this.todo.length && !this.wait.length && !this.stand; }

  /** After a picture of `root` has been drawn, with it still shown (its lights are part of a shader); `sun`: with the sun's shadows
   *  drawn too. True when another picture is wanted. */
  step(root: THREE.Object3D, camera: THREE.Camera, now: number, sun: boolean): boolean {
    if (this.stand) {
      if (this.stand.castShadow && !sun && now - this.stood < 600) return false; // its shadow has a shader as well
      this.stand.removeFromParent(); const i = this.stand as THREE.InstancedMesh; if (i.isInstancedMesh) i.dispose(); this.stand = null; }
    const of = (m: THREE.Material) => this.r.properties.get(m) as Known;
    if (this.todo.length) {
      const lot = this.todo.splice(0, LOT), was = this.r.getRenderTarget(); this.r.setRenderTarget(this.to);
      const some = { traverse: (f: (o: THREE.Object3D) => void) => { for (const [o, m] of lot) {
        const all = o.material; o.material = m; f(o); o.material = all; const p = of(m).currentProgram; if (p && !this.known.has(p.id)) { this.known.add(p.id); this.wait.push({ o, m, p }); }
      } }, traverseVisible: () => {} };
      this.r.compile(some as unknown as THREE.Object3D, camera, this.scene); this.r.setRenderTarget(was);
    } else if (this.looks && !this.wait.length && now - this.at > LOOK) {
      this.at = now; this.looks--; const all = new Map<THREE.Material, Map<string, Drawn>>();
      // one material makes several shaders when it is on things of several kinds
      const look = (x: THREE.Object3D) => { const o = x as Drawn; if (!o.material || !o.geometry || (x as THREE.Sprite).isSprite) return;
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) { let k = all.get(m); if (!k) all.set(m, k = new Map()); const n = kindOf(o); if (!k.has(n)) k.set(n, o); } };
      root.traverse(look); for (const o of this.also) o.traverse(look);
      for (const [m, kinds] of all) {
        const k = of(m), drawn = k.__version !== undefined && k.currentProgram; if (drawn) this.known.add(k.currentProgram!.id); if (drawn && kinds.size === 1) continue;
        let had = this.asked.get(m); if (!had) this.asked.set(m, had = new Set()); for (const [n, o] of kinds) if (!had.has(n)) { had.add(n); this.todo.push([o, m]); }
      }
    }
    if (this.wait.length && now - this.stood > GAP) {
      const i = this.wait.findIndex(w => w.p.isReady()); if (i < 0) return false;
      const [{ o, m }] = this.wait.splice(i, 1); if (!o.parent) return true; // its year has gone
      this.stood = now; this.stand = twin(o, m); this.scene.add(this.stand); return true;
    }
    return false;
  }
}

/** What of a thing goes into the shader of its material. */
function kindOf(o: Drawn): string {
  const a = o.geometry.attributes, i = o as unknown as THREE.InstancedMesh;
  return [i.isInstancedMesh ? i.instanceColor ? 'ic' : 'i' : '', (o as unknown as THREE.SkinnedMesh).isSkinnedMesh ? 's' : '', a.color ? a.color.itemSize : '', a.tangent ? 't' : ''].join();
}

/** The same shape in the same material at no size: every corner is worked out and none is seen. */
function twin(o: Drawn, m: THREE.Material): THREE.Object3D {
  const i = o as unknown as THREE.InstancedMesh, k = o as unknown as THREE.SkinnedMesh; let t: THREE.Object3D;
  if (i.isInstancedMesh) { const n = new THREE.InstancedMesh(o.geometry, m, 1); n.setMatrixAt(0, new THREE.Matrix4().makeScale(0, 0, 0)); if (i.instanceColor) n.setColorAt(0, new THREE.Color(1, 1, 1)); t = n; }
  else if (k.isSkinnedMesh) { const n = new THREE.SkinnedMesh(o.geometry, m); n.bindMode = k.bindMode; n.bind(k.skeleton, k.bindMatrix); t = n; }
  else if ((o as unknown as THREE.Points).isPoints) t = new THREE.Points(o.geometry, m);
  else if ((o as unknown as THREE.LineSegments).isLineSegments) t = new THREE.LineSegments(o.geometry, m);
  else if ((o as unknown as THREE.Line).isLine) t = new THREE.Line(o.geometry, m);
  else t = new THREE.Mesh(o.geometry, m);
  t.receiveShadow = o.receiveShadow; t.castShadow = o.castShadow; t.customDepthMaterial = o.customDepthMaterial; t.layers.enable(4); // (sunmap.ts MOVES)
   t.frustumCulled = false; t.scale.setScalar(0); t.name = 'warm'; return t;
}
