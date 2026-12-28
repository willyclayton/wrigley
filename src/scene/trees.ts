import * as THREE from 'three';
import { registerCache } from './cache';
import { painted } from './canvas';
import { hash } from './geom';
import { instances, type Place } from './props';

// Street and yard trees. A crown is built the way a real one shades: limbs carry separate clumps of foliage, each lit as a lump of its own
// and dark underneath, with sky between them. Every form has three shapes, so that no two neighbours match. The crowns' general
// look (dark olive, uneven, open at the edges, sizes well mixed) is from public/photos/aerial-clark-addison-2022.jpg; the egg-shaped
// young trees with a short bare trunk on Gallagher Way from public/photos/west-facade-gallagher-way-2024.jpg. The shape of a leaf,
// a twig and the bark are generic.

/** `elm`: the American elm of the streets to the 1970s, a short trunk that splits into steep limbs under a high wide crown.
 *  `round`: the lindens, honey locusts and maples planted since. `column`: the egg-shaped young trees on Gallagher Way. */
export type TreeKind = 'round' | 'elm' | 'column';

/** What the leaves are like on a date (yyyymmdd): `full`, the share of them out; `turn`, how far they have yellowed; `fresh`, the
 *  pale green of new ones; `wind`, the share of the leaves of the young trees on Gallagher Way turned pale side up, about 0.4 in the
 *  two photographs of summer 2018 (43344242442, 42488187655), a tenth where not given, an assumption. Chicago's street trees leaf out from late April and are bare by mid November; the days are a general
 *  climate assumption, not read from a photograph. The ivy turns from 21 September as well (park.ts). */
export interface Season { full: number; turn: number; fresh: number; wind?: number }
export function season(date = ''): Season {
  const m = +date.slice(4, 6), d = +date.slice(6, 8); if (!(m >= 1 && m <= 12)) return { full: 1, turn: 0, fresh: 0 };
  const n = m * 30.4 + d, ramp = (a: number, b: number) => Math.min(1, Math.max(0, (n - a) / (b - a))), D = (mm: number, dd: number) => mm * 30.4 + dd;
  return { full: Math.max(0.05, 0.05 + 0.95 * ramp(D(4, 14), D(5, 22))) * (1 - 0.93 * ramp(D(10, 8), D(11, 14))), turn: ramp(D(9, 12), D(10, 28)), fresh: 1 - ramp(D(5, 5), D(6, 8)) };
}

const V = THREE.Vector3;
const protos = registerCache(new Map<string, THREE.BufferGeometry>());

interface Shape { height: number; base: number; wide: number; trunk: number; rad: number; clumps: number; size: number; flat: number; gap: number; /** half width at t (0 foot of the crown, 1 top), of `wide` */ at: (t: number) => number }
const SHAPES: Record<TreeKind, Shape[]> = {
  round: [
    // linden: dense, taller than wide, widest low down
    { height: 35, base: 8, wide: 11.5, trunk: 9, rad: 0.8, clumps: 40, size: 3.7, flat: 0.8, gap: 0.06, at: t => Math.pow(Math.sin(Math.PI * Math.pow(t * 0.94 + 0.05, 0.72)), 0.7) },
    // honey locust: wide, open, its foliage in flat layers with sky between
    { height: 32, base: 9, wide: 15.5, trunk: 10, rad: 0.65, clumps: 36, size: 3.6, flat: 0.5, gap: 0.2, at: t => Math.pow(Math.sin(Math.PI * Math.pow(t * 0.9 + 0.08, 1.05)), 0.6) },
    // maple: broad and full
    { height: 33, base: 7.5, wide: 14, trunk: 8, rad: 0.95, clumps: 44, size: 4.0, flat: 0.74, gap: 0.08, at: t => Math.pow(Math.sin(Math.PI * Math.pow(t * 0.92 + 0.06, 0.9)), 0.6) },
  ],
  elm: [
    { height: 40, base: 17, wide: 19, trunk: 11, rad: 1.2, clumps: 46, size: 4.3, flat: 0.62, gap: 0.1, at: t => Math.sqrt(Math.max(0.02, 1 - Math.pow(t * 0.98 - 0.12, 2) * 1.12)) },
    { height: 42, base: 15, wide: 16, trunk: 13, rad: 1.1, clumps: 42, size: 4.1, flat: 0.66, gap: 0.12, at: t => Math.pow(Math.sin(Math.PI * Math.pow(t * 0.9 + 0.08, 1.25)), 0.55) },
    { height: 37, base: 16, wide: 21, trunk: 10, rad: 1.3, clumps: 44, size: 4.4, flat: 0.55, gap: 0.16, at: t => Math.sqrt(Math.max(0.02, 1 - Math.pow(t * 0.96 - 0.05, 2) * 1.05)) },
  ],
  // narrow at the foot, widest a third of the way up, pointed, on limbs that climb steeply from low on the trunk: the trees by the
  // pylon in summer 2018 (43344242442)
  column: [
    { height: 31.5, base: 4.4, wide: 6.2, trunk: 5.5, rad: 0.42, clumps: 62, size: 2.3, flat: 1.15, gap: 0.03, at: t => 0.1 + 0.9 * Math.sin(Math.PI * Math.pow(t, 0.66)) },
    { height: 30.5, base: 4.7, wide: 6.6, trunk: 6, rad: 0.42, clumps: 62, size: 2.4, flat: 1.15, gap: 0.04, at: t => 0.1 + 0.9 * Math.sin(Math.PI * Math.pow(t, 0.72)) },
  ],
};
/** Uv of wood: past the picture of the leaves; the shader takes it as bark (x) with the height up the tree (y). */
const WOOD = 3;

