import * as THREE from 'three';
import { V, hash } from './geom';
import { Style, GearEra, styleFor, gearFor } from './uniforms';
import * as PT from './playerTextures';
import { ActorState, Frame, Game, PlaysFile } from './plays';
import { registerCache } from './cache';
import { bodiesReady, faceTexture, handGeo, headGeo } from './playerBodies';
import { onHumans } from './humans';

// ---------------------------------------------------------------------------------------------
// People on the field. Each figure is a six-foot body posed by a small inverse-kinematics rig
// (feet are planted first, then knees and elbows are solved), dressed for the season by
// `uniforms.ts`, and baked into a handful of merged meshes so twenty of them stay cheap to draw.
// A figure stands on y = 0 and faces +z; its left side is +x.
// ---------------------------------------------------------------------------------------------

/** Per-figure dressing that does not fit the original kit fields. */
export interface KitExtra {
  fabric: THREE.Material; under: THREE.Material | null; belt: THREE.Material; bill: THREE.Material; helmet: THREE.Material;
  /** his face, for the real head (playerBodies.ts) */ face: PT.Face; dark: boolean;
  head: THREE.Material; hair: THREE.Material; shoe: THREE.Material; glove: THREE.Material; bat: THREE.Material; hands: THREE.Material | null;
  number: THREE.Material | null; highSock: boolean; build: [number, number];
}
export interface Kit {
  jersey: THREE.Material; pants: THREE.Material; socks: THREE.Material; sleeve: THREE.Material; cap: THREE.Material; skin: THREE.Material;
  baggy: number; knickers: boolean; helmet: boolean;
  year?: number; style?: Style; x?: KitExtra;
}

type V3 = [number, number, number];
/** [x, z, yaw, heel lift] */
type Foot = [number, number, number?, number?];
interface Pose {
  pel: V3; pelRot?: V3; spine?: V3; head?: V3;
  fL: Foot; fR: Foot; kL?: V3; kR?: V3;
  hL: V3 | 'knee'; hR: V3 | 'knee'; eL?: V3; eR?: V3; palmL?: V3; palmR?: V3;
  glove?: 'glove' | 'mitt'; gloveSide?: 1 | -1; gloveDir?: V3; gloveFace?: V3;
  bat?: V3; batHand?: 1 | -1; flap?: 1 | -1; fist?: boolean;
}

const D = Math.PI / 180;
const THIGH = 1.45, SHIN = 1.38, ANK = 0.27, HIPX = 0.3, WAIST = 0.45, SHY = 1.33, SHX = 0.63, NECK = 1.47, UARM = 1.0, FARM = 0.85;
const rnd = (seed: number, k: number) => hash(seed * 7.13 + k * 13.7);

// ---- poses -----------------------------------------------------------------------------------

function mirror(p: Pose): Pose {
  const mv = (v?: V3): V3 | undefined => v && [-v[0], v[1], v[2]];
  const mr = (r?: V3): V3 | undefined => r && [r[0], -r[1], -r[2]];
  const mf = (f: Foot): Foot => [-f[0], f[1], -(f[2] ?? 0), f[3] ?? 0];
  const mh = (h: V3 | 'knee'): V3 | 'knee' => (h === 'knee' ? h : [-h[0], h[1], h[2]]);
  return {
    pel: mv(p.pel)!, pelRot: mr(p.pelRot), spine: mr(p.spine), head: mr(p.head), fL: mf(p.fR), fR: mf(p.fL), kL: mv(p.kR), kR: mv(p.kL),
    hL: mh(p.hR), hR: mh(p.hL), eL: mv(p.eR), eR: mv(p.eL), palmL: mv(p.palmR), palmR: mv(p.palmL),
    glove: p.glove, gloveSide: (-(p.gloveSide ?? 1)) as 1 | -1, gloveDir: mv(p.gloveDir), gloveFace: mv(p.gloveFace),
    bat: mv(p.bat), batHand: p.batHand ? (-p.batHand as 1 | -1) : undefined, flap: p.flap ? (-p.flap as 1 | -1) : undefined, fist: p.fist,
  };
}

/** Whether the figure in this role bats or throws left-handed; the scene needs it to stand a batter on the right side of the plate. */
export function isLefty(pose: string, seed: number): boolean {
  const r = rnd(seed, 9), k = pose.startsWith('pitch') ? 'pitcher' : pose === 'batterStride' ? 'batter' : pose;
  return k === 'batter' || k === 'ondeck' ? r < 0.34 : k === 'pitcher' ? r < 0.27 : k === 'outfield' ? r < 0.2 : false;
}
/** Pitchers worked from a full overhead wind-up with the bases empty until the modern game moved to a compact set. */
export const pitcherSet = (year: number) => year >= 1980;

