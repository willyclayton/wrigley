// Who a figure on the field is and what he has on: his face and build, the season's uniform and gear (uniforms.ts), and the
// meshes that show him: playerCut.ts's shapes on one skeleton that playerRig.ts moves.
import * as THREE from 'three';
import { registerCache } from './cache';
import * as PT from './playerTextures';
import { bodiesReady, faceTexture, headGeo } from './playerBodies';
import { BAT, Motion, boneId, palmOf } from './playerRig';
import { rnd } from './playerPoses';
import { Style, gearFor, styleFor } from './uniforms';
import { CutOpts, GearOpts, bodyRest, foldMap, gearGeo, headPlace, loft, maskGeo, numberGeo, padsGeo, uniformGeo } from './playerCut';

// ---- materials -------------------------------------------------------------------------------
const mats = registerCache(new Map<string, THREE.Material>());
const M = <T extends THREE.Material>(k: string, f: () => T) => { let m = mats.get(k) as T | undefined; if (!m) mats.set(k, m = f()); return m; };
/** Everything he wears or holds that is not cloth: coloured point by point, and each point's shine in the colour's fourth number. */
const gearMat = () => M('gear', () => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true });
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vColor.a;'); }; m.customProgramCacheKey = () => 'playerGear'; return m;
});

// ---- who -------------------------------------------------------------------------------------
/** The tones were picked as screen colours; under real light a skin reflects less than its picture, the lighter the more so
 *  (the crowd's figures do the same, humans.ts). */
const TONES = ['#e2b698', '#d7a787', '#c79471', '#a67450', '#835637', '#613f2b'].map(h => {
  const c = new THREE.Color(h), k = THREE.MathUtils.smoothstep(0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b, 0.10, 0.50);
  c.r *= 1 - 0.26 * k; c.g *= 1 - 0.31 * k; c.b *= 1 - 0.35 * k; return '#' + c.getHexString();
});
const HAIR = ['#2a1d14', '#1a1512', '#4a3220', '#6b4a2a', '#8c6a3c', '#8d8a86'];
function person(year: number, seed: number, light: boolean, darkShare: number, grey: number) {
  const r = rnd(seed, 21), dark = !light && rnd(seed, 22) < darkShare;
  const ti = dark ? 3 + Math.floor(rnd(seed, 23) * 3) : Math.floor(r * 3);
  const hi = rnd(seed, 24) < grey ? 5 : ti >= 3 ? Math.floor(rnd(seed, 25) * 2) : Math.floor(rnd(seed, 25) * 5);
  const f = rnd(seed, 26);
  const facial = (year < 1968 ? (f < 0.12 ? 2 : 0) : year < 1992 ? (f < 0.3 ? 1 : f < 0.4 ? 2 : 0) : year < 2010 ? (f < 0.15 ? 1 : f < 0.35 ? 3 : f < 0.5 ? 2 : 0) : (f < 0.45 ? 3 : f < 0.65 ? 2 : 0)) as 0 | 1 | 2 | 3;
  const face: PT.Face = { tone: TONES[ti], hair: HAIR[hi], long: year >= 1970 && year < 1990 && rnd(seed, 27) < 0.6, facial, v: Math.floor(rnd(seed, 28) * 3) };
  return { tone: TONES[ti], face, dark: ti >= 3 };
}
/** Share of players with darker skin tones, by season: the majors were segregated until 1947 and the Cubs until late 1953. */
function darkShare(year: number, homeSide: boolean): number {
  if (year < 1947 || (homeSide && year < 1954)) return 0;
  return year < 1950 ? 0.06 : year < 1955 ? 0.12 : year < 1960 ? 0.2 : year < 1970 ? 0.3 : 0.38;
}

// ---- what he has on --------------------------------------------------------------------------
/** 'bat': the side at bat (a helmet where the era has one, no glove); 'field' and 'catcher': the side in the field; 'coach' and
 *  'ump' and 'plate' (the umpire behind the plate, masked). */