function treeGeo(form: TreeKind, k: number, full: number, wind = 0.1): THREE.BufferGeometry {
  const key = form + k + '|' + full + '|' + wind, hit = protos.get(key); if (hit) return hit;
  const S = SHAPES[form][k]; let sd = 7654321 + k * 99991 + form.length * 31337; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; r(); r();
  const P: number[] = [], N: number[] = [], U: number[] = [], C: number[] = [], I: number[] = [];
  /** A tapered tube through the points, its radii at each. */
  const tube = (pts: THREE.Vector3[], rad: number[], n: number) => {
    const b0 = P.length / 3;
    pts.forEach((p, i) => {
      const ax = pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)]).normalize(), ref = Math.abs(ax.y) > 0.9 ? new V(1, 0, 0) : new V(0, 1, 0), e1 = new V().crossVectors(ax, ref).normalize(), e2 = new V().crossVectors(ax, e1);
      for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2, d = e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2, Math.sin(a)); P.push(p.x + d.x * rad[i], p.y + d.y * rad[i], p.z + d.z * rad[i]); N.push(d.x, d.y, d.z); U.push(WOOD + j / n, p.y); const c = p.y > S.base ? 0.55 : 0.95; C.push(c, c, c); }
    });
    for (let i = 0; i + 1 < pts.length; i++) for (let j = 0; j < n; j++) { const a = b0 + i * n + j, b = b0 + i * n + (j + 1) % n; I.push(a, b, b + n, a, b + n, a + n); }
  };
  const H = S.height, lean = new V((r() - 0.5) * 0.06, 1, (r() - 0.5) * 0.06), axis = (y: number) => new V(lean.x * y + Math.sin(y * 0.21 + k) * 0.25, y, lean.z * y + Math.cos(y * 0.17 + k) * 0.25);
  const lead = form === 'elm' ? S.trunk : H * 0.78; // the elm has no leader above the fork
  tube([axis(-0.6), axis(1.4), axis(S.trunk * 0.6), axis(S.trunk)], [S.rad * 1.35, S.rad, S.rad * 0.82, S.rad * 0.72], 7);
  if (lead > S.trunk) tube([axis(S.trunk), axis((S.trunk + lead) / 2), axis(lead)], [S.rad * 0.72, S.rad * 0.4, 0.08], 5);
  // where the clumps are: spread over the crown's outline and a few inside it; the outline swells and sinks round the tree, so
  // that a crown is never a turned shape
  const ph = [r() * 6.3, r() * 6.3, r() * 6.3], lump = (a: number, t: number) => 1 + 0.13 * Math.sin(2 * a + ph[0] + t * 1.5) + 0.1 * Math.sin(3 * a + ph[1] - t * 3) + 0.08 * Math.sin(5 * a + ph[2] + t * 5);
  const cs: { c: THREE.Vector3; R: number; dim: number }[] = [], hole = r() * 6.3;
  for (let i = 0; i < S.clumps; i++) {
    const t = Math.min(0.985, Math.max(0.02, (i + 0.5) / S.clumps + (r() - 0.5) * 0.05)), a = i * 2.39996 + (r() - 0.5) * 0.7, inner = i % 6 === 5;
    if (r() < S.gap || (S.gap > 0.04 && t > 0.2 && t < 0.62 && Math.cos(a - hole) > 0.86)) continue; // a clump is missing here and there, and one bay is open
    const R = S.size * (0.72 + 0.56 * r()), w = Math.max(0, S.wide * S.at(t) * lump(a, t) - R * 0.55) * (inner ? 0.42 : 0.86 + 0.18 * r()), y = S.base + (H - S.base) * t, o = axis(y);
    const c = new V(o.x + Math.cos(a) * w, y - R * 0.3, o.z + Math.sin(a) * w); cs.push({ c, R, dim: inner ? 0.62 : 1 });
    // its limb, from the trunk or the leader, up and out
    const y0 = form === 'elm' ? S.trunk * (0.86 + 0.14 * r()) : Math.min(lead * 0.96, Math.max(S.trunk * 0.8, c.y - w * (form === 'column' ? 1.7 : 0.62) - 1)), from = axis(y0), mid = from.clone().lerp(c, 0.5); mid.y += form === 'elm' ? w * 0.1 + 1.5 : -0.05 * w;
    if (form === 'elm') { mid.x = from.x + (mid.x - from.x) * 0.72; mid.z = from.z + (mid.z - from.z) * 0.72; }
    if (i % 2 || form !== 'round') tube([from, mid, c], form === 'elm' ? [0.3, 0.2, 0.06] : [0.2, 0.13, 0.05], 3);
  }
  // leaves: sprays lying over each clump like shingles, more of them on top than below, drooping at the edge
  const mid = new V(axis(H * 0.6).x, S.base + (H - S.base) * 0.42, axis(H * 0.6).z), half = (H - S.base) * 0.5;
  type Card = { p: number[]; n: number[]; u: number[]; c: number[] }; const cards: Card[] = [];
  for (const { c, R, dim } of cs) {
    const nC = Math.round((form === 'column' ? 11 : 1.25) * R * R), pale = form === 'column' ? Math.min(0.95, 2 * wind * r()) : 0, warm = r() * 2 - 1, tone = 0.86 + 0.28 * r();
    for (let i = 0; i < nC; i++) {
      const z = 1 - (i + 0.5) / nC * 1.72, a = i * 2.39996 + r() * 0.8, q = Math.sqrt(Math.max(0, 1 - z * z)), o = new V(Math.cos(a) * q, z, Math.sin(a) * q), deep = form === 'column' ? 0.35 + 0.85 * Math.sqrt(r()) : r() < 0.2 ? 0.45 : 0.72 + 0.34 * r();
      const at = c.clone().add(new V(o.x * R * deep, o.y * R * S.flat * deep, o.z * R * deep));
      const az = r() * 6.3, tan = new V(Math.cos(az), 0, Math.sin(az)), out = new V(o.x, form === 'column' ? 0.1 + 1.5 * r() : 0.15 * o.y + (r() - 0.42) * 1.1, o.z).addScaledVector(tan, 0.4 + r()).normalize();
      const side = new V().crossVectors(out, o.clone().add(new V((r() - 0.5) * 1.1, 0.5 + (r() - 0.5) * 0.8, (r() - 0.5) * 1.1)).normalize()); if (side.lengthSq() < 1e-3) side.set(1, 0, 0); side.normalize();
      const L = (form === 'column' ? 0.72 : 1.65) * (0.78 + 0.5 * r()), W = L * 0.86, cell = form === 'column' ? (r() < pale ? 1 : 0) : Math.floor(r() * 2), flip = r() < 0.5, card: Card = { p: [], n: [], u: [], c: [] };
      const crown = new V((at.x - mid.x) / S.wide, (at.y - mid.y) / half, (at.z - mid.z) / S.wide), reach = Math.min(1, crown.length()); crown.normalize();
      const nn = o.clone().multiplyScalar(0.62).addScaledVector(crown, 0.55).normalize();
      // darker inside the crown, under each clump and low in the tree
      const lit = tone * dim * (0.42 + 0.58 * reach) * (0.66 + 0.34 * Math.max(-0.7, o.y)) * (deep < 0.5 ? 0.6 : 1) * (0.9 + 0.2 * r()), w2 = warm + (r() - 0.5) * 0.9;
      const face = new V().crossVectors(side, out), twist = form === 'column' ? 0.5 * L * (r() - 0.5) : 0; // a shoot is not flat
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const v = at.clone().addScaledVector(side, sx * W).addScaledVector(out, sy * L).addScaledVector(face, sx * sy * twist); card.p.push(v.x, v.y, v.z); card.n.push(nn.x, nn.y, nn.z);
        card.u.push((cell + ((sx > 0) !== flip ? 0.985 : 0.015)) / 2, sy > 0 ? 0.99 : 0.01); const e = lit * (sy > 0 ? 1.08 : 0.86); card.c.push(e * (1 + 0.1 * w2), e * (1 + 0.02 * w2), e * (1 - 0.1 * w2));
      }
      cards.push(card);
    }
  }
  for (let i = cards.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; } // in no order, so that early and late in the year a share of them can be left off
  for (const c of cards.slice(0, Math.round(cards.length * full))) { const b = P.length / 3; P.push(...c.p); N.push(...c.n); U.push(...c.u); C.push(...c.c); I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
  protos.set(key, g); return g;
}

