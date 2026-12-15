import * as THREE from 'three';
import { V, hash } from './geom';
import * as T from './textures';
import { TEAM_COLOR } from '../data/history';

export interface Kit { jersey: THREE.Material; pants: THREE.Material; socks: THREE.Material; sleeve: THREE.Material; cap: THREE.Material; skin: THREE.Material; baggy: number; knickers: boolean; helmet: boolean }
type Pose = { lean?: number; twist?: number; hipL?: [number, number]; hipR?: [number, number]; kneeL?: number; kneeR?: number; shL?: [number, number]; shR?: [number, number]; elL?: number; elR?: number; head?: number; bat?: boolean; glove?: 'L' | 'none' | 'mitt'; gear?: 'catcher' | 'umpire' };

const D = Math.PI / 180;
const POSES: Record<string, Pose> = {
  ready: { lean: 28 * D, hipL: [-48 * D, -12 * D], hipR: [-48 * D, 12 * D], kneeL: 55 * D, kneeR: 55 * D, shL: [-38 * D, -10 * D], shR: [-38 * D, 10 * D], elL: -30 * D, elR: -30 * D, glove: 'L' },
  outfield: { lean: 14 * D, hipL: [-22 * D, -10 * D], hipR: [-22 * D, 10 * D], kneeL: 26 * D, kneeR: 26 * D, shL: [-10 * D, -8 * D], shR: [-10 * D, 8 * D], elL: -55 * D, elR: -50 * D, glove: 'L' },
  pitcher: { lean: 4 * D, twist: -70 * D, hipL: [-4 * D, -6 * D], hipR: [-4 * D, 6 * D], kneeL: 6 * D, kneeR: 6 * D, shL: [-48 * D, 22 * D], shR: [-48 * D, -22 * D], elL: -105 * D, elR: -105 * D, glove: 'L', head: 62 * D },
  catcher: { lean: 22 * D, hipL: [-112 * D, -26 * D], hipR: [-112 * D, 26 * D], kneeL: 138 * D, kneeR: 138 * D, shL: [-78 * D, 4 * D], shR: [-10 * D, 14 * D], elL: -22 * D, elR: -95 * D, glove: 'mitt', gear: 'catcher' },
  umpire: { lean: 36 * D, hipL: [-58 * D, -14 * D], hipR: [-58 * D, 14 * D], kneeL: 62 * D, kneeR: 62 * D, shL: [-30 * D, -6 * D], shR: [-30 * D, 6 * D], elL: -60 * D, elR: -60 * D, glove: 'none', gear: 'umpire' },
  batter: { lean: 12 * D, twist: 78 * D, hipL: [-26 * D, -16 * D], hipR: [-26 * D, 16 * D], kneeL: 34 * D, kneeR: 34 * D, shL: [-78 * D, 34 * D], shR: [-96 * D, 2 * D], elL: -112 * D, elR: -118 * D, glove: 'none', bat: true, head: -70 * D },
  stand: { lean: 2 * D, hipL: [-2 * D, -5 * D], hipR: [-2 * D, 5 * D], kneeL: 3 * D, kneeR: 3 * D, shL: [4 * D, -7 * D], shR: [4 * D, 7 * D], elL: -12 * D, elR: -12 * D, glove: 'none' },
  umpStand: { lean: 5 * D, hipL: [-3 * D, -8 * D], hipR: [-3 * D, 8 * D], kneeL: 5 * D, kneeR: 5 * D, shL: [10 * D, -22 * D], shR: [10 * D, 22 * D], elL: -70 * D, elR: -70 * D, glove: 'none', gear: 'umpire' },
  hands: { lean: 6 * D, hipL: [-4 * D, -8 * D], hipR: [-4 * D, 8 * D], kneeL: 6 * D, kneeR: 6 * D, shL: [10 * D, -24 * D], shR: [10 * D, 24 * D], elL: -70 * D, elR: -70 * D, glove: 'none' },
};

