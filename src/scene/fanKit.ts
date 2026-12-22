import * as THREE from 'three';

// Illustrative modern fan apparel, only on the 2025 walk. Retired numbers
// reference the flags at Wrigley, not the featured game's active roster.
// Each column pairs a back with a front, each row is a colourway.
export function fanKit() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const c = canvas.getContext('2d')!;
  const blue = '#193f80', red = '#ba2938', white = '#f5f3e9';
  c.textAlign = 'center';
  c.lineJoin = 'round';
  [10, 14, 23, 26].forEach((number, i) => {
    for (const home of [false, true]) {
      const ink = home ? blue : white;
      c.save();
      c.translate(i * 256, home ? 0 : 512);
      c.fillStyle = home ? white : blue;
      c.fillRect(0, 0, 256, 256);
      if (home) {
        c.fillStyle = '#577399';
        for (let x = 0; x < 256; x += 16) c.fillRect(x, 0, 1.7, 256);
      }
      // Back number and a narrow collar seam.
      c.fillStyle = ink;
      c.fillRect(0, 9, 256, 5);
      c.font = '900 124px "Liberation Sans", sans-serif';
      c.strokeStyle = red;
      c.lineWidth = 6;
      c.strokeText(String(number), 128, 148);
      c.fillText(String(number), 128, 148);
      c.translate(0, 256);
      c.fillStyle = home ? white : blue;
      c.fillRect(0, 0, 256, 256);
      if (home) {
        c.fillStyle = '#577399';
        for (let x = 0; x < 256; x += 16) c.fillRect(x, 0, 1.7, 256);
      }
      c.fillStyle = ink;
      c.fillRect(126, 0, 3, 256);
      for (let y = 38; y < 256; y += 34) {
        c.beginPath(); c.arc(128, y, 3, 0, Math.PI * 2); c.fill();
      }
      for (const [r, color] of [[34, white], [31, blue], [26, white]] as const) {
        c.fillStyle = color;
        c.beginPath(); c.arc(173, 76, r, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = red;
      c.font = '900 54px sans-serif';
      c.fillText('C', 173, 95);
      c.restore();
    }
  });
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

// Use the same instanced batches and pitch clock as the rest of the park.
// For the closest spectators, let the head turn independently of the torso.
/** `kit` false keeps the turning head and leaves the jerseys off: the detailed figure in years before the fan jerseys. */
export function dressFans(sh: THREE.WebGLProgramParametersWithUniforms, kit = true) {
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', `#include <common>
      ${kit ? 'varying vec4 vKit;' : ''}
    `)
    .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      float seed = fract(dot(instanceMatrix[3].xz, vec2(0.75487766, 0.56984029)));
      float turn = 0.36 * sin(6.2831853 * (seed + uT * 0.1)) *
                   (1.0 - smoothstep(3.2,4.6,uP) * (1.0-smoothstep(5.0,6.8,uP)));
      mat2 yaw = mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
      if (uv.x == 2.0) objectNormal.xz = yaw * objectNormal.xz;
      ${kit ? `vKit = vec4(uv.x, normal.z, floor(seed * 4.0), fract(seed * 13.7));
      vMapUv = vec2(position.x / 1.32 + 0.5, (1.92-position.y)/1.56);` : ''}
    `)
    .replace('#include <begin_vertex>', `#include <begin_vertex>
      if (uv.x == 2.0) transformed.xz = yaw * (position.xz-vec2(0.,uv.y)) + vec2(0.,uv.y);
    `);
  if (!kit) return;
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec4 vKit;')
    .replace('#include <map_fragment>', '')
    .replace('#include <color_fragment>', `#include <color_fragment>
      if (vKit.w < 0.36 && (abs(vKit.x-1.0)<0.1 || vKit.x > 2.5)) {
        float row = vKit.w < 0.21 ? 0.0 : 2.0;
        bool front = vKit.y > 0.0;
        vec2 panel = clamp(vMapUv,0.02,0.98);
        if (!front) panel.x = 1.0-panel.x;
        if (vKit.x > 2.5) panel = vec2(0.05,0.75);
        vec2 page = (vec2(vKit.z,row + (front ? 1.0 : 0.0)) + panel)*0.25;
        diffuseColor.rgb = texture2D(map,vec2(page.x,1.0-page.y)).rgb;
      }
    `);
}
