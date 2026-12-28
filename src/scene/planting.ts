import * as THREE from 'three';
/** Flowers and leaves in the planters on Gallagher Way and along the Clark curb: crossed cards cut from one painted sheet.
 *  Seen in: daylilies in orange and yellow bloom beside pale flower spikes, over hostas and grasses in the brick beds, summer 2018 (research/img/p2/facade-new/
 *  2018_gallagher-way-pylon-zachary_43344242442.jpg) and hostas and grass in September 2024 (2024_plaza-hotdog-cart_54288845330.jpg);
 *  gold flowers in the terracotta boxes on the curb in 2018 (research/img/p2/gallagher/45819183211.jpg), red ones over dark
 *  leaves in 2019 (2019_marquee-corner-from-clark_47996783347.jpg); fountain grass with bronze plumes over small-leaved green with a
 *  few purple and pink flowers in 2024 (public/photos/west-facade-gallagher-way-2024.jpg); clipped boxwood and a yellow-green grass by
 *  turns in the garden by Banks in 2018 (2018_plaza-office-banks-statue_42488187655.jpg, whose colours are sampled). Which plant stands where in a bed is made up. */

export const PLANT = { lily: 0, hosta: 1, sedge: 2, red: 3, gold: 4, fountain: 5, mixed: 6, box: 7, bright: 8, shrub: 9, ember: 10, spire: 11 } as const;
const CELLS = 12;
export type Clump = { u: number; v: number; y: number; kind: number; w: number; h: number; rot: number };
export const PLANT_SHEET: [number, number] = [CELLS * 256, 256];