let sprayV: THREE.CanvasTexture | null = null;
/** Two sprays side by side, each a twig that grows from the foot of its cell with side twigs and leaves on both sides, about four
 *  feet long: a leaf comes out at four or five inches. */
function sprayTex(): THREE.CanvasTexture {
  if (sprayV) return sprayV;
  const S = 512, t = painted(S * 2, S, x => {
    let sd = 4177; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    x.lineCap = 'round';
    const leaf = (px: number, py: number, rot: number, L: number, l: number, wide: number) => {
      const c = Math.cos(rot), s = Math.sin(rot), w = L * wide * (0.45 + 0.55 * r()), sat = 27 + r() * 16, hue = 76 + r() * 22, X = (a: number, b: number) => px + a * c - b * s, Y = (a: number, b: number) => py + a * s + b * c;
      x.fillStyle = `hsl(${hue},${sat}%,${l}%)`; x.beginPath(); x.moveTo(X(0, 0), Y(0, 0)); x.bezierCurveTo(X(L * 0.35, -w), Y(L * 0.35, -w), X(L * 1.2, -w * 0.9), Y(L * 1.2, -w * 0.9), X(L * 2, 0), Y(L * 2, 0)); x.bezierCurveTo(X(L * 1.2, w * 0.9), Y(L * 1.2, w * 0.9), X(L * 0.35, w), Y(L * 0.35, w), X(0, 0), Y(0, 0)); x.fill();
      // one half turned a little more to the light
      x.fillStyle = `hsla(${hue - 4},${sat}%,${l + 9}%,0.55)`; x.beginPath(); x.moveTo(X(0, 0), Y(0, 0)); x.bezierCurveTo(X(L * 0.35, -w), Y(L * 0.35, -w), X(L * 1.2, -w * 0.9), Y(L * 1.2, -w * 0.9), X(L * 2, 0), Y(L * 2, 0)); x.closePath(); x.fill();
    };
    for (let cell = 0; cell < 2; cell++) {
      x.save(); x.beginPath(); x.rect(cell * S + 3, 0, S - 6, S); x.clip(); x.translate(cell * S + S / 2, S);
      const wide = cell ? 0.5 : 0.7, size = cell ? 11 : 13;
      for (let pass = 0; pass < 4; pass++) {
        const twig = (px: number, py: number, a: number, len: number, depth: number) => {
          const n = Math.max(4, Math.round(len / 11)), bend = (r() - 0.5) * 0.7, at: [number, number, number][] = [];
          x.strokeStyle = `rgba(58,47,34,${depth ? 0.85 : 1})`; x.lineWidth = depth ? 2.2 : 4.5; x.beginPath(); x.moveTo(px, py);
          for (let i = 0; i < n; i++) { const b = a + bend * i / n; px += Math.cos(b) * len / n; py += Math.sin(b) * len / n; at.push([px, py, b]); x.lineTo(px, py); } if (pass < 2) x.stroke();
          at.forEach(([qx, qy, b], i) => {
            if (!depth && i > 0 && i < n - 2 && i % 2 === 0) for (const sg of [-1, 1]) if (r() < 0.86) twig(qx, qy, b + sg * (0.65 + r() * 0.45), len * (0.52 - 0.3 * i / n) * (0.8 + 0.4 * r()), 1);
            if (depth || i > n * 0.35) for (const sg of [-1, 1]) if (r() < 0.62) leaf(qx, qy, b + sg * (0.5 + r() * 0.8), size * (0.65 + r() * 0.55), 22 + pass * 5 + r() * 14, wide);
          });
          leaf(px, py, a + bend, size, 26 + pass * 5, wide);
        };
        twig((r() - 0.5) * 30, -4, -Math.PI / 2 + (r() - 0.5) * 0.28, S * 0.84, 0);
      }
      x.restore();
    }
  });
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return (sprayV = t);
}

