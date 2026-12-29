import * as THREE from 'three';
import { painted } from './canvas';
import { hash } from './geom';
import type { GB } from './props';
import { detailTexture } from './textures';

// What traffic and weather leave on an asphalt street, laid over the tiled paving along each street: the oil line down the
// middle of a lane between two wheel paths, drips where cars park, grime in the gutter, sealed cracks, patches, manholes and
// gutter inlets. The kinds of wear are read from public/photos/west-facade-gallagher-way-2024.jpg (transverse and branching
// cracks, a seam along the lane) and research/img/p2/facade-old/2007_clark_addison_overall_highsm64239.jpg (thin worn white
// lines on even grey asphalt); where each one lies is made up, and before 2007 it is an assumption.

/** The sheet: two half-streets side by side, centreline at the left, 64 ft long and joined end to end; then a column of eight single marks. */
const W = 1024, H = 1024, COL = 448, BIT = 128;
const MARK = { manhole: 0, darkPatch: 1, palePatch: 2, inlet: 3, oil: 4, crazed: 5, cover: 6 } as const;
let sheet: THREE.CanvasTexture | null = null;
function wearTex(): THREE.CanvasTexture {
  if (sheet) return sheet;
  const t = painted(W, H, c => {
    let sd = 90210; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    c.clearRect(0, 0, W, H); c.lineCap = c.lineJoin = 'round';
    const FT = COL / 21; // about a 21 ft half-street
    const blob = (x: number, y: number, rx: number, ry: number, k: string, a: number) => { c.save(); c.translate(x, y); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${k},${a})`); g.addColorStop(0.55, `rgba(${k},${a * 0.55})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); };
    const crack = (x: number, y: number, a: number, len: number, w0: number, al0: number, kids: number) => {
      const w = Math.max(0.9, w0 * 0.55), al = al0 * 0.62; // thin and broken, as in the 2024 photograph
      const n = Math.ceil(len / 5.5); c.strokeStyle = `rgba(14,14,15,${al})`; c.lineWidth = w; c.beginPath(); c.moveTo(x, y);
      for (let i = 0; i < n; i++) { const b = a + (r() - 0.5) * 2.1, st = 3 + r() * 5; x += Math.cos(b) * st; y += Math.sin(b) * st; c.lineTo(x, y); if (kids && r() < 0.13) { c.stroke(); crack(x, y, a + (r() < 0.5 ? 1 : -1) * (0.6 + r() * 0.8), len * 0.3, w * 0.7, al * 0.8, kids - 1); c.strokeStyle = `rgba(14,14,15,${al})`; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); } } c.stroke();
    };
    for (let col = 0; col < 2; col++) {
      const x0 = col * COL, X = (ft: number) => x0 + ft * FT;
      // everything is drawn three times over so that the sheet joins its own end
      const seed = sd; for (const dy of [-H, 0, H]) { sd = seed; c.save(); c.beginPath(); c.rect(x0 + 1, 0, COL - 2, H); c.clip(); c.translate(0, dy);
        // the wheel paths are rubbed a little darker, the oil line between them darker again, both uneven along the street
        for (const lane of [5.6]) { for (let i = 0; i < 46; i++) for (const o of [-2.7, 2.7]) blob(X(lane + o + (r() - 0.5) * 0.6), r() * H, FT * (0.8 + r() * 0.5), 60 + r() * 90, '18,18,20', 0.05); for (let i = 0; i < 80; i++) blob(X(lane + (r() - 0.5) * 0.9), r() * H, FT * (0.5 + r() * 0.7), 18 + r() * 60, '10,10,11', 0.09); }
        // drips under parked cars, a car's length apart
        for (let i = 0; i < 3; i++) for (let j = 0; j < 9; j++) blob(X(16.6 + (r() - 0.5) * 2.4), (i + 0.3 + (r() - 0.5) * 0.3) * H / 3, 3 + r() * 13, 4 + r() * 16, '8,8,9', 0.12 + r() * 0.2);
        // grit and damp along the gutter
        for (let i = 0; i < 90; i++) blob(X(20.6 - r() * r() * 2.2), r() * H, 5 + r() * 16, 14 + r() * 40, r() < 0.7 ? '26,24,21' : '120,112,98', 0.07);
        for (let i = 0; i < 260; i++) { c.fillStyle = r() < 0.6 ? 'rgba(30,26,20,0.5)' : 'rgba(150,140,120,0.35)'; c.fillRect(X(21 - r() * r() * 1.6), r() * H, 1 + r() * 2.5, 1 + r() * 2.5); }
        // a seam along the lane, sealed in places, and cracks across the street
        crack(X(col ? 11.2 : 10.4), 0, Math.PI / 2, H, 1.6, 0.42, 1);
        for (let i = 0; i < (col ? 4 : 3); i++) { const y = (i + 0.2 + r() * 0.6) * H / (col ? 4 : 3), sealed = r() < 0.5; crack(X(r() * 6), y, (r() - 0.5) * 0.3, FT * (9 + r() * 12), sealed ? 3.4 : 1.4, sealed ? 0.5 : 0.55, 2); }
        for (let i = 0; i < 9; i++) crack(X(r() * 21), r() * H, r() * 6.3, 60 + r() * 110, 1, 0.34, 2);
        if (col) for (const [x, y, w, h, dark] of [[2, 0.2, 6, 0.11, 1], [11.5, 0.55, 8.6, 0.07, 0], [3, 0.8, 4, 0.05, 1]]) { c.fillStyle = dark ? 'rgba(16,16,18,0.34)' : 'rgba(150,148,142,0.26)'; c.fillRect(X(x), y * H, w * FT, h * H); c.strokeStyle = 'rgba(10,10,11,0.5)'; c.lineWidth = 2.6; c.strokeRect(X(x), y * H, w * FT, h * H); }
        c.restore(); }
    }
    // single marks, 128 px square
    const at = (k: number, f: () => void) => { c.save(); c.beginPath(); c.rect(W - BIT + 2, k * BIT + 2, BIT - 4, BIT - 4); c.clip(); c.translate(W - BIT / 2, k * BIT + BIT / 2); f(); c.restore(); };
    const disc = (rad: number, k: string) => { c.fillStyle = k; c.beginPath(); c.arc(0, 0, rad, 0, 7); c.fill(); };
    at(MARK.manhole, () => { disc(58, 'rgba(24,24,25,0.5)'); disc(51, '#4a4744'); disc(47, '#2f2d2b'); disc(44, '#54504b'); c.fillStyle = '#35322f'; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) if (Math.hypot(i, j) < 4.4) c.fillRect(i * 9.4 - 3, j * 9.4 - 3, 6, 6); c.fillStyle = '#161514'; c.fillRect(-4, -37, 8, 5); });
    at(MARK.cover, () => { disc(40, '#3b3a38'); disc(36, '#5a5751'); c.strokeStyle = '#3a3734'; c.lineWidth = 4; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i * 1.047) * 34, Math.sin(i * 1.047) * 34); c.stroke(); } });
    const patch = (k: string, al: number) => { c.fillStyle = `rgba(${k},${al})`; c.beginPath(); c.moveTo(-50, -47); c.lineTo(49, -50); c.lineTo(52, 48); c.lineTo(-48, 51); c.closePath(); c.fill(); c.strokeStyle = 'rgba(9,9,10,0.62)'; c.lineWidth = 4; c.stroke(); for (let i = 0; i < 120; i++) { c.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.07)'; c.fillRect(-50 + r() * 98, -48 + r() * 96, 3, 3); } };
    at(MARK.darkPatch, () => patch('20,20,22', 0.5)); at(MARK.palePatch, () => patch('168,165,156', 0.4));
    at(MARK.inlet, () => { c.fillStyle = '#4c4a47'; c.fillRect(-56, -34, 112, 68); c.fillStyle = '#0d0d0d'; for (let i = 0; i < 9; i++) c.fillRect(-50 + i * 11.4, -28, 6.4, 56); });
    at(MARK.oil, () => { for (let i = 0; i < 26; i++) { const a = r() * 6.3, d = r() * r() * 44; blob(Math.cos(a) * d, Math.sin(a) * d, 5 + r() * 14, 5 + r() * 14, '6,6,7', 0.3); } });
    at(MARK.crazed, () => { for (let i = 0; i < 16; i++) crack(-46 + r() * 92, -46 + r() * 92, r() * 6.3, 30 + r() * 50, 1.6, 0.6, 1); });
  });
  t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return (sheet = t);
}
let wearV: THREE.MeshStandardMaterial | null = null;
export const wearMat = () => wearV ??= new THREE.MeshStandardMaterial({ map: wearTex(), transparent: true, depthWrite: false, roughness: 0.78, polygonOffset: true, polygonOffsetFactor: -0.9 /* in step with groundMat */, polygonOffsetUnits: -3 });

