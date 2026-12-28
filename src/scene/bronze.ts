// The bronze players round the park, on the bodies the men on the field have (playerFigure.ts), stood in the poses of the
// photographs and cast: cloth, skin, bat and glove in one metal, with the blue the club has had worked into the cap,
// sleeves and stockings. The faces are nobody's: no likeness is attempted.
//  Banks: 2008, by Lou Cella; waiting for the pitch, bat upright (research/img/p2/facade-old/2012_banks_statue_precast_
//   7582141962.jpg; all bronze in 2008_banks_statue_plaza_2419096156.jpg, blue by 2012; 2009-11 is held as bronze).
//  Williams: 2010; just off from the plate, the bat still in one hand (streetwalls/2010s_gate_d_billy_williams_221e86e0.jpg).
//  Santo: 2011; throwing on the run, off one foot (streetwalls/2011_sheffield_addison_santo_statue_beeb5f12.jpg).
//  Jenkins (2022) and Sandberg (2024): see the plaza in context.ts.
import * as THREE from 'three';
import { Figure, lookFor } from './playerFigure';
import { cutReady, foldMap, headPlace, LITE } from './playerCut';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { bodiesReady, faceTexture, hairAt, headGeo } from './playerBodies';
import { Pose, authored, boneId, clip, palmOf, sample } from './playerRig';
import type { AuthoredPose } from './playerPoses';
import { uniformTexture } from './playerTextures';
import { registerCache } from './cache';

export type Man = 'banks' | 'williams' | 'santo' | 'jenkins' | 'sandberg';
/** Set by the engine: draw again once a figure has come in. */
export const cast = { redraw: () => {} };
const D = Math.PI / 180, BRONZE = '#80654a', FLESH = '#6f543a', DARK = '#4a3828', BLUE = '#5b76a4';
const mats = registerCache(new Map<string, THREE.Material>());
const M = <T extends THREE.Material>(k: string, f: () => T) => { let m = mats.get(k) as T | undefined; if (!m) mats.set(k, m = f()); return m; };

