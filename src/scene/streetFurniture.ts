import * as THREE from 'three';
import { painted } from './canvas';
import { cubsRoundel } from './textures';
import type { P2 } from './geom';
import { BANNER, type GB, type Place } from './props';

/** The banners on the scroll-arm lamps in 2024 (public/photos/west-facade-gallagher-way-2024.jpg): a pair to a post, blue, CUBS
 *  stacked down them in light blue, a player in home pinstripes at full length over that, one swinging a bat and one pitching, and a red
 *  strip with his name at the foot. The one name that can be read is KYLE HENDRICKS, on a pitcher; the other is drawn as a pale
 *  line. The figures are nobody in particular. Held to 2025 without the name (he left after 2024). */
const CW = 316, CH = 896;
/** The banners of 2018 (research/img/p2/facade-new/2018_plaza-office-banks-statue_42488187655.jpg and 2018_gallagher-way-pylon-zachary_
 *  43344242442.jpg): a navy border, a white frame, a player cut out over a blue field with an arm across the frame, his name up the side
 *  on a navy strip, then a row with the club's roundel and his number and a row with the year's words. WILSON, 37 and EVERYBODY IN are
 *  read; HAPP is read on another post and his number is not, so it is a pale bar. 2019 to 2023 are held from 2018, without the words. */