type V2 = readonly [number, number];
export interface Stretch { a: V2; b: V2; m: V2; n: V2; t: V2; s: number; r: { hw: number; name: string }; open: readonly [boolean, boolean] }
/** The wear on one stretch of street, both halves of it, at height y; `fresh`: a street newly surfaced, with only its manholes, covers and inlets. */
export function wear(gb: GB, p: Stretch, y: number, fresh = false) {
  const key = p.r.name.length * 13.7 + p.r.hw, L = Math.hypot(p.b[0] - p.a[0], p.b[1] - p.a[1]);
  const quad = (q: number[][], uv: number[]) => { // three.js x and z, in ring order, turned to face up
    const up = (q[1][1] - q[0][1]) * (q[3][0] - q[0][0]) - (q[1][0] - q[0][0]) * (q[3][1] - q[0][1]) > 0, n = gb.pos.length / 3;
    q.forEach((v, i) => { gb.pos.push(v[0], y, v[1]); gb.uv.push(uv[i * 2], uv[i * 2 + 1]); gb.col.push(1, 1, 1); });
    if (up) gb.idx.push(n, n + 1, n + 2, n, n + 2, n + 3); else gb.idx.push(n, n + 2, n + 1, n, n + 3, n + 2);
  };
  ([1, -1] as const).forEach((sg, si) => {
    if (!p.open[si]) return;
    const col = hash(key + si * 3.1) < 0.5 ? 0 : 1, u0 = (col * COL + 3) / W, u1 = ((col + 1) * COL - 3) / W, v0 = p.s / 64 + hash(key + si) , v1 = v0 + sg * 0 + L / 64, at = (q: V2, d: number) => [q[0] + p.n[0] * sg * d, -(q[1] + p.n[1] * sg * d)];
    if (!fresh) quad([at(p.a, 0.2), at(p.b, 0.2), at(p.b, p.r.hw), at(p.a, p.r.hw)], [u0, v0, u0, v1, u1, v1, u1, v0]);
    // single marks here and there
    const h = hash(p.s * 1.31 + key + si * 17); if (h > 0.24) return;
    const kind = Math.floor(hash(p.s * 2.7 + key + si) * 7); if (fresh && kind !== MARK.manhole && kind !== MARK.cover && kind !== MARK.inlet) return; const d = kind === MARK.inlet ? p.r.hw - 0.9 : (0.2 + 0.5 * hash(p.s * 5.3 + si)) * p.r.hw, [w, l] = kind === MARK.manhole ? [2.7, 2.7] : kind === MARK.cover ? [1.6, 1.6] : kind === MARK.inlet ? [1.5, 3.2] : kind === MARK.oil ? [3.4, 4.6] : kind === MARK.crazed ? [6, 8] : [4 + h * 14, 5 + h * 36];
    const c: V2 = [p.m[0] + p.n[0] * sg * d, p.m[1] + p.n[1] * sg * d], e = (i: number, j: number) => [c[0] + p.n[0] * i * w / 2 + p.t[0] * j * l / 2, -(c[1] + p.n[1] * i * w / 2 + p.t[1] * j * l / 2)];
    const a0 = (W - BIT + 2) / W, a1 = (W - 2) / W, b0 = 1 - (kind * BIT + 2) / H, b1 = 1 - ((kind + 1) * BIT - 2) / H, inl = kind === MARK.inlet;
    quad([e(-1, -1), e(-1, 1), e(1, 1), e(1, -1)], inl ? [a0, b0, a1, b0, a1, b1, a0, b1] : [a0, b0, a0, b1, a1, b1, a1, b0]);
  });
}

