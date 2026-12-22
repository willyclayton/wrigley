import * as THREE from 'three';
import { OldConcourse, R } from './concourseOld';

// ---------------------------------------------------------------------------------------------
// The main concourse as photographed on 10 August 2016: what hung in it and stood on its floor.
//
// From research/img/p2/concourse/2016_main-concourse-crowd_IMG2353.jpg (Wikimedia Commons, "Wrigley Field grandstand
// concourses IMG 2353", SecretName101, CC BY-SA 4.0), taken on the walk behind third base, looking along it:
//   - a galvanised ladder tray about 3 ft wide hung on rods from the concrete, cables of several colours lying in it, a
//     conduit along one rail; it runs beside the row of columns, on the side away from the stands
//   - a white lagged pipe about a foot across, banded at its joints, high along the wall opposite the stands
//   - square white box lights on thin stems, and dark drum lights
//   - a green board lettered "Women's Restroom" with the figure in a frame, standing out from the wall over the door,
//     and a small black plate lettered WOMEN on the wall beside it
//   - green-framed mesh screens above that wall, plant behind them
//   - a red bin with a dark rim at the foot of a column (its lettering is too small to read and is left off)
//   - television sets along the columns
// The stand in the photograph is THE CUBHOUSE of August 2009, under the same blue awning and gooseneck lamp; those are
// drawn by the parts this class inherits. Where each thing hung along the walk is not known: the spacing is an assumption.
//
// Feet; y up. Everything is merged into the three batches of OldConcourse.
// ---------------------------------------------------------------------------------------------
export class Concourse2016 extends OldConcourse {
  constructor() { super(false); }

