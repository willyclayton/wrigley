import * as THREE from 'three';
import { BOX } from './skyvis';

// The light of a year's own lamps, in a small volume read by every lit surface (light.ts, part 2): the street lamps after
// dark, and the lamps in the concourse by day and night, which stand where the model puts them (context.ts lampGlows, the
// concourse kits' glowing lenses). A hundred real lights would be far too slow; this costs one more texture read.
//  rgb = light from the street lamps and the lit marquee, in their colour; a = light from the lamps indoors. Halved, to leave room for two at once.

const N = 128, L = 10, Y0 = -8, Y1 = 56;
const AREA = new THREE.Box3(new THREE.Vector3(BOX.min.x, Y0, BOX.min.z), new THREE.Vector3(BOX.max.x, Y1, BOX.max.z));
let dark: THREE.Data3DTexture | null = null;
const volume = (d: Uint8Array, n: number, l: number) => { const t = new THREE.Data3DTexture(d as Uint8Array<ArrayBuffer>, n, n, l); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };

export class LampVol extends THREE.Light {
  readonly isLightProbeGrid = true;
  texture: THREE.Data3DTexture; boundingBox = AREA; priority = 1;
  /** What light.ts reads: strength of the street lamps, and of the lamps indoors; how far it is night. */
  resolution = new THREE.Vector3(0, 1.15, 0);
  constructor(root: THREE.Object3D) { super(0xffffff, 1); this.texture = this.bake(root) ?? (dark ??= volume(new Uint8Array(4), 1, 1)); }

  private bake(root: THREE.Object3D): THREE.Data3DTexture | null {
    const sum = new Float32Array(N * N * L * 4), sx = AREA.max.x - AREA.min.x, sz = AREA.max.z - AREA.min.z, sy = Y1 - Y0; let any = false;
    /** One lamp: as bright as 1 on the ground right under it, falling off with distance, gone at `reach`. */
    const lamp = (p: THREE.Vector3, c: THREE.Color | null, reach: number) => {
      const h = Math.max(6, p.y), soft = h * h * 0.12, I = h * h + soft, i0 = Math.floor((p.x - reach - AREA.min.x) / sx * N), i1 = Math.ceil((p.x + reach - AREA.min.x) / sx * N), k0 = Math.floor((p.z - reach - AREA.min.z) / sz * N), k1 = Math.ceil((p.z + reach - AREA.min.z) / sz * N);
      for (let l = 0; l < L; l++) { const y = Y0 + (l + 0.5) / L * sy, over = c ? Math.min(1, Math.max(0, (p.y + 7 - y) / 9)) : Math.min(1, Math.max(0, (27 - y) / 13)); if (!over) continue; // the shades keep the light down
        for (let k = Math.max(0, k0); k < Math.min(N, k1); k++) for (let i = Math.max(0, i0); i < Math.min(N, i1); i++) {
          const dx = AREA.min.x + (i + 0.5) / N * sx - p.x, dz = AREA.min.z + (k + 0.5) / N * sz - p.z, dy = y - p.y, r = Math.sqrt(dx * dx + dz * dz) / reach; if (r >= 1) continue;
          const e = I / (dx * dx + dz * dz + Math.max(dy * dy, h * h * 0.3) + soft) * (1 - r * r) ** 2 * over, o = ((l * N + k) * N + i) * 4; any = true;
          if (c) { sum[o] += e * c.r; sum[o + 1] += e * c.g; sum[o + 2] += e * c.b; } else sum[o + 3] += e;
        } }
    };
    const v = new THREE.Vector3(); root.updateMatrixWorld();
    root.traverse(o => {
      if (o.userData.streetLamps) { const pts = o as THREE.Points, p = pts.geometry.attributes.position, c = (pts.material as THREE.PointsMaterial).color; for (let i = 0; i < p.count; i++) lamp(v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld), c, 95); return; }
      const sign = o.userData.signLight as { at: number[][]; color: THREE.Color; reach: number } | undefined; // a lit sign, by the glow it throws on what is round it
      if (sign) for (const q of sign.at) lamp(v.set(q[0], q[1], q[2]).applyMatrix4(o.matrixWorld), sign.color, sign.reach);
      const m = o as THREE.Mesh, mt = m.material as THREE.MeshStandardMaterial; if (!m.isMesh || o.userData.batch /* its parts are here too */ || o.userData.feature !== 'concourse' || !mt.isMeshStandardMaterial || !(mt.emissiveIntensity > 1) || mt.emissiveMap) return;
      // the lenses are merged into one mesh: one lamp to every eight feet of them
      const p = m.geometry.attributes.position, seen = new Map<string, { s: THREE.Vector3; n: number }>();
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); const key = `${Math.floor(v.x / 8)}:${Math.floor(v.z / 8)}`; let e = seen.get(key); if (!e) seen.set(key, e = { s: new THREE.Vector3(), n: 0 }); e.s.add(v); e.n++; }
      for (const e of seen.values()) lamp(e.s.divideScalar(e.n), null, 34);
    });
    if (!any) return null;
    const out = new Uint8Array(sum.length); for (let i = 0; i < sum.length; i++) out[i] = Math.min(255, 255 * (1 - Math.exp(-sum[i] * 0.72)));
    return volume(out, N, L);
  }
  free() { if (this.texture !== dark) this.texture.dispose(); }
}
