import { lampText, liveTexture, stripWords } from './boards';
import { clothMat, flagGeo, WIND_YAW } from './cloth';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as T from './textures';
import { sheetTex } from './texturesExt';
import { mat, sharedMat, steelMat } from './park';
import { glowTexture, nightGlow } from './daylight';
import { lampWords, WIN, winExtra, type WinPart } from './win';
import { hash } from './geom';

/** How the street side of the board is finished in a given year. */
export function boardBackEra(_year: number): 'plain' | 'drum' { return 'drum'; }
/** Paint of the street side by period, sampled from dated photographs (research/catalog/scoreboard.md 2.3). The sign is
 *  photographed from March 2003 on; before that its presence is inferred from its 1930s-40s construction. */
function backPaint(year: number): [string, string] {
  return year >= 2015 ? ['#cfcdc2', '#203455'] : year >= 2010 ? ['#9a9a9a', '#253c6e'] : year >= 2006 ? ['#aeb7bd', '#1f5fa5'] : ['#8a9da2', '#0f6079'];
}

/** Bow of the cladding behind the board at its centre, feet: 11 to 13 by two camera fits, one from the pavement at Waveland and Sheffield
 *  (Backside_of_Wrigley_Field_centerfield_scoreboard) and one from the air (aerial-from-center-field-2022.jpg); 6 before that. */
const SAG = 11.5, W = 75, H = 27, D = 7;

/** The sign's block capitals as outlines, feet, origin at the foot of the letter's left side: straight strokes and 45 degree corners, no
 *  curves (Backside_of_Wrigley_Field_centerfield_scoreboard, research/catalog/scoreboard.md 2.1). First the outline, then any holes. */
type Pt = [number, number];
function blockLetter(ch: string, w: number, h: number, t: number): Pt[][] {
  const c = Math.min(w, h) * 0.17, i = c * 0.6, a = h * 0.34, m = h / 2;
  const octagon = (x0: number, y0: number, x1: number, y1: number, k: number): Pt[] => [[x0 + k, y0], [x1 - k, y0], [x1, y0 + k], [x1, y1 - k], [x1 - k, y1], [x0 + k, y1], [x0, y1 - k], [x0, y0 + k]];
  switch (ch) {
    case 'C': return [[[c, 0], [w - c, 0], [w, c], [w, a], [w - t, a], [w - t, t + i], [w - t - i, t], [t + i, t], [t, t + i], [t, h - t - i], [t + i, h - t], [w - t - i, h - t], [w - t, h - t - i], [w - t, h - a], [w, h - a], [w, h - c], [w - c, h], [c, h], [0, h - c], [0, c]]];
    case 'G': return [[[c, 0], [w - c, 0], [w, c], [w, h * 0.54], [w * 0.52, h * 0.54], [w * 0.52, h * 0.54 - t], [w - t, h * 0.54 - t], [w - t, t + i], [w - t - i, t], [t + i, t], [t, t + i], [t, h - t - i], [t + i, h - t], [w - t - i, h - t], [w - t, h - t - i], [w - t, h - a], [w, h - a], [w, h - c], [w - c, h], [c, h], [0, h - c], [0, c]]];
    case 'U': return [[[c, 0], [w - c, 0], [w, c], [w, h], [w - t, h], [w - t, t + i], [w - t - i, t], [t + i, t], [t, t + i], [t, h], [0, h], [0, c]]];
    case 'S': return [[[c, 0], [w - c, 0], [w, c], [w, m + t / 2 - c], [w - c, m + t / 2], [t + i, m + t / 2], [t, m + t / 2 + i], [t, h - t - i], [t + i, h - t], [w - t - i, h - t], [w - t, h - t - i], [w - t, h - a * 0.85], [w, h - a * 0.85], [w, h - c], [w - c, h], [c, h], [0, h - c], [0, m - t / 2 + c], [c, m - t / 2], [w - t - i, m - t / 2], [w - t, m - t / 2 - i], [w - t, t + i], [w - t - i, t], [t + i, t], [t, t + i], [t, a * 0.85], [0, a * 0.85], [0, c]]];
    case 'B': return [[[0, 0], [w - c, 0], [w, c], [w, m - c * 0.6], [w - c * 0.6, m], [w, m + c * 0.6], [w, h - c], [w - c, h], [0, h]], octagon(t, t, w - t, m - t / 2, i * 0.7), octagon(t, m + t / 2, w - t, h - t, i * 0.7)];
    case 'O': return [octagon(0, 0, w, h, c), octagon(t, t, w - t, h - t, i)];
    case 'H': return [[[0, 0], [t, 0], [t, m - t / 2], [w - t, m - t / 2], [w - t, 0], [w, 0], [w, h], [w - t, h], [w - t, m + t / 2], [t, m + t / 2], [t, h], [0, h]]];
    case 'I': return [[[w / 2 - t / 2, 0], [w / 2 + t / 2, 0], [w / 2 + t / 2, h], [w / 2 - t / 2, h]]];
    default: { const e = w / 2 - t * 0.6, y = h * 0.2, x = (q: number) => e * q / h; // A
      return [[[0, 0], [t * 1.1, 0], [t * 1.1 + x(y), y], [w - t * 1.1 - x(y), y], [w - t * 1.1, 0], [w, 0], [w - e, h], [e, h]], [[t * 1.1 + x(y + t), y + t], [w - t * 1.1 - x(y + t), y + t], [w / 2, h - t * 1.5]]]; }
  }
}
/** Where each letter stands on the wall: feet from its left edge as seen from the street and up from its foot. Both words are 27 ft wide
 *  over the middle of the wall; CUBS about 10 ft tall, CHICAGO about 3.6 (axial photographs of 2018 and later, 2022 aerial). */