const geoCache = new Map<string, THREE.BufferGeometry>();
const capsule = (r: number, len: number) => { const k = `c${r}|${len}`; if (!geoCache.has(k)) { const g = new THREE.CapsuleGeometry(r, len, 4, 10); g.translate(0, -len / 2, 0); geoCache.set(k, g); } return geoCache.get(k)!; };
const sphere = (r: number) => { const k = `s${r}`; if (!geoCache.has(k)) geoCache.set(k, new THREE.SphereGeometry(r, 14, 10)); return geoCache.get(k)!; };

const leather = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.8 });
const black = new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.7 });
const wood = new THREE.MeshStandardMaterial({ color: 0xc9a56a, roughness: 0.6 });
const navy = new THREE.MeshStandardMaterial({ color: 0x1a2233, roughness: 0.9 });

/** A posed figure about six feet tall, standing on y = 0 and facing +z. */
export function figure(kit: Kit, poseName: string, seed = 1): THREE.Group {
  const p = POSES[poseName] ?? POSES.stand;
  const root = new THREE.Group();
  const b = kit.baggy, scale = 0.96 + hash(seed) * 0.09;
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material) => { const x = new THREE.Mesh(g, m); x.castShadow = true; return x; };
  const ump = p.gear === 'umpire';
  const jersey = ump ? navy : kit.jersey, pants = ump ? (kit.helmet ? new THREE.MeshStandardMaterial({ color: 0x55595e }) : navy) : kit.pants;

  const pelvis = new THREE.Group(); root.add(pelvis);
  const hips = mesh(capsule(0.36 * b, 0.34), pants); hips.rotation.z = Math.PI / 2; hips.position.set(0.17, 0, 0); pelvis.add(hips);
  const torso = new THREE.Group(); torso.rotation.set(p.lean ?? 0, 0, 0); pelvis.add(torso);
  const belly = mesh(capsule(0.43 * b, 0.55), jersey); belly.position.y = 0.95; belly.scale.set(1.12, 1, 0.82); torso.add(belly);
  const chest = mesh(capsule(0.47 * b, 0.35), jersey); chest.position.y = 1.55; chest.scale.set(1.28, 1, 0.84); torso.add(chest);
  const belt = mesh(new THREE.CylinderGeometry(0.47 * b, 0.47 * b, 0.12, 12), black); belt.position.y = 0.22; belt.scale.set(1.1, 1, 0.84); torso.add(belt);
  const neck = mesh(capsule(0.14, 0.16), kit.skin); neck.position.y = 1.86; torso.add(neck);
  const head = new THREE.Group(); head.position.y = 2.2; head.rotation.y = p.head ?? 0; torso.add(head);
  head.add(mesh(sphere(0.36), kit.skin));
  const capM = ump ? navy : kit.cap;
  const crown = mesh(new THREE.SphereGeometry(kit.helmet && p.bat ? 0.41 : 0.385, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.52), capM); crown.position.y = 0.04; head.add(crown);
  const brim = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.035, 14, 1, false, -Math.PI / 2, Math.PI), capM); brim.position.set(0, 0.08, 0.3); brim.scale.set(1, 1, 1.15); head.add(brim);
  if (p.gear === 'catcher') { const mask = mesh(new THREE.SphereGeometry(0.3, 10, 8, 0, Math.PI), black); mask.position.set(0, -0.04, 0.2); mask.scale.set(0.95, 1.1, 0.6); head.add(mask); const cp = mesh(new THREE.BoxGeometry(1.05, 1.25, 0.22), navy); cp.position.set(0, 1.2, 0.36); torso.add(cp); }
  if (ump && poseName === 'umpire') { const cp = mesh(new THREE.BoxGeometry(1.0, 1.1, 0.2), navy); cp.position.set(0, 1.25, 0.34); torso.add(cp); }

  const arm = (side: 1 | -1, sh: [number, number], el: number, glove: boolean, mitt: boolean) => {
    const s = new THREE.Group(); s.position.set(0.66 * side * b, 1.72, 0); s.rotation.set(sh[0], 0, sh[1]); torso.add(s);
    s.add(mesh(capsule(0.155 * b, 0.42), jersey));
    const lower = mesh(capsule(0.135, 0.38), kit.sleeve); lower.position.y = -0.52; s.add(lower);
    const e = new THREE.Group(); e.position.y = -0.98; e.rotation.x = el; s.add(e);
    e.add(mesh(capsule(0.12, 0.72), ump ? navy : kit.skin));
    const hand = mesh(sphere(glove ? (mitt ? 0.32 : 0.26) : 0.13), glove ? leather : kit.skin); hand.position.y = -1.0; if (glove) hand.scale.set(1, 1.15, 0.55); e.add(hand);
    return e;
  };
  arm(-1, p.shL ?? [0, 0], p.elL ?? 0, p.glove === 'L' || p.glove === 'mitt', p.glove === 'mitt');
  const rHand = arm(1, p.shR ?? [0, 0], p.elR ?? 0, false, false);
  if (p.bat) { const bat = mesh(new THREE.CylinderGeometry(0.11, 0.055, 2.8, 8), wood); bat.position.set(0, -0.9, 0.2); bat.rotation.x = -2.1; bat.translateY(1.3); rHand.add(bat); }
  torso.rotation.y = p.twist ?? 0;

  const feet: THREE.Object3D[] = [];
  const leg = (side: 1 | -1, hip: [number, number], knee: number) => {
    const h = new THREE.Group(); h.position.set(0.3 * side * b, -0.05, 0); h.rotation.set(hip[0], 0, hip[1]); pelvis.add(h);
    h.add(mesh(capsule(0.25 * b, 1.0), pants));
    const k = new THREE.Group(); k.position.y = -1.45; k.rotation.x = knee; h.add(k);
    if (kit.knickers && !ump) { const cuff = mesh(capsule(0.22 * b, 0.25), pants); k.add(cuff); const sock = mesh(capsule(0.15, 0.85), kit.socks); sock.position.y = -0.42; k.add(sock); }
    else k.add(mesh(capsule(0.17 * (ump ? 1 : b * 0.92), 1.15), pants));
    const foot = mesh(new THREE.BoxGeometry(0.3, 0.2, 0.78), black); foot.position.set(0, -1.52, 0.2); k.add(foot); feet.push(foot);
  };
  leg(-1, p.hipL ?? [0, 0], p.kneeL ?? 0); leg(1, p.hipR ?? [0, 0], p.kneeR ?? 0);

  // drop the figure so its lowest foot rests on the ground
  root.updateMatrixWorld(true);
  let low = Infinity; const tmp = new THREE.Vector3();
  for (const f of feet) { f.getWorldPosition(tmp); low = Math.min(low, tmp.y - 0.1); }
  pelvis.position.y = -low;
  root.scale.setScalar(scale);
  return root;
}