interface Cast {
  /** the year whose uniform he wears */ year: number; seed: number; bat: boolean; lefty: boolean; /** which way he faces from the front of the plinth, radians toward its right */ turn: number;
  /** long undershirt sleeves */ under: boolean; belt: string; facial: 0 | 1 | 2 | 3; head: string; look: [number, number, number]; grip?: boolean;
  /** his own bronze and his own faded blue */ metal?: string; tint?: string; /** times life size (1.2 if not known), and his build, 0 to 1 */ size?: number; heavy?: number;
  pose: 'stance' | AuthoredPose; sleeve?: number;
}
/** Written for a right-hander facing +z, his left at +x (playerPoses.ts); a left-hander's is turned about. */
const MEN: Record<Man, Cast> = {
  // side on to the lettered face, his back partly to it: bent forward over the bat, which stands straight up past his face from hands held low
  // before the belt, knees nearly straight, feet close. His joints, hands, cap and bat were put on the photograph's own points through its
  // solved camera (2018_plaza-office-banks-statue_42488187655.jpg): most fall within 3 in., the near shoulder and elbow about 7 in. off
  banks: {
    year: 1958, seed: 14, bat: true, lefty: false, turn: -1.126, under: true, belt: DARK, facial: 0, head: 'm3', look: [9, 3.6, 12], grip: true, metal: '#a5896a', tint: '#5f6475', size: 1.25, heavy: 0.55,
    pose: {
      pel: [-0.255, 2.926, -0.036], pelRot: [13.4 * D, 0, 0], spine: [38.3 * D, 18.3 * D, 0], head: [-34 * D, 12.5 * D, 0],
      fL: [0.082, 0.327, 8 * D], fR: [-0.259, -0.165, -8 * D], kL: [0.08, 0, 1], kR: [-0.08, 0, 1],
      hL: [0.091, 3.37, 1.691], eL: [0.9, -0.55, -0.35], palmL: [-0.452, -0.015, 0.282], hR: [-0.009, 3.67, 1.691], eR: [-1, -0.5, -0.35], palmR: [1, 0, 0.1],
    },
  },
  williams: {
    year: 1972, seed: 26, bat: true, lefty: true, turn: 0.95, under: false, belt: BLUE, facial: 1, head: 'm3', look: [6, 6.6, 30], sleeve: 0.55,
    pose: {
      pel: [0, 2.72, 0.1], pelRot: [20 * D, 6 * D, 0], spine: [8 * D, 4 * D, 0], head: [-16 * D, 0, 0],
      fL: [0.12, 1.02, 4 * D], fR: [-0.18, -2.3, 0, 0.42], kL: [0.05, 0, 1], kR: [-0.1, -0.4, 1],
      hL: [0.62, 3.98, 1.0], eL: [0.7, -1, -0.5], palmL: [-1, 0, 0.15], hR: [-0.5, 3.86, 1.02], eR: [-0.8, -0.9, -0.5], palmR: [0.9, 0, -0.3],
    },
  },
  santo: {
    year: 1969, seed: 10, bat: false, lefty: false, turn: -0.9, under: false, belt: DARK, facial: 0, head: 'm1', look: [2, 5.0, 30], sleeve: 0.5,
    pose: {
      pel: [0, 3.02, 0], pelRot: [16 * D, -14 * D, -4 * D], spine: [-4 * D, -26 * D, 6 * D], head: [-4 * D, 30 * D, 0],
      fL: [0.5, -2.05, 10 * D, 0.62], fR: [-0.1, 0.32, -16 * D], kL: [0.25, -0.3, 1], kR: [-0.1, 0, 1],
      hL: [0.35, 4.35, 1.95], eL: [0.6, 0.5, -0.2], hR: [-0.62, 5.75, -0.5], eR: [-1, 0.25, -0.75], palmR: [0.3, 0.2, 1],
      glove: 'glove', gloveDir: [0.05, -1, 0.25], gloveFace: [-0.9, 0, -0.35],
    },
  },
  // the windup: hands together over the belt line, the left knee coming up (the club's description; no photograph on disk)
  jenkins: {
    year: 1971, seed: 31, bat: false, lefty: false, turn: 0, under: true, belt: DARK, facial: 0, head: 'm4', look: [30, 5.4, 4],
    pose: {
      pel: [-0.12, 3.02, -0.05], pelRot: [-4 * D, -12 * D, 0], spine: [4 * D, -6 * D, 0], head: [2 * D, 50 * D, 0],
      fL: [0.34, 0.62, -8 * D, 1.35], fR: [-0.2, 0, -10 * D], kL: [0.1, 0.4, 1], kR: [-0.05, 0, 1],
      hL: [0.1, 3.85, 1.1], eL: [0.9, -0.6, 0], hR: [0.06, 3.95, 0.9], eR: [-0.9, -0.6, 0], palmR: [0.6, 0, 0.5], glove: 'glove', gloveDir: [-0.2, 0.95, 0.2], gloveFace: [-0.6, 0, -0.75],
    },
  },
  sandberg: { year: 1984, seed: 23, bat: false, lefty: false, turn: 0, under: false, belt: BLUE, facial: 0, head: 'm0', look: [0, 4.6, 40], sleeve: 0.55,
    // "a familiar defensive crouch" (AP, June 24, 2024), up on the balls of his feet (research/img/p2/facade-new/2024_west-north-end-
    // sandberg_54288845405.jpg); the flip-down glasses are not drawn
    pose: {
      pel: [0, 2.76, -0.22], pelRot: [18 * D, 0, 0], spine: [8 * D, 10 * D, 0], head: [-16 * D, 14 * D, 0],
      fL: [1.0, 0.2, 26 * D, 0.06], fR: [-0.78, -0.1, -20 * D, 0.06], kL: [0.3, 0, 1], kR: [-0.3, 0, 1],
      hL: [0.92, 3.3, 1.2], eL: [1, -0.7, -0.3], hR: [-0.2, 3.1, 1.35], eR: [-1, -0.3, -0.3], palmR: [0.5, 0.5, 0.4], glove: 'glove', gloveDir: [0.25, 0.55, 0.8], gloveFace: [-0.6, 0, 0.8],
    },
  },
};