const SIGN_LETTERS = (() => {
  const out: { x: number; y: number; w: number; h: number; t: number; big: boolean; rings: Pt[][] }[] = [];
  for (const [word, h, w, t, y] of [['CUBS', 10, 5.6, 1.85, 10], ['CHICAGO', 3.6, 2.35, 0.72, 21.3]] as [string, number, number, number, number][])
    [...word].forEach((ch, k) => out.push({ x: 24 + k * (27 - w) / (word.length - 1), y, w, h, t, big: word === 'CUBS', rings: blockLetter(ch, w, h, t) }));
  return out;
})();

/** The pennant on the street side: navy field with a red line just inside its edge, white staff. The words are not painted: they stand
 *  off the wall (signLetters). 75 x 29 ft. Laid out from 2012 and 2018 photographs taken at Waveland and Sheffield. */
function pennantTexture(year: number, glow = false): THREE.CanvasTexture {
  const [pale, field] = backPaint(year), old = year < 2006;
  return T.canvasTex('sbPennant2' + pale + field + (glow ? 'G' : ''), 2048, 794, (c, w, h) => {
    const F = w / 75;
    if (glow) { // the wall behind the letters, lit by their tubes (2017 night photograph)
      c.fillStyle = '#000000'; c.fillRect(0, 0, w, h); c.shadowColor = '#ff5a1e'; c.shadowBlur = F * 1.6; c.fillStyle = '#7a2a10';
      for (const L of SIGN_LETTERS) { c.beginPath(); for (const r of L.rings) { r.forEach((p, k) => (k ? c.lineTo((L.x + p[0]) * F, h - (L.y + p[1]) * F) : c.moveTo((L.x + p[0]) * F, h - (L.y + p[1]) * F))); c.closePath(); } c.fill('evenodd'); }
      return;
    }
    c.fillStyle = pale; c.fillRect(0, 0, w, h);
    // standing-seam cladding
    for (let x = 0; x < w; x += F * 2.5) { c.fillStyle = 'rgba(0,0,0,0.10)'; c.fillRect(x, 0, 2, h); c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(x + 2, 0, 2, h); }
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,0.12)'); g.addColorStop(0.12, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,36,30,0.14)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    // pennant: hoist 21 ft tall at the left, swallow-tail fly at the right, about 46 ft long, its long edges in a slight wave
    const x0 = 16 * F, lean = 1.6 * F, x1 = 62 * F, yT0 = 3.2 * F, yB0 = 24.2 * F, yT1 = 6.6 * F, yB1 = 19.4 * F, notch = 51.8 * F, ym = 12.8 * F;
    const shape = (n: number) => { c.beginPath(); c.moveTo(x0 + n, yT0 + n); c.bezierCurveTo(x0 + 16 * F, yT0 + n - 0.4 * F, x0 + 30 * F, yT0 + n + 0.4 * F, x1 - n * 2.6, yT1 + n * 0.9); c.quadraticCurveTo(notch + 5 * F, ym - 1.6 * F, notch - n * 1.3, ym); c.quadraticCurveTo(notch + 5 * F, ym + 1.6 * F, x1 - n * 2.6 + 0.8 * F, yB1 - n * 0.9); c.bezierCurveTo(x0 + 32 * F, yB0 - n - 3.4 * F, x0 + 18 * F, yB0 - n - 3.6 * F, x0 + lean + n, yB0 - n); c.closePath(); };
    shape(0); c.fillStyle = field; c.fill(); shape(F * 0.62); c.strokeStyle = '#b5323a'; c.lineWidth = F * 0.33; c.stroke();
    // staff with a ball finial
    c.strokeStyle = '#f1efe8'; c.lineWidth = F * 0.95; c.beginPath(); c.moveTo(x0 - 0.75 * F, 2.6 * F); c.lineTo(x0 + 1.45 * F, h); c.stroke(); c.fillStyle = '#f1efe8'; c.beginPath(); c.arc(x0 - 0.8 * F, 2.4 * F, F * 0.85, 0, 6.3); c.fill();
    if (old) { for (let i = 0; i < 60; i++) { const x = (i * 97.3) % w, l = h * (0.2 + ((i * 37) % 60) / 100); const g2 = c.createLinearGradient(0, 0, 0, l); g2.addColorStop(0, 'rgba(70,60,45,0.16)'); g2.addColorStop(1, 'rgba(70,60,45,0)'); c.fillStyle = g2; c.fillRect(x, 0, 6 + (i % 5) * 3, l); } }
    T.speckle(c, w, h, 9000, 0.03, 5);
  }, false);
}

/** CHICAGO over CUBS: channel letters about 10 in deep with white faces and red sides, a foot off the bowed wall on a frame of dark blue
 *  pipe, a neon tube following each outline (the same sign in every photograph from 2003 to 2025). `foot` is the height of the wall's
 *  lower edge. */