function basePose(name: string, year: number, seed: number, gear: GearEra): Pose {
  const a = rnd(seed, 1), b = rnd(seed, 2), c = rnd(seed, 3);
  const j = (k: number, amt: number) => (rnd(seed, k) - 0.5) * 2 * amt;
  switch (name) {
    case 'batter': {
      // right-handed: the pitcher is to the figure's left
      const old = year < 1935, crouch = j(11, 0.08), open = j(12, 0.12);
      const hands: V3 = old ? [-0.62, 4.02 + j(13, 0.1), 0.42] : [-0.8, 4.5 + j(13, 0.14) + crouch, 0.3];
      const dir: V3 = old ? [-0.5, 0.72, -0.45] : [-0.28 + j(14, 0.12), 0.88, -0.32 + j(15, 0.1)];
      return {
        pel: [-0.06, 2.76 + crouch, -0.14], pelRot: [9 * D, -8 * D, 0], spine: [9 * D, -13 * D, 0], head: [-6 * D, 76 * D, 4 * D],
        fL: [0.98 + open * 0.3, 0.06 + open, 6 * D], fR: [-0.96, 0, -6 * D], kL: [0.15, 0, 1], kR: [-0.25, 0, 1],
        hL: hands, hR: [hands[0] - 0.05, hands[1] + (old ? 0.34 : 0.22), hands[2] - 0.02], eL: [0.1, -1, 0.5], eR: [-0.7, 0.1, -0.7],
        bat: dir, batHand: 1, flap: 1, fist: true,
      };
    }
    case 'ondeck': {
      if (a < 0.5) return {   // bat resting on the shoulder, free hand on the hip
        pel: [-0.05, 3.04, 0], pelRot: [0, 6 * D, -2 * D], spine: [2 * D, 0, 0], head: [2 * D, 18 * D, 0],
        fL: [0.4, 0.05, 16 * D], fR: [-0.36, -0.03, -12 * D],
        hL: [0.66, 3.42, 0.02], eL: [1, 0, -0.6], hR: [-0.56, 4.72, 0.62], eR: [-0.6, -1, 0.1], bat: [-0.12, 0.5, -0.86], batHand: -1, fist: true,
      };
      return {                // leaning on the bat like a cane
        pel: [-0.08, 3.03, 0], pelRot: [0, -8 * D, -3 * D], spine: [4 * D, 0, 2 * D], head: [0, 30 * D, 0],
        fL: [0.44, 0.1, 22 * D], fR: [-0.36, -0.05, -10 * D],
        hL: [0.64, 3.44, 0.0], eL: [1, 0, -0.6], hR: [-0.82, 2.76, 0.36], eR: [-0.8, 0, -0.6], bat: [-0.04, -1, 0.06], batHand: -1, fist: true,
      };
    }
    case 'pitcher': {
      if (pitcherSet(year)) return {   // the set: side-on to the plate (to the figure's left), hands together at the chest
        pel: [0.02, 3.05, 0], pelRot: [2 * D, 0, 0], spine: [3 * D, 6 * D, 0], head: [0, 74 * D, 0],
        fL: [0.46, 0.06, 8 * D], fR: [-0.3, 0, -4 * D],
        hL: [0.1, 4.2 + j(11, 0.2), 0.74], hR: [-0.06, 4.18 + j(11, 0.2), 0.7], eL: [0.8, -0.8, 0], eR: [-0.8, -0.8, 0],
        glove: 'glove', gloveDir: [-0.35, 0.9, 0.1], gloveFace: [-0.5, 0, -1],
      };
      const up = year < 1960 ? 6.3 : 5.85;   // hands swung over the head; later wind-ups stopped at the cap
      return {
        pel: [-0.04, 3.03, 0], pelRot: [-3 * D, -12 * D, 0], spine: [-7 * D, -8 * D, 3 * D], head: [8 * D, 18 * D, -3 * D],
        fR: [-0.22, 0.12, -24 * D], fL: [0.36, -0.78, 10 * D, 0.14],
        hL: [0.1, up, 0.3], hR: [-0.1, up - 0.04, 0.24], eL: [1, 0, 0.45], eR: [-1, 0, 0.45],
        glove: 'glove', gloveDir: [-0.2, 1, 0], gloveFace: [0, 0, 1],
      };
    }
    // The delivery, for the game loop: a right-hander side-on with the plate to his left (+x), as in the set. Read from
    // ordinary broadcast footage of the motion: knee lifted to the belt, then a long stride with the arm over the top,
    // then the back leg swinging through as the body bends over the front knee.
    case 'pitchKick': return {
      pel: [-0.05, 3.1, 0], pelRot: [-4 * D, -14 * D, 0], spine: [-4 * D, -10 * D, 0], head: [0, 84 * D, 0],
      fL: [0.2, 0.55, 10 * D, 2.1], fR: [-0.2, 0, -6 * D], kL: [0.2, 0.6, 1],
      hL: [0.0, 4.45, 0.62], hR: [-0.1, 4.4, 0.55], eL: [0.8, -0.8, 0], eR: [-0.8, -0.8, 0],
      glove: 'glove', gloveDir: [-0.3, 0.9, 0.1], gloveFace: [-0.5, 0, -1],
    };
    case 'pitchRelease': return {
      pel: [1.35, 2.62, 0.05], pelRot: [6 * D, 62 * D, 0], spine: [30 * D, 24 * D, -6 * D], head: [-24 * D, 4 * D, 0],
      fL: [3.0, 0.1, 84 * D], fR: [-0.45, -0.05, 60 * D, 0.3], kL: [1, 0.2, 0.3], kR: [0.2, 0, -1],
      hR: [3.05, 5.35, -0.35], eR: [0.1, -0.3, -1], hL: [2.1, 3.85, 1.0], eL: [0.4, -1, 0.6],
      glove: 'glove', gloveDir: [0.3, -0.4, 0.8], gloveFace: [0.4, 0, 1],
    };
    case 'pitchFollow': return {
      pel: [2.15, 2.45, -0.05], pelRot: [10 * D, 88 * D, 0], spine: [40 * D, 8 * D, 0], head: [-36 * D, 0, 0],
      fL: [3.0, 0.1, 84 * D], fR: [1.4, -1.05, 70 * D, 1.1], kL: [1, 0.2, 0.2], kR: [1, 0.3, 0],
      hR: [3.1, 2.55, -1.05], eR: [0.2, 0.4, -1], hL: [2.6, 3.8, -0.9], eL: [0.6, -1, -0.4],
      glove: 'glove', gloveDir: [0.4, 0.6, -0.6], gloveFace: [1, 0, 0],
    };
    case 'batterStride': {
      // the batter's stride as the pitch comes in, taking it: front foot out toward the pitcher, weight a little forward
      const p = basePose('batter', year, seed, gear), h = (v: V3 | 'knee', dx: number, dy: number): V3 => v === 'knee' ? [dx, 3 + dy, 0] : [v[0] + dx, v[1] + dy, v[2]];
      return { ...p, pel: [p.pel[0] + 0.32, p.pel[1] - 0.14, p.pel[2]], fL: [p.fL[0] + 0.8, p.fL[1] - 0.05, p.fL[2], 0], hL: h(p.hL, -0.18, 0.08), hR: h(p.hR, -0.18, 0.08) };
    }
    case 'catcher': {
      const y = gear.squat, deep = y < 1.5, lift = deep ? 0.2 : y < 1.7 ? 0.1 : 0.03, pitch = deep ? 8 : y < 1.7 ? 16 : 26;
      return {
        pel: [0, y, -0.46], pelRot: [pitch * D, 0, 0], spine: [(deep ? 22 : 24) * D, 0, 0], head: [-(pitch + 16) * D, 0, 0],
        fL: [0.82, 0.12, 36 * D, lift], fR: [-0.8, 0.0, -38 * D, lift], kL: [0.75, 0.1, 0.7], kR: [-0.75, 0.1, 0.7],
        hL: [0.12, y + 1.0, y < 1.7 ? 1.72 : 1.85], eL: [0.9, -0.6, -0.1],
        hR: year >= 1968 ? [-0.72, y + 0.2, -0.5] : [-0.3, y + 0.92, y < 1.7 ? 1.5 : 1.62], eR: year >= 1968 ? [-1, 0, -0.6] : [-0.9, -0.6, -0.1],
        glove: 'mitt', gloveDir: [0.1, 1, 0.25], gloveFace: [0, -0.2, 1], fist: year < 1968,
      };
    }
    case 'umpire': {
      if (gear.balloon) return {   // peering over the catcher from behind an outside protector held in both arms
        pel: [0, 2.9, -0.25], pelRot: [16 * D, 0, 0], spine: [14 * D, 0, 0], head: [-20 * D, 0, 0],
        fL: [0.62, 0.02, 18 * D], fR: [-0.62, -0.02, -18 * D],
        hL: [0.66, 3.5, 1.02], hR: [-0.66, 3.5, 1.02], eL: [1, -0.5, -0.3], eR: [-1, -0.5, -0.3], palmL: [-1, 0, 0], palmR: [1, 0, 0],
      };
      return {
        pel: [0, 2.62, -0.42], pelRot: [27 * D, 0, 0], spine: [20 * D, 0, 0], head: [-40 * D, 0, 0],
        fL: [0.78, 0.06, 20 * D], fR: [-0.76, -0.05, -20 * D], kL: [0.3, 0, 1], kR: [-0.3, 0, 1],
        hL: 'knee', hR: 'knee', eL: [1, 0.2, -0.2], eR: [-1, 0.2, -0.2],
      };
    }
    case 'readySet': case 'ready': {
      if (name === 'readySet' || a < 0.45) return {   // set for the pitch: wide base, glove low and open
        pel: [j(11, 0.05), 2.5 + j(12, 0.08), -0.5], pelRot: [36 * D, j(13, 5) * D, 0], spine: [20 * D, 0, 0], head: [-46 * D, 0, 0],
        fL: [0.98, 0.12, 22 * D], fR: [-0.94, -0.06, -24 * D], kL: [0.35, 0, 1], kR: [-0.35, 0, 1],
        hL: [0.36, 1.85 + b * 0.3, 1.3], hR: [-0.34, 2.0 + b * 0.3, 1.22], eL: [1, -0.3, -0.2], eR: [-1, -0.3, -0.2],
        glove: 'glove', gloveDir: [0, -0.9, 0.45], gloveFace: [0, 0.4, 1],
      };
      return {                 // hands on knees between pitches
        pel: [j(11, 0.05), 2.62 + j(12, 0.08), -0.55], pelRot: [33 * D, j(13, 6) * D, 0], spine: [20 * D, 0, 0], head: [-44 * D, j(14, 10) * D, 0],
        fL: [0.86, 0.1, 20 * D], fR: [-0.84, -0.04, -22 * D], kL: [0.3, 0, 1], kR: [-0.3, 0, 1],
        hL: 'knee', hR: 'knee', eL: [1, 0.2, -0.2], eR: [-1, 0.2, -0.2], glove: 'glove', gloveDir: [0.15, -0.8, 0.6], gloveFace: [0, 0.5, 1],
      };
    }
    case 'outfield': {
      if (a < 0.4) return {   // hands on knees
        pel: [0, 2.74 + j(12, 0.06), -0.5], pelRot: [28 * D, 0, 0], spine: [18 * D, 0, 0], head: [-36 * D, j(14, 8) * D, 0],
        fL: [0.74, 0.06, 18 * D], fR: [-0.72, -0.04, -18 * D], kL: [0.25, 0, 1], kR: [-0.25, 0, 1],
        hL: 'knee', hR: 'knee', eL: [1, 0.2, -0.2], eR: [-1, 0.2, -0.2], glove: 'glove', gloveDir: [0.15, -0.8, 0.6], gloveFace: [0, 0.5, 1],
      };
      if (a < 0.75) return {  // easy athletic stance, glove in front of the belt
        pel: [0.03, 2.9, -0.2], pelRot: [14 * D, 0, 0], spine: [10 * D, 0, 0], head: [-18 * D, 0, 0],
        fL: [0.66, 0.14, 16 * D], fR: [-0.62, -0.1, -18 * D], kL: [0.2, 0, 1], kR: [-0.2, 0, 1],
        hL: [0.34, 2.95, 0.95], hR: [-0.5, 2.9, 0.75], eL: [1, -0.4, -0.5], eR: [-1, -0.3, -0.6], glove: 'glove', gloveDir: [-0.3, -0.6, 0.7], gloveFace: [0, 0.6, 1],
      };
      return {                // upright, glove on the hip
        pel: [0.06, 3.04, 0], pelRot: [0, 0, -3 * D], spine: [3 * D, 0, 3 * D], head: [-3 * D, j(14, 14) * D, 0],
        fL: [0.44, 0.04, 18 * D], fR: [-0.34, -0.04, -10 * D],
        hL: [0.74, 3.42, 0.12], eL: [1, 0, -0.6], hR: [-0.82, 2.96, 0.14], glove: 'glove', gloveDir: [0.3, -0.9, 0.2], gloveFace: [1, 0, 0.3],
      };
    }
    case 'umpStand': {
      if (a < 0.4 && year >= 1950) return {   // hands on knees, set for the play
        pel: [0, 2.78, -0.48], pelRot: [26 * D, 0, 0], spine: [18 * D, 0, 0], head: [-36 * D, 0, 0],
        fL: [0.72, 0.04, 18 * D], fR: [-0.72, -0.04, -18 * D], kL: [0.25, 0, 1], kR: [-0.25, 0, 1], hL: 'knee', hR: 'knee', eL: [1, 0.2, -0.2], eR: [-1, 0.2, -0.2],
      };
      if (a < 0.7) return {   // hands clasped behind the back
        pel: [0, 3.05, 0], spine: [2 * D, 0, 0], head: [0, j(14, 12) * D, 0], fL: [0.38, 0.02, 16 * D], fR: [-0.38, -0.02, -16 * D],
        hL: [0.16, 3.3, -0.5], hR: [-0.16, 3.26, -0.5], eL: [1, 0, -0.7], eR: [-1, 0, -0.7], palmL: [0, 0, -1], palmR: [0, 0, -1],
      };
      return {                // arms folded
        pel: [0.04, 3.05, 0], pelRot: [0, 0, -2 * D], spine: [2 * D, 0, 2 * D], fL: [0.42, 0.04, 18 * D], fR: [-0.36, -0.02, -12 * D],
        hL: [-0.3, 4.2, 0.6], hR: [0.3, 4.1, 0.56], eL: [0.9, -0.8, 0.1], eR: [-0.9, -0.8, 0.1], palmL: [0, 0, 1], palmR: [0, 0, 1],
      };
    }
    case 'hands': case 'coach': {
      if (a < 0.35) return {  // hands on hips
        pel: [0.05, 3.04, 0], pelRot: [0, 0, -3 * D], spine: [2 * D, 0, 3 * D], head: [0, j(14, 16) * D, 0],
        fL: [0.44, 0.04, 20 * D], fR: [-0.36, -0.03, -12 * D], hL: [0.66, 3.44, 0.02], hR: [-0.66, 3.44, 0.02], eL: [1, 0, -0.6], eR: [-1, 0, -0.6],
      };
      if (a < 0.65) return {  // hands on knees
        pel: [0, 2.8, -0.46], pelRot: [25 * D, 0, 0], spine: [18 * D, 0, 0], head: [-36 * D, j(14, 10) * D, 0],
        fL: [0.66, 0.04, 16 * D], fR: [-0.66, -0.04, -16 * D], kL: [0.25, 0, 1], kR: [-0.25, 0, 1], hL: 'knee', hR: 'knee', eL: [1, 0.2, -0.2], eR: [-1, 0.2, -0.2],
      };
      return {                // arms folded
        pel: [-0.04, 3.05, 0], pelRot: [0, 0, 2 * D], spine: [2 * D, 0, -2 * D], head: [0, j(14, 16) * D, 0], fL: [0.36, -0.02, 12 * D], fR: [-0.42, 0.04, -18 * D],
        hL: [-0.3, 4.2, 0.6], hR: [0.3, 4.1, 0.56], eL: [0.9, -0.8, 0.1], eR: [-0.9, -0.8, 0.1], palmL: [0, 0, 1], palmR: [0, 0, 1],
      };
    }
    // ---- the game in play (plays.ts). Read from ordinary broadcast footage, not from any one photograph.
    case 'swing': {
      // a right-hander at contact: hips and shoulders opened to the pitcher (+x), the bat level out over the plate
      const pv = j(15, 0.06);
      return {
        pel: [0.36, 2.66 + pv, 0.05], pelRot: [6 * D, 50 * D, 0], spine: [10 * D, 26 * D, -6 * D], head: [12 * D, -52 * D, 0],
        fL: [1.78, 0.14, 28 * D], fR: [-0.95, 0.02, 52 * D, 0.26], kL: [0.6, 0, 1], kR: [0.4, -0.2, 1],
        hL: [0.36, 3.52, 0.78], hR: [0.46, 3.55, 1.0], eL: [0.8, -0.6, -0.3], eR: [-0.5, -1, -0.2],
        bat: [0.42, 0.04, 1], batHand: 1, flap: 1, fist: true,
      };
    }
    case 'swingFollow': return {
      // the finish: weight on the front leg, back foot up on its toe, the bat wrapped round behind the lead shoulder
      pel: [0.6, 2.88, 0.1], pelRot: [0, 84 * D, 0], spine: [4 * D, 20 * D, -4 * D], head: [-4 * D, -28 * D, 0],
      fL: [1.86, 0.24, 52 * D], fR: [-0.42, -0.22, 82 * D, 0.56], kL: [0.6, 0, 1], kR: [0.5, -0.3, 1],
      hL: [0.98, 4.72, -0.3], hR: [0.82, 4.84, -0.12], eL: [0.6, -0.8, 0.3], eR: [-0.2, -0.9, 0.7],
      bat: [-0.55, -0.32, -0.77], batHand: 1, flap: 1, fist: true,
    };
    case 'runA': case 'runC': {
      // a running stride, the left foot down under the body and the right leg driving off behind, the right arm forward
      const p: Pose = {
        pel: [0, 2.8, 0.1], pelRot: [9 * D, -6 * D, 0], spine: [10 * D, 9 * D, 0], head: [-14 * D, -3 * D, 0],
        fL: [0.24, 0.62, 0], fR: [-0.24, -1.28, 0, 1.0], kL: [0, 0.3, 1], kR: [0, -0.2, 1],
        hR: [-0.42, 4.15, 0.95], eR: [-0.2, -1, -0.5], hL: [0.5, 3.55, -0.72], eL: [0.2, 0, -1], fist: true,
      };
      return name === 'runA' ? p : mirror(p);
    }
    case 'runB': case 'runD': {
      // the stride between: both feet off the ground, the right knee coming through high, the left heel kicked up behind
      const p: Pose = {
        pel: [0, 2.98, 0.15], pelRot: [8 * D, 6 * D, 0], spine: [10 * D, -9 * D, 0], head: [-14 * D, 3 * D, 0],
        fR: [-0.24, 0.72, 0, 1.55], fL: [0.24, -1.3, 0, 1.35], kR: [0, 0.3, 1], kL: [0, -0.3, 1],
        hL: [0.42, 4.15, 0.95], eL: [0.2, -1, -0.5], hR: [-0.5, 3.55, -0.72], eR: [-0.2, 0, -1], fist: true,
      };
      return name === 'runB' ? p : mirror(p);
    }
    case 'walkA': case 'walkB': {
      const p: Pose = {
        pel: [0, 3.0, 0.04], pelRot: [2 * D, -4 * D, 0], spine: [3 * D, 5 * D, 0], head: [-2 * D, -2 * D, 0],
        fL: [0.22, 0.5, 4 * D], fR: [-0.22, -0.48, -4 * D, 0.32],
        hL: [0.74, 3.12, -0.32], eL: [1, 0, -0.4], hR: [-0.72, 3.14, 0.34], eR: [-1, 0, -0.6],
      };
      return name === 'walkA' ? p : mirror(p);
    }
    case 'catchUp': return {
      // the glove up and open above the head, the bare hand beside it to cover the ball
      pel: [0, 3.04, 0], pelRot: [-2 * D, 0, 0], spine: [-6 * D, 0, 0], head: [-26 * D, 0, 0],
      fL: [0.42, 0.16, 12 * D], fR: [-0.4, -0.1, -12 * D, 0.1],
      hL: [0.28, 6.15, 0.62], eL: [1, -0.3, 0], hR: [-0.1, 5.86, 0.58], eR: [-1, -0.5, 0],
      glove: 'glove', gloveDir: [0, 1, 0.25], gloveFace: [0, 0.1, 1],
    };
    case 'scoop': return {
      // fielding a ground ball: low over spread feet, the glove open on the grass in front
      pel: [0, 2.0, -0.45], pelRot: [48 * D, 0, 0], spine: [24 * D, 0, 0], head: [-56 * D, 0, 0],
      fL: [1.02, 0.36, 24 * D], fR: [-0.98, -0.12, -24 * D], kL: [0.5, 0, 1], kR: [-0.5, 0, 1],
      hL: [0.2, 0.62, 1.5], eL: [1, 0, 0], hR: [-0.16, 1.02, 1.38], eR: [-1, 0, 0],
      glove: 'glove', gloveDir: [0, -0.35, 1], gloveFace: [0, 1, 0.2],
    };
    case 'throw': return basePose('pitchRelease', year, seed, gear);
    case 'lead': return {
      // a runner off his base: low and wide, hands out over the knees, weight on the balls of the feet
      pel: [j(11, 0.04), 2.66, -0.3], pelRot: [22 * D, 0, 0], spine: [14 * D, 0, 0], head: [-30 * D, j(14, 8) * D, 0],
      fL: [0.96, 0.04, 20 * D, 0.08], fR: [-0.96, -0.04, -20 * D, 0.08], kL: [0.3, 0, 1], kR: [-0.3, 0, 1],
      hL: [0.6, 2.9, 0.72], hR: [-0.6, 2.9, 0.72], eL: [1, 0, -0.3], eR: [-1, 0, -0.3], fist: true,
    };
    // A side-shuffle step: the same stance with the feet drawn in under him, a little higher. plays.ts alternates it with
    // the wide stance as he moves (a runner along his lead, the first baseman off the bag and back): the trailing foot
    // comes in, then the leading one steps out, a hop of about 3 ft. Read from ordinary broadcast footage. (He used to glide.)
    case 'leadStep': case 'setStep': {
      const p = basePose(name === 'leadStep' ? 'lead' : 'readySet', year, seed, gear), [l, r] = name === 'leadStep' ? [0.2, -0.2] : [0.26, -0.24];
      return { ...p, pel: [p.pel[0], p.pel[1] + 0.08, p.pel[2]], fL: [l, p.fL[1], 10 * D, p.fL[3]], fR: [r, p.fR[1], -10 * D, p.fR[3]] };
    }
    default:
      return {
        pel: [0.04, 3.05, 0], pelRot: [0, 0, -2 * D], spine: [2 * D, 0, 2 * D], head: [0, (c - 0.5) * 20 * D, 0],
        fL: [0.4, 0.03, 16 * D], fR: [-0.36, -0.02, -12 * D], hL: [0.84, 2.96, 0.14], hR: [-0.84, 2.96, 0.1],
      };
  }
}