/** The figure, standing on y = 0 and facing +z but for its turn. `blue`: the cap, sleeves and stockings coloured. */
function figure(who: Man, blue: boolean): THREE.Group {
  const c = MEN[who], L = lookFor(c.year, 'CHN', true, c.seed, c.bat ? 'bat' : 'field', c.lefty), metal = c.metal ?? BRONZE, cap = blue ? c.tint ?? BLUE : metal, key = `bronze${who}${blue}`;
  const s = { ...L.art.s, key, base: metal, pin: null, trim: cap, accent: null, letter: '', chest: who === 'santo' ? L.art.s.chest : null, numbers: false, pants: { color: metal, pin: null, stripe: [] as string[] }, sock: 'solid' as const, stripes: [] as string[], under: cap, capCrown: cap, capBill: cap, capLetter: 'C', capLetterColor: blue ? '#a8442f' : DARK, capLetterEdge: null };
  L.art = { s, plainSock: true, cap: { ...L.art.cap, color: cap, letter: 'C', letterColor: s.capLetterColor, edge: null } }; L.artKey = key;
  L.cut = { ...L.cut, hem: 0.34, cap: 1, capBack: false, sleeve: c.sleeve ?? L.cut.sleeve }; L.size = c.size ?? 1.2;
  if (c.heavy) { L.cut.heavy = c.heavy; L.gear = { ...L.gear, heavy: c.heavy }; }
  L.gear = { ...L.gear, skin: FLESH, sleeve: L.cut.sleeve, under: c.under ? cap : null, belt: blue || c.belt === DARK ? c.belt : DARK, shoe: DARK, high: 0.05, tee: c.under ? cap : null, hands: null, shut: c.bat ? [1, 1] : [0.55, 0.6], bill: { color: cap, len: 0.26, back: false }, helmet: null, glove: L.gear.glove ? { ...L.gear.glove, color: DARK } : null, bat: L.gear.bat ? { ...L.gear.bat, color: FLESH } : null };
  L.number = null; L.pads = null; L.mask = false; L.head = c.head; L.face = { tone: FLESH, hair: '#33261b', long: false, facial: c.facial, v: 1 };
  const f = new Figure(L, LITE ? 1 : 0), a = c.pose === 'stance' ? null : authored(c.pose, f.motion.rest);
  const w = { key: 's', ease: 0, pose: (o: Pose) => { if (a) o.copy(a); else sample(clip('stance'), 0.4, o, true); }, x: 0, z: 0, face: c.turn, lefty: c.lefty, feet: 'move' as const, alive: 0, look: turned(c.look, c.turn), lookBy: 0.05, grip: c.grip };
  for (let i = 0; i <= 12; i++) f.motion.step(w, i * 0.05);
  f.pose(0, 0, 0);
  // cast: metal all through, duller in the cloth, polished where hands and weather reach
  const [cloth, gear, head] = f.group.children as THREE.SkinnedMesh[];
  cloth.material = M(key, () => new THREE.MeshStandardMaterial({ map: uniformTexture(key, L.art), normalMap: foldMap(), normalScale: new THREE.Vector2(1.7, 1.7), roughness: 0.46, metalness: 0.55, vertexColors: true, side: THREE.DoubleSide }));
  gear.material = M('bronzeGear', bronzeGear);
  head.material = M('bronzeFace' + who, () => new THREE.MeshStandardMaterial({ map: faceTexture(c.head, L.face), roughness: 0.36, metalness: 0.6 }));
  f.group.traverse(o => { o.userData.feature = 'statues'; });
  return f.group;
}
/** Harry Caray's statue above its plinth (`y0`: the plinth's top): a heavy man of about a size and a quarter in a zip jacket, leaning
 *  out over the crowd, the microphone thrust forward in his right hand and the left flung wide, up to the thighs in a rough mass of
 *  fans' faces (2005 photograph research/img/exterior/2005_harry_caray_statue.jpg; 2010 research/img/p2/scoreboard/2010_caray_statue_
 *  at_gate.jpg, where the jacket is tinged blue). */