function signLetters(year: number, foot: number, neon: boolean): THREE.Group {
  const out = new THREE.Group(), R = (W * W / 4 + SAG * SAG) / (2 * SAG), half = Math.asin(W / 2 / R), DEEP = 0.8, OFF = 1;
  /** Local frame on the wall x feet from its left edge as seen from the street: right, up, out. */
  const on = (x: number, y: number, off: number) => { const a = -half + 2 * half * x / W, n = new THREE.Vector3(-Math.sin(a), 0, -Math.cos(a)); return new THREE.Matrix4().makeBasis(new THREE.Vector3(-Math.cos(a), 0, Math.sin(a)), new THREE.Vector3(0, 1, 0), n).setPosition(-Math.sin(a) * R + n.x * off, foot + y, -D - SAG + R - Math.cos(a) * R + n.z * off); };
  const sides: THREE.BufferGeometry[] = [], faces: THREE.BufferGeometry[] = [], tubes: THREE.BufferGeometry[] = [], pipes: THREE.BufferGeometry[] = [];
  const bar = (list: THREE.BufferGeometry[], a: Pt, b: Pt, z: number, w: number, m: THREE.Matrix4) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.02) return; const g = new THREE.BoxGeometry(l + w * 0.5, w, w); g.rotateZ(Math.atan2(b[1] - a[1], b[0] - a[0])); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z); list.push(g.applyMatrix4(m)); };
  for (const L of SIGN_LETTERS) {
    const m = on(L.x + L.w / 2, L.y, OFF).multiply(new THREE.Matrix4().makeTranslation(-L.w / 2, 0, 0)), [o, ...holes] = L.rings, sh = new THREE.Shape(o.map(p => new THREE.Vector2(p[0], p[1])));
    sh.holes = holes.map(r => new THREE.Path(r.map(p => new THREE.Vector2(p[0], p[1]))));
    sides.push(new THREE.ExtrudeGeometry(sh, { depth: DEEP, bevelEnabled: false }).applyMatrix4(m));
    const f = new THREE.ShapeGeometry(sh); f.translate(0, 0, DEEP + 0.03); faces.push(f.applyMatrix4(m));
    if (neon) for (const r of L.rings) { // the tube runs a little inside the edge
      const inset = L.t * 0.24, area = r.reduce((q, p, k) => { const n = r[(k + 1) % r.length]; return q + p[0] * n[1] - n[0] * p[1]; }, 0), sg = (r === o ? 1 : -1) * Math.sign(area);
      const nrm = r.map((p, k) => { const n = r[(k + 1) % r.length], l = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1; return [-(n[1] - p[1]) / l * sg, (n[0] - p[0]) / l * sg] as Pt; });
      const q = r.map((p, k) => { const a = nrm[(k + r.length - 1) % r.length], b = nrm[k], d = 1 + a[0] * b[0] + a[1] * b[1]; return [p[0] + (a[0] + b[0]) / d * inset, p[1] + (a[1] + b[1]) / d * inset] as Pt; });
      q.forEach((p, k) => bar(tubes, p, q[(k + 1) % q.length], DEEP + 0.14, L.big ? 0.13 : 0.09, m));
    }
  }
  // the pipe frame: two rails under CUBS, two between the words, five struts back to the wall at each
  for (const y of [9.3, 9.9, 20.6, 21.2]) for (let k = 0; k < 10; k++) { const x = 23 + k * 2.9, m = on(x + 1.45, y, 0); bar(pipes, [-1.5, 0], [1.5, 0], y === 9.3 || y === 20.6 ? 1.75 : 1.1, 0.2, m); }
  for (const y of [9.6, 20.9]) for (let k = 0; k < 5; k++) { const g = new THREE.BoxGeometry(0.22, 0.22, 1.9); g.translate(0, 0, 0.9); pipes.push(g.applyMatrix4(on(23.8 + k * 6.85, y, 0))); const d = new THREE.BoxGeometry(0.18, 0.18, 2.2); d.rotateX(0.75); d.translate(0, -0.7, 0.8); pipes.push(d.applyMatrix4(on(23.8 + k * 6.85, y, 0))); }
  const add = (l: THREE.BufferGeometry[], m: THREE.Material) => { if (!l.length) return; const o = new THREE.Mesh(mergeGeometries(l.map(g => (g.index ? g.toNonIndexed() : g)))!, m); o.castShadow = o.receiveShadow = true; out.add(o); };
  add(sides, sharedMat('sbLetSide', () => mat({ color: 0xa8262c, roughness: 0.6 })));
  add(faces, sharedMat('sbLetFace' + neon, () => { const m = mat({ color: 0xefece2, roughness: 0.55 }); if (!neon) return m; m.emissive = new THREE.Color(0xff6a22); return nightGlow(m, 0, 0.35, 'emissiveIntensity', 'street'); }));
  add(tubes, sharedMat('sbLetTube', () => nightGlow(mat({ color: 0xd9d2c6, roughness: 0.3, emissive: 0xff5a1e }), 0, 5, 'emissiveIntensity', 'street')));
  add(pipes, sharedMat('sbLetPipe' + backPaint(year)[1], () => mat({ color: backPaint(year)[1], roughness: 0.6 })));
  return out;
}

/** The clubs of the three divisions as they hang seen from the seats: west on the left arm, central on the mast, east on the right arm, each
 *  in the order of the standings (names read in center-field-scoreboard-2025.jpg; 2022 by the colours in aerial-from-center-field-2022.jpg,
 *  which fit the standings of 17 June 2022). Every other year holds the 2025 order, an assumption. */