// ---- geometry --------------------------------------------------------------------------------

/** [y, rx, rz, centre z, centre x] */
type Ring = [number, number, number, number?, number?];
interface LoftOpt { segs?: number; n?: number; uRep?: number; arc?: [number, number]; capTop?: boolean; capBot?: boolean; uvArc?: boolean }
/**
 * A tube through elliptical rings stacked along y. u runs round the tube with the front (+z) at 0.25 and
 * the figure's left (+x) at 0.5; v runs bottom to top. `n` above 2 squares the section off.
 */
function loft(rings: Ring[], o: LoftOpt = {}): THREE.BufferGeometry {
  const segs = o.segs ?? 10, n = o.n ?? 2, [u0, u1] = o.arc ?? [0, 1], W = segs + 1, uRep = o.uRep ?? 1;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const ys = rings.map(r => r[0]), yMin = Math.min(...ys), span = (Math.max(...ys) - yMin) || 1;
  for (const [y, rx, rz, cz = 0, cx = 0] of rings) for (let j = 0; j <= segs; j++) {
    const t = j / segs, u = u0 + (u1 - u0) * t, th = 2 * Math.PI * (u - 0.25);
    let s = Math.sin(th), c = Math.cos(th);
    if (n !== 2) { s = Math.sign(s) * Math.abs(s) ** (2 / n); c = Math.sign(c) * Math.abs(c) ** (2 / n); }
    pos.push(cx + rx * s, y, cz + rz * c); uv.push((o.uvArc ? t : u) * uRep, (y - yMin) / span);
  }
  const asc = rings[rings.length - 1][0] > rings[0][0];
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < segs; j++) {
    const a = i * W + j, b = a + 1, c = a + W, d = c + 1;
    if (asc) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d);
  }
  const cap = (i: number, up: boolean) => {
    const [y, , , cz = 0, cx = 0] = rings[i], ci = pos.length / 3; pos.push(cx, y, cz); uv.push(0.5 * uRep, (y - yMin) / span);
    for (let j = 0; j < segs; j++) { const a = i * W + j, b = a + 1; if (up) idx.push(ci, a, b); else idx.push(ci, b, a); }
  };
  const top = asc ? rings.length - 1 : 0, bot = asc ? 0 : rings.length - 1;
  if (o.capTop) cap(top, true); if (o.capBot) cap(bot, false);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals();
  if (!o.arc) { // close the shading seam
    const nm = g.getAttribute('normal') as THREE.BufferAttribute, v = new THREE.Vector3(), w = new THREE.Vector3();
    for (let i = 0; i < rings.length; i++) { const a = i * W, b = a + segs; v.fromBufferAttribute(nm, a).add(w.fromBufferAttribute(nm, b)).normalize(); nm.setXYZ(a, v.x, v.y, v.z); nm.setXYZ(b, v.x, v.y, v.z); }
  }
  return g;
}

const geos = registerCache(new Map<string, THREE.BufferGeometry>());
const G = (k: string, f: () => THREE.BufferGeometry) => { let g = geos.get(k); if (!g) geos.set(k, g = f()); return g; };
const stripesFor = (r: number) => Math.max(4, Math.round((2 * Math.PI * r) / 0.115)) / 4;

/** Torso half-widths at a height above the waist. */
const TORSO: Ring[] = [[-0.08, 0.49, 0.36, 0], [0.08, 0.52, 0.39, 0], [0.4, 0.53, 0.385, 0.005], [0.8, 0.6, 0.405, 0.02], [1.1, 0.655, 0.4, 0.01], [1.28, 0.655, 0.35, 0], [1.38, 0.585, 0.31, 0], [1.45, 0.4, 0.27, 0], [1.51, 0.2, 0.2, 0.02]];
const torsoRings = (b: number, heavy: number, pad = 0): Ring[] => TORSO.map(([y, rx, rz, cz], i) => {
  const belly = i === 1 || i === 2 ? b * heavy : i === 3 ? (b + 1) / 2 : 1;
  return [y, rx * (i < 5 ? belly : 1) + pad, rz * (i < 5 ? belly * (i < 4 ? heavy : 1) : 1) + pad, cz! + (i > 0 && i < 4 ? (heavy - 1) * 0.3 : 0)];
});
const ringAt = (rings: Ring[], y: number): Ring => {
  for (let i = 0; i < rings.length - 1; i++) if (y <= rings[i + 1][0]) { const a = rings[i], b = rings[i + 1], t = (y - a[0]) / (b[0] - a[0]); return [y, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, (a[3] ?? 0) + ((b[3] ?? 0) - (a[3] ?? 0)) * t]; }
  return rings[rings.length - 1];
};
const q = (n: number) => Math.round(n * 25) / 25;