export type Role = 'bat' | 'field' | 'catcher' | 'coach' | 'ump' | 'plate' | 'bench';
export interface Look {
  /** feet drawn for a foot of the body as it was modelled (5.72 ft tall) */ size: number; lefty: boolean; role: Role; seed: number;
  cut: CutOpts; gear: GearOpts; art: PT.UniformArt; artKey: string; rough: number; fold: number;
  number: { n: number; color: string; edge: string | null; serif: boolean } | null; face: PT.Face; head: string;
  pads: { chest: string; legs: string; long: boolean; gloss: boolean } | null; mask: boolean; loose: { len: number; handle: number; barrel: number; color: string };
}
/** `warm`: a hot day, when from 1970 the umpires worked in short-sleeved shirts without coats (see gearFor). */
export function lookFor(year: number, team: string, homeSide: boolean, seed: number, role: Role, lefty: boolean, warm = true): Look {
  const isUmp = role === 'ump' || role === 'plate';
  let s = styleFor(year, team, homeSide), ump: PT.UniformArt['ump'];
  if (isUmp) {
    const kind0 = gearFor(year, '#1a2233').ump, kind = kind0 === 'blazer' && warm ? 'blue' : kind0;
    const coat = kind === 'suit' ? '#1b1e27' : kind === 'blazer' ? '#1a2440' : kind === 'blue' ? '#9dbfe0' : kind === 'polo' ? '#1c2540' : '#17181b';
    // navy trousers with the suit and, to 1979, with the blazer or shirt; grey from 1980
    const slack = kind === 'suit' ? '#1b1e27' : year < 1980 ? '#1f2433' : '#585c63', cap = kind === 'black' ? '#141518' : '#171c2c';
    // the cap: "NL" from 1980 and a large red N from 1996 (Wikipedia, as in uniforms.ts); the MLB logo from 2001 is not drawn
    const capLetter = year >= 1980 && year < 1996 ? 'NL' : year >= 1996 && year < 2001 ? 'N' : '', capLetterColor = year >= 1996 ? '#c8202f' : '#eeece6', jacket = kind === 'suit' || kind === 'blazer';
    ump = { kind, tie: year < 1980 };
    s = {
      ...styleFor(year, 'CHN', false), key: `ump${kind}${slack}${capLetter}`, base: coat, pin: null, trim: cap, fabric: jacket ? 'flannel' : 'poly', vest: false, collar: false,
      sleeve: jacket ? 1 : 0.62, cuff: jacket ? 1 : 0, baggy: jacket ? 1.12 : 1.06, hem: 1, sock: 'solid', stripes: [], belt: 'leather', numbers: false, pants: { color: slack, pin: null, stripe: [] },
      capCrown: cap, capBill: cap, capLetter, capLetterColor, capSerif: false, capShape: year < 1930 ? 0 : 1, helmet: 'none', letter: '', chest: null,
    } as Style;
  }
  const g = gearFor(year, s.trim), who = isUmp ? person(year, seed + 0.5, year < 1973, 0.12, 0.35) : person(year, seed, false, darkShare(year, homeSide), role === 'coach' ? 0.45 : 0), r = (k: number) => rnd(seed, k);
  const coach = role === 'coach', catcher = role === 'catcher', bat = role === 'bat', coat = isUmp && s.cuff >= 1;
  const plump = isUmp ? 0.45 + r(51) * 0.5 : coach ? 0.35 + r(51) * 0.45 : catcher ? 0.3 + r(51) * 0.25 : r(51) * r(52) * 0.6, heavy = Math.round(plump * 4) / 4;
  const highSock = s.hem >= 1 && !isUmp && r(31) < 0.22;
  const longUnder = !isUmp && (s.vest || r(32) < (year < 1920 ? 0.3 : year < 1972 ? 0.55 : 0.4));
  const shoe = isUmp ? '#101113' : year >= 2012 && r(33) < 0.4 ? (r(34) < 0.5 ? '#e9e9e6' : s.trim) : '#141518';
  const helmet = bat && s.helmet !== 'none' || coach && g.coachHelmet || catcher && g.catcherHead !== 'cap', billLen = [0.2, 0.26, 0.3][s.capShape];
  // which glove: small and flat with the fingers apart, then a web, then a deep basket
  const split = year < 1925 ? 0.26 : year < 1946 ? 0.2 : year < 1962 ? 0.12 : 0.08, sleeve = s.sleeve <= 0 ? 0 : s.sleeve >= 0.99 ? 1 + s.cuff : s.sleeve;
  const leather = g.leathers[Math.floor(r(36) * g.leathers.length)], wood = g.bat.colors[Math.floor(r(37) * g.bat.colors.length)], hot = bat && g.battingGloves && r(38) < 0.8;
  const collar = s.collar || isUmp && !coat, neck = coat ? { open: 0.4, v: 1.15 } : s.front === 'pullover' ? { open: 0.29, v: 1.2 } : { open: 0.33, v: 1.3 };
  const high = year < 1925 ? 0.8 : year >= 2005 && r(53) < 0.3 ? 0.55 : 0.05, pick = r(29), head = who.dark ? (isUmp || coach || pick < 0.45 ? 'm4' : 'm3') : isUmp || coach ? (pick < 0.4 ? 'm1' : pick < 0.75 ? 'm2' : 'm6') : pick < 0.55 ? 'm0' : pick < 0.93 || year < 1995 ? 'm1' : 'm5';
  return {
    size: 1.05 * (isUmp || coach ? 0.95 + r(41) * 0.07 : 0.965 + r(41) * 0.085), lefty, role, seed,
    cut: { heavy, loose: Math.round((s.baggy - 1.02) * 35) / 100, sleeve, hem: highSock ? 0.2 : s.hem, collar, ...neck, shoe: high, piping: collar || !isUmp && s.year < 1920 ? 0 : coat ? 0.1 : s.front === 'pullover' ? 0.06 : 0.035, vest: s.vest, coat, cap: helmet ? null : s.capShape, capBack: catcher },
    gear: {
      heavy, ...neck, skin: who.tone, under: longUnder ? s.under : null, sleeve, belt: coat ? null : s.belt === 'elastic' ? s.trim : year < 1960 ? '#2a1f18' : '#16171a', shoe, high, tee: ump && coat ? (ump.kind === 'suit' ? '#e9e6dd' : '#b9cfe6') : isUmp || collar || year >= 1990 && r(61) < 0.4 ? null : year >= 1990 && r(67) < 0.3 ? '#e8e8e6' : s.under,
      hands: hot ? (r(39) < 0.5 ? '#ecebe6' : s.trim) : null, shut: bat ? [1, 1] : [0.55, 0.55],
      bill: helmet ? null : { color: s.capBill, len: role === 'plate' ? 0.14 : billLen, back: catcher },
      helmet: helmet ? { color: s.capCrown, flap: bat && s.helmet === 'flap' && (year >= 1986 || r(52) < 0.7) ? (lefty ? -1 : 1) : 0, shell: catcher && g.catcherHead === 'hockey', bill: catcher ? null : billLen } : null,
      glove: role === 'field' || catcher ? { size: catcher ? g.mitt : g.glove, color: leather, mitt: catcher, split, left: !lefty } : null,
      bat: bat ? { len: g.bat.len, handle: g.bat.handle, barrel: g.bat.barrel, color: wood, left: !lefty } : null, balloon: role === 'plate' && g.balloon,
    },
    art: { s, plainSock: highSock && s.sock === 'stirrup', ump, cap: { color: s.capCrown, letter: s.capLetter, letterColor: s.capLetterColor, serif: s.capSerif ?? s.serif, panels: s.capShape === 0 ? 8 : 6, edge: s.capLetterEdge ?? null } },
    artKey: s.key + (ump ? ump.tie : ''), rough: s.fabric === 'flannel' ? 1 : s.fabric === 'knit' ? 0.8 : 0.86, fold: s.fabric === 'flannel' ? 1.15 : s.fabric === 'knit' ? 0.85 : 1,
    number: s.numbers && !coat && role !== 'catcher' ? { n: Math.floor(r(35) * (year < 1950 ? 30 : 56)) + 1, color: s.numColor, edge: s.numEdge, serif: s.serif } : null, face: who.face, head,
    pads: catcher ? { chest: g.protector, legs: g.guards, long: year < 1960, gloss: g.guardGloss } : null, mask: catcher || role === 'plate',
    loose: { len: g.bat.len, handle: g.bat.handle, barrel: g.bat.barrel, color: wood },
  };
}