/** The sheet: one cell a plant, 256 px square, roots at the foot. */
export function drawPlants(c: CanvasRenderingContext2D, W: number, H: number): void {
  c.clearRect(0, 0, W, H); c.lineCap = 'round';
  let sd = 4711; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647, S = W / CELLS;
  const cell = (k: number, f: () => void) => { c.save(); c.beginPath(); c.rect(k * S + 2, 0, S - 4, H); c.clip(); c.translate(k * S + S / 2, H); c.scale(S / 256, H / 256); f(); c.restore(); };
  /** An arching strap leaf from the root. */
  const strap = (reach: number, top: number, w: number, col: string) => { c.strokeStyle = col; c.lineWidth = w; const x0 = (r() - 0.5) * 70; c.beginPath(); c.moveTo(x0, 0); c.quadraticCurveTo(x0 + reach * 0.35, -top * 1.25, x0 + reach, -top * 0.62); c.stroke(); };
  const green = (l: number, h = 92) => `hsl(${h + r() * 16},${38 + r() * 16}%,${l + r() * 12}%)`;
  /** Daylilies: a thick mass of arching straps, bright where they bend over, the flowers a hand's breadth above. */
  const daylily = (hue: number, span: number) => {
    for (let p = 0; p < 4; p++) for (let i = 0; i < 46; i++) { const x0 = (r() - 0.5) * 170, reach = (r() - 0.5) * 120, top = 95 + r() * 75 - p * 9; c.strokeStyle = `hsl(${76 + r() * 14},${40 + r() * 14}%,${13 + p * 8 + r() * 9}%)`; c.lineWidth = 7.5 - p; c.beginPath(); c.moveTo(x0, 0); c.quadraticCurveTo(x0 + reach * 0.3, -top * 1.3, x0 + reach, -top * 0.7); c.stroke(); }
    for (let i = 0; i < 24; i++) {
      const x0 = (r() - 0.5) * 120, x = x0 * 0.8 + (r() - 0.5) * 100, y = 140 + r() * 88; c.strokeStyle = '#66803a'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x0, -60); c.quadraticCurveTo(x0, -y * 0.7, x, -y); c.stroke();
      const a0 = r() * 6.3, R = 9 + r() * 4, h = hue + r() * span; for (let k = 0; k < 6; k++) { const a = a0 + k * Math.PI / 3; c.fillStyle = `hsl(${h},${84 + r() * 10}%,${46 + r() * 14}%)`; c.beginPath(); c.ellipse(x + Math.cos(a) * R * 0.55, -y + Math.sin(a) * R * 0.42, R * 0.66, R * 0.32, a, 0, 7); c.fill(); }
    }
  };
  cell(PLANT.lily, () => daylily(43, 9));
  cell(PLANT.ember, () => daylily(18, 14));
  cell(PLANT.spire, () => { // broad leaves with pale flower spikes over them
    for (let p = 0; p < 4; p++) for (let i = 0; i < 40; i++) { const x0 = (r() - 0.5) * 150, reach = (r() - 0.5) * 120, top = 80 + r() * 60 - p * 8; c.strokeStyle = `hsl(${80 + r() * 14},${36 + r() * 12}%,${14 + p * 7 + r() * 9}%)`; c.lineWidth = 11 - p; c.beginPath(); c.moveTo(x0, 0); c.quadraticCurveTo(x0 + reach * 0.3, -top * 1.3, x0 + reach, -top * 0.7); c.stroke(); }
    for (let i = 0; i < 15; i++) { const x0 = (r() - 0.5) * 140, x = x0 + (r() - 0.5) * 46, y = 165 + r() * 68; c.strokeStyle = '#7d8a5c'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, -50); c.lineTo(x, -y); c.stroke();
      for (let k = 0; k < 13; k++) { const t = r() * 0.36; c.fillStyle = `hsl(${280 + r() * 30},${12 + r() * 12}%,${72 + r() * 18}%)`; c.beginPath(); c.ellipse(x + (x0 - x) * t + (r() - 0.5) * 13, -y + (y - 50) * t, 4.6, 3, r() * 3, 0, 7); c.fill(); } }
  });
  cell(PLANT.hosta, () => {
    for (let p = 0; p < 4; p++) for (let i = 0; i < 20; i++) {
      const a = Math.PI * (0.06 + 0.88 * r()), d = (150 - p * 26) * (0.5 + 0.5 * r()), x = Math.cos(a) * d * 0.72, y = Math.sin(a) * d * 0.95 + 14, L = 30 + r() * 14, rot = -a + (r() - 0.5) * 0.7;
      c.strokeStyle = green(18); c.lineWidth = 3; c.beginPath(); c.moveTo(x * 0.1, 0); c.lineTo(x, -y); c.stroke();
      c.save(); c.translate(x, -y); c.rotate(rot); c.fillStyle = green(17 + p * 7, 88); c.beginPath(); c.moveTo(-L * 0.6, 0); c.quadraticCurveTo(-L * 0.1, -L * 0.62, L, 0); c.quadraticCurveTo(-L * 0.1, L * 0.62, -L * 0.6, 0); c.fill();
      c.strokeStyle = 'rgba(196,212,140,0.55)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-L * 0.5, 0); c.lineTo(L * 0.85, 0); c.stroke(); c.restore();
    }
  });
  cell(PLANT.sedge, () => { for (let i = 0; i < 230; i++) strap((r() - 0.5) * 235, 70 + r() * 120, 2.4, green(20 + (i / 230) * 22, 78)); });
  const mound = (leaf: [number, number, number], fl: () => string) => {
    for (let p = 0; p < 3; p++) for (let i = 0; i < 130; i++) { const a = Math.PI * r(), d = Math.sqrt(r()); c.fillStyle = `hsl(${leaf[0] + r() * 18},${leaf[1]}%,${leaf[2] + p * 5 + r() * 9}%)`; c.beginPath(); c.ellipse(Math.cos(a) * d * 114, -Math.sin(a) * d * 175 - 4, 13, 8, r() * 3, 0, 7); c.fill(); }
    for (let i = 0; i < 95; i++) { const a = Math.PI * r(), d = 0.35 + 0.65 * Math.sqrt(r()); c.fillStyle = fl(); const x = Math.cos(a) * d * 112, y = -Math.sin(a) * d * 178 - 6; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + Math.cos(k * 1.57) * 4.4, y + Math.sin(k * 1.57) * 3.8, 5.2, 4.2, k * 1.57, 0, 7); c.fill(); } }
  };
  cell(PLANT.red, () => mound([70, 26, 13], () => `hsl(${352 + r() * 10},${66 + r() * 16}%,${34 + r() * 14}%)`));
  cell(PLANT.fountain, () => {
    for (let i = 0; i < 300; i++) strap((r() - 0.5) * 230, 60 + r() * 105, 1.7, `hsl(${(i % 4 ? 72 : 20) + r() * 16},${20 + r() * 18}%,${17 + (i / 300) * 22 + r() * 8}%)`);
    for (let i = 0; i < 42; i++) { // plumes on thin stems, nodding outward
      const x0 = (r() - 0.5) * 60, x = (r() - 0.5) * 225, y = 135 + r() * 100 - Math.abs(x) * 0.35; c.strokeStyle = '#6d5a3c'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x0, 0); c.quadraticCurveTo(x0 + (x - x0) * 0.25, -y, x, -y); c.stroke();
      const dir = x > x0 ? 1 : -1, L = 22 + r() * 16; for (let k = 0; k < 60; k++) { const t = r(), px = x + dir * t * L, py = -y + t * t * 13, w = 5.4 * Math.sin(Math.PI * (0.12 + 0.8 * t)), a = r() * 6.3; c.strokeStyle = `hsla(${8 + r() * 20},${16 + r() * 16}%,${30 + r() * 30}%,0.85)`; c.lineWidth = 1; c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a) * w, py + Math.sin(a) * w); c.stroke(); }
    }
  });
  cell(PLANT.mixed, () => {
    for (let p = 0; p < 4; p++) for (let i = 0; i < 230; i++) { const a = Math.PI * r(), d = Math.sqrt(r()); c.fillStyle = `hsl(${82 + r() * 26},${24 + r() * 14}%,${11 + p * 6 + r() * 9}%)`; c.beginPath(); c.ellipse(Math.cos(a) * d * 116, -Math.sin(a) * d * (150 + 50 * r()) - 4, 8, 4.4, r() * 3, 0, 7); c.fill(); }
    for (let i = 0; i < 46; i++) { const a = Math.PI * r(), d = 0.4 + 0.6 * r(); c.fillStyle = `hsl(${r() < 0.7 ? 318 + r() * 22 : 268},${34 + r() * 16}%,${38 + r() * 20}%)`; c.beginPath(); c.arc(Math.cos(a) * d * 108, -Math.sin(a) * d * 178 - 5, 4.2, 0, 7); c.fill(); }
  });
  cell(PLANT.box, () => {
    for (let p = 0; p < 5; p++) for (let i = 0; i < 520; i++) { const a = Math.PI * r(), d = Math.sqrt(r()), y = Math.sin(a) * d; c.fillStyle = `hsl(${74 + r() * 20},${34 + r() * 14}%,${9 + p * 4 + y * 14 + r() * 8}%)`; c.beginPath(); c.ellipse(Math.cos(a) * d * 118, -y * 218 - 8, 6, 3.8, r() * 3, 0, 7); c.fill(); }
  });
  cell(PLANT.bright, () => { for (let i = 0; i < 340; i++) strap((r() - 0.5) * 200, 130 + r() * 100, 2.2, `hsl(${66 + r() * 14},${36 + r() * 18}%,${22 + (i / 340) * 20 + r() * 10}%)`); });
  cell(PLANT.shrub, () => {
    for (let p = 0; p < 5; p++) for (let i = 0; i < 300; i++) { const a = Math.PI * r(), d = Math.sqrt(r()), y = Math.sin(a) * d; c.fillStyle = `hsl(${68 + r() * 18},${46 + r() * 14}%,${11 + p * 5 + y * 12 + r() * 9}%)`; c.beginPath(); c.ellipse(Math.cos(a) * d * 114, -y * (165 + 62 * r()) - 8, 9.5, 4.6, r() * 3, 0, 7); c.fill(); }
  });
  cell(PLANT.gold, () => mound([84, 34, 20], () => `hsl(${36 + r() * 12},${76 + r() * 14}%,${44 + r() * 12}%)`));
}