const geo = {
  torso: (b: number, heavy: number) => G(`torso${b}|${heavy}`, () => loft(torsoRings(b, heavy), { segs: 18, n: 2.4 })),
  pelvis: (b: number, heavy: number) => G(`pelvis${b}|${heavy}`, () => loft([[-0.42, 0.14, 0.18, 0], [-0.3, 0.4 * b, 0.36 * b, -0.02], [-0.15, 0.54 * b, 0.42 * b, -0.03], [0, 0.58 * b, 0.44 * b, -0.04], [0.3, 0.53 * b * heavy, 0.4 * b * heavy, 0], [0.5, 0.5 * heavy, 0.37 * heavy, 0]], { segs: 14, n: 2.3, capTop: true, capBot: true, uRep: stripesFor(0.5 * b) })),
  belt: (b: number, heavy: number) => G(`belt${b}|${heavy}`, () => loft([[0.39, 0.53 * heavy + 0.012, 0.395 * heavy + 0.012, 0], [0.51, 0.512 * heavy + 0.012, 0.38 * heavy + 0.012, 0]], { segs: 14, n: 2.3, capTop: true })),
  thigh: (b: number) => G(`thigh${b}`, () => loft([[0.1, 0.2 * b, 0.22 * b], [0, 0.29 * b, 0.31 * b], [-0.35, 0.3 * b, 0.325 * b, -0.01], [-0.95, 0.25 * b, 0.26 * b], [-1.45, 0.2 * b, 0.21 * b], [-1.55, 0.15 * b, 0.16 * b]], { segs: 10, capTop: true, capBot: true, uRep: stripesFor(0.28 * b) })),
  shin: (r: number, long: boolean) => G(`shin${r}|${long}`, () => loft(long
    ? [[0.12, 0.15 * r, 0.17 * r], [0, 0.2 * r, 0.21 * r], [-0.45, 0.19 * r, 0.2 * r, -0.02], [-1.0, 0.165 * r, 0.17 * r, -0.01], [-1.42, 0.17 * r, 0.2 * r, 0.02], [-1.5, 0.165 * r, 0.21 * r, 0.03]]
    : [[0.12, 0.13, 0.15], [0, 0.175, 0.185], [-0.4, 0.17, 0.185, -0.03], [-0.9, 0.125, 0.135, -0.01], [-1.3, 0.105, 0.115], [-1.4, 0.11, 0.12]], { segs: 10, capTop: true, uRep: long ? stripesFor(0.19 * r) : 1 })),
  cuff: (b: number, hem: number, tight: boolean) => G(`cuff${b}|${hem}|${tight}`, () => loft(tight
    ? [[0.14, 0.17 * b, 0.19 * b], [0, 0.21 * b, 0.22 * b], [-hem * SHIN * 0.6, 0.19 * b, 0.21 * b, -0.02], [-hem * SHIN, 0.15 * b + 0.02, 0.16 * b + 0.02, -0.01]]
    : [[0.14, 0.17 * b, 0.19 * b], [0, 0.225 * b, 0.235 * b], [-hem * SHIN * 0.55, 0.235 * b, 0.25 * b, -0.02], [-hem * SHIN + 0.05, 0.225 * b, 0.24 * b, -0.02], [-hem * SHIN - 0.02, 0.17, 0.185, -0.02]], { segs: 10, capTop: true, uRep: stripesFor(0.22 * b) })),
  shoe: () => G('shoe', () => { const g = loft([[0.3, 0.08, 0.1, -0.16], [0.2, 0.135, 0.155, -0.115], [0, 0.15, 0.16, -0.11], [-0.24, 0.165, 0.125, -0.145], [-0.46, 0.165, 0.1, -0.17], [-0.58, 0.14, 0.085, -0.185], [-0.63, 0.08, 0.05, -0.2]], { segs: 8, n: 2.5, capTop: true, capBot: true }); g.rotateX(-Math.PI / 2); return g; }),
  upperArm: () => G('uarm', () => loft([[0.1, 0.06, 0.06], [0.05, 0.13, 0.135], [-0.05, 0.17, 0.18], [-0.35, 0.165, 0.175], [-1.0, 0.13, 0.135], [-1.08, 0.1, 0.1]], { segs: 8, capTop: true, capBot: true })),
  // the shoulder's ball is kept just over the slope of the jersey's shoulders: standing higher, it read as a puffed sleeve
  sleeve: (b: number, f: number) => G(`sleeve${b}|${f}`, () => loft([[0.11, 0.06, 0.06], [0.07, 0.13 * b, 0.135 * b], [-0.04, 0.182 * b + 0.01, 0.192 * b + 0.01], [-0.12 - 0.22 * f, 0.185 * b + 0.015, 0.195 * b + 0.015], [-f, 0.17 * b + 0.02, 0.18 * b + 0.02]], { segs: 8, capTop: true, capBot: true, uRep: stripesFor(0.19 * b) })),
  forearm: () => G('farm', () => loft([[0.08, 0.1, 0.1], [-0.02, 0.135, 0.14], [-0.2, 0.135, 0.14], [-0.6, 0.1, 0.105], [-0.85, 0.08, 0.075], [-0.9, 0.06, 0.055]], { segs: 8, capTop: true, capBot: true })),
  foreSleeve: (b: number, f: number) => G(`fsleeve${b}|${f}`, () => loft([[0.12, 0.12 * b, 0.12 * b], [0, 0.165 * b, 0.17 * b], [-f * 0.85, 0.11 + 0.045 * b, 0.115 + 0.045 * b]], { segs: 8, capTop: true, capBot: true, uRep: stripesFor(0.16 * b) })),
  hand: (fist: boolean) => G(`hand${fist}`, () => loft(fist
    ? [[0.04, 0.075, 0.065], [-0.1, 0.13, 0.11], [-0.26, 0.135, 0.12], [-0.36, 0.09, 0.08]]
    : [[0.04, 0.075, 0.06], [-0.14, 0.125, 0.06], [-0.3, 0.135, 0.055, 0.01], [-0.46, 0.115, 0.045, 0.03], [-0.58, 0.07, 0.035, 0.05]], { segs: 8, n: 2.4, capTop: true, capBot: true })),
  glove: (L: number, w: number, t: number) => G(`glove${L}|${w}|${t}`, () => loft([[0.08, 0.11, 0.085], [-0.18 * L, w * 0.8, t, 0.02], [-0.5 * L, w, t, 0.05], [-0.82 * L, w * 0.93, t * 0.75, 0.09], [-L, w * 0.5, t * 0.45, 0.12]], { segs: 10, n: 2.7, capTop: true, capBot: true })),
  bat: (len: number, h: number, br: number) => G(`bat${len}|${h}|${br}`, () => loft([[0.03, 0.03, 0.03], [0.02, 0.062, 0.062], [-0.03, h, h], [-len * 0.42, h * 1.2, h * 1.2], [-len * 0.7, br, br], [-len * 0.96, br, br], [-len, br * 0.6, br * 0.6]], { segs: 8, capTop: true, capBot: true })),
  neck: () => G('neck', () => loft([[-0.14, 0.2, 0.2], [0.05, 0.17, 0.18], [0.36, 0.165, 0.18]], { segs: 10 })),
  head: () => G('head', () => loft([[-0.43, 0.09, 0.09, 0.14], [-0.37, 0.19, 0.19, 0.09], [-0.25, 0.245, 0.265, 0.05], [-0.1, 0.275, 0.3, 0.03], [0.06, 0.285, 0.325, 0.01], [0.22, 0.28, 0.325, 0], [0.34, 0.225, 0.265, -0.01], [0.41, 0.11, 0.13, -0.01]], { segs: 16, capTop: true, capBot: true })),
  nose: () => G('nose', () => { const g = new THREE.SphereGeometry(0.05, 6, 5); g.scale(0.8, 1.6, 1.15); g.translate(0, -0.07, 0.325); return g; }),
  ear: (s: number) => G(`ear${s}`, () => { const g = new THREE.SphereGeometry(0.075, 6, 5); g.scale(0.35, 1, 0.62); g.translate(0.283 * s, -0.04, -0.02); return g; }),
  crown: (shape: number) => G(`crown${shape}`, () => loft(shape === 0
    ? [[0.15, 0.3, 0.342, 0], [0.28, 0.3, 0.34, 0], [0.39, 0.25, 0.285, -0.01], [0.445, 0.12, 0.14, -0.01]]
    : shape === 1 ? [[0.15, 0.302, 0.344, 0], [0.31, 0.304, 0.344, 0.004], [0.43, 0.255, 0.292, 0], [0.49, 0.12, 0.14, 0]]
      : shape === 2 ? [[0.15, 0.305, 0.347, 0], [0.33, 0.308, 0.345, 0.018], [0.47, 0.262, 0.295, 0.012], [0.53, 0.12, 0.14, 0]]
        : [[0.1, 0.33, 0.375, 0], [0.31, 0.33, 0.375, 0], [0.45, 0.28, 0.32, 0], [0.52, 0.13, 0.15, 0]], { segs: 14, capTop: true })),
  bill: (len: number) => G(`bill${len}`, () => {
    // a thin curved visor: a half ellipse reaching forward from the cap band
    const n = 10, pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (const dy of [0, -0.022]) { pos.push(0, dy, 0.1); uv.push(0.5, 0); for (let i = 0; i <= n; i++) { const t = (i / n) * Math.PI, x = 0.3 * Math.cos(t), z = 0.2 + (len + 0.12) * Math.sin(t); pos.push(x, dy - 0.5 * x * x - 0.12 * (z - 0.2), z); uv.push(i / n, 1); } }
    for (let i = 0; i < n; i++) { idx.push(0, 2 + i, 1 + i); idx.push(n + 2, n + 3 + i, n + 4 + i); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }),
  flap: (side: number) => G(`flap${side}`, () => loft([[0.12, 0.335, 0.38, 0], [-0.1, 0.335, 0.37, 0], [-0.24, 0.31, 0.3, 0]], { segs: 6, arc: side > 0 ? [0.37, 0.66] : [-0.16, 0.13] })),
  shell: () => G('shell', () => loft([[0.12, 0.335, 0.38, 0], [-0.12, 0.33, 0.37, 0], [-0.36, 0.3, 0.33, 0]], { segs: 12, arc: [0.4, 1.1] })),
  mask: () => G('mask', () => loft([[0.33, 0.24, 0.36, 0], [0.12, 0.3, 0.45, 0], [-0.2, 0.3, 0.45, 0], [-0.46, 0.2, 0.34, 0]], { segs: 8, arc: [0.07, 0.43], uvArc: true })),
  protector: (b: number, long: boolean) => G(`prot${b}|${long}`, () => loft([[1.32, 0.46, 0.4, 0], [1.05, 0.7, 0.47, 0.01], [0.5, 0.6 * b, 0.46 * b, 0.01], [0, 0.56 * b, 0.45 * b, 0], ...(long ? [[-0.55, 0.36, 0.5, 0] as Ring] : [[-0.2, 0.42, 0.46, 0] as Ring])], { segs: 10, n: 2.4, arc: [0.05, 0.45], uvArc: true })),
  guard: () => G('guard', () => loft([[0.36, 0.13, 0.19, 0.02], [0.12, 0.2, 0.27, 0.01], [-0.1, 0.19, 0.24, 0], [-0.6, 0.2, 0.235, -0.02], [-1.32, 0.15, 0.17, 0], [-1.42, 0.17, 0.3, 0.02]], { segs: 8, arc: [0.03, 0.47], uvArc: true })),
  balloon: () => G('balloon', () => loft([[1.3, 0.42, 0.06, 0.62], [1.15, 0.72, 0.17, 0.62], [0.3, 0.76, 0.2, 0.62], [-0.45, 0.64, 0.18, 0.62], [-0.62, 0.4, 0.06, 0.62]], { segs: 12, n: 3.6, capTop: true, capBot: true })),
  coat: (b: number, heavy: number) => G(`coat${b}|${heavy}`, () => loft([[0.06, 0.53 * b * heavy, 0.4 * b * heavy, 0], [-0.3, 0.6 * b, 0.47 * b * heavy, -0.02], [-0.66, 0.62 * b, 0.48 * b, -0.03]], { segs: 14, n: 2.4, capBot: true })),
  collar: () => G('collar', () => loft([[1.38, 0.26, 0.25, 0.02], [1.58, 0.2, 0.215, 0.035]], { segs: 10 })),
  patch: (b: number, heavy: number) => G(`patch${b}|${heavy}`, () => { const tr = torsoRings(b, heavy, 0.012); return loft([0.5, 0.7, 0.9, 1.1].map(y => ringAt(tr, y)), { segs: 6, n: 2.4, arc: [0.635, 0.865], uvArc: true }); }),
};

// ---- materials -------------------------------------------------------------------------------

const mats = registerCache(new Map<string, THREE.Material>());
const M = (k: string, f: () => THREE.Material) => { let m = mats.get(k); if (!m) mats.set(k, m = f()); return m; };
const flat = (color: string, roughness = 0.9, metalness = 0) => M(`flat${color}|${roughness}|${metalness}`, () => new THREE.MeshStandardMaterial({ color, roughness, metalness }));
const mapped = (key: string, map: () => THREE.Texture, roughness = 1, extra: THREE.MeshStandardMaterialParameters = {}) => M(key, () => new THREE.MeshStandardMaterial({ map: map(), roughness, ...extra }));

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

function dress(year: number, s: Style, seed: number, who: ReturnType<typeof person>, jersey: THREE.Material, fabric: THREE.Material, pants: THREE.Material): Kit {
  const gear = gearFor(year, s.trim);
  const highSock = s.hem >= 1 && rnd(seed, 31) < 0.22;
  const longUnder = s.vest || rnd(seed, 32) < (year < 1920 ? 0.3 : year < 1972 ? 0.55 : 0.4);
  const shoeC = year >= 2012 && rnd(seed, 33) < 0.4 ? (rnd(seed, 34) < 0.5 ? '#e9e9e6' : s.trim) : '#141518';
  const num = Math.floor(rnd(seed, 35) * (year < 1950 ? 30 : 56)) + 1;
  const leather = gear.leathers[Math.floor(rnd(seed, 36) * gear.leathers.length)], batC = gear.bat.colors[Math.floor(rnd(seed, 37) * gear.bat.colors.length)];
  const capMat = mapped(`cap${s.key}`, () => PT.capTexture(s.capCrown, s.capLetter, s.capLetterColor, s.capSerif ?? s.serif, s.capShape === 0 ? 8 : 6, s.capLetterEdge ?? null), 0.95);
  const skin = flat(who.tone, 0.75);
  const f = who.face;
  return {
    jersey, pants, sleeve: fabric, cap: capMat, skin,
    socks: mapped(`sock${s.key}${highSock}`, () => PT.sockTexture(s, highSock), 0.95),
    baggy: s.baggy, knickers: s.hem < 0.9, helmet: s.helmet !== 'none', year, style: s,
    x: {
      fabric, under: longUnder ? flat(s.under, 0.95) : null, belt: s.belt === 'elastic' ? flat(s.trim, 0.9) : flat(year < 1960 ? '#2a1f18' : '#16171a', 0.6),
      bill: flat(s.capBill, 0.9), helmet: flat(s.capCrown, 0.28, 0.05),
      face: f, dark: who.dark, head: mapped(`head${f.tone}${f.hair}${f.long}${f.facial}${f.v}`, () => PT.headTexture(f), 0.75), hair: flat(f.hair, 0.9),
      shoe: flat(shoeC, 0.5), glove: flat(leather, 0.7), bat: flat(batC, 0.45),
      hands: gear.battingGloves && rnd(seed, 38) < 0.8 ? flat(rnd(seed, 39) < 0.5 ? '#ecebe6' : s.trim, 0.8) : null,
      number: s.numbers ? M(`num${num}${s.key}`, () => new THREE.MeshStandardMaterial({ map: PT.numberTexture(num, s.numColor, s.numEdge, s.serif), roughness: 1, transparent: true, alphaTest: 0.35, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })) : null,
      highSock, build: [0.95 + rnd(seed, 40) * 0.13, 0.955 + rnd(seed, 41) * 0.085],
    },
  };
}

export function kitFor(year: number, team: string, homeSide: boolean, seed = 1): Kit {
  const s = styleFor(year, team, homeSide);
  const rough = s.fabric === 'flannel' ? 1 : s.fabric === 'knit' ? 0.82 : 0.88;
  const jersey = mapped(`jersey${s.key}`, () => PT.jerseyTexture(s), rough), fabric = mapped(`fabric${s.key}`, () => PT.fabricTexture(s), rough);
  const pants = s.pants ? mapped(`pants${s.key}`, () => PT.pantsTexture(s), rough) : fabric;
  return dress(year, s, seed, person(year, seed, false, darkShare(year, homeSide), 0), jersey, fabric, pants);
}

/** `warm`: a hot day, when from 1970 the umpires worked in short-sleeved shirts without coats (see gearFor). */
function umpKit(year: number, seed: number, warm: boolean): Kit {
  const gear = gearFor(year, '#1a2233');
  const kind = gear.ump === 'blazer' && warm ? 'blue' : gear.ump, tie = year < 1980;
  const coat = kind === 'suit' ? '#1b1e27' : kind === 'blazer' ? '#1a2440' : kind === 'blue' ? '#9dbfe0' : kind === 'polo' ? '#1c2540' : '#17181b';
  // navy trousers with the suit and, to 1979, with the blazer or shirt; grey from 1980
  const slack = kind === 'suit' ? '#1b1e27' : year < 1980 ? '#1f2433' : '#585c63';
  const cap = kind === 'black' ? '#141518' : '#171c2c';
  // the cap: "NL" from 1980 and a large red N from 1996 (Wikipedia, as above); the MLB logo from 2001 is not drawn
  const capLetter = year >= 1980 && year < 1996 ? 'NL' : year >= 1996 && year < 2001 ? 'N' : '', capLetterColor = year >= 1996 ? '#c8202f' : '#eeece6';
  const jacket = kind === 'suit' || kind === 'blazer';
  const s: Style = {
    ...styleFor(year, 'CHN', false), key: `ump${kind}${slack}${capLetter}`, base: coat, pin: null, trim: cap, fabric: jacket ? 'flannel' : 'poly', vest: false, collar: false,
    sleeve: jacket ? 1 : 0.62, cuff: jacket ? 1 : 0, baggy: jacket ? 1.12 : 1.06, hem: 1, sock: 'solid', stripes: [], belt: 'leather', numbers: false,
    capCrown: cap, capBill: cap, capLetter, capLetterColor, capSerif: false, capShape: year < 1930 ? 0 : 1, helmet: 'none', letter: '',
  };
  const jersey = mapped(`ump${kind}${tie}`, () => PT.umpireTexture(kind, coat, tie), 0.95), plain = flat(coat, 0.95);
  const k = dress(year, s, seed, person(year, seed + 0.5, year < 1973, 0.12, 0.35), jersey, plain, flat(slack, 0.95));
  k.x!.under = null; k.x!.shoe = flat('#101113', 0.45); k.x!.build = [1.02 + rnd(seed, 40) * 0.14, 0.95 + rnd(seed, 41) * 0.07];
  return k;
}

// ---- assembly --------------------------------------------------------------------------------

const v3 = (a: V3) => new THREE.Vector3(a[0], a[1], a[2]);
const euler = (r?: V3) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(r?.[0] ?? 0, r?.[1] ?? 0, r?.[2] ?? 0, 'YXZ'));
/** Frame for a limb segment: origin at `from`, -y toward `to`, +z as near `front` as it can be. */
function segM(from: THREE.Vector3, to: THREE.Vector3, front: THREE.Vector3): THREE.Matrix4 {
  const y = from.clone().sub(to).normalize();
  const z = front.clone().addScaledVector(y, -front.dot(y));
  if (z.lengthSq() < 1e-5) { z.set(1, 0, 0).addScaledVector(y, -y.x); if (z.lengthSq() < 1e-5) z.set(0, 0, 1); }
  z.normalize();
  return new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(y, z), y, z).setPosition(from);
}
/** Two-bone solve: returns the middle joint; pulls `target` in if it is out of reach. */
function ik(root: THREE.Vector3, target: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3): THREE.Vector3 {
  const d = target.clone().sub(root); let L = d.length(); d.normalize();
  const max = (l1 + l2) * 0.995, min = Math.abs(l1 - l2) + 0.05;
  if (L > max || L < min) { L = Math.min(max, Math.max(min, L)); target.copy(root).addScaledVector(d, L); }
  const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const p = pole.clone().addScaledVector(d, -pole.dot(d)); if (p.lengthSq() < 1e-5) p.set(0, 0, 1).addScaledVector(d, -d.z); p.normalize();
  return root.clone().addScaledVector(d, a).addScaledVector(p, h);
}