  /** A round bar from a to b. */
  private rod(a: THREE.Vector3, b: THREE.Vector3, r: number, hex: number, seg = 10) {
    const v = b.clone().sub(a), len = v.length(); if (len < 0.01) return;
    const g = new THREE.CylinderGeometry(r, r, len, seg, 1); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()));
    const m = a.clone().lerp(b, 0.5); g.translate(m.x, m.y, m.z); this.tint(g, hex);
  }
  /** A length of the wide ladder tray, a to b along its centre: two rails, a rung every 9 in, the cables, a conduit on one rail. */
  wideTray(a: THREE.Vector3, b: THREE.Vector3) {
    const along = b.clone().sub(a), len = along.length(); if (len < 0.01) return; along.normalize();
    const side = new THREE.Vector3(-along.z, 0, along.x), W = 3, K = 0xc3c6c2;
    for (const sgn of [-1, 1]) this.bar(a.clone().addScaledVector(side, sgn * W / 2), b.clone().addScaledVector(side, sgn * W / 2), 0.08, 0.42, K);
    const n = Math.max(1, Math.round(len / 0.75));
    for (let k = 0; k < n; k++) { const p = a.clone().addScaledVector(along, (k + 0.5) * len / n).setY(a.y + (b.y - a.y) * (k + 0.5) / n - 0.16); this.bar(p.clone().addScaledVector(side, -W / 2), p.clone().addScaledVector(side, W / 2), 0.12, 0.07, K); }
    // the cables: orange, yellow, green and grey bundles side by side
    [[0, 0x6c7073, 2.6, 0.1], [-1.0, 0xb9703a, 0.22, 0.14], [-0.35, 0x565a5e, 0.5, 0.14], [0.3, 0xb7a244, 0.18, 0.14], [0.85, 0x55735d, 0.3, 0.14]].forEach(([o, hex, w, h]) =>
      this.bar(a.clone().addScaledVector(side, o).setY(a.y - 0.06), b.clone().addScaledVector(side, o).setY(b.y - 0.06), w, h, hex));
    this.rod(a.clone().addScaledVector(side, -W / 2 - 0.22).setY(a.y + 0.1), b.clone().addScaledVector(side, -W / 2 - 0.22).setY(b.y + 0.1), 0.09, 0xb4b7b3, 6);
  }
  /** The tray's hanger at p (the tray's centre): a strut under it, a rod at each end up to `top`. */
  trapeze(p: THREE.Vector3, side: THREE.Vector3, top: number) {
    const a = p.clone().addScaledVector(side, -1.8).setY(p.y - 0.26), b = p.clone().addScaledVector(side, 1.8).setY(p.y - 0.26);
    this.bar(a, b, 0.14, 0.14, 0xaeb1ad); this.rod(a, a.clone().setY(top), 0.03, 0xaeb1ad, 5); this.rod(b, b.clone().setY(top), 0.03, 0xaeb1ad, 5);
  }
  /** A length of the white lagged pipe, a to b, a metal band at b; `r` its radius. */
  pipe(a: THREE.Vector3, b: THREE.Vector3, r = 0.5) {
    this.rod(a, b, r, 0xe7e6df, 12);
    const ax = b.clone().sub(a).normalize(); this.rod(b.clone().addScaledVector(ax, -0.16), b.clone().addScaledVector(ax, 0.16), r + 0.035, 0xa9acaa, 12);
  }
  /** A strap from the pipe at p up to `top`. */
  strap(p: THREE.Vector3, top: number) { this.rod(p, p.clone().setY(top), 0.035, 0xa9acaa, 5); }
  /** A square box light: the middle of its lit underside at p, its stem up to `top`. */
  boxLight(p: THREE.Vector3, top: number) {
    const lens = new THREE.BoxGeometry(1.7, 0.95, 1.7); lens.translate(p.x, p.y + 0.475, p.z); this.glow.push(lens.toNonIndexed());
    const cap = new THREE.BoxGeometry(1.84, 0.1, 1.84); cap.translate(p.x, p.y + 1.0, p.z); this.tint(cap, 0xcfd0ca);
    this.rod(p.clone().setY(p.y + 1.05), p.clone().setY(top), 0.035, 0xb9bcb8, 5);
  }
  /**
   * The "Women's Restroom" board, standing out from the wall at p (the middle of the edge on the wall), n the wall's
   * normal; read from both ways along the walk. The same board as hung under the aisle boards in 2006 and 2008.
   */
  restroomSign(p: THREE.Vector3, n: THREE.Vector3) {
    const [, , pw, ph] = R.restroom16, w = 4.6, h = w * ph / pw, c = p.clone().addScaledVector(n, 0.5 + w / 2), along = new THREE.Vector3(n.z, 0, -n.x);
    this.box(c, along, w, h, 0.16, 0x1c4632);
    for (const sgn of [-1, 1]) this.panel(c.clone().addScaledVector(along, sgn * 0.09), along.clone().multiplyScalar(sgn), w, h, R.restroom16);
    this.bar(p.clone().setY(p.y + h / 2 + 0.08), c.clone().addScaledVector(n, w / 2).setY(p.y + h / 2 + 0.08), 0.1, 0.1, 0x2f5a46); // the arm it hangs from
  }
  /** The WOMEN plate flat on the wall: centre p, facing n. */
  womenPlate(p: THREE.Vector3, n: THREE.Vector3) { const [, , pw, ph] = R.women, w = 1.9; this.box(p, n, w + 0.1, w * ph / pw + 0.1, 0.08, 0x0d0f10); this.panel(p.clone().addScaledVector(n, 0.05), n, w, w * ph / pw, R.women); }
  /** A door set back in the wall: the middle of its sill at p, facing n; grey, in a darker reveal. */
  door(p: THREE.Vector3, n: THREE.Vector3, w: number, h: number) {
    this.box(p.clone().setY(p.y + h / 2).addScaledVector(n, 0.03), n, w + 0.5, h + 0.25, 0.06, 0x6f716d);
    this.box(p.clone().setY(p.y + h / 2).addScaledVector(n, 0.06), n, w, h, 0.06, 0x9a9c97);
  }
  /** A television set on an arm off a column: the screen's centre at p, facing n; `col` the column's centre at that height. */
  tvOnColumn(p: THREE.Vector3, n: THREE.Vector3, col: THREE.Vector3) { this.tv(p, n, p.y + 1.1); this.bar(col, p.clone().addScaledVector(n, -0.2), 0.16, 0.16, 0x2a2c2d); }
  /** A bar of the mesh screens' green frame, a to b. */
  frame(a: THREE.Vector3, b: THREE.Vector3) { this.bar(a, b, 0.16, 0.16, 0x2f6a4c); }
  /** A red bin on the floor at p: a barrel with a dark rim. */
  bin(p: THREE.Vector3) {
    const body = new THREE.CylinderGeometry(1.02, 0.94, 3.1, 16); body.translate(p.x, p.y + 1.55, p.z); this.tint(body, 0xb0222b);
    const rim = new THREE.CylinderGeometry(1.06, 1.06, 0.3, 16); rim.translate(p.x, p.y + 3.25, p.z); this.tint(rim, 0x232527);
    const foot = new THREE.CylinderGeometry(1.0, 1.0, 0.22, 16); foot.translate(p.x, p.y + 0.11, p.z); this.tint(foot, 0x8b1a22);
  }
}