/** Leaves keep the clump's own shading on both faces of a card, and shade themselves from the lamps at night (light.ts, LEAFY). */
export function plantMat(m: THREE.MeshStandardMaterial): THREE.MeshStandardMaterial {
  m.transparent = false; m.alphaToCoverage = true; m.side = THREE.DoubleSide; m.roughness = 0.9; m.vertexColors = true; m.defines = { ...m.defines, LEAFY: '' };
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', '')); };
  m.customProgramCacheKey = () => 'plants-v1';
  return m;
}

/** Two crossed cards a clump, darker at the root, facing up and out so that a bed is lit as one mass. */
export function plantCards(list: Clump[]): THREE.BufferGeometry {
  const P: number[] = [], N: number[] = [], U: number[] = [], C: number[] = [], I: number[] = [];
  for (const { u, v, y, kind, w, h, rot } of list) for (const a of [rot, rot + 1.45]) {
    const cx = Math.cos(a) * w / 2, cz = Math.sin(a) * w / 2, b = P.length / 3;
    for (const [s, t] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) {
      P.push(u + cx * s, y + h * t, -v + cz * s); const n = new THREE.Vector3(cx * s * 0.55, 0.45 + 0.5 * t, cz * s * 0.55).normalize(); N.push(n.x, n.y, n.z);
      U.push((kind + (s > 0 ? 0.99 : 0.01)) / CELLS, t); const k = t ? 1.12 : 0.42; C.push(k, k, k);
    }
    I.push(b, b + 1, b + 3, b, b + 3, b + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
  return g;
}
