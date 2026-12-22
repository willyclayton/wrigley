import * as THREE from 'three';

// Bake the 2025 fixtures into a floor plan, in field feet. A soft spill and
// a tighter pool near the tube share one lookup. No per-fixture draw calls.
// `evening`: 2024-25, lit by the dome lamps alone, as on 28 September 2024 (IMG020, IMG025) and 4 January 2025 (IMG 5002): warm
// on the floor and the walls, the steel and conduit above the lamps left dim.
export function lightConcourse(park: THREE.Group, fixtures: THREE.Vector3[], walls: THREE.Vector3[], evening = false) {
  const size = 512, pixels = new Uint8Array(size * size * 4);
  const stamp = (p: THREE.Vector3, wall: boolean) => {
    const u = p.x + 208, v = p.z + 304, r = wall ? 5 : 18;
    for (let y = Math.max(0, Math.floor(v-r)); y < Math.min(size,v+r); y++) {
      for (let x = Math.max(0, Math.floor(u-r)); x < Math.min(size,u+r); x++) {
        const d = (x+0.5-u)**2 + (y+0.5-v)**2, i = (y*size+x)*4;
        if (wall) {
          pixels[i+2] = Math.max(pixels[i+2], 255*Math.exp(-d/6));
        } else {
          pixels[i] = Math.min(255, pixels[i]+224*Math.exp(-d/72));
          pixels[i+1] = Math.max(pixels[i+1], 255*Math.exp(-d/9));
          pixels[i+3] = Math.max(pixels[i+3], Math.min(255,p.y*6));
        }
      }
    }
  };
  fixtures.forEach(p => stamp(p,false));
  walls.forEach(p => stamp(p,true));
  const plan = new THREE.DataTexture(pixels,size,size);
  plan.magFilter = plan.minFilter = THREE.LinearFilter;
  plan.needsUpdate = true;

  // Clone only the materials used inside. Other years, and the same steel
  // in daylight, retain their original shaders. Use the lightMap slot so
  // the engine disposes the shared plan when the year leaves memory.
  const lit = new Map<THREE.MeshStandardMaterial, THREE.MeshStandardMaterial>();
  for (const mesh of park.children) {
    if (!(mesh instanceof THREE.Mesh) || mesh.userData.feature !== 'concourse') continue;
    const base = mesh.material;
    if (!(base instanceof THREE.MeshStandardMaterial) || base.emissiveIntensity > 1 || base.emissiveMap) continue;
    let material = lit.get(base);
    if (!material) {
      material = base.clone();
      material.lightMap = plan;
      material.customProgramCacheKey = () => (evening ? 'interior-v2-' : 'interior-v1-') + base.customProgramCacheKey();
      material.onBeforeCompile = (shader, renderer) => {
        base.onBeforeCompile(shader, renderer);
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nvarying float vHeight;')
          .replace('#include <project_vertex>', `#include <project_vertex>
            vec4 local = vec4(transformed, 1.0);
            #ifdef USE_INSTANCING
              local = instanceMatrix * local;
            #endif
            vLightMapUv = (local.xz + vec2(208.,304.))/512.;
            vHeight = local.y;
          `);
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying float vHeight;')
          .replace('#include <lights_fragment_maps>', THREE.ShaderChunk.lights_fragment_maps
            .replace('irradiance += lightMapIrradiance;', `
              float floorEdge = (1.0-smoothstep(0.22,2.8,vHeight))*lightMapTexel.b;
              float nearTube = smoothstep(0.,1., vHeight/max(1.,lightMapTexel.a*42.5));
              float pool = mix(lightMapTexel.r,lightMapTexel.g,nearTube);
              float up = transformDirectionByInverseViewMatrix(normal,viewMatrix).y;
              irradiance *= 0.60 + 0.16*max(up,0.);
              irradiance += vec3(1.,0.81,0.58) * pool *
                (0.82 + 1.65*nearTube + 0.55*max(up,0.));
              irradiance *= 1.0 - 0.64*floorEdge;
              ${evening ? 'irradiance *= vec3(1.0,0.89,0.74) * mix(1.02, 0.5, smoothstep(9.6, 13.5, vHeight));' : ''}
            `) + (evening ? `
            #if defined( RE_IndirectDiffuse )
              iblIrradiance *= vec3(1.0,0.86,0.68) * mix(0.8, 0.42, smoothstep(9.6, 13.5, vHeight)); // little of the sky's cool light gets in here
            #endif` : ''));
      };
      lit.set(base,material);
    }
    mesh.material = material;
  }
}
