import * as THREE from 'three';
import { FIELD_MIN, FIELD_SPAN } from './textures';

// Standing grass round the visitor's feet. One patch of tufts, 40 ft across, is wrapped round the camera, so walking never
// reaches its edge; it fades into the painted turf (textures.ts fieldTexture), from which every blade takes its colour, and
// there are no blades where that is dirt, chalk or track. Mown to about an inch and a half, an assumption for every year.
const S = 40, TUFTS = 15000, BLADES = 5, H = 0.125;
let geoV: THREE.InstancedBufferGeometry | null = null;
function geo(): THREE.InstancedBufferGeometry {
  if (geoV) return geoV;
  let sd = 4242; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const pos: number[] = [], nor: number[] = [], tip: number[] = [];
  for (let b = 0; b < BLADES; b++) {
    const a = r() * Math.PI * 2, x = (r() - 0.5) * 0.26, z = (r() - 0.5) * 0.26, w = 0.011 + r() * 0.007, h = H * (0.7 + r() * 0.5), lean = h * (0.25 + r() * 0.7), la = r() * Math.PI * 2;
    const c = Math.cos(a) * w, s = Math.sin(a) * w, lx = Math.cos(la) * lean, lz = Math.sin(la) * lean;
    pos.push(x - c, 0, z - s, x + c, 0, z + s, x + lx, h, z + lz); tip.push(0, 0, 1);
    const n = new THREE.Vector3(lx * 1.5 + (r() - 0.5) * 0.05, 0.36, lz * 1.5 + (r() - 0.5) * 0.05).normalize(); for (let k = 0; k < 3; k++) nor.push(n.x, n.y, n.z);
  }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('tip', new THREE.Float32BufferAttribute(tip, 1));
  const at = new Float32Array(TUFTS * 3), n = Math.ceil(Math.sqrt(TUFTS)); for (let i = 0; i < TUFTS; i++) { at[i * 3] = ((i % n) + r()) / n * S; at[i * 3 + 1] = (Math.floor(i / n) + r()) / n * S; at[i * 3 + 2] = r(); }
  g.setAttribute('at', new THREE.InstancedBufferAttribute(at, 3)); g.instanceCount = TUFTS; return (geoV = g);
}

/** The grass for one year's field, given the painted map of that field. Added to the year's group, hidden. */
export function turf(map: THREE.Texture): THREE.Mesh {
  const eye = { value: new THREE.Vector3() }, m = new THREE.MeshStandardMaterial({ roughness: 0.75, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => {
    sh.uniforms.eye = eye; sh.uniforms.fieldMap = { value: map };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 at; attribute float tip; uniform vec3 eye; uniform sampler2D fieldMap; varying float vTip; flat out vec3 vBlade; flat out vec3 vLean;')
      .replace('#include <begin_vertex>', `
        vec2 home = at.xy + ${S.toFixed(1)} * floor((eye.xz - at.xy) / ${S.toFixed(1)} + 0.5);
        vec2 fuv = (vec2(home.x, -home.y) - ${FIELD_MIN.toFixed(1)}) / ${FIELD_SPAN.toFixed(1)};
        vec3 paint = textureLod(fieldMap, fuv, 0.0).rgb, broad = textureLod(fieldMap, fuv, 3.0).rgb;
        float grassy = smoothstep(0.012, 0.045, min(paint.g - paint.r, broad.g - broad.r)), away = length(home - eye.xz) / ${(S / 2).toFixed(1)};
        float tall = grassy * (1.0 - smoothstep(0.55, 1.0, away)) * (0.75 + 0.5 * at.z), tc = cos(at.z * 40.0), ts = sin(at.z * 40.0);
        vec3 transformed = vec3(home.x, 0.0, home.y) + vec3(tc * position.x - ts * position.z, position.y, ts * position.x + tc * position.z) * vec3(1.0, tall, 1.0) * step(0.02, tall);
        vTip = tip; vBlade = paint * vec3(0.955, 1.0, 1.10) * mix(vec3(1.0), vec3(1.10, 1.03, 0.75), fract(at.z * 7.0) * 0.8);`)
      .replace('#include <beginnormal_vertex>', 'float nc = cos(at.z * 40.0), ns = sin(at.z * 40.0); vec3 objectNormal = vec3(nc * normal.x - ns * normal.z, normal.y, ns * normal.x + nc * normal.z); vLean = normalMatrix * objectNormal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTip; flat in vec3 vBlade; flat in vec3 vLean;').replace('#include <color_fragment>', 'diffuseColor.rgb = vBlade * mix(0.7, 1.38, clamp(vTip, 0.0, 1.0));')
      // both faces of a blade take the light of the turf as a whole; and one direction for the whole blade, because on a blade
      // thinner than a pixel anything blended along it can land far outside its ends
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vLean); vec3 nonPerturbedNormal = normal;');
  };
  m.customProgramCacheKey = () => 'turf-v3';
  const o = new THREE.Mesh(geo(), m); o.frustumCulled = false; o.castShadow = false; o.receiveShadow = true; o.raycast = () => {}; o.visible = false; o.name = 'turf'; o.userData = { turf: eye, noShade: true };
  return o;
}
/** Before a draw: put the grass round the camera when it is low over the field. */
export function turfSee(root: THREE.Object3D, p: THREE.Vector3, on: boolean) {
  const o = root.getObjectByName('turf'); if (!o) return;
  o.visible = on && p.y < 16 && p.x > -90 && p.x < 440 && p.z < 90 && p.z > -440; if (o.visible) (o.userData.turf as { value: THREE.Vector3 }).value.copy(p);
}