export function kitFor(year: number, team: string, homeSide: boolean, seed = 1): Kit {
  const flannel = year < 1972;
  const accent = homeSide ? (year < 1941 ? '#1d2f6b' : '#0e3386') : (TEAM_COLOR[team] ?? '#1c2a4a');
  const cloth = (c: THREE.ColorRepresentation, map?: THREE.Texture) => new THREE.MeshStandardMaterial(map ? { color: c, map, roughness: 1 } : { color: c, roughness: 1 });
  let jersey: THREE.Material;
  if (homeSide) {
    const pin = year >= 1957 ? T.pinstripeTexture('#f4f2ea', '#3a55a0') : null; if (pin) pin.repeat.set(5, 2);
    jersey = pin ? cloth(0xffffff, pin) : cloth(flannel ? 0xefe9da : 0xf6f5f0);
  } else jersey = cloth(flannel ? 0x9b9a94 : 0xa9abad);
  // skin tones: the major leagues were segregated until 1947, so earlier scenes do not vary
  const tones = [0xe0b394, 0xd3a07f, 0xc68e6a, 0x9c6a48, 0x7a4f36, 0x5e3b28];
  const tone = year < 1947 ? tones[Math.floor(hash(seed * 3.3) * 2)] : tones[Math.floor(hash(seed * 3.3) * tones.length)];
  return {
    jersey, pants: jersey, socks: cloth(accent), sleeve: cloth(year < 1960 ? accent : homeSide ? accent : accent), cap: cloth(accent),
    skin: new THREE.MeshStandardMaterial({ color: tone, roughness: 0.8 }), baggy: flannel ? 1.16 : 1.0, knickers: year < 1995, helmet: year >= 1956,
  };
}