let paintV: THREE.MeshStandardMaterial | null = null;
/** Road paint that traffic has worn: thin where it has rubbed off, its edges chipped, the asphalt's stones showing through. */
export function roadPaint(): THREE.MeshStandardMaterial {
  if (paintV) return paintV;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  m.onBeforeCompile = sh => {
    sh.uniforms.detailMap = { value: detailTexture() };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRoadP;').replace('#include <project_vertex>', '#include <project_vertex>\nvRoadP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRoadP;\nuniform sampler2D detailMap;')
      .replace('#include <map_fragment>', `{ vec2 g = vRoadP.xz; float far = length(vRoadP - cameraPosition), a = texture2D(detailMap, g / 1.7).g, b = texture2D(detailMap, g / 6.1 + 0.3).g, w = texture2D(detailMap, g / 19.0 + 0.13).b * 0.6 + texture2D(detailMap, g / 71.0 + 0.7).b * 0.4;
        float chip = smoothstep(0.16, 0.44, a * 0.62 + b * 0.38 + (w - 0.40) * 0.9); chip = mix(chip, 0.72 + 0.35 * (w - 0.5), smoothstep(30.0, 140.0, far));
        diffuseColor.rgb *= 0.74 + 0.22 * b; diffuseColor.a *= clamp(chip, 0.0, 1.0) * (0.46 + 0.42 * w); }`);
  };
  m.customProgramCacheKey = () => 'road-paint-v2'; return (paintV = m);
}