type Part = { g: THREE.BufferGeometry; x: THREE.Matrix4 };
function mergeParts(list: Part[]): THREE.BufferGeometry {
  let nv = 0, ni = 0; for (const p of list) { nv += p.g.getAttribute('position').count; ni += p.g.index!.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  const v = new THREE.Vector3(), nm = new THREE.Matrix3(); let vo = 0, io = 0;
  for (const p of list) {
    const P = p.g.getAttribute('position'), N = p.g.getAttribute('normal'), U = p.g.getAttribute('uv'), I = p.g.index!;
    nm.getNormalMatrix(p.x);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(p.x); pos.set([v.x, v.y, v.z], (vo + i) * 3);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.set([v.x, v.y, v.z], (vo + i) * 3);
      uv[(vo + i) * 2] = U.getX(i); uv[(vo + i) * 2 + 1] = U.getY(i);
    }
    for (let i = 0; i < I.count; i++) idx[io + i] = I.getX(i) + vo;
    vo += P.count; io += I.count;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  return g;
}

/** A posed, dressed figure about six feet tall, standing on y = 0 and facing +z. */
/** `lefty`: bats (in a batting pose) or throws left, in place of the figure's own guess. `role`: 'bat' for the side at bat (a
 *  helmet where the era has one, no glove), 'field' or 'catcher' for the side in the field (a glove or the catcher's mitt
 *  in every pose, and the catcher's gear on). */
export interface FigOpt { lefty?: boolean; role?: 'bat' | 'field' | 'catcher'; /** umpires: a hot day (umpKit) */ warm?: boolean }
export function figure(kit: Kit, poseName: string, seed = 1, o: FigOpt = {}): THREE.Group {
  const year = kit.year ?? 1990;
  const isUmp = poseName === 'umpire' || poseName === 'umpStand', isCatcher = poseName === 'catcher' || o.role === 'catcher';
  if (isUmp) kit = umpKit(year, seed, o.warm ?? true);
  if (!kit.style || !kit.x) { const k = kitFor(year, 'CHN', true, seed); kit = { ...k, ...kit, style: kit.style ?? k.style, x: kit.x ?? k.x }; }
  const s = kit.style!, x = kit.x!, gear = gearFor(year, s.trim);
  const name = poseName === 'stand' ? 'idle' : poseName;
  let p = basePose(name, year, seed, gear);
  const gait = /^(run|walk)[A-D]$/.test(name), lefty = o.lefty ?? isLefty(name, seed);
  if (lefty && !gait) p = mirror(p);
  if (o.role === 'field' || o.role === 'catcher') {
    if (!p.glove && !p.bat) p.glove = 'glove';
    if (gait) p.gloveSide = lefty ? -1 : 1;
    if (isCatcher && p.glove) p.glove = 'mitt';
  }
  const hitter = name === 'batter' || name === 'batterStride' || name === 'ondeck' || name === 'swing' || name === 'swingFollow' || o.role === 'bat', coach = name === 'hands' || name === 'coach';
  const jacket = isUmp && s.cuff >= 1;
  const heavy = isUmp ? 1.1 + rnd(seed, 51) * 0.12 : coach ? 1.04 + rnd(seed, 51) * 0.12 : isCatcher ? 1.05 : 1 + rnd(seed, 51) * 0.05;
  const b = q(s.baggy), hv = q(heavy);

  const bins = new Map<THREE.Material, Part[]>();
  const add = (g: THREE.BufferGeometry, m: THREE.Material, mx: THREE.Matrix4) => { let l = bins.get(m); if (!l) bins.set(m, l = []); l.push({ g, x: mx }); };
  const T = (xx: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(xx, y, z);

  // trunk
  const pelM = euler(p.pelRot).setPosition(v3(p.pel));
  const chestM = pelM.clone().multiply(euler(p.spine).setPosition(0, WAIST, 0));
  const neckM = chestM.clone().multiply(euler(p.head).setPosition(0, NECK, 0.03));
  const headM = neckM.clone().multiply(T(0, 0.56, 0.05));
  add(geo.pelvis(b, hv), kit.pants, pelM);
  add(geo.belt(b, hv), x.belt, pelM);
  add(geo.torso(b, hv), kit.jersey, chestM);
  if (jacket) add(geo.coat(b, hv), kit.sleeve, chestM);
  if (s.collar) add(geo.collar(), kit.sleeve, chestM);
  if (x.number && !isCatcher) add(geo.patch(b, hv), x.number, chestM);
  add(geo.neck(), kit.skin, neckM);

  // head, cap or helmet
  const real = bodiesReady();
  if (real) { // one of the crowd's heads, older for umpires and coaches, in the player's own tone, hair and beard
    const r = rnd(seed, 29), who = x.dark ? (isUmp || coach || r < 0.45 ? 'm4' : 'm3') : isUmp || coach ? (r < 0.4 ? 'm1' : r < 0.75 ? 'm2' : 'm6') : r < 0.55 ? 'm0' : r < 0.93 || year < 1995 ? 'm1' : 'm5';
    const f = x.face, h = headGeo(who, f.long);
    const look = mapped(`real${who}${f.tone}${f.hair}${f.long}${f.facial}${f.v}`, () => faceTexture(who, f), 0.6); add(h.skin, look, headM); add(h.eyes, look, headM);
  } else { add(geo.head(), x.head, headM); add(geo.nose(), kit.skin, headM); add(geo.ear(1), kit.skin, headM); add(geo.ear(-1), kit.skin, headM); }
  const billLen = [0.2, 0.26, 0.3][s.capShape];
  const maskMat = M('mask', () => new THREE.MeshStandardMaterial({ map: PT.maskTexture(), roughness: 0.6, metalness: 0.3, alphaTest: 0.4, side: THREE.DoubleSide }));
  const masked = isCatcher || poseName === 'umpire';
  if (isCatcher && gear.catcherHead !== 'cap') {
    add(geo.crown(3), x.helmet, headM);
    if (gear.catcherHead === 'hockey') add(geo.shell(), x.helmet, headM);
  } else if (hitter && s.helmet !== 'none' || coach && gear.coachHelmet) {
    add(geo.crown(3), x.helmet, headM); add(geo.bill(billLen), x.helmet, headM.clone().multiply(T(0, 0.15, 0.06)));
    if (hitter && s.helmet === 'flap' && (year >= 1986 || rnd(seed, 52) < 0.7)) add(geo.flap(p.flap ?? 1), x.helmet, headM);
  } else {
    const capM = isCatcher ? headM.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI)) : headM;   // catchers turned the cap round under the mask
    add(geo.crown(s.capShape), kit.cap, capM); add(geo.bill(masked && !isCatcher ? 0.14 : billLen), x.bill, capM.clone().multiply(T(0, 0.17, 0.03)));
  }
  if (masked) add(geo.mask(), maskMat, headM);

  // legs: plant the feet, then solve the knees
  const knee: Record<number, THREE.Vector3> = {};
  const long = s.hem >= 0.9 && !x.highSock, hem = x.highSock ? 0.2 : s.hem;
  const guardMat = isCatcher ? mapped(`rib${gear.guards}`, () => PT.ribTexture(gear.guards), gear.guardGloss ? 0.45 : 0.85, { side: THREE.DoubleSide }) : null;
  const leg = (side: 1 | -1, f: Foot, pole?: V3) => {
    const hip = new THREE.Vector3(HIPX * side, 0, 0).applyMatrix4(pelM);
    const yaw = f[2] ?? 0, lift = f[3] ?? 0, ank = new THREE.Vector3(f[0], ANK + lift, f[1]);
    const fwd = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    const pl = pole ? v3(pole) : fwd.clone();
    const kn = ik(hip, ank, THIGH, SHIN, pl); knee[side] = kn;
    add(geo.thigh(b), kit.pants, segM(hip, kn, pl));
    const shinM = segM(kn, ank, pl.clone().add(fwd));
    if (long) add(geo.shin(q(b * (year >= 1998 ? 1.08 : 1)), true), kit.pants, shinM);
    else { add(geo.shin(1, false), kit.socks, shinM); add(geo.cuff(b, hem, s.fabric === 'knit' || s.hem > 0.3), kit.pants, shinM); }
    if (guardMat) add(geo.guard(), guardMat, shinM);
    add(geo.shoe(), x.shoe, T(ank.x, ank.y, ank.z).multiply(new THREE.Matrix4().makeRotationY(yaw)).multiply(new THREE.Matrix4().makeRotationX(Math.asin(Math.min(0.9, lift / 0.62)))));
  };
  leg(1, p.fL, p.kL); leg(-1, p.fR, p.kR);

  // arms: place the hands, then solve the elbows
  const fwdZ = new THREE.Vector3(0, 0, 1);
  const sleeveB = q(s.fabric === 'knit' ? 0.9 : b), handMat = hitter && x.hands ? x.hands : kit.skin;
  const wrists: Record<number, { w: THREE.Vector3; dir: THREE.Vector3 }> = {};
  const arm = (side: 1 | -1, h: V3 | 'knee', pole: V3 | undefined, palm: V3 | undefined) => {
    const sh = new THREE.Vector3(SHX * side, SHY, 0).applyMatrix4(chestM);
    let wr: THREE.Vector3;
    if (h === 'knee') { const top = knee[side].clone().add(new THREE.Vector3(0, 0.2, 0.06)); wr = top.clone().addScaledVector(sh.clone().sub(top).normalize(), 0.38); }
    else wr = v3(h);
    const el = ik(sh, wr, UARM, FARM, pole ? v3(pole) : new THREE.Vector3(0.6 * side, -0.4, -0.8));
    const upM = segM(sh, el, fwdZ), foreM = segM(el, wr, fwdZ);
    const bare = x.under ?? kit.skin;
    if (s.sleeve < 0.97) add(geo.upperArm(), bare, upM);
    if (s.sleeve > 0) add(geo.sleeve(sleeveB, q(s.sleeve)), kit.sleeve, upM);
    if (s.cuff >= 1) add(geo.foreSleeve(1, 1), kit.sleeve, foreM); else { add(geo.forearm(), bare, foreM); if (s.cuff > 0) add(geo.foreSleeve(sleeveB, s.cuff), kit.sleeve, foreM); }
    const dir = wr.clone().sub(el).normalize(); wrists[side] = { w: wr, dir };
    const gloved = p.glove && side === (p.gloveSide ?? 1);
    if (gloved) {
      const [L, w, t] = p.glove === 'mitt' ? gear.mitt : gear.glove, gd = p.gloveDir ? v3(p.gloveDir).normalize() : dir;
      add(geo.glove(L, w, t), x.glove, segM(wr, wr.clone().add(gd), p.gloveFace ? v3(p.gloveFace) : fwdZ));
    } else add(real ? handGeo(!!p.fist, side) : geo.hand(!!p.fist), handMat, segM(wr, wr.clone().add(dir), palm ? v3(palm) : new THREE.Vector3(-side, 0, 0.2)));
  };
  arm(1, p.hL, p.eL, p.palmL); arm(-1, p.hR, p.eR, p.palmR);

  if (p.bat) {
    const d = v3(p.bat).normalize(), hnd = wrists[p.batHand ?? 1], grip = hnd.w.clone().addScaledVector(hnd.dir, 0.2);
    const knob = grip.clone().addScaledVector(d, -0.14);
    add(geo.bat(gear.bat.len, gear.bat.handle, gear.bat.barrel), x.bat, segM(knob, knob.clone().sub(d), fwdZ).multiply(new THREE.Matrix4().makeRotationX(Math.PI)));
  }

  // protective gear
  if (isCatcher) add(geo.protector(b, year < 1960), mapped(`rib${gear.protector}`, () => PT.ribTexture(gear.protector), 0.85, { side: THREE.DoubleSide }), chestM.clone().multiply(T(0, 0, 0.05)));
  if (poseName === 'umpire' && gear.balloon) add(geo.balloon(), flat('#4a4334', 0.85), chestM);

  const root = new THREE.Group();
  for (const [m, list] of bins) { const mesh = new THREE.Mesh(mergeParts(list), m); mesh.castShadow = true; root.add(mesh); }
  root.scale.set(x.build[0] * x.build[1], x.build[1], x.build[0] * x.build[1]);
  if (!real) root.userData.again = () => figure(kit, poseName, seed, o);   // for when the real heads arrive (upgrade)
  return root;
}
/** Give a figure built before the real heads were in its parts again, now with them. Same figure, place and pose. */
function upgrade(f: THREE.Group) {
  const again = f.userData.again as (() => THREE.Group) | undefined; if (!again || !bodiesReady()) return;
  delete f.userData.again; const n = again();
  for (const c of [...f.children]) { f.remove(c); (c as THREE.Mesh).geometry.dispose(); }
  for (const c of [...n.children]) { c.userData.feature = 'players'; f.add(c); }
}