// ---- the figure ------------------------------------------------------------------------------
const BONES = Array.from({ length: BAT + 1 }, () => new THREE.Bone()), I4 = new THREE.Matrix4(), O = new THREE.Vector3(), QA = new THREE.Vector3(), QB = new THREE.Vector3();
/** A head for the moments before the real ones are in. */
const plainHead = () => { const g = loft([[-0.62, 0.17, 0.19, -0.02], [-0.36, 0.17, 0.2, 0.0], [-0.33, 0.2, 0.27, 0.04], [-0.1, 0.285, 0.34, 0.01], [0.12, 0.292, 0.34, 0], [0.3, 0.24, 0.28, -0.01], [0.39, 0.08, 0.1, -0.02]], { segs: 14, capTop: true }), n = g.getAttribute('position').count, i = new Uint8Array(n * 4), w = new Float32Array(n * 4); for (let k = 0; k < n; k++) { i[k * 4] = 4; w[k * 4] = 1; } g.applyMatrix4(headPlace()); g.setAttribute('skinIndex', new THREE.BufferAttribute(i, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); return g; };
let plain: THREE.BufferGeometry | null = null;
export class Figure {
  group = new THREE.Group(); motion: Motion; private skel: THREE.Skeleton; private lod = -1; private real = false;
  private cloth: THREE.SkinnedMesh; private gear: THREE.SkinnedMesh; private head: THREE.SkinnedMesh; private rest: [THREE.SkinnedMesh, (lod: number) => THREE.BufferGeometry][] = []; private own: (THREE.BufferGeometry | null)[] = [null, null];
  /** whether his bat is in his hands */ bat = true;
  constructor(public look: Look, lod: number) {
    const L = look, S = this.skel = new THREE.Skeleton(BONES, BONES.map(() => I4)); S.update = () => {}; S.computeBoneTexture();
    this.motion = new Motion(bodyRest(L.cut.heavy), L.size, rnd(L.seed, 61)); this.group.scale.setScalar(L.size); this.group.userData.fig = this;
    const mesh = (m: THREE.Material, cast = true) => {
      const x = new THREE.SkinnedMesh(new THREE.BufferGeometry(), m); x.bindMode = 'detached'; x.bind(S, I4); x.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 3, 0), 6.5); x.boundingBox = new THREE.Box3(new THREE.Vector3(-6, -1, -6), new THREE.Vector3(6, 9, 6)); x.castShadow = cast; x.receiveShadow = true; x.userData.feature = 'players'; x.raycast = () => {}; this.group.add(x); return x;
    };
    this.cloth = mesh(M(`uni${L.artKey}${L.art.plainSock}`, () => new THREE.MeshStandardMaterial({ map: PT.uniformTexture(L.artKey, L.art), normalMap: foldMap(), normalScale: new THREE.Vector2(L.fold, L.fold), roughness: L.rough, vertexColors: true, side: THREE.DoubleSide })));
    this.cloth.raycast = (r, out) => this.hit(r, out);
    this.gear = mesh(gearMat()); this.head = mesh(M('tone' + L.face.tone, () => new THREE.MeshStandardMaterial({ color: L.face.tone, roughness: 0.7 })));
    const n = L.number; if (n) this.rest.push([mesh(M(`num${n.n}${L.art.s.key}`, () => new THREE.MeshStandardMaterial({ map: PT.numberTexture(n.n, n.color, n.edge, n.serif), normalMap: foldMap(), normalScale: new THREE.Vector2(L.fold, L.fold), roughness: 1, transparent: true, alphaTest: 0.35, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })), false), l => numberGeo(L.cut, l)]);
    const p = L.pads; if (p) for (const part of ['chest', 'legs'] as const) { const c = part === 'chest' ? p.chest : p.legs, gloss = part === 'legs' && p.gloss; this.rest.push([mesh(M(`rib${c}${gloss}`, () => new THREE.MeshStandardMaterial({ map: PT.ribTexture(c), roughness: gloss ? 0.45 : 0.85, side: THREE.DoubleSide, vertexColors: true }))), l => padsGeo(L.cut, p.long, l, part)]); }
    if (L.mask) this.rest.push([mesh(M('mask', () => new THREE.MeshStandardMaterial({ map: PT.maskTexture(), roughness: 0.6, metalness: 0.3, alphaTest: 0.4, side: THREE.DoubleSide }))), () => maskGeo()]);
    this.detail(lod);
  }
  /** 0: near, every fold and finger; 1: from a distance. Takes the real head once it is in. Returns whether anything changed. */
  detail(lod: number): boolean {
    const L = this.look, real = bodiesReady(); if (lod < 0) lod = this.lod; if (lod === this.lod && real === this.real) return false;
    if (lod !== this.lod) { this.cloth.geometry = uniformGeo(L.cut, lod); this.gear.geometry = this.own[lod] ??= gearGeo(L.gear, lod); for (const [m, f] of this.rest) m.geometry = f(lod); this.group.userData.spare = this.own.filter(Boolean); }
    if (real) { const f = L.face; this.head.geometry = headGeo(L.head, f.long, lod, !!L.gear.tee); this.head.material = M(`real${L.head}${f.tone}${f.hair}${f.long}${f.facial}${f.v}`, () => new THREE.MeshStandardMaterial({ map: faceTexture(L.head, f), roughness: 0.6 })); delete this.head.userData.orig; }
    else this.head.geometry = plain ??= plainHead();
    this.lod = lod; this.real = real; return true;
  }
  /** Whether the number on his back is drawn: from the far side of the park it is a pixel or two, and a drawing for each man. */
  numbered(on: boolean) { if (this.look.number) this.rest[0][0].visible = on; }
  get level() { return this.lod; }
  /** Take the bones as the movement left them; `y`: the ground under him. */
  pose(x: number, y: number, z: number) {
    this.group.position.set(x, y, z); const B = this.skel.boneMatrices!; B.set(this.motion.M); if (!this.bat) B.fill(0, BAT * 16, BAT * 16 + 16); this.skel.boneTexture!.needsUpdate = true;
  }
  /** A point of the bat in his hands, by the share of its length from the knob, in the world. */
  onBat(k: number, y = 0): [number, number, number] {
    const l = !this.look.lefty, b = boneId(l ? 'handL' : 'handR'), j = this.motion.rest.j, p = palmOf(l), d = k * this.look.loose.len - 0.24; return this.motion.carry(b, [0, 1, 2].map(c => j[b * 3 + c] + p.grip[c] + p.across[c] * d) as [number, number, number], y);
  }
  /** A tap on him: anywhere within a foot of the line from his feet to his head. */
  private hit(r: THREE.Raycaster, out: THREE.Intersection[]) {
    const W = this.motion.W, k = this.look.size, up = QB.set(W[12] * k, W[13] * k + 0.4, W[14] * k), low = QA.set(W[0] * k, 0.3, W[2] * k), o = this.group.position; this.group.parent!.localToWorld(low.add(o)); this.group.parent!.localToWorld(up.add(o));
    const on = new THREE.Vector3(), d = Math.sqrt(r.ray.distanceSqToSegment(low, up, on, O)); if (d > 1) return; const distance = on.distanceTo(r.ray.origin); if (distance > r.near && distance < r.far) out.push({ distance, point: on.clone(), object: this.cloth });
  }
}
