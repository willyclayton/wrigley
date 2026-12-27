import * as THREE from 'three';

// Fewer drawings of the same model. What a phone pays for is above all the number of separate drawings: on the owner's iPhone
// (test page, December 2026) about a hundredth of a millisecond each, and the overview asked for 1,289. Hundreds of them were
// bench ends, posts and board frames of a dozen triangles, many in one material. Those are put together here, once a year is built.

/** The most triangles a part may have to be put together with others: bigger ones are worth leaving out one by one when out of view. */
const SMALL = 1500;
/** Parts farther apart than this (ft) go into different batches once there are enough triangles for it to matter. */
const CELL = 260, MANY = 6000;

type Part = THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
const plain = (o: Part): boolean => {
  const m = o; if (!m.isMesh || (o.constructor as unknown) !== THREE.Mesh || o.children.length || Array.isArray(m.material) || !o.visible || !o.frustumCulled || o.customDepthMaterial) return false;
  if ((m.material as THREE.ShaderMaterial).isShaderMaterial || o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender || o.name) return false;
  for (const k in o.userData) if (k !== 'feature' && k !== 'noCast') return false; // anything else says that some other part of the program knows it
  const g = m.geometry; return g.drawRange.count === Infinity && !Object.keys(g.morphAttributes).length && Object.values(g.attributes).every(a => !(a as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute && !(a as THREE.InstancedBufferAttribute).isInstancedBufferAttribute);
};
const triangles = (g: THREE.BufferGeometry) => (g.index ? g.index.count : g.attributes.position.count) / 3;

/** See-through things with two sides are drawn twice by three.js, back faces first, each time looking up their shader anew: some
 *  30 of them in the overview, 0.7 of the page's own 12 ms for a frame here. Nets, rails and panes are flat, and once is enough. */
export function once(root: THREE.Object3D) {
  root.traverse(o => { const m = (o as THREE.Mesh).material; for (const x of Array.isArray(m) ? m : m ? [m] : []) if (x.transparent && x.side === THREE.DoubleSide) x.forceSinglePass = true; });
}

/** What is drawn first among solid things: all that share a shader together, since a change of shader means handing over every lamp
 *  and volume again (342 changes in the overview for 97 shaders, when they went by the order in which the materials were made). */
export function byShader(r: THREE.WebGLRenderer) {
  let rank: number[] = [], age = 0;
  type Item = { groupOrder: number; renderOrder: number; material: THREE.Material; materialVariant?: number; z: number; id: number };
  // a material not drawn before has no shader yet; it is asked again next time
  const of = (m: THREE.Material) => { let k = rank[m.id]; if (k === undefined) { k = (r.properties.get(m) as { currentProgram?: { id: number } }).currentProgram?.id ?? -1; if (k >= 0) rank[m.id] = k; } return k; };
  r.setOpaqueSort(((a: Item, b: Item) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || of(a.material) - of(b.material) || a.material.id - b.material.id || (a.materialVariant ?? 0) - (b.materialVariant ?? 0) || a.z - b.z || a.id - b.id) as never);
  /** Before each picture: a material can be given another shader. */
  return () => { if (++age > 240) { age = 0; rank = []; } };
}

/** Lists of numbers a shader is given (the model's edge, the light volumes, the sun's map) are handed over by three.js with every change of
 *  material, though they stay the same all through a picture: a third of all calls to the graphics card. This passes over a list that
 *  the shader already has. Single numbers and vectors three.js looks after itself. */
export function sameLists(gl: WebGL2RenderingContext) {
  type Place = WebGLUniformLocation & { had?: number[] };
  const find = gl.getUniformLocation.bind(gl); gl.getUniformLocation = (p, name) => { const at = find(p, name) as Place | null; if (at && name.endsWith('[0]')) at.had = []; return at; };
  /** Whether the list is the one handed over last; it is remembered. */
  const same = (at: Place | null, v: ArrayLike<number>) => { const h = at?.had; if (!h) return false; let i = 0; const n = v.length; if (h.length === n) { while (i < n && h[i] === v[i]) i++; if (i === n) return true; } for (; i < n; i++) h[i] = v[i]; h.length = n; return false; };
  const v3 = gl.uniform3fv.bind(gl), v4 = gl.uniform4fv.bind(gl), m4 = gl.uniformMatrix4fv.bind(gl);
  gl.uniform3fv = (at: Place | null, v: Float32List) => { if (!same(at, v)) v3(at, v); };
  gl.uniform4fv = (at: Place | null, v: Float32List) => { if (!same(at, v)) v4(at, v); };
  gl.uniformMatrix4fv = (at: Place | null, t: GLboolean, v: Float32List) => { if (!same(at, v)) m4(at, t, v); };
}

/** Put the small still parts of a year together: those with the same parent (which may move), material, feature and flags. The parts
 *  stay in the tree, not drawn, since clicks, walls and the ground are found on them. Nothing that moves by itself may be given:
 *  those carry `userData.moves`. */
export function batch(root: THREE.Object3D) {
  const sets = new Map<string, Part[]>();
  const walk = (o: THREE.Object3D) => {
    if (o.userData.moves) return;
    if (plain(o as Part) && triangles((o as Part).geometry) <= SMALL) {
      const m = o as Part;
      const at = m.geometry.attributes, key = [o.parent!.id, m.material.uuid, o.userData.feature, o.castShadow, o.receiveShadow, o.renderOrder, ...Object.keys(at).sort().map(k => `${k}:${at[k].itemSize}:${at[k].array.constructor.name}:${at[k].normalized}`)].join('|');
      const s = sets.get(key); if (s) s.push(m); else sets.set(key, [m]);
    }
    for (const c of o.children) walk(c);
  };
  walk(root);
  const c = new THREE.Vector3();
  for (const set of sets.values()) {
    if (set.length < 2) continue;
    if (set.reduce((n, m) => n + triangles(m.geometry), 0) <= MANY) { join(set); continue; }
    const cells = new Map<string, typeof set>();
    for (const m of set) { m.updateMatrix(); m.geometry.computeBoundingSphere(); c.copy(m.geometry.boundingSphere!.center).applyMatrix4(m.matrix); const k = Math.floor(c.x / CELL) + ',' + Math.floor(c.z / CELL), s = cells.get(k); if (s) s.push(m); else cells.set(k, [m]); }
    for (const s of cells.values()) if (s.length > 1) join(s);
  }
}
function join(set: Part[]) {
  const first = set[0], names = Object.keys(first.geometry.attributes); let nv = 0, ni = 0;
  for (const m of set) { const g = m.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const g = new THREE.BufferGeometry(), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  for (const k of names) { const a = first.geometry.attributes[k] as THREE.BufferAttribute; g.setAttribute(k, new THREE.BufferAttribute(new (a.array.constructor as new (n: number) => THREE.TypedArray)(nv * a.itemSize), a.itemSize, a.normalized)); }
  const N = new THREE.Matrix3(), v = new THREE.Vector3(); let v0 = 0, i0 = 0;
  for (const m of set) {
    const from = m.geometry, n = from.attributes.position.count; if (m.matrixAutoUpdate) m.updateMatrix(); N.getNormalMatrix(m.matrix); const turned = m.matrix.determinant() < 0;
    for (const k of names) {
      const a = from.attributes[k] as THREE.BufferAttribute, to = g.attributes[k] as THREE.BufferAttribute; (to.array as Float32Array).set(a.array as Float32Array, v0 * a.itemSize);
      if (k === 'position') for (let i = v0; i < v0 + n; i++) { v.fromBufferAttribute(to, i).applyMatrix4(m.matrix); to.setXYZ(i, v.x, v.y, v.z); }
      else if (k === 'normal') for (let i = v0; i < v0 + n; i++) { v.fromBufferAttribute(to, i).applyMatrix3(N).normalize(); to.setXYZ(i, v.x, v.y, v.z); }
      else if (k === 'tangent') for (let i = v0; i < v0 + n; i++) { v.fromBufferAttribute(to, i).transformDirection(m.matrix); to.setXYZ(i, v.x, v.y, v.z); }
    }
    const q = from.index, count = q ? q.count : n; for (let i = 0; i < count; i++) idx[i0 + i] = v0 + (q ? q.getX(i) : i);
    if (turned) for (let i = i0; i < i0 + count; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } // a mirrored part shows its back otherwise
    v0 += n; i0 += count; m.visible = false; // still found by a ray, which does not ask
  }
  g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere();
  const o = new THREE.Mesh(g, first.material); o.userData = { feature: first.userData.feature, batch: true }; o.castShadow = first.castShadow; o.receiveShadow = first.receiveShadow; o.renderOrder = first.renderOrder; o.raycast = () => {}; o.matrixAutoUpdate = false;
  first.parent!.add(o);
}

/** Cut one big still mesh into sectors round a point, so that what lies behind the viewer is left out. The parts share the mesh's
 *  vertices and have their own triangles. */
export function sectors(m: THREE.Mesh, x: number, z: number, n: number): THREE.Mesh[] {
  const g = m.geometry, p = g.attributes.position, q = g.index!, lists: number[][] = Array.from({ length: n }, () => []);
  for (let i = 0; i < q.count; i += 3) {
    const a = q.getX(i), b = q.getX(i + 1), c = q.getX(i + 2), t = Math.atan2((p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3 - z, (p.getX(a) + p.getX(b) + p.getX(c)) / 3 - x);
    lists[Math.min(n - 1, Math.floor((t / (2 * Math.PI) + 0.5) * n))].push(a, b, c);
  }
  const big = p.count > 65535, v = new THREE.Vector3(), box = new THREE.Box3();
  return lists.filter(l => l.length).map(l => {
    const s = new THREE.BufferGeometry(); for (const k in g.attributes) s.setAttribute(k, g.attributes[k]); s.setIndex(new THREE.BufferAttribute(big ? new Uint32Array(l) : new Uint16Array(l), 1));
    box.makeEmpty(); for (const i of l) box.expandByPoint(v.fromBufferAttribute(p, i)); s.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); s.boundingBox = box.clone();
    const o = new THREE.Mesh(s, m.material); o.raycast = m.raycast; o.matrixAutoUpdate = m.matrixAutoUpdate; o.matrix.copy(m.matrix); o.userData = { ...m.userData }; o.castShadow = m.castShadow; o.receiveShadow = m.receiveShadow; o.renderOrder = m.renderOrder; return o;
  });
}
