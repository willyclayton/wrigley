import * as THREE from 'three';
import { walkClock } from './seating';

// Flags and pennants as cloth in one wind. A flag is modelled stretched out flat, away from its pole; the vertex shader hangs it
// from its hoist: the slacker the wind, the further it droops, waves run out along it and grow toward the free end, and the
// sun shows through from behind. Every flag in the park answers to the same wind, each a little out of step with the next.
// It blows from right to left as seen from the seats behind the plate, as the flag and pennants over the scoreboard stream on 5
// September 1997 (research/img/p2/interior/1997_message-board-cubs-win_19970905-11.jpg) and the right-field pole's flags in 2008
// (2008_rf-foul-pole_rfp08.jpg). Held for every other day, an assumption, as are its gusts. It keeps still when the scene does (reduced motion, frozen renders).

/** Where the wind blows, three.js x and z: from the first-base side toward left field. */
export const WIND = new THREE.Vector2(-0.66, -0.7513);
/** The turn about y that lays a flag's own +x along the wind. */
export const WIND_YAW = Math.atan2(-WIND.y, WIND.x);

/** A flag `w` long by `h` high, hoist at x = 0, middle of the hoist at the origin. `taper`: 1 comes to a point (a pennant). `seed` sets it out of step. */
export function flagGeo(w: number, h: number, seed = 0, taper = 0, fine = 1): THREE.BufferGeometry {
  const nx = Math.max(4, Math.round((taper ? 9 : 16) * fine)), ny = Math.max(1, Math.round((taper ? 2 : 6) * fine)), g = new THREE.PlaneGeometry(w, h, nx, ny); g.translate(w / 2, 0, 0);
  const p = g.attributes.position as THREE.BufferAttribute, c = new Float32Array(p.count * 4); let ph = Math.sin(seed * 12.9898 + 4.1) * 43758.5453; ph -= Math.floor(ph);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setY(i, p.getY(i) * (1 - taper * 0.985 * x / w)); c.set([x, p.getY(i), ph * 6.2832, w], i * 4); }
  g.setAttribute('aCloth', new THREE.BufferAttribute(c, 4)); return g;
}

const HANG = `
uniform float uWind;
/** A fold: rounder on one side than the other, as cloth falls. */
float fold(float p) { return sin(p + 0.55 * sin(p + 0.6)); }
/** Where the cloth d along from the hoist and y up it hangs: along the wind, up, and across it. */
vec3 clothAt(float d, float y, float ph, float len) {
  float t = uWind, blow = clamp(0.70 + 0.20 * sin(t * 0.43 + ph * 0.15) + 0.14 * sin(t * 1.07 + ph * 0.4) + 0.09 * sin(t * 2.3 + ph), 0.0, 1.0), q = d / len, r = y / len;
  float droop = mix(1.15, 0.12, blow), k = 7.4 / len, w = (4.2 + 3.4 * blow) * sqrt(6.0 / max(len, 2.5)), a = len * mix(0.070, 0.046, blow) * smoothstep(0.0, 0.8, q);
  // waves run out to the free end, leaning back as they go up; finer folds fan down from the top corner of the hoist, which takes the weight
  float p1 = k * d - w * t + ph + 2.1 * r, p2 = 2.23 * k * d - 1.63 * w * t + ph * 1.7 - 4.6 * r, p3 = 4.7 * k * d - 2.6 * w * t + ph * 2.9 + 9.0 * r;
  float fan = sin(26.0 * atan(0.36 - r, q + 0.10) + ph + 0.5 * sin(t * 1.3 + ph)) * smoothstep(0.02, 0.22, q) * (1.0 - smoothstep(0.35, 0.95, q));
  float side = a * (fold(p1) + 0.44 * fold(p2) + 0.13 * fold(p3)) + len * 0.0075 * (1.35 - blow) * fan + d * (0.13 * sin(t * 0.61 + ph) + 0.07 * sin(t * 1.7 + 1.9 * ph));
  float c = cos(droop), s = sin(droop);
  // it is tied at its two corners, so the hoist edge bellies between them
  return vec3(d * c * (0.985 - 0.07 * smoothstep(0.0, 1.0, q)) + len * 0.035 * (1.0 - q) * (1.0 - smoothstep(0.0, 0.34, abs(r))) * blow, y - d * s * (0.62 + 0.38 * q) + 0.018 * len * q * sin(p1 * 1.3 + 0.8) - (1.0 - blow) * 0.10 * d * r, side);
}
const vec3 WX = vec3(${WIND.x.toFixed(3)}, 0.0, ${WIND.y.toFixed(3)}), WY = vec3(0.0, 1.0, 0.0);
vec3 clothN(vec4 k) { float e = k.w * 0.012; vec3 q0 = clothAt(k.x, k.y, k.z, k.w), n = normalize(cross(clothAt(k.x + e, k.y, k.z, k.w) - q0, clothAt(k.x, k.y + e, k.z, k.w) - q0)); return normalize(WX * n.x + WY * n.y + cross(WX, WY) * n.z); }`;
const MOVE = `
  { // hung from the hoist in the wind
    vec3 wx = normalize((vec4(WX, 0.0) * modelMatrix).xyz), wy = normalize((vec4(WY, 0.0) * modelMatrix).xyz), wz = cross(wx, wy);
    vec3 q0 = clothAt(aCloth.x, aCloth.y, aCloth.z, aCloth.w); vCloth = aCloth;
    objectNormal = (vec4(clothN(aCloth), 0.0) * modelMatrix).xyz; clothPos = position + wx * (q0.x - aCloth.x) + wy * (q0.y - aCloth.y) + wz * q0.z;
  }`;
/** Makes a material's meshes cloth (they must be built by flagGeo and laid along the wind). `both`: lettering reads right from either side. */
export function clothMat(p: THREE.MeshStandardMaterialParameters, both = false): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.85, ...p });
  m.onBeforeCompile = sh => {
    sh.uniforms.uWind = walkClock;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aCloth; varying vec4 vCloth;' + HANG).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 clothPos;' + MOVE).replace('#include <begin_vertex>', 'vec3 transformed = clothPos;');
    if (both) sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', 'vec2 clothUv = vMapUv; if (!gl_FrontFacing) clothUv.x = 1.0 - clothUv.x; diffuseColor *= texture2D(map, clothUv);');
    // the folds are lit at every pixel, so they stay crisp however coarse the mesh
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vCloth;' + HANG).replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(mat3(viewMatrix) * clothN(vCloth)) * (gl_FrontFacing ? 1.0 : -1.0);');
    // the sun through the weave, on the side it does not reach
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS > 0
        reflectedLight.directDiffuse += directionalLights[0].color * diffuseColor.rgb * diffuseColor.rgb * max(0.0, -dot(normal, directionalLights[0].direction)) * 0.26;
      #endif`);
  };
  m.customProgramCacheKey = () => 'cloth' + both; m.name = 'cloth'; return m;
}