function pennantClubs(year: number): string[][] {
  if (year === 2022) return [['DODGERS', 'PADRES', 'GIANTS', 'DIAMONDBACKS', 'ROCKIES'], ['CARDINALS', 'BREWERS', 'PIRATES', 'CUBS', 'REDS'], ['METS', 'BRAVES', 'PHILLIES', 'MARLINS', 'NATIONALS']];
  const west = ['DODGERS', 'PADRES', 'GIANTS', 'DIAMONDBACKS', 'ROCKIES'], mid = ['BREWERS', 'CUBS', 'REDS', 'CARDINALS', 'PIRATES'], east = ['PHILLIES', 'METS', 'MARLINS', 'BRAVES', year >= 2005 ? 'NATIONALS' : 'EXPOS'];
  if (year < 1998) return [west.filter(c => c !== 'DIAMONDBACKS'), ['CUBS', 'REDS', 'CARDINALS', 'PIRATES', 'ASTROS'], east];
  return [west, year < 2013 ? [...mid, 'ASTROS'] : mid, east];
}
const PENNANT: Record<string, [string, string]> = {
  DODGERS: ['#2a62c4', '#ffffff'], PADRES: ['#4a3a24', '#e8b83a'], GIANTS: ['#1c1c1e', '#e8692e'], DIAMONDBACKS: ['#c4412f', '#efe2cc'], ROCKIES: ['#3f3486', '#ffffff'],
  BREWERS: ['#e8b530', '#1c2a50'], CUBS: ['#2a63cc', '#c8283a'], REDS: ['#cc2434', '#ffffff'], CARDINALS: ['#f0ece4', '#b8283a'], PIRATES: ['#222225', '#e0ae34'], ASTROS: ['#8a2c30', '#efe2cc'],
  PHILLIES: ['#6a2234', '#ffffff'], METS: ['#e8582c', '#2a4fa0'], MARLINS: ['#202a36', '#ffffff'], BRAVES: ['#243a7c', '#c8283a'], NATIONALS: ['#f0ece4', '#b8283a'], EXPOS: ['#7fb0d8', '#c8283a'],
};
/** A club's swallow-tailed pennant; its name is on it from 2013 (2025 photograph; the earlier ones are too small to read). */
function pennantCloth(club: string, named: boolean): THREE.Material {
  return sharedMat('sbPen' + club + named, () => clothMat({ alphaTest: 0.5, map: T.canvasTex('sbPen' + club + named, 256, 128, (c, w, h) => {
    const [ground, ink] = PENNANT[club]; c.clearRect(0, 0, w, h); c.fillStyle = ground; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w * 0.86, h / 2); c.lineTo(w, h); c.lineTo(0, h); c.closePath(); c.fill();
    if (named) { c.fillStyle = ink; c.font = '900 74px "Arial Narrow", Arial, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.save(); c.translate(12, h / 2 + 4); c.scale(Math.min(1, w * 0.76 / c.measureText(club).width), 1); c.fillText(club, 0, 0); c.restore(); }
  }, false) }, true));
}