let tuftV: THREE.CanvasTexture | null = null;
/** Two short shoots of three or four oval leaves with clear air between them, for the young trees on Gallagher Way: some nine inches of twig
 *  with the tree at half size, so that a leaf comes out at four or five. Green side up, and turned over by the wind to a pale cream
 *  underside (43344242442, enlarged). More leaves than that on one card lie in one plane and read as a single lobed leaf. */
function tuftTex(): THREE.CanvasTexture {
  if (tuftV) return tuftV;
  const S = 256, t = painted(S * 2, S, x => {
    let sd = 9133; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; x.lineCap = 'round';
    for (let cell = 0; cell < 2; cell++) {
      x.save(); x.beginPath(); x.rect(cell * S + 2, 0, S - 4, S); x.clip(); x.translate(cell * S + S / 2, S);
      x.strokeStyle = '#51452f'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(8, -S * 0.25, -2, -S * 0.5); x.stroke();
      const leaves: [number, number, number, number][] = cell ? [[0.14, -1.0, 118, 0.3], [0.3, 0.95, 112, 0.24], [0.5, -0.12, 122, 0.29]] : [[0.1, 1.05, 112, 0.28], [0.24, -0.98, 120, 0.25], [0.42, 0.62, 104, 0.27], [0.5, -0.3, 118, 0.29]];
      leaves.forEach(([f, lean, L, fat], i) => {
        const under = cell === 1 && i !== 1, w = L * fat, hue = under ? 66 + 6 * r() : 76 + 12 * r(), sat = under ? 24 + 8 * r() : 36 + 10 * r(), l = under ? 78 + 7 * r() : [24, 34, 28, 40][i] + 4 * r();
        x.save(); x.translate(0, -S * f); x.rotate(-Math.PI / 2 + lean);
        const edge = (sg: number) => x.bezierCurveTo(L * 0.25, sg * w * 1.1, L * 0.72, sg * w * 1.05, L, 0);
        x.fillStyle = `hsl(${hue},${sat}%,${l}%)`; x.beginPath(); x.moveTo(6, 0); edge(-1); x.moveTo(6, 0); edge(1); x.fill();
        x.fillStyle = `hsla(${hue - 4},${sat}%,${l + 8}%,0.7)`; x.beginPath(); x.moveTo(6, 0); edge(-1); x.closePath(); x.fill(); // the half turned to the light
        x.restore();
      });
      x.restore();
    }
  });
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return (tuftV = t);
}