export interface Lineup { home: string; vis: string; hlu: [string, number][]; vlu: [string, number][]; date: string }
const POS_NAME = ['', 'Pitcher', 'Catcher', 'First base', 'Second base', 'Shortstop', 'Third base', 'Left field', 'Center field', 'Right field'];
/** Where each fielder stands: [u, v, pose]. Index = scoring position number. */
const SPOTS: Record<number, [number, number, string]> = {
  1: [41.4, 41.4, 'pitcher'], 2: [-3.6, -3.6, 'catcher'], 3: [86, 17, 'ready'], 4: [118, 70, 'ready'], 5: [70, 118, 'ready'], 6: [17, 86, 'ready'],
  7: [95, 262, 'outfield'], 8: [222, 222, 'outfield'], 9: [262, 95, 'outfield'],
};

export function buildPlayers(year: number, lu: Lineup | null): THREE.Group {
  const g = new THREE.Group(); g.name = 'players';
  const homeTeam = lu?.home ?? 'CHN', visTeam = lu?.vis ?? 'PIT';
  let n = 0;
  const place = (u: number, v: number, pose: string, homeSide: boolean, faceU: number, faceV: number, who: string, role: string, y = 0) => {
    n++;
    const f = figure(kitFor(year, homeSide ? homeTeam : visTeam, homeSide, n + year), pose, n + year);
    f.position.copy(V(u, v, y)); f.rotation.y = Math.atan2(faceU - u, -(faceV - v));
    f.userData.player = { who, role, team: homeSide ? homeTeam : visTeam };
    f.traverse(m => { m.userData.feature = 'players'; });
    g.add(f); return f;
  };
  // defense: the home side, at its starting positions
  for (let pos = 1; pos <= 9; pos++) {
    const [u, v, pose] = SPOTS[pos];
    const who = lu?.hlu.find(x => x[1] === pos)?.[0] ?? '';
    place(u, v, pose, true, pos === 2 ? 60 : 0, pos === 2 ? 60 : 0, who, POS_NAME[pos], pos === 1 ? 0.75 : 0);
  }
  // offense: visiting leadoff man at the plate, next man on deck, coaches in their boxes
  place(-2.2, 3.4, 'batter', false, 1.2, 1.2, lu?.vlu[0]?.[0] ?? '', 'Batting, leading off');
  place(37, -22, 'stand', false, 0, 0, lu?.vlu[1]?.[0] ?? '', 'On deck');
  place(85, -19, 'hands', false, 0, 0, '', 'First-base coach');
  place(-19, 85, 'hands', false, 0, 0, '', 'Third-base coach');
  // umpires: one behind the plate; pre-1950s crews were often three, modern crews four
  place(-7.6, -7.6, 'umpire', true, 60, 60, '', 'Home-plate umpire');
  place(98, -6, 'umpStand', true, 0, 0, '', 'First-base umpire').userData.ump = true;
  place(-6, 98, 'umpStand', true, 0, 0, '', 'Third-base umpire').userData.ump = true;
  if (year >= 1952) place(98, 108, 'umpStand', true, 0, 0, '', 'Second-base umpire').userData.ump = true;
  return g;
}
