import * as THREE from 'three';
import { registerCache } from './cache';
import { humansReady, rawPiece } from './humans';
import { HEADK, TOP, underTee } from './playerCut';
import type { Face } from './playerTextures';

// Real heads for the figures on the field (players.ts), cut from the same MakeHuman people as the crowd (humans.ts,
// scripts/people/build.py). The caps, helmets and masks were cut for a head about its own middle with the face to +z; a head
// is fitted to that, the hair and beard are drawn on it there, and it goes back on the neck of the players' body
// (playerCut.ts), whose bones it shares.

export const bodiesReady = humansReady;

/** MakeHuman's head to the one the caps were cut for: scales, the middle of the skull (measured at the hat band: 0.18 ft ahead
 *  of the figure's own axis in every head), and the height of the crown of the head, ft. */
const FT = { x: 1.10, y: 1.04, z: 0.965, mid: 0.18, top: 0.405 };
/** The smallest cap's inside at each height, half-widths across and fore and aft: no skull may show through a crown. */
const CROWN: [number, number, number][] = [[0.02, 0.36, 0.38], [0.11, 0.276, 0.326], [0.23, 0.272, 0.322], [0.31, 0.242, 0.284], [0.375, 0.186, 0.216], [0.415, 0.1, 0.12]];
const at = (t: [number, number, number][], y: number): [number, number] => {
  for (let i = 0; i < t.length - 1; i++) if (y <= t[i + 1][0]) { const k = Math.max(0, (y - t[i][0]) / (t[i + 1][0] - t[i][0])); return [t[i][1] + (t[i + 1][1] - t[i][1]) * k, t[i][2] + (t[i + 1][2] - t[i][2]) * k]; }
  return [t[t.length - 1][1], t[t.length - 1][2]];
};
const geos = registerCache(new Map<string, THREE.BufferGeometry>());
const SKIN = 1, EYES = 5;
/** A face's picture: the skin, W by H, and under it the two eyes, EW by EH, so that a head is one draw. */
const W = 248, H = 448, EW = 128, EH = 64;
/** Where a head's skin, or its eyes, lie in the atlas: [u0, v0, u1, v1], v down. */
function cell(head: string, region = SKIN): [number, number, number, number] {
  const { s } = rawPiece('head.' + head, 0)!, r: [number, number, number, number] = [1, 1, 0, 0];
  for (let i = 0; i < s.uv.count; i++) if (s.aBone.getW(i) === region) { const u = s.uv.getX(i), v = s.uv.getY(i); r[0] = Math.min(r[0], u); r[1] = Math.min(r[1], v); r[2] = Math.max(r[2], u); r[3] = Math.max(r[3], v); }
  return r;
}
const place = (head: string) => { const { face } = rawPiece('head.' + head, 0)!; return (v: THREE.Vector3) => v.set(v.x * FT.x, (v.y - face!.top) * FT.y + FT.top, (v.z - FT.mid) * FT.z); };
/** The head and neck of one of the figures (m0 to m6) with its eyes, wearing the picture faceTexture makes, on the body's bones. */
export function headGeo(head: string, long: boolean, lod: number, tee = false): THREE.BufferGeometry {
  const key = `head${head}${long}${lod}${tee}`, hit = geos.get(key); if (hit) return hit;
  const put = place(head), c = cell(head), e = cell(head, EYES), { s } = rawPiece('head.' + head, lod)!, P = s.position, Q = s.normal, U = s.uv, B = s.aBone, G = s.aWgt, I = s.index, v = new THREE.Vector3(), map = new Map<number, number>();
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], bone: number[] = [], wgt: number[] = [], idx: number[] = [];
  for (let t = 0; t < I.count; t += 3) {
    const reg = B.getW(I.getX(t)); if (reg !== SKIN && reg !== EYES) continue;
    if (tee && reg === SKIN && [0, 1, 2].some(k => { const i = I.getX(t + k); return underTee(P.getX(i), P.getY(i), P.getZ(i)); })) continue;
    for (let k = 0; k < 3; k++) {
      const i = I.getX(t + k); let j = map.get(i);
      if (j === undefined) {
        map.set(i, j = pos.length / 3); const x = P.getX(i), y = P.getY(i), z = P.getZ(i); put(v.set(x, y, z));
        if (reg === SKIN) {
          if (long) { const q = hairAt(v.x, v.y, v.z, true, 0), r = Math.hypot(v.x, v.z) || 1; v.x += v.x / r * 0.035 * q; v.z += v.z / r * 0.045 * q; }   // the full hair of the 1970s and 1980s stands off the skull
          if (v.y > 0.02 && Math.abs(v.x) < 0.29) { const [rx, rz] = at(CROWN, v.y), q = Math.hypot(v.x / rx, v.z / rz); if (q > 1) { v.x /= q; v.z /= q; } }
        }
        // back onto the body: the neck is left as it was modelled, so that it meets the shoulders
        const w = smooth(-0.62, -0.34, v.y); pos.push(x + (v.x * HEADK - x) * w, y + ((v.y - FT.top) * HEADK + TOP - y) * w, z + (v.z * HEADK + FT.mid - z) * w);
        nor.push(Q.getX(i), Q.getY(i), Q.getZ(i)); bone.push(B.getX(i), B.getY(i), B.getZ(i), 0); wgt.push(G.getX(i), G.getY(i), G.getZ(i), 0);
        const a = U.getX(i), b = U.getY(i); uv.push(...(reg === SKIN ? [(a - c[0]) / (c[2] - c[0]), (b - c[1]) / (c[3] - c[1]) * H / (H + EH)] : [(a - e[0]) / (e[2] - e[0]) * EW / W, (H + 1 + (b - e[1]) / (e[3] - e[1]) * (EH - 1)) / (H + EH)]));
      }
      idx.push(j);
    }
  }
  // the neck runs on a little inside the collar's own skin, so that no crack shows where the two meet
  { const n = new Map<string, [number, number, number]>(), id = new Map<string, number>(), weld = (i: number) => { const k = pos[i * 3].toFixed(4) + pos[i * 3 + 1].toFixed(4) + pos[i * 3 + 2].toFixed(4); let j = id.get(k); if (j === undefined) id.set(k, j = i); return j; }, low = new Map<number, number>();
    for (let t = 0; t < idx.length; t += 3) for (let k = 0; k < 3; k++) { const a = weld(idx[t + k]), b = weld(idx[t + (k + 1) % 3]), key = Math.min(a, b) + '|' + Math.max(a, b), h = n.get(key); if (h) h[2]++; else n.set(key, [a, b, 1]); }
    const down = (i: number) => { let j = low.get(i); if (j === undefined) { low.set(i, j = pos.length / 3); pos.push(pos[i * 3] - nor[i * 3] * 0.02, pos[i * 3 + 1] - 0.07, pos[i * 3 + 2] - nor[i * 3 + 2] * 0.02); nor.push(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]); uv.push(uv[i * 2], uv[i * 2 + 1]); for (let c = 0; c < 4; c++) { bone.push(bone[i * 4 + c]); wgt.push(wgt[i * 4 + c]); } } return j; };
    for (const [a, b, c] of [...n.values()]) if (c === 1 && pos[a * 3 + 1] < 2.42 && pos[b * 3 + 1] < 2.42) idx.push(b, a, down(a), b, down(a), down(b)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(bone, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(wgt, 4)); g.setIndex(idx); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4); geos.set(key, g); return g;
}