const matsV = new Map<boolean, { tree: THREE.MeshStandardMaterial; depth: THREE.MeshDepthMaterial }>();
function mats(tuft = false) {
  const held = matsV.get(tuft); if (held) return held; const map = tuft ? tuftTex() : sprayTex();
  const tree = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, map, alphaTest: 0.4, alphaToCoverage: true, side: THREE.DoubleSide });
  tree.defines = { ...tree.defines, LEAFY: '' }; // the lamps after dark (light.ts)
  tree.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader
    .replace('void main() {', /* glsl */`float barkH( vec2 p ) { return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }
      float barkN( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( barkH( i ), barkH( i + vec2( 1.0, 0.0 ) ), f.x ), mix( barkH( i + vec2( 0.0, 1.0 ) ), barkH( i + 1.0 ), f.x ), f.y ); }
      void main() {`)
    .replace('#include <map_fragment>', /* glsl */`
      bool bark = vMapUv.x > 1.5; vec2 wood = vMapUv;
      if ( bark ) { // ridged grey-brown bark
        // broken plates between short fissures
          float ridge = smoothstep( 0.18, 0.62, 0.65 * barkN( vec2( wood.x * 26.0, wood.y * 2.6 ) ) + 0.35 * barkN( vec2( wood.x * 61.0, wood.y * 9.0 ) ) ), blot = barkN( vec2( wood.x * 4.0, wood.y * 0.7 ) );
        diffuseColor.rgb = vec3( 0.115, 0.093, 0.072 ) * ( 0.62 + 0.55 * ridge * ( 0.6 + 0.4 * blot ) ) * vColor.r;
      } else {
        #include <map_fragment>
        // far off, where the leaves run together in the smaller copies of the map, keep the crown as full as it is close to
        vec2 tx = vMapUv * vec2( 1024.0, 512.0 ), ax = dFdx( tx ), ay = dFdy( tx ); diffuseColor.a *= 1.0 + 0.26 * max( 0.0, 0.5 * log2( max( dot( ax, ax ), dot( ay, ay ) ) ) - 3.0 );
      }`)
    // keep the crown's own normals on both faces of a card, and tip each card a little its own way, so that they catch the light one by one
    .replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', '')
      + '\nif ( ! bark ) { vec3 card = normalize( cross( dFdx( vViewPosition ), dFdy( vViewPosition ) ) ); normal = normalize( normal + card * ( dot( card, normal ) < 0.0 ? -0.5 : 0.5 ) ); }')
    // light through the leaves: seen from the shaded side, a crown glows yellow-green with the sun behind it
    .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS > 0
      if ( ! bark ) { vec3 sd = directionalLights[ 0 ].direction; float thru = pow( max( dot( - normalize( vViewPosition ), sd ), 0.0 ), 3.0 ) * 0.8 + 0.22 * max( 0.35 - dot( normal, sd ), 0.0 );
        reflectedLight.directDiffuse += directionalLights[ 0 ].color * diffuseColor.rgb * vec3( 1.05, 1.0, 0.42 ) * thru * 0.42 * vColor.r; }
      #endif`)
    // a flat card must not shine like a sheet of paper
    .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.directSpecular *= 0.35; reflectedLight.indirectSpecular *= 0.35;'); };
  tree.customProgramCacheKey = () => 'tree-v9';
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.4, side: THREE.DoubleSide });
  depth.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', 'if ( vMapUv.x > 1.5 ) diffuseColor.a = 1.0; else {\n#include <map_fragment>\n}'); };
  depth.customProgramCacheKey = () => 'tree-depth-v1';
  const pair = { tree, depth }; matsV.set(tuft, pair); return pair;
}