// ---- the scene -------------------------------------------------------------------------------

export interface Lineup { home: string; vis: string; hlu: [string, number][]; vlu: [string, number][]; date: string; /** Retrosheet's temperature, F */ temp?: number }
const POS_NAME = ['', 'Pitcher', 'Catcher', 'First base', 'Second base', 'Third base', 'Shortstop', 'Left field', 'Center field', 'Right field'];
/** Where each fielder stands: [u, v, pose]. Index = scoring position number. */
const SPOTS: Record<number, [number, number, string]> = {
  1: [42.3, 42.3, 'pitcher'], 2: [-3.3, -3.3, 'catcher'], 3: [84, 19, 'ready'], 4: [116, 72, 'ready'], 5: [19, 84, 'ready'], 6: [68, 119, 'ready'], // 5 third base, 6 shortstop
  7: [98, 258, 'outfield'], 8: [222, 222, 'outfield'], 9: [258, 98, 'outfield'],
};

/** `bench`: places along the dugout rails from the park ([u, v, home 1 or 0, k]). */
export interface PenSpot { u: number; v: number; home: boolean; fu: number; fv: number; pose: string }
export function buildPlayers(year: number, lu: Lineup | null, bench: number[][] = [], pens: PenSpot[] = []): THREE.Group {
  const g = new THREE.Group(); g.name = 'players';
  const homeTeam = lu?.home ?? 'CHN', visTeam = lu?.vis ?? 'PIT';
  let n = 0;
  // a hot day for the umpires' shirts: 75 F or more where Retrosheet records it, else a June to August game (assumptions)
  const warm = lu?.temp != null ? lu.temp >= 75 : !lu || /^0[678]$/.test(lu.date.slice(4, 6));
  const umpOpt = (pose: string): FigOpt => (pose.startsWith('ump') ? { warm } : {});
  const face = (f: THREE.Object3D, u: number, v: number, faceU: number, faceV: number) => { f.rotation.y = Math.atan2(faceU - u, -(faceV - v)); };
  const place = (u: number, v: number, pose: string, homeSide: boolean, faceU: number, faceV: number, who: string, role: string, y = 0) => {
    n++;
    const f = figure(kitFor(year, homeSide ? homeTeam : visTeam, homeSide, n + year), pose, n + year, umpOpt(pose));
    f.position.copy(V(u, v, y)); face(f, u, v, faceU, faceV);
    f.userData.player = { who, role, team: homeSide ? homeTeam : visTeam };
    f.traverse(m => { m.userData.feature = 'players'; });
    g.add(f); return f;
  };
  /** The same player (same kit and build) in other poses, hidden until the game loop shows them. */
  const alt = (base: THREE.Group, poses: string[], homeSide: boolean) => [base, ...poses.map(pose => {
    const f = figure(kitFor(year, homeSide ? homeTeam : visTeam, homeSide, n + year), pose, n + year, umpOpt(pose));
    f.position.copy(base.position); f.rotation.copy(base.rotation); f.userData.player = base.userData.player; f.visible = false;
    f.traverse(m => { m.userData.feature = 'players'; }); g.add(f); return f;
  })];
  const lefty = (pose: string) => isLefty(pose, n + 1 + year);
  const fielders: { f: THREE.Group[]; u: number; v: number; out: boolean }[] = [];
  let pitcher: THREE.Group[] = [], pU = 0, pV = 0, pitchSide = 1, catcher: THREE.Group | null = null;
  // defense: the home side, at its starting positions
  for (let pos = 1; pos <= 9; pos++) {
    const [u, v, pose] = SPOTS[pos];
    const who = lu?.hlu.find(x => x[1] === pos)?.[0] ?? '';
    let fu = pos === 2 ? 60 : 0.6, fv = pos === 2 ? 60 : 0.6;
    // from the set a pitcher stands side-on: a right-hander faces third base, a left-hander first
    const side = lefty(pose) ? 1 : -1;
    if (pos === 1 && pitcherSet(year)) { fu = u + side; fv = v - side; }
    const f = place(u, v, pose, true, fu, fv, who, POS_NAME[pos], pos === 1 ? 0.75 : 0);
    if (pos === 1) {
      // the delivery is drawn side-on whatever the era: before 1980 the wind-up faced the plate, so the later poses turn
      pitcher = alt(f, ['pitchKick', 'pitchRelease', 'pitchFollow'], true); pU = u; pV = v; pitchSide = side;
      for (const k of pitcher.slice(1)) face(k, u, v, u + side, v - side);
    } else if (pos === 2) catcher = f;
    else fielders.push({ f: alt(f, ['readySet'], true), u, v, out: pos >= 7 });
  }
  // offense: visiting leadoff man at the plate, next man on deck, coaches in their boxes
  const south = lefty('batter') ? -1 : 1;   // right-handed hitters stand on the third-base side
  const batter = alt(place(0.7 - 2.75 * south, 0.7 + 2.75 * south, 'batter', false, 0.7, 0.7, lu?.vlu[0]?.[0] ?? '', 'Batting, leading off'), ['batterStride'], false);
  const ondeck = place(37, -22, 'ondeck', false, 0, 0, lu?.vlu[1]?.[0] ?? '', 'On deck');
  const coaches = [place(85, -19, 'coach', false, 20, 20, '', 'First-base coach'), place(-19, 85, 'coach', false, 20, 20, '', 'Third-base coach')];
  // the home side's coaches, for when the Cubs bat in the game from Retrosheet
  const homeCoaches = [place(85, -19, 'coach', true, 20, 20, '', 'First-base coach'), place(-19, 85, 'coach', true, 20, 20, '', 'Third-base coach')];
  homeCoaches.forEach(c => { c.visible = false; });
  // umpires: two-man crews into the early 1930s, three until 1952, four since
  const ump = alt(place(-6.1, year < 1921 ? -6.1 : -6.1 + 0.9 * south, 'umpire', true, 60, 60, '', 'Home-plate umpire'), ['umpStand'], true);
  place(99, -7, 'umpStand', true, 40, 40, '', year < 1933 ? 'Base umpire' : 'First-base umpire').userData.ump = true;
  if (year >= 1933) place(-7, 99, 'umpStand', true, 40, 40, '', 'Third-base umpire').userData.ump = true;
  if (year >= 1952) place(99, 110, 'umpStand', true, 40, 40, '', 'Second-base umpire').userData.ump = true;
  // relievers warming up in the bullpens (1937-2016)
  const penArms: THREE.Group[][] = [];
  for (const p of pens) {
    const f = place(p.u, p.v, p.pose, p.home, p.fu, p.fv, '', p.pose === 'catcher' ? 'Bullpen catcher' : p.home ? 'Cubs reliever' : 'Visiting reliever', p.pose === 'pitcher' ? 0.8 : 0);
    if (p.pose === 'pitcher') penArms.push(alt(f, ['pitchKick', 'pitchRelease', 'pitchFollow'], p.home));
  }
  // the rest of both teams along the dugout rails, watching
  // the dugouts, for players coming off the field: the middle of each side's bench
  const dug: { home: [number, number]; vis: [number, number] } = { home: [-32, 92], vis: [92, -32] };
  for (const home of [1, 0]) { const b = bench.filter(x => x[2] === home); if (b.length) { const c: [number, number] = [b.reduce((a, x) => a + x[0], 0) / b.length, b.reduce((a, x) => a + x[1], 0) / b.length]; if (home) dug.home = c; else dug.vis = c; } }
  for (const [u, v, home, k, y] of bench) if (hash(k * 3.1 + home + year) < 0.8) place(u, v, 'hands', home === 1, 60 + (k - 3) * 12, 60 - (k - 3) * 12, '', home === 1 ? 'In the home dugout' : 'In the visitors\' dugout', y ?? -1);

  // ---- the game loop: one pitch every ten seconds, taken for a strike, and the ball thrown back --------------------------
  // Timing from an ordinary big-league pitch: about 0.45 s from the hand to the mitt at 90 mph over 55 ft.
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf4f1e8, roughness: 0.6 }));
  ball.userData.feature = 'players'; ball.visible = false; ball.castShadow = false; g.add(ball);
  // Kept at least two pixels across. A ball in the air 300 ft away is about 3 minutes of arc, which the eye picks out from the
  // stands, but on a screen it is under a pixel and vanishes. Scaled at draw time, from the camera that draws it.
  const ballAt = new THREE.Vector3(), camAt = new THREE.Vector3();
  ball.onBeforeRender = (r, _s, cam) => {
    if (!(cam as THREE.PerspectiveCamera).isPerspectiveCamera) return;
    const c = cam as THREE.PerspectiveCamera, h = r.getContext().drawingBufferHeight || 600;
    const d = camAt.setFromMatrixPosition(c.matrixWorld).distanceTo(ball.getWorldPosition(ballAt)), px = 2 * d * Math.tan(THREE.MathUtils.degToRad(c.fov) / 2) / h;
    const k = Math.max(1, px / 0.16);
    if (Math.abs(ball.scale.x - k) > 1e-3) { ball.scale.setScalar(k); ball.updateMatrixWorld(); }
  };
  const show =(set: THREE.Group[], i: number) => set.forEach((f, k) => { f.visible = k === i; });
  const base = new Map<THREE.Object3D, THREE.Vector3>(), at = (o: THREE.Object3D) => { let b = base.get(o); if (!b) base.set(o, b = o.position.clone()); return b; };
  const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const lerpV = (a: THREE.Vector3, b: THREE.Vector3, k: number, arc = 0) => new THREE.Vector3().lerpVectors(a, b, k).add(new THREE.Vector3(0, arc * 4 * k * (1 - k), 0));
  const delivery = (t: number) => (t < 4.0 ? 0 : t < 4.45 ? 1 : t < 4.62 ? 2 : t < 6.2 ? 3 : 0);
  const T_REL = 4.6, T_MITT = 5.05, T_BACK = 7.2, T_GLOVE = 8.25;
  g.userData.tick = (t: number) => {
    for (const o of [...pitcher, ...batter, ...ump, ondeck, ...coaches, ...fielders.flatMap(f => f.f)]) at(o);
    // the pitcher: set, kick, release, follow through; then back to the rubber
    show(pitcher, delivery(t));
    if (pitcher.length) { const k = delivery(t) === 3 ? ease((t - 4.62) / 0.4) * (1 - ease((t - 5.6) / 0.6)) : 0; for (const f of pitcher) f.position.copy(at(f)).add(V(-1.2 * k, -1.2 * k, 0)); }
    // the ball: out of the hand to the mitt; held; lobbed back to the pitcher's glove
    const p0 = at(pitcher[0] ?? ball), rel = V(pU - 2.6, pV - 2.6, 6.2 + 0.75), mitt = V(-2.6, -2.6, 2.3), glove = V(pU - 0.6, pV - 0.6, 4.8 + 0.75); void p0;
    if (t >= T_REL && t < T_MITT) { ball.visible = true; ball.position.copy(lerpV(rel, mitt, (t - T_REL) / (T_MITT - T_REL), -0.6)); }
    else if (t >= T_BACK && t < T_GLOVE) { ball.visible = true; ball.position.copy(lerpV(V(-3, -3, 5), glove, (t - T_BACK) / (T_GLOVE - T_BACK), 7)); }
    else ball.visible = false;
    // the batter strides and takes it; the umpire rises to call it and settles again
    show(batter, t >= 4.35 && t < 6.6 ? 1 : 0);
    show(ump, t >= 5.35 && t < 7.0 ? 1 : 0);
    // fielders: upright between pitches, down in the set as the pitcher comes set, a step in with the pitch, then back
    for (const fl of fielders) {
      const set = t >= 3.2 && t < 6.0; show(fl.f, set ? 1 : 0);
      const toPlate = new THREE.Vector3(-fl.u, 0, fl.v).normalize(), step = (fl.out ? 3 : 1.6) * (ease((t - 4.3) / 0.5) - ease((t - 6.2) / 2.5));
      const drift = (fl.out ? 1.2 : 0.4) * Math.sin(2 * Math.PI * t / 10 + fl.u * 0.1);
      for (const f of fl.f) f.position.copy(at(f)).addScaledVector(toPlate, step).add(new THREE.Vector3(drift, 0, 0));
    }
    // the man on deck takes practice swings; the coaches shift their weight
    ondeck.rotation.y = (ondeck.userData.y0 ??= ondeck.rotation.y) + 0.35 * Math.sin(2 * Math.PI * t * 3 / 10);
    coaches.forEach((c, i) => { c.rotation.y = (c.userData.y0 ??= c.rotation.y) + 0.12 * Math.sin(2 * Math.PI * (t + i * 3) / 10); });
    // relievers in the bullpen throw on their own count, half a cycle off the game
    penArms.forEach((set, i) => show(set, delivery((t + 5 + i * 2.3) % 10)));
  };
  void pitchSide;

  // ---- the featured game, play by play (plays.ts) ----------------------------------------------------------------------
  // Once its plays arrive the ten-second loop gives way: both sides take their turns, each player in his own figure (built
  // the first time a pose is needed, then kept), batting and throwing with the hands Retrosheet's rosters give.
  // (the loop's catcher among them: left crouching, he doubled the game's catcher whenever that one stood up, or the Cubs batted)
  // The real heads and hands come after the first picture: those in sight change at once, the hidden poses a few at a time.
  if (!bodiesReady()) onHumans(() => {
    const here = () => { let o: THREE.Object3D | null = g; while (o && !(o as THREE.Scene).isScene) o = o.parent; return !!o; };
    if (!here()) return; const all = g.children.filter(c => c.userData.again) as THREE.Group[], rest = all.filter(f => !f.visible);
    for (const f of all) if (f.visible) upgrade(f);
    for (const b of blendOf.values()) { g.remove(b); b.children.forEach(c => (c as THREE.Mesh).geometry.dispose()); } blendOf.clear();
    const some = () => { const t = performance.now(); while (rest.length && performance.now() - t < 8) upgrade(rest.pop()!); if (rest.length && here()) setTimeout(some, 30); }; some();
  });
  const loopFigures = [...pitcher, ...(catcher ? [catcher] : []), ...batter, ondeck, ...coaches, ...fielders.flatMap(f => f.f)];
  let game: Game | null = null;
  const teams: [string, string] = [visTeam, homeTeam];
  const cast = new Map<string, THREE.Group>(), lit = new Set<THREE.Group>();
  const seedOf = (id: string) => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 100003; return h; };
  const castFig = (a: ActorState, batting: boolean) => {
    const role = batting ? 'bat' : a.pos === 2 ? 'catcher' : 'field', key = `${a.id}|${a.pose}|${a.lefty ? 1 : 0}|${role}`;
    let f = cast.get(key);
    if (!f) {
      const seed = seedOf(a.id) + year, home = a.team === 1;
      f = figure(kitFor(year, teams[a.team], home, seed), a.pose, seed, { lefty: a.lefty, role });
      f.userData.player = { who: game?.names.get(a.id) ?? '', role: a.pos ? POS_NAME[a.pos] : batting ? 'At bat or on base' : '', team: teams[a.team] };
      // built hidden: tickGame shows it. A pose first reached through the easing draws the easing copy, not this figure, so
      // a figure built visible stood at home plate (its own origin) until it was next drawn, one ghost for every new pose
      f.traverse(m => { m.userData.feature = 'players'; }); f.visible = false; g.add(f); cast.set(key, f);
    }
    return f;
  };
  g.userData.setPlays = (file: PlaysFile, minutes: number | null) => {
    game = new Game(file, year, minutes, dug);
    const vt = file.rec.find(r => r[0] === 'i' && r[1] === 'visteam')?.[2], ht = file.rec.find(r => r[0] === 'i' && r[1] === 'hometeam')?.[2];
    if (vt) teams[0] = String(vt); if (ht) teams[1] = String(ht);
    for (const f of loopFigures) f.visible = false;
    return game;
  };
  // Easing between poses. A change of pose is drawn over BLEND seconds of game time: the old pose's vertices slide to the new
  // one's in a scratch copy of the new figure that shares its index and uv. That works between figures built from the same
  // parts (the same materials and vertex counts: the poses of one player in one role, nearly always); anything else, and any
  // jump of the clock (a cut in the highlights), changes at once. Short enough that a limb's straight-line path between two
  // poses reads as motion, not as the limb shrinking on its way.
  const BLEND = 0.12;
  const sameParts = (a: THREE.Group, b: THREE.Group) => a.children.length === b.children.length && a.children.every((m, i) => {
    const x = m as THREE.Mesh, y = b.children[i] as THREE.Mesh;
    return x.material === y.material && x.geometry.getAttribute('position').count === y.geometry.getAttribute('position').count;
  });
  const blendOf = new Map<THREE.Group, THREE.Group>();
  const blendFig = (to: THREE.Group) => {
    let bg = blendOf.get(to);
    if (bg) return bg;
    bg = new THREE.Group(); bg.name = 'poseBlend'; bg.scale.copy(to.scale); bg.userData.player = to.userData.player;
    for (const c of to.children) {
      const m = c as THREE.Mesh, src = m.geometry, n = src.getAttribute('position').count, geo = new THREE.BufferGeometry();
      geo.setIndex(src.index); geo.setAttribute('uv', src.getAttribute('uv'));
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
      if (!src.boundingSphere) src.computeBoundingSphere();
      geo.boundingSphere = src.boundingSphere!.clone(); geo.boundingSphere.radius += 4;   // the old pose may reach further
      const mesh = new THREE.Mesh(geo, m.material); mesh.castShadow = true; mesh.userData.feature = 'players'; bg.add(mesh);
    }
    bg.visible = false; g.add(bg); blendOf.set(to, bg);
    return bg;
  };
  const mix = (bg: THREE.Group, from: THREE.Group, to: THREE.Group, k: number) => bg.children.forEach((c, i) => {
    const geo = (c as THREE.Mesh).geometry, a = (from.children[i] as THREE.Mesh).geometry, b = (to.children[i] as THREE.Mesh).geometry;
    const P = geo.getAttribute('position') as THREE.BufferAttribute, N = geo.getAttribute('normal') as THREE.BufferAttribute;
    const pa = a.getAttribute('position').array, pb = b.getAttribute('position').array, na = a.getAttribute('normal').array, nb = b.getAttribute('normal').array;
    const po = P.array as Float32Array, no = N.array as Float32Array;
    for (let j = 0; j < po.length; j++) po[j] = pa[j] + (pb[j] - pa[j]) * k;
    for (let j = 0; j < no.length; j += 3) {
      const x = na[j] + (nb[j] - na[j]) * k, y = na[j + 1] + (nb[j + 1] - na[j + 1]) * k, z = na[j + 2] + (nb[j + 2] - na[j + 2]) * k, l = Math.hypot(x, y, z) || 1;
      no[j] = x / l; no[j + 1] = y / l; no[j + 2] = z / l;
    }
    P.needsUpdate = true; N.needsUpdate = true;
  });
  // turning is eased too: the heading closes on the one asked for by the shorter way round, nine tenths of the way in TURN
  // seconds. It follows the target each tick rather than starting a new turn whenever the target moves: restarted from where
  // it stood, a heading that changed every tick (a man shuffling along a lead, the first baseman stepping off) never turned.
  const TURN = 0.15, turn = (a: number, b: number, k: number) => { const d = ((b - a) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI; return a + d * k; };
  // (`seen`: when the actor was last drawn; one who comes back after a spell off the field starts afresh, not from his last pose)
  const posed = new Map<string, { to: THREE.Group; from: THREE.Group | null; t0: number; face: number; seen: number }>();
  let lastGs: number | null = null;
  /** Draw the game at `gs` seconds on its clock; returns the frame for the crowd, the scoreboard and the caption. */
  g.userData.tickGame = (gs: number): Frame | null => {
    if (!game) return null;
    const fr = game.frame(gs), now = new Set<THREE.Group>();
    const jump = lastGs === null || gs < lastGs - 1e-6 || gs - lastGs > 0.5, dt = jump ? 0 : gs - lastGs!; lastGs = gs;
    const kTurn = 1 - Math.pow(0.1, dt / TURN);
    for (const a of fr.actors) {
      const f = castFig(a, a.pos === undefined);   // anyone without a place in the field is batting or running
      const key = `${a.id}|${a.team}`;
      let st = posed.get(key);
      if (!st || jump || gs - st.seen > 0.5) posed.set(key, st = { to: f, from: null, t0: gs, face: a.face, seen: gs });
      else if (st.to !== f) { st.from = st.to; st.to = f; st.t0 = gs; }
      st.face = turn(st.face, a.face, kTurn); st.seen = gs;
      const k = (gs - st.t0) / BLEND;
      let d = f;
      if (st.from && k < 1 && sameParts(st.from, f)) { d = blendFig(f); mix(d, st.from, f, ease(k)); }
      else st.from = null;
      d.position.copy(V(a.u, a.v, a.y ?? 0)); d.rotation.y = st.face; d.visible = true; now.add(d);
    }
    for (const f of lit) if (!now.has(f)) f.visible = false;
    lit.clear(); for (const f of now) lit.add(f);
    if (fr.ball) { ball.visible = true; ball.position.copy(V(fr.ball[0], fr.ball[1], fr.ball[2])); } else ball.visible = false;
    // the plate umpire crouches behind the catcher for each pitch; the batting side's coaches are in the boxes
    const r = fr.rel; show(ump, r > -1.2 && r < 1.6 ? 0 : 1);
    const batting = fr.hud.phase === 'game' && !/^(Middle|End)/.test(fr.hud.text) ? fr.hud.half : -1;
    coaches.forEach(c => { c.visible = batting === 0; }); homeCoaches.forEach(c => { c.visible = batting === 1; });
    // relievers in the bullpen keep throwing on their own count
    const t10 = ((gs % 10) + 10) % 10; penArms.forEach((set, i) => show(set, delivery((t10 + 5 + i * 2.3) % 10)));
    return fr;
  };
  return g;
}