// ---- faces ------------------------------------------------------------------------------------
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** How much of a spot on the head is hair, below the cap: sideburns, round the ears, down the back. */
export function hairAt(x: number, y: number, z: number, long: boolean, noise: number): number {
  const a = Math.abs(Math.atan2(x, z)), burn = long ? -0.17 : -0.03, nape = long ? -0.42 : -0.25, ear = long ? -0.02 : 0.09;
  const line = a < 1.05 ? 0.24 : a < 1.18 ? 0.24 + (burn - 0.24) * smooth(1.05, 1.18, a) : a < 1.32 ? burn : a < 1.42 ? burn + (ear - burn) * smooth(1.32, 1.42, a) : a < 1.85 ? ear : ear + (nape - ear) * smooth(1.85, 2.15, a);
  const onEar = !long && Math.abs(x) > 0.292 && Math.abs(z + 0.02) < 0.13 && y < 0.1 ? 0 : 1;
  return onEar * smooth(line - 0.022, line + 0.022, y + (noise - 0.5) * 0.05);
}
const where = new Map<string, Float32Array>();
/** Where on the head each pixel of its picture lies (x, y, z; NaN off the skin), by drawing the triangles into the picture. */
function positions(head: string): Float32Array {
  const hit = where.get(head); if (hit) return hit;
  const { s } = rawPiece('head.' + head, 0)!, c = cell(head), put = place(head), out = new Float32Array(W * H * 3).fill(NaN), v = [0, 1, 2].map(() => new THREE.Vector3()), I = s.index;
  for (let t = 0; t < I.count; t += 3) {
    const i = [0, 1, 2].map(k => I.getX(t + k)); if (s.aBone.getW(i[0]) !== SKIN) continue;
    const p = i.map((j, k) => { v[k].fromBufferAttribute(s.position, j); put(v[k]); return [(s.uv.getX(j) - c[0]) / (c[2] - c[0]) * W, (s.uv.getY(j) - c[1]) / (c[3] - c[1]) * H]; });
    const d = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[2][0] - p[0][0]) * (p[1][1] - p[0][1]); if (Math.abs(d) < 1e-9) continue;
    const x0 = Math.max(0, Math.floor(Math.min(p[0][0], p[1][0], p[2][0]) - 1)), x1 = Math.min(W - 1, Math.ceil(Math.max(p[0][0], p[1][0], p[2][0]) + 1)), y0 = Math.max(0, Math.floor(Math.min(p[0][1], p[1][1], p[2][1]) - 1)), y1 = Math.min(H - 1, Math.ceil(Math.max(p[0][1], p[1][1], p[2][1]) + 1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const X = x + 0.5 - p[0][0], Y = y + 0.5 - p[0][1], b = (X * (p[2][1] - p[0][1]) - (p[2][0] - p[0][0]) * Y) / d, e = ((p[1][0] - p[0][0]) * Y - X * (p[1][1] - p[0][1])) / d, a = 1 - b - e;
      if (a < -0.12 || b < -0.12 || e < -0.12) continue; const o = (y * W + x) * 3; if (!isNaN(out[o]) && (a < 0 || b < 0 || e < 0)) continue;   // a little over the edge, so no bare rim shows at a seam
      out[o] = v[0].x * a + v[1].x * b + v[2].x * e; out[o + 1] = v[0].y * a + v[1].y * b + v[2].y * e; out[o + 2] = v[0].z * a + v[1].z * b + v[2].z * e;
    }
  }
  where.set(head, out); return out;
}
const TO_LIN = Float32Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const TO_SRGB = Uint8Array.from({ length: 4097 }, (_, i) => { const c = i / 4096; return Math.round(255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)); });
/** A player's face: the atlas skin in his tone, with the hair and the moustache, stubble or beard players.ts gave him. */
export function faceTexture(head: string, f: Face): THREE.CanvasTexture {
  const c = cell(head), raw = rawPiece('head.' + head, 0)!, im = raw.color.image as ImageBitmap, cv = document.createElement('canvas'); cv.width = W; cv.height = H + EH;
  const x2 = cv.getContext('2d', { willReadFrequently: true })!; x2.drawImage(im, c[0] * im.width, c[1] * im.height, (c[2] - c[0]) * im.width, (c[3] - c[1]) * im.height, 0, 0, W, H);
  const e = cell(head, EYES); x2.drawImage(im, e[0] * im.width, e[1] * im.height, (e[2] - e[0]) * im.width, (e[3] - e[1]) * im.height, 0, H, EW, EH);
  const d = x2.getImageData(0, 0, W, H), px = d.data, at3 = positions(head), tone = new THREE.Color(f.tone).toArray(), hair = new THREE.Color(f.hair).toArray(), put = place(head), L = raw.face!;
  const mark = (p: number[]) => put(new THREE.Vector3(p[0], p[1], p[2])), lip = mark(L.lip), chin = mark(L.chin), corner = mark(L.corner);
  let r = 7 + f.v; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, strand = Float32Array.from({ length: W }, rnd);
  for (let i = 0; i < W * H; i++) {
    const x = at3[i * 3], y = at3[i * 3 + 1], z = at3[i * 3 + 2], n = 0.6 * rnd() + 0.4 * strand[i % W]; let k = 0, dim = 1;   // a beard grows darker than the hair
    if (!isNaN(x)) {
      k = Math.max(0.94 * hairAt(x, y, z, f.long, n), y < 0.2 && z > 0.12 ? 2 - px[i * 4 + 3] / 127.5 : 0);   // the brows are in the picture's alpha (build.py facecell)
      if (f.facial && z > -0.02) {
        const a = Math.abs(Math.atan2(x, z)), ax = Math.abs(x);
        const lips = smooth(0.85, 1.12, Math.hypot(x / (corner.x + 0.012), (y - corner.y - 0.004) / 0.066));
        const mo = smooth(0.030, 0.012, Math.abs(y - (lip.y + 0.020 - 0.040 * (ax / corner.x) ** 2))) * smooth(corner.x + 0.05, corner.x - 0.01, ax) * smooth(0.1, 0.16, z);
        const cheek = corner.y + 0.03 + (0.0 - corner.y - 0.03) * smooth(0.5, 1.15, a), front = lip.y + 0.030 - 0.045 * (ax / corner.x) ** 2, top = front + (cheek - front) * smooth(corner.x * 0.7, corner.x + 0.10, ax), low = chin.y - 0.045 + 0.10 * smooth(0.5, 1.3, a);
        const ragged = 0.03 * (n - 0.5), beard = smooth(top + 0.012, top - 0.055, y + ragged) * smooth(low - 0.05, low + 0.03, y + ragged) * smooth(1.40, 1.22, a);
        k = Math.max(k, lips * (f.facial === 1 ? 0.85 * mo : (f.facial === 2 ? 0.30 : 0.74) * Math.max(0.9 * mo, beard)) * (0.6 + 0.55 * n)), dim = 0.5;
      }
    }
    const g = (0.35 + 0.8 * n) * dim;
    for (let q = 0; q < 3; q++) { const s = TO_LIN[px[i * 4 + q]] * 2 * tone[q]; px[i * 4 + q] = TO_SRGB[Math.min(4096, Math.max(0, Math.round((s + (hair[q] * g - s) * k) * 4096)))]; }
    px[i * 4 + 3] = 255;
  }
  x2.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(cv); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