function drawBanner18(c: CanvasRenderingContext2D, k: number, year: number) {
  const X = (t: number) => t * CW, Y = (t: number) => t * CH, navy = '#101c4a', field = '#1c3272', white = '#f1efe9', shade = '#c9cbd3', royal = '#2450a8', skin = '#c08a68', words = year === 2018;
  // 2022-23: banners nearly black, with a pale figure too small to make out from the air (aerial-clark-addison-2022.jpg, 17 June 2022)
  if (year >= 2022) { c.fillStyle = '#14181f'; c.fillRect(0, 0, CW, CH); c.fillStyle = '#39414c'; c.beginPath(); c.ellipse(X(0.5), Y(0.42), X(0.26), Y(0.2), 0, 0, 7); c.fill(); c.fillStyle = '#6d6a63'; c.fillRect(X(0.18), Y(0.78), X(0.64), Y(0.06)); return; }
  c.fillStyle = navy; c.fillRect(0, 0, CW, CH); c.fillStyle = white; c.fillRect(X(0.09), Y(0.045), X(0.82), Y(0.935)); c.fillStyle = field; c.fillRect(X(0.13), Y(0.06), X(0.74), Y(0.765));
  c.save(); if (k === 0) { c.translate(CW, 0); c.scale(-1, 1); } // the batter is the pitcher's design the other way round
  const poly = (p: number[][], col: string) => { c.fillStyle = col; c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(X(q[0]), Y(q[1])) : c.moveTo(X(q[0]), Y(q[1])))); c.closePath(); c.fill(); };
  poly([[0.09, 0.5], [0.5, 0.5], [0.87, 0.51], [0.87, 0.668], [0.5, 0.6], [0.5, 0.825], [0.09, 0.825]], white); poly([[0.55, 0.5], [0.87, 0.51], [0.87, 0.6], [0.6, 0.56]], shade); // trousers, off to the lower right
  poly([[0.42, 0.185], [0.62, 0.2], [0.8, 0.22], [0.94, 0.27], [0.97, 0.345], [0.8, 0.35], [0.82, 0.44], [0.78, 0.475], [0.15, 0.455], [0.19, 0.35], [0.15, 0.25], [0.02, 0.215], [0.01, 0.17], [0.3, 0.18]], white);
  c.strokeStyle = shade; c.lineWidth = 5; for (const [a, b, d, e] of [[0.72, 0.3, 0.76, 0.42], [0.2, 0.26, 0.3, 0.24], [0.3, 0.44, 0.5, 0.4], [0.6, 0.44, 0.72, 0.4]]) { c.beginPath(); c.moveTo(X(a), Y(b)); c.quadraticCurveTo(X((a + d) / 2 + 0.03), Y((b + e) / 2), X(d), Y(e)); c.stroke(); }
  poly([[0.01, 0.17], [0.09, 0.2], [0.14, 0.24], [0.02, 0.215]], royal); if (k === 0) { poly([[0.8, 0.3], [0.98, 0.33], [0.92, 0.4], [0.76, 0.37]], royal); }
  poly([[0.15, 0.448], [0.78, 0.468], [0.78, 0.49], [0.4, 0.488], [0.15, 0.465]], navy);
  poly([[0.44, 0.13], [0.7, 0.14], [0.66, 0.2], [0.58, 0.215], [0.46, 0.19]], skin); c.fillStyle = skin; c.beginPath(); c.ellipse(X(0.55), Y(0.145), X(0.12), Y(0.04), 0, 0, 7); c.fill(); poly([[0.6, 0.15], [0.7, 0.15], [0.68, 0.19], [0.61, 0.185]], '#9a6a4c');
  c.fillStyle = royal; c.beginPath(); c.ellipse(X(0.57), Y(0.115), X(0.15), Y(0.045), 0, Math.PI, 0); c.fill(); poly([[0.3, 0.122], [0.45, 0.105], [0.72, 0.112], [0.7, 0.128], [0.4, 0.127]], '#1c4294');
  c.restore(); const side = (t: number, w: number) => (k === 0 ? 1 - t - w : t); // where a piece of the layout stands
  cubsRoundel(c, X(k === 0 ? 0.24 : 0.78), Y(0.345), X(0.085));
  // the name, reading upward
  c.fillStyle = white; c.fillRect(X(side(0.1, 0.42)), Y(0.525), X(0.42), Y(0.3)); c.fillStyle = navy; const nx = side(0.13, 0.35); c.fillRect(X(nx), Y(0.535), X(0.35), Y(0.29)); c.fillStyle = white; c.textAlign = 'center'; c.textBaseline = 'middle';
  if (words) { c.save(); c.translate(X(nx + 0.18), Y(0.68)); c.rotate(-Math.PI / 2); c.font = '900 96px "Arial Black", "Arial Narrow", Arial, sans-serif'; const t = k ? 'WILSON' : 'HAPP', w = c.measureText(t).width; c.scale(Math.min(1, Y(0.265) / w), 1.05); c.fillText(t, 0, 0); c.restore(); } else c.fillRect(X(nx + 0.14), Y(0.56), X(0.08), Y(0.24));
  // the roundel and the number, and the words of the year
  c.fillStyle = white; c.fillRect(X(0.09), Y(0.825), X(0.82), Y(0.155)); c.fillStyle = '#9db7dc'; c.fillRect(X(0.13), Y(0.835), X(0.47), Y(0.07)); cubsRoundel(c, X(0.36), Y(0.87), Y(0.034)); c.fillStyle = navy; c.fillRect(X(0.64), Y(0.835), X(0.23), Y(0.07)); c.fillRect(X(0.13), Y(0.918), X(0.74), Y(0.045)); c.fillStyle = white;
  c.font = '900 50px "Arial Black", Arial, sans-serif'; if (words && k) c.fillText('37', X(0.755), Y(0.872), X(0.2)); else c.fillRect(X(0.68), Y(0.862), X(0.15), Y(0.016));
  if (words) { c.save(); c.beginPath(); c.rect(X(0.13), Y(0.918), X(0.74), Y(0.045)); c.clip(); c.font = '900 34px "Arial Black", Arial, sans-serif'; c.textAlign = 'left'; const w = c.measureText('EVERYBODY IN').width; c.translate(X(0.14), Y(0.942)); c.scale(X(0.76) / w, 1); c.fillText('EVERYBODY IN', 0, 0); c.restore(); } else c.fillRect(X(0.18), Y(0.936), X(0.6), Y(0.01));
}
let map: THREE.CanvasTexture | null = null, mapYear = 0;
function bannerTex(year: number): THREE.CanvasTexture {
  const w = 2 * CW, h = CH; if (map && mapYear === year) return map; mapYear = year;
  const t = painted(w, h, c => {
    let sd = 5150; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 2; k++) {
      c.save(); c.beginPath(); c.rect(k * CW, 0, CW, h); c.clip(); c.translate(k * CW, 0); if (year < 2024) { drawBanner18(c, k, year); c.restore(); continue; }
      c.translate((CW - 256) / 2, 0); c.fillStyle = '#12479c'; c.fillRect(-30, 0, CW, h); c.fillStyle = '#0c3780'; for (let i = 0; i < 40; i++) c.fillRect(-30, r() * h, CW, 3 + r() * 6);
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 150px "Arial Narrow", "Helvetica Neue", Arial, sans-serif';
      for (let i = 0; i < 7; i++) { c.fillStyle = i % 3 === 2 ? '#cfe6f4' : '#6fb4dc'; c.save(); c.translate(128, 92 + i * 118); c.scale(1, 0.92); c.scale(1.2, 1); c.fillText('CUBS', 0, 0, 244); c.restore(); }
      // the player
      const P = (x: number, y: number): [number, number] => [x, y], limb = (a: [number, number], b: [number, number], e: [number, number], w0: number, col: string) => { c.strokeStyle = col; c.lineWidth = w0; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...e); c.stroke(); };
      const white = '#eceef0', shade = '#c3cad4', skin = '#b98664', blue = '#173a7c', shoe = '#1c2a4a';
      const legs = k ? [[P(120, 440), P(92, 560), P(128, 700)], [P(140, 440), P(196, 510), P(182, 640)]] : [[P(112, 440), P(82, 580), P(66, 730)], [P(142, 440), P(178, 580), P(206, 730)]];
      legs.forEach(([a, b, e], i) => { limb(a, b, e, 58, i ? white : shade); limb(P(e[0], e[1] + 16), P(e[0] + 4, e[1] + 22), P(e[0] + (k ? 34 : i ? 30 : -30), e[1] + 26), 24, shoe); });
      c.fillStyle = white; c.beginPath(); c.moveTo(78, 260); c.quadraticCurveTo(128, 226, 178, 260); c.lineTo(172, 440); c.lineTo(88, 440); c.closePath(); c.fill();
      if (k) { limb(P(172, 278), P(226, 322), P(172, 356), 32, white); limb(P(88, 278), P(60, 344), P(136, 352), 32, shade); c.fillStyle = '#5a3524'; c.beginPath(); c.ellipse(152, 348, 34, 30, 0.3, 0, 7); c.fill(); }
      else { limb(P(88, 276), P(50, 340), P(92, 300), 30, shade); limb(P(172, 276), P(150, 340), P(98, 296), 30, white); limb(P(92, 296), P(70, 200), P(30, 90), 15, '#c79a62'); }
      c.fillStyle = blue; c.fillRect(88, 430, 84, 14); // belt
      // pinstripes, on the uniform only
      c.save(); c.globalCompositeOperation = 'source-atop'; c.strokeStyle = 'rgba(40,70,140,0.32)'; c.lineWidth = 2; c.beginPath(); c.moveTo(78, 260); c.lineTo(178, 260); c.lineTo(172, 440); c.lineTo(88, 440); c.clip(); for (let x = 80; x < 180; x += 11) { c.beginPath(); c.moveTo(x, 236); c.lineTo(x, 440); c.stroke(); } c.restore();
      c.strokeStyle = '#1d4a9c'; c.fillStyle = '#ffffff'; c.lineWidth = 8; c.beginPath(); c.arc(150, 306, 15, 0, 7); c.fill(); c.stroke(); // the crest
      c.fillStyle = skin; c.fillRect(114, 214, 28, 32); c.beginPath(); c.ellipse(128, 194, 27, 35, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(70,40,25,0.5)'; c.beginPath(); c.ellipse(128, 212, 22, 16, 0, 0, 7); c.fill();
      c.fillStyle = blue; c.beginPath(); c.ellipse(128, 178, 31, 28, 0, Math.PI, 0); c.fill(); c.beginPath(); c.ellipse(k ? 140 : 116, 180, 38, 8, 0, 0, 7); c.fill();
      c.fillStyle = '#c3202e'; c.fillRect(-30, h - 52, CW, 52); c.fillStyle = 'rgba(255,255,255,0.92)'; c.font = '700 24px Arial, sans-serif';
      if (k && year === 2024) c.fillText('KYLE HENDRICKS', 128, h - 25, 226); else c.fillRect(58, h - 32, 140, 9);
      c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(44, 12, 168, 6); c.restore();
    }
  });
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return (map = t);
}
/** Both banners of every post, on both faces, in one drawing. */
export function lampBanners(places: Place[], year: number): THREE.InstancedMesh | null {
  if (!places.length) return null;
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [];
  for (const sg of [-1, 1]) for (const f of [1, -1]) {
    const b = pos.length / 3, k = sg * f > 0 ? 1 : 0, x = BANNER.x * sg;
    for (const [i, j] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { pos.push(x + i * f * BANNER.w / 2, BANNER.y0 + j * BANNER.h, 0.05 * f); nor.push(0, 0, f); uv.push((k + (i > 0 ? 0.995 : 0.005)) / 2, j); }
    idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ map: bannerTex(year), roughness: 0.75 }), places.length), M = new THREE.Matrix4();
  places.forEach((p, i) => m.setMatrixAt(i, M.makeRotationY(p.ang).setPosition(p.u, p.y ?? 0, -p.v))); m.raycast = () => {}; m.receiveShadow = m.castShadow = true; m.userData.feature = 'streets'; m.computeBoundingSphere(); return m;
}