function announcer(y0: number): THREE.Group {
  const out = new THREE.Group(), L = lookFor(1958, 'CHN', true, 5, 'field', false), key = 'bronzeCaray', coat = '#5c666c', zip = lookFor(1938, 'CHN', true, 5, 'field', false).art.s;
  const s = { ...zip, key, base: coat, pin: null, trim: coat, accent: null, front: 'zip' as const, collar: true, vest: false, sleeve: 1, cuff: 1, letter: 'C', letterColor: '#8d5140', letterEdge: null, chest: null, numbers: false, pants: { color: BRONZE, pin: null, stripe: [] as string[] }, sock: 'solid' as const, stripes: [] as string[], hem: 1 };
  L.art = { s, plainSock: false, cap: { ...L.art.cap, color: DARK, letter: '' } }; L.artKey = key; L.size = 1.27;
  L.cut = { ...L.cut, heavy: 1, loose: 0.16, sleeve: 2, hem: 1, vest: false, coat: false, collar: true, cap: null };
  L.gear = { ...L.gear, heavy: 1, skin: FLESH, sleeve: 2, under: null, belt: null, shoe: DARK, tee: null, hands: null, shut: [0.15, 1], bill: null, helmet: null, glove: null, bat: null };
  L.number = null; L.pads = null; L.mask = false; L.head = 'm6'; L.face = { tone: FLESH, hair: '#9a8a78', long: false, facial: 0, v: 2 };
  const f = new Figure(L, LITE ? 1 : 0), a = authored({
    pel: [0, 3.05, 0], pelRot: [6 * D, 0, 0], spine: [13 * D, -6 * D, 0], head: [-8 * D, 4 * D, 0], fL: [0.46, 0.05, 10 * D], fR: [-0.46, -0.05, -10 * D],
    hR: [-0.38, 4.35, 2.05], eR: [-1, -0.25, 0], palmR: [0, -1, 0.15], hL: [1.75, 4.35, 1.25], eL: [0.4, -1, -0.5], palmL: [0.1, 0.85, 0.5],
  }, f.motion.rest);
  for (let i = 0; i <= 12; i++) f.motion.step({ key: 's', ease: 0, pose: (o: Pose) => { o.copy(a); }, x: 0, z: 0, face: 0, lefty: false, feet: 'move', alive: 0, look: [1, 5.0, 30], lookBy: 0.05 }, i * 0.05);
  f.pose(0, 0, 0); const [cloth, gear, head] = f.group.children as THREE.SkinnedMesh[];
  cloth.material = M(key, () => new THREE.MeshStandardMaterial({ map: uniformTexture(key, L.art), normalMap: foldMap(), normalScale: new THREE.Vector2(1.5, 1.5), roughness: 0.44, metalness: 0.5, vertexColors: true, side: THREE.DoubleSide }));
  gear.material = M('bronzeGear', bronzeGear); head.material = M(key + 'Face', () => new THREE.MeshStandardMaterial({ map: faceTexture('m6', L.face), roughness: 0.36, metalness: 0.6 }));
  const size = L.size, feet = y0 - 0.75; f.group.position.y = feet; out.add(f.group);
  const metal = M('bronzeC', () => new THREE.MeshStandardMaterial({ color: 0x6d573f, roughness: 0.42, metalness: 0.55, side: THREE.DoubleSide })), dark = M('bronzeDark', () => new THREE.MeshStandardMaterial({ color: 0x1e1915, roughness: 0.35, metalness: 0.4 }));
  const add = (g: THREE.BufferGeometry[], m: THREE.Material) => { const x = new THREE.Mesh(mergeGeometries(g.map(q => { const n = q.index ? q.toNonIndexed() : q; for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal') n.deleteAttribute(k); return n; }))!, m); x.castShadow = x.receiveShadow = true; out.add(x); };
  { const back = headPlace().invert(), g = head.geometry.clone(); g.applyMatrix4(back); coiffed(g, false, 0.075, 3); g.applyMatrix4(headPlace()); head.geometry = g; }
  // the glasses, on the head's own bone
  const bone = (b: string) => new THREE.Matrix4().makeTranslation(0, feet, 0).multiply(new THREE.Matrix4().makeScale(size, size, size)).multiply(new THREE.Matrix4().fromArray(f.motion.M, boneId(b) * 16));
  const specs: THREE.BufferGeometry[] = [], onHead = bone('head').multiply(headPlace());
  for (const sx of [-1, 1]) {
    const r = new THREE.TorusGeometry(0.1, 0.024, 7, 28), a = r.attributes.position as THREE.BufferAttribute; // heavy frames, squared off (2005_harry_caray_statue.jpg)
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), k = Math.hypot(x, y) / Math.pow(x ** 4 + y ** 4, 0.25); a.setXY(i, x * k * 0.99, y * k * 0.76); } r.computeVertexNormals(); r.rotateY(sx * 0.14); r.translate(sx * 0.13, 0.03, 0.355); specs.push(r);
    const arm = new THREE.BoxGeometry(0.022, 0.045, 0.36); arm.rotateY(sx * -0.1); arm.translate(sx * 0.268, 0.045, 0.17); specs.push(arm);
  }
  const br = new THREE.BoxGeometry(0.07, 0.028, 0.03); br.translate(0, 0.055, 0.365); specs.push(br); for (const g of specs) g.applyMatrix4(onHead);
  // the microphone: a rod through the fist, a cube on its neck and a big foam ball
  const p = palmOf(false), j = f.motion.rest.j, h = boneId('handR'), v = (q: number[]) => new THREE.Vector3(q[0], q[1], q[2]), hand = bone('handR').multiply(new THREE.Matrix4().makeBasis(v(p.across).cross(v(p.palm)).normalize(), v(p.across), v(p.palm)).setPosition(j[h * 3] + p.grip[0], j[h * 3 + 1] + p.grip[1], j[h * 3 + 2] + p.grip[2]));
  const rod = new THREE.CylinderGeometry(0.05, 0.035, 1.05, 10); rod.translate(0, 0.12, 0); const cube = new THREE.BoxGeometry(0.2, 0.2, 0.2); cube.translate(0, 0.58, 0); const foam = new THREE.CapsuleGeometry(0.125, 0.2, 6, 14); foam.translate(0, 0.86, 0);
  for (const g of [rod, cube, foam]) g.applyMatrix4(hand); add([...specs, rod, foam, cube], dark);
  // the crowd: faces pushing out of rough metal, drawn up in streaks round his legs and higher on his left
  const mass: THREE.BufferGeometry[] = [], lump = new THREE.SphereGeometry(1, 150, 44), at = lump.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i), y = Math.max(-0.05, at.getY(i)), z = at.getZ(i), q = Math.atan2(x, z), u = Math.min(1, Math.max(0, y)), ridge = 1 - Math.abs(Math.sin(q * 17 + 2.2 * Math.sin(u * 6 + q * 3))), fine = 1 - Math.abs(Math.sin(q * 41 + 4 * Math.sin(u * 4 + q * 5)));
    const k = 0.93 + 0.13 * ridge + 0.05 * fine + 0.05 * Math.sin(q * 5 + 1) * Math.cos(u * 9), r = Math.pow(1 - u * u, 0.22) / Math.max(0.05, Math.sqrt(1 - u * u)); // steep-sided
    at.setXYZ(i, x * k * r * 1.16, u * (1.62 + 0.5 * x + 0.3 * ridge), z * k * r * 0.96);
  }
  lump.computeVertexNormals(); lump.translate(0, y0 - 0.02, 0.05); mass.push(lump);
  const back = headPlace().invert(), heads = ['m1', 'f0', 'm0', 'm5', 'f4', 'm2', 'm3', 'f1', 'm4', 'f3'];
  ([[-1.02, 0.95, 0.5, -0.95, 0.9], [-0.52, 1.3, 0.8, -0.35, 1], [0.04, 0.88, 1.0, 0.05, 0.95], [0.52, 1.32, 0.82, 0.35, 1], [0.95, 2.0, 0.34, 0.6, 1.1], [-0.42, 0.42, 1.04, -0.25, 0.8], [0.66, 0.5, 0.96, 0.55, 0.85], [1.14, 1.12, 0.1, 1.3, 0.95], [-1.14, 0.45, 0.02, -1.5, 0.85], [0.1, 1.2, -0.94, 3.1, 1]] as const).forEach(([x, y, z, turn, k], i) => {
    const g = headGeo(heads[i], false, LITE ? 1 : 0).clone(), f = heads[i][0] === 'f'; for (const a of ['skinIndex', 'skinWeight', 'uv']) g.deleteAttribute(a); g.applyMatrix4(back); coiffed(g, f, f ? 0.1 : 0.055, i);
    g.applyMatrix4(new THREE.Matrix4().makeTranslation(x, y0 + y, z).multiply(new THREE.Matrix4().makeRotationY(turn)).multiply(new THREE.Matrix4().makeRotationX(-0.24)).multiply(new THREE.Matrix4().makeRotationZ((i % 3 - 1) * 0.14)).multiply(new THREE.Matrix4().makeScale(k, k, k))); mass.push(g);
  });
  // a little grandstand either side: two decks and a roof on posts, the lower rows running out toward the front
  const box = (x: number, y: number, z: number, w: number, hh: number, d: number, tilt = 0) => { const g = new THREE.BoxGeometry(w, hh, d); if (tilt) g.rotateZ(tilt); g.translate(x, y0 + y, z); mass.push(g); };
  for (const sx of [-1, 1]) {
    box(sx * 1.92, 0.5, -0.1, 0.12, 1.0, 1.75); for (let r = 0; r < 5; r++) { box(sx * (1.3 + r * 0.13), 0.06 + r * 0.05, 0, 0.14, 0.12 + r * 0.1, 2.0); box(sx * (1.42 + r * 0.11), 0.62 + r * 0.045, -0.1, 0.12, 0.06, 1.75); }
    box(sx * 1.38, 0.62, -0.1, 0.05, 0.14, 1.75); box(sx * 1.66, 1.03, -0.1, 0.78, 0.05, 1.85, sx * -0.12);
    for (let r = 0; r < 6; r++) { const z = -0.9 + r * 0.32; box(sx * 1.4, 0.32, z, 0.035, 0.62, 0.035); box(sx * 1.5, 0.82, z, 0.035, 0.4, 0.035); }
  }
  add(mass, metal); out.traverse(o => { o.userData.feature = 'statues'; }); return out;
}
/** Hair modelled onto a bare head (about its own middle), as a sculptor would: standing off the skull in combed locks. */
function coiffed(g: THREE.BufferGeometry, long: boolean, thick: number, seed: number) {
  const p = g.attributes.position as THREE.BufferAttribute, sum = new Map<string, THREE.Vector3>(), key = (i: number) => p.getX(i).toFixed(3) + p.getY(i).toFixed(3) + p.getZ(i).toFixed(3), at = Array.from({ length: p.count }, (_, i) => key(i));
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), h = Math.max(hairAt(x, y, z, long, 0.5), 0); if (h < 0.01) continue;
    const l = Math.hypot(x, y * 0.9, z) || 1, lock = 1 - Math.abs(Math.sin((x * 1.4 + z * 0.5) * 26 + seed + 2 * Math.sin(y * 9 + z * 7))), d = h * thick * (0.88 + 0.22 * lock); p.setXYZ(i, x + x / l * d, y + Math.max(0, y) / l * d * 1.1, z + z / l * d);
  }
  // shaded across the picture's seams as one skin
  const I = g.index!, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = g.attributes.normal as THREE.BufferAttribute;
  for (let t = 0; t < I.count; t += 3) { const q = [I.getX(t), I.getX(t + 1), I.getX(t + 2)]; a.fromBufferAttribute(p, q[0]); b.fromBufferAttribute(p, q[1]).sub(a); c.fromBufferAttribute(p, q[2]).sub(a); b.cross(c); for (const i of q) { const s = sum.get(at[i]); if (s) s.add(b); else sum.set(at[i], b.clone()); } }
  for (let i = 0; i < p.count; i++) { const s = sum.get(at[i]); if (s && s.lengthSq() > 0) { a.copy(s).normalize(); n.setXYZ(i, a.x, a.y, a.z); } }
}
const bronzeGear = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.36, metalness: 0.6 });
const turned = (v: [number, number, number], a: number): [number, number, number] => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], v[2] * Math.cos(a) - v[0] * Math.sin(a)];

/** Stands a figure on a plinth `h` feet high as soon as the plinth is in view and the bodies are in (humans.ts and playerCut.ts load
 *  after the first picture). `plinth` must be a mesh of `g`. */
export function castPlayer(g: THREE.Group, plinth: THREE.Mesh, h: number, who: Man | 'caray', blue: boolean) {
  // seen whenever any of the statue is, not only its plinth
  plinth.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 4, 0), 12);
  let asked = false;
  plinth.onBeforeRender = () => {
    if (asked || !cutReady() || !bodiesReady()) return; asked = true;
    setTimeout(() => { if (!g.parent) return; const f = who === 'caray' ? announcer(h) : figure(who, blue); if (who !== 'caray') f.position.y = h + 0.12; g.add(f); g.updateMatrixWorld(true); plinth.onBeforeRender = () => {}; cast.redraw(); }, 0);
  };
}
