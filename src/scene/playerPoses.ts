// The poses that were not recorded: a catcher in his crouch, a fielder set for the pitch, a man leading off, umpires and coaches
// standing about. Read from ordinary broadcast footage and photographs, not from any one picture. Written for a six-foot figure
// facing +z with its left at +x, feet planted; playerRig.ts puts them on the players' skeleton (`authored`) and moves them.
import { hash } from './geom';
import type { GearEra } from './uniforms';

export type V3 = [number, number, number];
/** [x, z, yaw, heel lift] */
type Foot = [number, number, number?, number?];
export interface AuthoredPose {
  pel: V3; pelRot?: V3; spine?: V3; head?: V3;
  fL: Foot; fR: Foot; kL?: V3; kR?: V3;
  hL: V3 | 'knee'; hR: V3 | 'knee'; eL?: V3; eR?: V3; palmL?: V3; palmR?: V3;
  glove?: 'glove' | 'mitt'; gloveSide?: 1 | -1; gloveDir?: V3; gloveFace?: V3;
}

const D = Math.PI / 180;
export const rnd = (seed: number, k: number) => hash(seed * 7.13 + k * 13.7);

/** Whether the figure in this role bats or throws left-handed; the scene needs it to stand a batter on the right side of the plate. */
export function isLefty(pose: string, seed: number): boolean {
  const r = rnd(seed, 9);
  return pose === 'batter' || pose === 'ondeck' ? r < 0.34 : pose === 'pitcher' ? r < 0.27 : pose === 'outfield' ? r < 0.2 : false;
}
export function stillPose(name: string, year: number, seed: number, gear: GearEra): AuthoredPose {
  const a = rnd(seed, 1), b = rnd(seed, 2), c = rnd(seed, 3);
  const j = (k: number, amt: number) => (rnd(seed, k) - 0.5) * 2 * amt;
  switch (name) {
    case 'catcher': {
      const y = gear.squat, deep = y < 1.5, lift = deep ? 0.2 : y < 1.7 ? 0.1 : 0.03, pitch = deep ? 8 : y < 1.7 ? 16 : 26;
      return {
        pel: [0, y, -0.46], pelRot: [pitch * D, 0, 0], spine: [(deep ? 22 : 24) * D, 0, 0], head: [-(pitch + 16) * D, 0, 0],
        fL: [0.82, 0.12, 36 * D, lift], fR: [-0.8, 0.0, -38 * D, lift], kL: [0.75, 0.1, 0.7], kR: [-0.75, 0.1, 0.7],
        hL: [0.12, y + 1.0, y < 1.7 ? 1.72 : 1.85], eL: [0.9, -0.6, -0.1],
        hR: year >= 1968 ? [-0.72, y + 0.2, -0.5] : [-0.3, y + 0.92, y < 1.7 ? 1.5 : 1.62], eR: year >= 1968 ? [-1, 0, -0.6] : [-0.9, -0.6, -0.1],
        glove: 'mitt', gloveDir: [0.1, 1, 0.25], gloveFace: [0, -0.2, 1],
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
      if (name === 'readySet') return {   // set for the pitch: wide base, glove low and open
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
      if (a < 0.6) return {   // hands on knees
        pel: [0, 2.74 + j(12, 0.06), -0.5], pelRot: [28 * D, 0, 0], spine: [18 * D, 0, 0], head: [-36 * D, j(14, 8) * D, 0],
        fL: [0.74, 0.06, 18 * D], fR: [-0.72, -0.04, -18 * D], kL: [0.25, 0, 1], kR: [-0.25, 0, 1],
        hL: 'knee', hR: 'knee', eL: [1, 0.2, -0.2], eR: [-1, 0.2, -0.2], glove: 'glove', gloveDir: [0.15, -0.8, 0.6], gloveFace: [0, 0.5, 1],
      };
      if (a < 0.9) return {  // easy athletic stance, glove in front of the belt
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
    case 'readyDeep': return {   // an outfielder as the pitch comes: knees bent, hands off them, not down as low as an infielder
      pel: [0, 2.78, -0.36], pelRot: [22 * D, 0, 0], spine: [14 * D, 0, 0], head: [-30 * D, 0, 0],
      fL: [0.74, 0.12, 18 * D], fR: [-0.7, -0.1, -20 * D], kL: [0.25, 0, 1], kR: [-0.25, 0, 1],
      hL: [0.42, 2.5, 1.05], hR: [-0.46, 2.55, 0.98], eL: [1, -0.3, -0.3], eR: [-1, -0.3, -0.3], glove: 'glove', gloveDir: [0, -0.8, 0.55], gloveFace: [0, 0.4, 1],
    };
    case 'sign': return {   // a pitcher leaning in for the catcher's sign, the glove on his front knee, the ball behind his hip
      pel: [0.02, 2.96, -0.42], pelRot: [34 * D, 0, 0], spine: [22 * D, 0, 0], head: [-50 * D, 0, 0],
      fL: [0.3, 0.5, 6 * D], fR: [-0.32, -0.2, -26 * D], kL: [0.1, 0, 1], kR: [-0.2, 0, 1],
      hL: [0.36, 2.5, 0.92], hR: year < 1920 || b < 0.4 ? [-0.36, 3.1, -0.72] : [-0.72, 2.6, 0.02], eL: [1, 0, -0.4], eR: [-1, 0, -0.5], glove: 'glove', gloveDir: [0.1, -0.8, 0.6], gloveFace: [-0.6, 0.2, 0.5],
    };
    // a coach's signs, one touch of the hand each: cap, chest, left arm, belt, ear
    case 'sign1': case 'sign2': case 'sign3': case 'sign4': case 'sign5': {
      const k = +name[4] - 1, H: V3[] = [[-0.12, 5.86, 0.5], [0.12, 4.5, 0.62], [0.52, 3.9, 0.5], [-0.1, 3.4, 0.6], [-0.42, 5.5, 0.22]], low = k === 2;
      return { pel: [0.05, 3.03, 0], pelRot: [0, 0, -3 * D], spine: [4 * D, 0, 2 * D], head: [0, 0, 0], fL: [0.46, 0.05, 18 * D], fR: [-0.4, -0.03, -14 * D],
        hL: low ? [0.6, 3.5, 0.62] : [0.72, 3.0, 0.2], eL: [1, -0.2, -0.6], hR: H[k], eR: [-1, -0.5, 0.1], palmR: [0.4, 0, -1] };
    }
    case 'umpSet': return {   // an umpire on the bases, hands on knees for the pitch
      pel: [0, 2.78, -0.48], pelRot: [26 * D, 0, 0], spine: [18 * D, 0, 0], head: [-36 * D, 0, 0],
      fL: [0.72, 0.04, 18 * D], fR: [-0.72, -0.04, -18 * D], kL: [0.25, 0, 1], kR: [-0.25, 0, 1], hL: 'knee', hR: 'knee', eL: [1, 0.2, -0.2], eR: [-1, 0.2, -0.2],
    };
    case 'await': return {   // waiting for a throw: up on his toes, the glove shown at the chest
      pel: [0.03, 2.84, -0.2], pelRot: [12 * D, 0, 0], spine: [8 * D, 0, 0], head: [-14 * D, 0, 0],
      fL: [0.7, 0.22, 16 * D], fR: [-0.66, -0.14, -18 * D, 0.08], kL: [0.2, 0, 1], kR: [-0.2, 0, 1],
      hL: [0.3, 3.9, 1.25], hR: [-0.45, 3.4, 0.9], eL: [1, -0.5, -0.4], eR: [-1, -0.4, -0.5], glove: 'glove', gloveDir: [-0.1, 0.9, 0.4], gloveFace: [0, 0.1, 1],
    };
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
    case 'catchUp': return {
      // the glove up and open above the head, the bare hand beside it to cover the ball
      pel: [0, 3.04, 0], pelRot: [-2 * D, 0, 0], spine: [-6 * D, 0, 0], head: [-26 * D, 0, 0],
      fL: [0.42, 0.16, 12 * D], fR: [-0.4, -0.1, -12 * D, 0.1],
      hL: [0.28, 6.15, 0.62], eL: [1, -0.3, 0], hR: [-0.1, 5.86, 0.58], eR: [-1, -0.5, 0],
      glove: 'glove', gloveDir: [0, 1, 0.25], gloveFace: [0, 0.1, 1],
    };
    case 'umpStrike': return {
      // a strike: up out of the crouch, the right fist out at the shoulder
      pel: [0, 2.98, -0.1], pelRot: [6 * D, -10 * D, 0], spine: [4 * D, -14 * D, 0], head: [-6 * D, 16 * D, 0],
      fL: [0.7, 0.16, 18 * D], fR: [-0.7, -0.1, -20 * D], hL: [0.62, 3.2, 0.42], eL: [1, -0.2, -0.6], hR: [-1.25, 5.25, 0.75], eR: [-1, -0.6, -0.2], palmR: [1, 0, 0.3],
    };
    case 'slide': return {
      // into the base feet first: the near leg out straight, the other folded under it, leaning back on the hip
      pel: [0, 0.5, -1.5], pelRot: [-40 * D, 12 * D, 10 * D], spine: [-4 * D, 0, 0], head: [30 * D, 0, 0],
      fL: [0.2, 1.05, 4 * D, 0.12], fR: [0.3, -0.35, 60 * D, 0.12], kL: [0, 1, 0.1], kR: [-1, 0.35, 0.3],
      hL: [0.95, 2.2, -1.9], eL: [0.6, -0.4, -1], hR: [-0.95, 1.9, -2.2], eR: [-0.6, -0.4, -1],
    };
    case 'lead': return {
      // a runner off his base: low and wide, hands out over the knees, weight on the balls of the feet
      pel: [j(11, 0.04), 2.66, -0.3], pelRot: [22 * D, 0, 0], spine: [14 * D, 0, 0], head: [-30 * D, j(14, 8) * D, 0],
      fL: [0.96, 0.04, 20 * D, 0.08], fR: [-0.96, -0.04, -20 * D, 0.08], kL: [0.3, 0, 1], kR: [-0.3, 0, 1],
      hL: [0.6, 2.9, 0.72], hR: [-0.6, 2.9, 0.72], eL: [1, 0, -0.3], eR: [-1, 0, -0.3],
    };
    default:
      return {
        pel: [0.04, 3.05, 0], pelRot: [0, 0, -2 * D], spine: [2 * D, 0, 2 * D], head: [0, (c - 0.5) * 20 * D, 0],
        fL: [0.4, 0.03, 16 * D], fR: [-0.36, -0.02, -12 * D], hL: [0.84, 2.96, 0.14], hR: [-0.84, 2.96, 0.1],
      };
  }
}