const LEAFS: Record<TreeKind, number[]> = { round: [0xffffff, 0xe9efd2, 0xd2dcbc, 0xf4e9c6, 0xc3d2b4], elm: [0xf2f4dc, 0xdfe6c4, 0xcdd6b4, 0xf0e8c8], column: [0xf6f8d0, 0xe8eec0] };
/** Instanced trees, trunk and leaves in one drawing. Each stands on its own: shape, turn, height and tone. */
export function treeMeshes(form: TreeKind, places: Place[], feature: string, when: Season = { full: 1, turn: 0, fresh: 0 }): THREE.InstancedMesh[] {
  const m = mats(form === 'column'), out: THREE.InstancedMesh[] = [], kinds = SHAPES[form].length, N = places.length > 30 ? 5 : 1, by: Place[][] = Array.from({ length: N * kinds }, () => []);
  const full = Math.round(Math.min(1, when.full) * 20) / 20, k = new THREE.Color(), tones = LEAFS[form];
  // in sectors round the park, so that those behind the viewer are left out
  places.forEach((q, i) => {
    const h = (a: number) => hash(q.u * 0.731 + q.v * 1.117 + a * 7.7 + i * 0.013), s = q.s ?? 1;
    k.setHex(tones[Math.floor(h(1) * tones.length)]); const t = Math.min(1, when.turn * (0.35 + 1.3 * h(2))); k.lerp(new THREE.Color(h(3) < 0.25 ? 0xffa03c : 0xffd84a), t * 0.75); if (when.fresh > 0) k.lerp(new THREE.Color(0xf4ff9c), when.fresh * 0.6); k.multiplyScalar((0.82 + 0.3 * h(4)) * (1 + 0.5 * t + 0.4 * when.fresh));
    by[Math.min(N - 1, Math.floor((Math.atan2(q.v - 150, q.u - 150) / (2 * Math.PI) + 0.5) * N)) * kinds + Math.floor(h(5) * kinds)].push({ ...q, s: s * (0.92 + 0.16 * h(6)), sy: (q.sy ?? s) * (0.88 + 0.24 * h(7)), color: k.getHex() });
  });
  by.forEach((at, i) => {
    const o = instances(treeGeo(form, i % kinds, full, when.wind), m.tree, at, feature); if (!o) return;
    o.customDepthMaterial = m.depth; o.computeBoundingSphere(); o.frustumCulled = true; out.push(o);
  });
  return out;
}