/** A strip bulging toward -z: from x = -w/2 to w/2, z = z0 - sag at the centre. u runs 0..1 as seen from behind. */
function bowed(w: number, sag: number, z0: number, y0: number, y1: number, seg = 28): THREE.BufferGeometry {
  const R = (w * w / 4 + sag * sag) / (2 * sag), half = Math.asin(w / 2 / R), pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const a = -half + 2 * half * i / seg, x = -Math.sin(a) * R, z = z0 - sag + R - Math.cos(a) * R; // i = 0 is the viewer's left (+x)
    pos.push(x, y0, z, x, y1, z); uv.push(i / seg, 0, i / seg, 1);
    if (i < seg) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** Flat cap closing a bowed strip against the plane z = z0. */
function bowCap(w: number, sag: number, z0: number, y: number, up: boolean, seg = 28): THREE.BufferGeometry {
  const R = (w * w / 4 + sag * sag) / (2 * sag), half = Math.asin(w / 2 / R), sh = new THREE.Shape();
  sh.moveTo(-w / 2, -z0); for (let i = 0; i <= seg; i++) { const a = half - 2 * half * i / seg; sh.lineTo(-Math.sin(a) * R, -(z0 - sag + R - Math.cos(a) * R)); }
  sh.closePath(); const g = new THREE.ShapeGeometry(sh); g.rotateX(up ? -Math.PI / 2 : Math.PI / 2); if (!up) g.scale(1, 1, -1); g.translate(0, y, 0); return g;
}

/**
 * The centre-field scoreboard of 1937: 27 x 75 ft of sheet steel on a frame behind the top row of the bleachers.
 * Local frame: +z faces the plate, origin on the ground under the middle of the face.
 */
export function buildScoreboard(year: number, o: { home: string; vis: string }, steel: THREE.Material, chalk: THREE.Material, yaw = 0): THREE.Group {
  const sb = new THREE.Group();
  // face colour by era: olive in 1977, already a dark blue-green in the 1988 and 1995 photographs (sandberg-at-bat-1988.jpg,
  // outfield-from-home-1995.jpg) and in 1997, darker again after the 2010 repaint (research/catalog/scoreboard.md 3.2)
  const Y0 = 60.5, bodyCol = year >= 2010 ? 0x243833 : year >= 1988 ? 0x35483f : year >= 1944 ? 0x4a5a45 : 0x6a3b2b, TOP = Y0 + H, back = boardBackEra(year);
  const plate = sharedMat('sbBody' + bodyCol, () => mat({ color: bodyCol, roughness: 0.6, metalness: 0.25, normalMap: T.grainNormal(), normalScale: new THREE.Vector2(0.2, 0.2) }));
  const body = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), plate); body.position.set(0, Y0 + H / 2, -D / 2);
  // The top edge steps up 1.7 ft over the middle 50 ft, with rounded corners, and again in a shoulder on each side of the clock: the same
  // in 1954, 1988, 1995, 2003 and 2025 (public/photos). Its back is dark red (aerial-from-center-field-2022.jpg).
  const edge = (s: THREE.Shape) => { s.lineTo(25, H); s.lineTo(25, H + 0.9); s.quadraticCurveTo(24.9, H + 1.7, 24.1, H + 1.7); if (year >= 1941) { s.lineTo(6.3, H + 1.7); s.quadraticCurveTo(6.1, H + 3.6, 4, H + 3.9); s.lineTo(-4, H + 3.9); s.quadraticCurveTo(-6.1, H + 3.6, -6.3, H + 1.7); } s.lineTo(-24.1, H + 1.7); s.quadraticCurveTo(-24.9, H + 1.7, -25, H + 0.9); s.lineTo(-25, H); };
  const front = new THREE.Shape(); front.moveTo(-W / 2, 0); front.lineTo(W / 2, 0); front.lineTo(W / 2, H); edge(front); front.lineTo(-W / 2, H);
  const faceG = new THREE.ShapeGeometry(front, 6), fuv = faceG.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < fuv.count; i++) fuv.setXY(i, fuv.getX(i) / W + 0.5, Math.min(0.998, fuv.getY(i) / (H + 2)));
  const face = new THREE.Mesh(faceG, mat({ map: T.scoreboardTexture(year, o.home, o.vis), roughness: 0.65, metalness: 0.15 })); face.position.set(0, Y0, 0.06);
  const redM = sharedMat('sbRed', () => mat({ color: 0x5c211c, roughness: 0.75 })), riseS = new THREE.Shape(); riseS.moveTo(-25, H); riseS.lineTo(25, H); edge(riseS);
  const rise = new THREE.Mesh(new THREE.ExtrudeGeometry(riseS, { depth: 0.9, bevelEnabled: false, curveSegments: 6 }), redM); rise.position.set(0, Y0, -0.88);
  sb.add(body, face, rise);
  // Each end of the box is a panel of stacked louvres, seven of about 3 x 2.5 ft down from the top (1977 photograph,
  // research/img/p2/scoreboard/1977_end_sheffield_wall_winflag.jpg): light grey then, dark green by about 2000
  // (2000c_front_oblique_waveland_wall.jpg). The change is put at the 1988 works, an assumption; the 1977 state is held back.
  {
    const grey = year < 1988, endT = T.canvasTex('sbEnd' + grey, 64, 256, (c, w, h) => {
      const ft = h / H; c.fillStyle = grey ? '#b7b8b1' : '#2c4a3d'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 7; i++) { const y = (1.2 + i * 3.1) * ft, x0 = (D - 3) / 2 * w / D;
        c.fillStyle = grey ? (i % 2 ? '#3b3d3a' : '#8e908a') : '#1a2a22'; c.fillRect(x0, y, 3 * w / D, 2.5 * ft);
        c.fillStyle = grey ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.08)'; for (let k = 1; k < 6; k++) c.fillRect(x0, y + k * 2.5 * ft / 6, 3 * w / D, 1); }
    }, false);
    const endM = sharedMat('sbEndM' + grey, () => mat({ map: endT, roughness: 0.7, metalness: 0.2 }));
    for (const sg of [-1, 1]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(D, H), endM); e.position.set(sg * (W / 2 + 0.05), Y0 + H / 2, -D / 2); e.rotation.y = sg * Math.PI / 2; sb.add(e); }
  }

  if (back === 'drum') {
    // The street side is a shallow bowed wall of standing-seam sheet steel carrying the pennant sign.
    // The letters are outlined in neon tubes (seen in daylight from 2003) that burn orange-red after dark (2017 night photograph,
    // research/img/p2/scoreboard/2017_back_night_neon.jpg); lit at night from 2003, an assumption before 2017.
    const neon = year >= 2003;
    const skin = sharedMat('sbDrum2' + backPaint(year).join('') + neon, () => { const m = mat({ map: pennantTexture(year), roughness: 0.55, metalness: 0.25 });
      if (!neon) return m; m.emissive = new THREE.Color(0xffffff); m.emissiveMap = pennantTexture(year, true); return nightGlow(m, 0, 0.8, 'emissiveIntensity', 'street'); });
    const capM = sharedMat('sbDrumCap', () => new THREE.MeshStandardMaterial({ color: 0x8f918b, roughness: 0.8, side: THREE.DoubleSide }));
    sb.add(new THREE.Mesh(bowed(W, SAG, -D, Y0 - 1.5, TOP + 0.6), skin), signLetters(year, Y0 - 1.5, neon));
    sb.add(new THREE.Mesh(bowCap(W, SAG, -D, TOP + 0.08, true), sharedMat('sbRoof', () => mat({ color: 0x8a6a5c, map: T.concreteDetail('#efe6e0', 'gravel'), roughness: 1 }))), new THREE.Mesh(bowCap(W, SAG, -D, Y0 - 1.4, false), sharedMat('sbUnder', () => mat({ color: 0x24382f, roughness: 0.85, side: THREE.DoubleSide }))));
    // the roof is reddish-brown gravel, with the box's top under it (aerial-from-center-field-2022.jpg); held for every year of the drum
    const topM = sharedMat('sbRoof', () => mat({ color: 0x8a6a5c, map: T.concreteDetail('#efe6e0', 'gravel'), roughness: 1 })), lid = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.6, D - 0.4), topM); lid.rotation.x = -Math.PI / 2; lid.position.set(0, TOP + 0.08, -D / 2); sb.add(lid);
    // the clock is one-sided: from behind it is an open dark red drum with a few lighter red bars across it (2022 aerial)
    if (year >= 1941) {
      const hoop = new THREE.Mesh(new THREE.CylinderGeometry(4.95, 4.95, 2.4, 32, 1, true), sharedMat('sbHoop', () => mat({ color: 0x5c211c, roughness: 0.75, side: THREE.DoubleSide }))); hoop.rotation.x = Math.PI / 2; hoop.position.set(0, TOP + 6.5, -2.5); sb.add(hoop);
      const barM = sharedMat('sbRedBar', () => mat({ color: 0x9a4334, roughness: 0.7 }));
      for (const [x0, y0, x1, y1] of [[-2, -6, -2, 4.4], [2, -6, 2, 4.4], [-2, 4.4, 2, 4.4], [-2, 3.8, 1.8, -3], [-4.6, -1.2, 4.6, -1.2]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(x1 - x0, y1 - y0), 0.28, 0.28), barM); b.position.set((x0 + x1) / 2, TOP + 6.5 + (y0 + y1) / 2, -3.5); b.rotation.z = Math.atan2(y1 - y0, x1 - x0); sb.add(b); }
    }
  } else {
    // Before 2006: the bare back of the steel box, painted with the rest of the board; doors and a ladder up the middle
    const sheet = sharedMat('sbBackSheet' + bodyCol, () => mat({ color: year >= 1944 ? 0x2f6a4e : 0x7a4a38, map: sheetTex('#e4e6e0', 5), roughness: 0.65, metalness: 0.3 }));
    const b = new THREE.Mesh(new THREE.PlaneGeometry(W, H), sheet); b.position.set(0, Y0 + H / 2, -D - 0.06); b.rotation.y = Math.PI;
    const uv = b.geometry.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * W / 8, uv.getY(i) * H / 8);
    sb.add(b);
  }

  // steel frame under the board: four bents of two legs. Nothing crosses between them on the field side (1954, 1995 and 2025 photographs);
  // the lattice seen at the two ends in 1977 and 2000 runs fore and aft
  const legH = Y0 - 44, yL = Y0 - legH / 2;
  for (const x of [-32, -11, 11, 32]) for (const z of [-1, -6]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(1.2, legH, 1.2), steel); leg.position.set(x, yL, z); sb.add(leg); }
  for (const x of [-32, 32]) for (const k of [0, 1, 2]) for (const sg of [-1, 1]) { const h = legH / 3, br = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, Math.hypot(5, h)), steel); br.position.set(x, Y0 - (k + 0.5) * h, -3.5); br.rotation.x = sg * Math.atan2(h, 5); sb.add(br); }

  // mast and yardarm: the flag at the masthead, three halyards of pennants below the yard (the standings, from 1938)
  const mz = -D - SAG + 4.5; // it stands near the bowed edge, well behind the clock (2022 aerial; to the right of the clock in scoreboard-2003.jpg, taken from the left)
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, 40, 8), chalk); mast.position.set(0, TOP + 20, mz); // about 40 ft (2024, 2025)
  const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 26, 6), chalk); yard.rotation.z = Math.PI / 2; yard.position.set(0, TOP + 27, mz);
  sb.add(mast, yard);
  for (const sg of [-1, 1]) { const stay = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 14.3, 4), chalk); stay.position.set(sg * 6.5, TOP + 30, mz); stay.rotation.z = sg * 1.137; sb.add(stay); }
  const cloth = (col: number) => sharedMat('flag' + col, () => clothMat({ color: col })), lie = WIND_YAW - yaw; // laid along the wind, whichever way the board faces
  { const us = new THREE.Mesh(flagGeo(7.5, 4.4, 1, 0, 2), sharedMat('usflagCloth' + (year < 1960), () => clothMat({ map: T.usFlagTexture(year < 1960 ? 48 : 50) }))); us.position.set(0.25, TOP + 37.6, mz); us.rotation.y = lie; sb.add(us); }
  if (year >= 1938) {
    // One pennant per National League club, a string per division, hung from the yardarm ends and (with three divisions) the
    // mast. Photographed: two strings of six, none on the mast, c.1983 (two six-club divisions, 1969-93); three strings in 1997
    // (5-5-4, 1994-97); 5-6-5 in 2006 and 2009 (1998-2012); 5-5-5 in 2013 and 2025. Before 1969 no photograph resolves them:
    // two strings of half the league each is an assumption (8 clubs to 1961, 10 to 1968).
    const strings = new THREE.Group(); strings.name = 'standings'; sb.add(strings);
    const per = year >= 2013 ? [5, 5, 5] : year >= 1998 ? [5, 6, 5] : year >= 1994 ? [5, 5, 4] : year >= 1969 ? [6, 0, 6] : year >= 1962 ? [5, 0, 5] : [4, 0, 4];
    const pal = [0x1d4f9f, 0x3a2a22, 0x1a1a1a, 0xc4422f, 0x3b2f7a, 0x2c6e4a, 0xd7a82a, 0x2f6fd0, 0xc8202f, 0xf2efe4, 0x1a1a1a, 0xe0562a, 0x6a1f2f, 0x17233f, 0x1b3f8f, 0xf2efe4];
    const clubs = year >= 1994 ? pennantClubs(year) : null; let n = 0;
    per.forEach((count, k) => { if (!count) return; const x = (k - 1) * 12.6, gap = count > 5 ? 2.9 : 3.3, low = TOP + 25 - (count - 1) * gap - 1.2; // six to a string hang closer, clear of the clock (2009)
      const line = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, TOP + 27 - low, 4), chalk); line.position.set(x, (TOP + 27 + low) / 2, mz); if (k !== 1) strings.add(line);
      for (let i = 0; i < count; i++) { const club = clubs?.[k]?.[i], f = club ? new THREE.Mesh(flagGeo(4.2, 2.1, 3 + n++, 0.4), pennantCloth(club, year >= 2013)) : new THREE.Mesh(flagGeo(4.4, 1.8, 3 + n, 1), cloth(pal[n++ % pal.length])); f.position.set(x + 0.05, TOP + 25 - i * gap, mz); f.rotation.y = lie; strings.add(f); } });
  }
  // after a win (win.ts): the pennants come down, the W flag goes up at the yard's left end as seen from the seats (November 2016
  // photograph: no pennants, the flag at that end; 1977 the same), and from 1978 the blue light burns
  if (year >= WIN.flag) {
    const strings = sb.getObjectByName('standings'), white = year >= WIN.white, hoist = (t: number) => { const k = Math.min(1, Math.max(0, (t - 3) / 7)); return k * k * (3 - 2 * k); };
    const flag = winExtra(sb, () => { const f = new THREE.Mesh(flagGeo(8, 5.3, 6, 0, 2), sharedMat('winFlag' + white, () => clothMat({ map: T.winFlagTexture(white) }, true))); f.rotation.y = lie; f.position.set(-12.55, 0, mz); return f; }, (o, f) => { o.position.y = TOP + 3 + 21.2 * hoist(f.t); });
    const blue = year >= WIN.blue ? winExtra(sb, () => { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.03, 0.16, 2.2) })), h = new THREE.Points(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3()]), new THREE.PointsMaterial({ map: glowTexture(), color: 0x1f5cff, size: 26, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 1 })); g.add(b, h); g.position.set(-15, TOP + 2.9, 0.1); return g; }) : null;
    const part: WinPart = f => { if (strings) { strings.position.y = f ? -26 * Math.min(1, f.t / 3) : 0; strings.visible = !f || f.t < 3; } flag(f); blue?.(f); };
    sb.userData.win = part;
  }
  // floodlights along the top edge, for night games
  // Eight small lamps on arms in front of the top edge, in the same places in 1988, 1995 and 2025; with them three big dark lamps to 2014
  // (1988, 1995, 2003), four grey ones since (2022, 2025). Before the lights, two dark loudspeakers beside the clock (1954; their dates,
  // 1952-76, are an assumption: the 1951 aerial and 1977 photograph show nothing there).
  {
    const up = (x: number) => (Math.abs(x) < 25 ? 1.7 : 0), box = (x: number, y: number, z: number, w: number, h: number, d: number, m: THREE.Material, rx = 0) => { const l = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); l.position.set(x, TOP + y, z); l.rotation.x = rx; sb.add(l); };
    const armM = sharedMat('sbArm', () => mat({ color: 0x5a605c, roughness: 0.6 }));
    if (year >= 1988) for (const x of [-31, -23, -14, -5.6, 7, 16, 24.3, 31.4]) { box(x, 2.6, 3.6, 1.7, 0.55, 1, sharedMat('sbLamp', () => mat({ color: 0xe4e6e2, roughness: 0.5 })), 0.25); box(x, 2.2, 0.8, 0.14, 0.14, 5.6, armM, -0.09); }
    if (year >= 1988 && year < 2015) for (const x of [-29.9, -8.3, 33]) { box(x, up(x) + 1.7, 0.2, 2.4, 2.4, 1.8, sharedMat('sbHorn', () => mat({ color: 0x23292a, roughness: 0.7 })), 0.35); box(x, up(x) + 0.4, -0.6, 0.3, 1.6, 0.3, armM); }
    if (year >= 2015) for (const x of [-34, -7.7, 8, 34]) { box(x, 3.4, -1.4, 2.9, 2, 1.9, sharedMat('sbFlood', () => mat({ color: 0xc6c9c6, roughness: 0.5 })), 0.3); for (const s of [-1.1, 1.1]) box(x + s, 1.6, -2, 0.2, 3.4, 0.2, armM); }
    if (year >= 1952 && year < 1977) for (const x of [-8.6, 9.6]) for (const s of [-1.5, 1.5]) box(x + s, 2.9, -0.5, 2.6, 2, 2.4, sharedMat('sbSpeaker', () => mat({ color: 0x24261f, roughness: 0.8 })), 0.2);
    if (year >= 2015) { // conduit, frames and small housings all over the gravel (2022 aerial; their exact places are not legible)
      const dark: THREE.BufferGeometry[] = [], pale: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 70; i++) { const x = (hash(i * 3.7) - 0.5) * 64, deep = SAG * (1 - (x / 37.5) ** 2) + D - 3.5, z = -2 - hash(i * 9.1 + 2) * deep, p = hash(i * 5.3 + 7), g = p > 0.88 ? new THREE.BoxGeometry(1.5, 0.7, 1.2) : p > 0.45 ? new THREE.BoxGeometry(1 + hash(i) * 5, 0.16, 0.16) : new THREE.BoxGeometry(0.16, 0.16, 1 + hash(i) * 3); g.translate(x, TOP + (p > 0.88 ? 0.5 : 0.3 + hash(i * 1.9) * 1.6), z); (p > 0.88 ? pale : dark).push(g); }
      sb.add(new THREE.Mesh(mergeGeometries(dark)!, sharedMat('sbConduit', () => mat({ color: 0x3a3230, roughness: 0.8 }))), new THREE.Mesh(mergeGeometries(pale)!, sharedMat('sbLamp', () => mat({ color: 0xe4e6e2, roughness: 0.5 }))));
    }
  }
  if (year >= 2015) for (const x of [-10.5, 11.5]) { // two flat dark boxes hang under the board, inside the inner columns (center-field-scoreboard-2025.jpg)
    const b = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.6, 1.6), sharedMat('sbHung', () => mat({ color: 0x1d2524, roughness: 0.75 }))); b.position.set(x, Y0 - 1.5, -2.4); sb.add(b);
  }
  if (year >= 1982 && year <= 2014) {
    // the message board hung under the face (research/catalog/scoreboard.md 172-174). 1982-87: an amber lamp matrix between two
    // lit ad panels, red with white "Budweiser" script and white with "BUD LIGHT" in a dark frame; scaled off the 75 ft face in
    // research/img/p2/scoreboard/1983_front_buckner_msgboard.jpg the three fill its width, about 22 + 28.5 + 22 ft by 5.8 ft
    // (the catalog's 14 ft panels are too small). 1988-2005: the matrix alone, about 30 x 5 ft (1995, 1997 photographs). From
    // 2006 a colour LED strip about 62 x 6 ft (2006 and 2009 photographs: 2006_batters-eye-lounge_169955527.jpg,
    // 2009_front_underarmour.jpg), a Cubs roundel at each end in 2009, held 2009-14. It gives the batter, as photographed in 1983 and 1988 (boards.ts stripWords).
    const era = year <= 1987 ? 'bud' : year <= 2005 ? 'amber' : year >= 2009 ? 'led9' : 'led';
    const [mw, mh] = era === 'bud' ? [73, 5.8] : era === 'amber' ? [30, 5] : [62, 6];
    const TW = era === 'amber' ? 1024 : 2048, tex = liveTexture(TW, Math.round(TW * mh / mw / 2) * 2, (c, w, h, now) => {
      const say = now ? stripWords(now) : null, words = (x: number, max: number) => { if (!say) return; if (say[1]) { lampText(c, say[0], x, h * 0.29, h * 0.46, max, '#ffa632', era === 'bud' ? 5 : 6); lampText(c, say[1], x, h * 0.74, h * 0.46, max, '#ffa632', era === 'bud' ? 5 : 6); } else lampText(c, say[0], x, h * 0.52, h * 0.6, max, '#ffa632', era === 'bud' ? 5 : 6); };
      const ft = w / mw; c.fillStyle = '#0d0c0b'; c.fillRect(0, 0, w, h);
      const dots = (x0: number, x1: number, col: string) => { c.fillStyle = col; for (let x = x0 + 3; x < x1 - 2; x += 4) for (let y = 3; y < h - 2; y += 4) if (hash(x * 7.3 + y * 13.1) < 0.06) c.fillRect(x, y, 2, 2); };
      if (era === 'bud') {
        const a = 22 * ft, b = (22 + 28.5) * ft;
        c.fillStyle = '#c8202e'; c.fillRect(2, 2, a - 6, h - 4); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = `italic 700 ${Math.round(h * 0.6)}px Georgia, serif`; c.fillText('Budweiser', a / 2, h / 2 + 2, a * 0.86);
        c.fillStyle = '#f6f5f0'; c.fillRect(b + 4, 2, w - b - 6, h - 4); c.strokeStyle = '#1b1b1f'; c.lineWidth = h * 0.08; c.strokeRect(b + 4 + h * 0.12, h * 0.12, w - b - 6 - h * 0.24, h * 0.76);
        c.fillStyle = '#1b1b1f'; c.font = `800 ${Math.round(h * 0.52)}px Arial, sans-serif`; c.fillText('BUD LIGHT', (b + w) / 2 + 2, h / 2 + 2, (w - b) * 0.8);
        dots(a, b, 'rgba(255,170,40,0.25)'); words((a + b) / 2, b - a - 16);
      } else if (era === 'amber') { dots(0, w, 'rgba(255,170,40,0.2)'); words(w / 2, w - 30); }
      else {
        c.fillStyle = '#121a33'; c.fillRect(2, 2, w - 4, h - 4);
        if (era === 'led9') for (const x of [h * 0.7, w - h * 0.7]) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, h / 2, h * 0.34, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#c8202e'; c.lineWidth = h * 0.08; c.beginPath(); c.arc(x, h / 2, h * 0.26, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#0e3386'; c.font = `800 ${Math.round(h * 0.2)}px Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CUBS', x, h / 2 + 1); }
        if (say) { c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#dfe4ff'; c.font = `800 ${Math.round(h * (say[1] ? 0.44 : 0.5))}px Arial, sans-serif`; c.fillText(say[0], w / 2, h * (say[1] ? 0.34 : 0.54), w * 0.7); c.font = `500 ${Math.round(h * 0.28)}px Arial, sans-serif`; if (say[1]) c.fillText(say[1], w / 2, h * 0.76, w * 0.7); }
      }
    });
    const glowM = sharedMat('sbMsgM' + tex.uuid, () => nightGlow(mat({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.4, roughness: 0.5 }), 0.4, 1.0, 'emissiveIntensity', 'street'));
    const msg = new THREE.Mesh(new THREE.BoxGeometry(mw, mh, 1.5), [mat({ color: 0x14110d }), mat({ color: 0x14110d }), mat({ color: 0x14110d }), mat({ color: 0x14110d }), glowM, mat({ color: 0x14110d })]);
    msg.position.set(0, Y0 - 0.4 - mh / 2, -0.8); sb.add(msg);
    const ww = era === 'bud' ? 28.5 : era === 'amber' ? 30 : 44; msg.userData.win = winExtra(msg, () => { const t = lampWords('CUBS WIN!!!', ww, mh); return new THREE.Mesh(new THREE.PlaneGeometry(ww, mh), new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 2.2, roughness: 0.6 })); }, o => { o.position.set(era === 'bud' ? -0.25 : 0, 0, 0.78); });
  }
  sb.traverse(m => { if ((m as THREE.Mesh).isMesh) { m.userData.feature = 'scoreboard'; m.castShadow = true; } });

  if (year >= 1941) {
    // the clock: ten feet across, between the shoulders of the top edge; white face until the board went green
    const faceCol = year >= 1944 ? bodyCol : 0xf2efe4, markCol = year >= 1944 ? 0xf4f2ea : 0x1f4a36, CY = TOP + 6.5; // its centre 6.5 ft above the ends of the face in 1995 and 2025
    const clock = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 1.4, 40), mat({ color: faceCol, roughness: 0.6 })); clock.rotation.x = Math.PI / 2; clock.position.set(0, CY, -0.3); // it stands in front of the shoulders, the whole dial in view
    // a white ring round the dial in 1988, 1995, 2003 and 2025 (public/photos); before 1988 an assumption
    const rim = new THREE.Mesh(new THREE.TorusGeometry(4.85, 0.24, 8, 40), mat({ color: markCol, roughness: 0.5 })); rim.position.set(0, CY, 0.4);
    const mk = mat({ color: markCol, roughness: 0.5 }); const parts: THREE.Mesh[] = [clock, rim];
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, d = new THREE.Mesh(new THREE.CircleGeometry(i % 3 === 0 ? 0.34 : 0.26, 12), mk); d.position.set(Math.sin(a) * 4.1, CY + Math.cos(a) * 4.1, 0.43); parts.push(d); }
    const hand = (len: number, wid: number, ang: number) => { const h = new THREE.Mesh(new THREE.BoxGeometry(wid, len, 0.1), mk); h.position.set(Math.sin(ang) * len / 2, CY + Math.cos(ang) * len / 2, 0.44); h.rotation.z = -ang; parts.push(h); };
    hand(3.7, 0.3, 0.78); hand(2.5, 0.42, 1.05);
    for (const m of parts) { m.userData.feature = 'clock'; m.castShadow = true; sb.add(m); }
  }
  return sb;
}