/** A low pipe rail round a grass verge, one street piece long: along the curb (d0 from the centreline) and along the walk (d1), with a
 *  rail across where the verge is broken for a path. */
export function verge(gb: GB, a: P2, b: P2, n: P2, sg: number, d0: number, d1: number): void {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), t: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], ang = Math.atan2(t[1], t[0]), k = new THREE.Color(0x24282a), H = 2;
  const at = (s: number, d: number): P2 => [a[0] + t[0] * s + n[0] * sg * d, a[1] + t[1] * s + n[1] * sg * d];
  const runs = Math.max(1, Math.round(L / 42)), gap = L > 24 ? 2.2 : 0, run = L / runs;
  for (let r = 0; r < runs; r++) {
    const s0 = r * run + gap, s1 = (r + 1) * run - gap, len = s1 - s0, posts = Math.max(1, Math.round(len / 7));
    for (const d of [d0, d1]) {
      const m = at((s0 + s1) / 2, d); gb.box(m[0], m[1], H - 0.14, len, 0.14, 0.14, ang, k);
      for (let i = 0; i <= posts; i++) { const q = at(s0 + (len * i) / posts, d); gb.box(q[0], q[1], -0.2, 0.15, H + 0.18, 0.15, ang, k); }
    }
    if (gap) for (const s of [s0, s1]) { const m = at(s, (d0 + d1) / 2); gb.box(m[0], m[1], H - 0.14, 0.14, 0.14, d1 - d0, ang, k); }
  }
}
