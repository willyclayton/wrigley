import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { P2, Station, V, dist, lerp2 } from './geom';
import * as T from './textures';
import { glowTexture, nightGlow } from './daylight';
import { rackW, WIN, winExtra } from './win';
import { alphaMat, mat, sharedMat } from './park';

/**
 * The six light banks on the roof, 1988 on.
 *
 * Shape, from the 17 June 2022 aerial (commons.wikimedia.org/wiki/File:Wrigley_Field_NE.jpg) and the west side in 2018
 * (research/img/p2/facade-new/2018_west-from-plaza-lawn_43344192702.jpg): a row of upright posts stands about 36 ft in from
 * the rear edge of the roof. Behind each post a level sill runs back to a short stub at the rear edge, and a curved brace
 * climbs from the stub to the post just under the lamps; two rails tie the braces together. Between the posts a round arch
 * under a laced beam. On top an open rack of round lamps in three rows, with a railed catwalk behind it. A second catwalk runs
 * along the foot of the posts from bank to bank.
 *
 * Places, bays and heights are read off the aerial with the fitted camera (research/catalog/facade-new.md, "Light towers"),
 * good to about 5 ft along the roof and 3 ft in height. The 1997 and 2007 photographs show the same frames; they are held for
 * every year from 1988 (an assumption). The lamps stay the round ones after the change to LED: no close photograph of the new ones.
 */

/** side (0 left field, 1 right field), first and last post along that foul line in feet, bays */
export const BANKS: [0 | 1, number, number, number][] = [[0, 39, 97, 3], [0, 152, 248, 5], [0, 286, 382, 5], [1, 29, 94, 4], [1, 127, 202, 4], [1, 255, 353, 5]];
const SILL = 36, STUB = 4.5, BEAM = 27, TOP = 35, ROWS = [28.9, 32.3, 35.7], AHEAD = 1.9;

export function buildLightTowers(park: THREE.Group, year: number, up: Station[], upB: (D: number, s?: Station) => number, roofAt: (s: Station, d: number) => number) {
  const legM = sharedMat('lightsteel3', () => mat({ color: 0xdfe5e8, metalness: 0.1, roughness: 0.6 }));
  const railM = alphaMat('rail-light', T.railTexture('#dfe5e8'));
  const shellM = sharedMat('lampShell', () => mat({ color: 0xb9bdbb, metalness: 0.35, roughness: 0.45, side: THREE.DoubleSide, shadowSide: THREE.BackSide })) /* half shells, open to the field */;
  const own = (g: THREE.Object3D) => g.traverse(m => { if ((m as THREE.Mesh).isMesh) { m.userData.feature = 'lights'; m.castShadow = true; } });

  for (const side of [0, 1] as const) {
    // the rear edge of the roof on this side, in order along the foul line
    const edge = up.filter(s => side === 0 ? s.t < 0.42 : s.t > 0.58).map(s => { const D = dist(s.a, s.b); return { s, D, p: lerp2(s.a, s.b, (upB(D, s) + 1.2) / D) }; }).sort((a, b) => side === 0 ? a.p[1] - b.p[1] : a.p[0] - b.p[0]);
    if (edge.length < 2) continue;
    const co = (p: P2) => side === 0 ? p[1] : p[0], lo = co(edge[0].p) + 2, hi = co(edge[edge.length - 1].p) - 2;
    const at = (x: number) => { let i = 1; while (i < edge.length - 1 && co(edge[i].p) < x) i++; const a = edge[i - 1], b = edge[i], f = (x - co(a.p)) / Math.max(0.01, co(b.p) - co(a.p)); return { p: lerp2(a.p, b.p, f), s: f < 0.5 ? a.s : b.s, D: f < 0.5 ? a.D : b.D }; };
    let last: THREE.Vector3 | null = null;
    BANKS.forEach(([sd, from, to, nB], nBank) => {
      if (sd !== side) return;
      // the end bank stands at the very end of the roof
      const shift = Math.min(0, hi - to) + Math.max(0, lo - from), a0 = from + shift, a1 = to + shift, e0 = at(a0), e1 = at(a1);
      if (a0 < lo - 1 || a1 > hi + 1) return;
      const len = dist(e0.p, e1.p), ux: P2 = [(e1.p[0] - e0.p[0]) / len, (e1.p[1] - e0.p[1]) / len];
      const mid = lerp2(e0.p, e1.p, 0.5), e = at((a0 + a1) / 2), out0: P2 = [ux[1], -ux[0]], sg = out0[0] * (e.s.b[0] - e.s.a[0]) + out0[1] * (e.s.b[1] - e.s.a[1]) > 0 ? 1 : -1, dir: P2 = [out0[0] * sg, out0[1] * sg]; // toward the street
      const o: P2 = [mid[0] - dir[0] * (SILL + 2.5), mid[1] - dir[1] * (SILL + 2.5)];
      /** height of the roof under a plan point near this bank */
      const roof = (x: number, z: number) => { const p: P2 = [o[0] + dir[1] * x - dir[0] * z, o[1] - dir[0] * x - dir[1] * z], q = at(co(p)), k = q.s; return roofAt(k, upB(q.D, k) + 1.2 - Math.max(0, (q.p[0] - p[0]) * dir[0] + (q.p[1] - p[1]) * dir[1])); };
      const Y = roof(0, 0);
      const g = new THREE.Group(); g.position.copy(V(o[0], o[1], Y)); g.rotation.y = Math.atan2(-dir[0], dir[1]); // +z to the field, x along the bank
      /** where the rear edge of the roof runs behind the bank (it curves), as z */
      const edgeZ = (x: number) => { const p: P2 = [o[0] + dir[1] * x, o[1] - dir[0] * x], q = at(co(p)); return -((q.p[0] - o[0]) * dir[0] + (q.p[1] - o[1]) * dir[1]) + 2.5; };

      const parts: THREE.BufferGeometry[] = [], up3 = new THREE.Vector3(0, 0, 1), v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
      const box = (w: number, h: number, d: number, x: number, y: number, z: number) => { const b = new THREE.BoxGeometry(w, h, d); b.translate(x, y, z); parts.push(b); };
      const bar = (a: THREE.Vector3, b: THREE.Vector3, w: number) => { const L = a.distanceTo(b), m = new THREE.BoxGeometry(w, w, L); m.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up3, b.clone().sub(a).normalize())); const c = a.clone().add(b).multiplyScalar(0.5); m.translate(c.x, c.y, c.z); parts.push(m); };
      const bay = len / nB, X = (k: number) => -len / 2 + k * bay, sill = 1.2;
      const curve = (k: number, f: number) => { const z0 = edgeZ(X(k)); return v(X(k), sill + STUB * 0.35 + (BEAM - 1.5 - sill - STUB * 0.35) * (0.42 * f + 0.58 * f * f), z0 * (1 - f)); };
      for (let k = 0; k <= nB; k++) {
        const x = X(k), z0 = edgeZ(x), foot = Math.min(0, roof(x, 0) - Y), rear = roof(x, z0) - Y;
        box(1.3, TOP - foot, 1.3, x, (TOP + foot) / 2, 0); box(2.4, 0.7, 2.4, x, foot + 0.3, 0);                  // post
        box(0.9, sill + STUB * 0.35 - rear, 0.9, x, (sill + STUB * 0.35 + rear) / 2, z0); box(1.7, 0.6, 1.7, x, rear + 0.3, z0); // stub
        bar(v(x, sill, 0), v(x, sill, z0), 0.75);
        for (let q = 0; q < 8; q++) bar(curve(k, q / 8), curve(k, (q + 1) / 8), 0.65);
        bar(v(x, sill, z0 * 0.55), v(x, 13.5, 0), 0.4); bar(v(x, sill, z0 * 0.55), curve(k, 0.38), 0.3);
      }
      for (const f of [0.36, 0.66]) for (let k = 0; k < nB; k++) bar(curve(k, f), curve(k + 1, f), 0.45);
      const LACE = 20.5, r = Math.min(bay / 2 - 0.4, 8.5);
      for (let k = 0; k < nB; k++) {
        const x0 = X(k), x1 = X(k + 1), cx = (x0 + x1) / 2, rx = bay / 2 - 0.5;
        for (const y of [LACE, 11.5]) bar(v(x0, y, 0), v(x1, y, 0), 0.4);
        bar(v(x0, BEAM - 0.6, 0), v(x0 + bay / 4, LACE, 0), 0.25); bar(v(x0 + bay / 4, LACE, 0), v(cx, BEAM - 0.6, 0), 0.25); bar(v(cx, BEAM - 0.6, 0), v(x1 - bay / 4, LACE, 0), 0.25); bar(v(x1 - bay / 4, LACE, 0), v(x1, BEAM - 0.6, 0), 0.25);
        for (let q = 0; q < 10; q++) { const A0 = Math.PI * q / 10, A1 = Math.PI * (q + 1) / 10; bar(v(cx + Math.cos(A0) * rx, LACE - 0.3 - r + Math.sin(A0) * r, 0), v(cx + Math.cos(A1) * rx, LACE - 0.3 - r + Math.sin(A1) * r, 0), 0.55); }
        box(0.5, TOP - BEAM, 0.5, cx, (TOP + BEAM) / 2, 0);
      }
      box(len + 1.3, 1.2, 1, 0, BEAM, 0.2); for (const y of [30.7, TOP]) box(len + 1.3, 0.6, 0.6, 0, y, 0);        // the open rack
      for (const y of ROWS) box(len - 1, 0.25, 0.25, 0, y, 1);
      box(len + 5, 0.4, 3.6, 0, BEAM + 0.4, -2.3); box(len + 5, 1, 0.3, 0, BEAM, -4.1);                           // catwalk behind the lamps
      box(len + 3, 0.35, 3, 0, 3, -2.4);                                                                         // and along the foot
      const lx = X(nB >> 1) + 2.2; for (const dx of [-0.9, 0.9]) box(0.25, BEAM, 0.25, lx + dx, BEAM / 2, -1.2); for (let y = 4; y < BEAM; y += 1.6) box(1.8, 0.15, 0.15, lx, y, -1.2); // ladder
      g.add(new THREE.Mesh(mergeGeometries(parts.map(p => p.index ? p.toNonIndexed() : p))!, legM));
      const rail = (w: number, y: number, z: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 3.5), railM); m.position.set(0, y + 1.75, z); g.add(m); };
      rail(len + 5, BEAM + 0.6, -4.1); rail(len + 3, 3.2, -3.9); rail(len + 3, 3.2, -0.9);

      // the lamps: round reflectors 3.5 ft apart, open to the field. Each bank has materials of its own, so that the light show
      // after a win can flash them apart (win.ts); they glow when the time of day brings the lights up (daylight.ts).
      const lampM = sharedMat('lampbank4' + nBank, () => { const t = T.lampBankTexture(24, 3); return nightGlow(new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xfff4e0, emissiveIntensity: 0.12, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.3, metalness: 0.2 }), 0.12, 9, 'emissiveIntensity', 'flood', nBank); });
      const glowM = sharedMat('lampGlow' + nBank, () => nightGlow(new THREE.PointsMaterial({ map: glowTexture(), color: 0xfff0d6, size: 22, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }), 0, 0.95, 'opacity', 'flood', nBank));
      const haloM = sharedMat('lampHalo' + nBank, () => nightGlow(new THREE.PointsMaterial({ map: glowTexture(), color: 0xfff3e2, size: 150, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }), 0, 0.32, 'opacity', 'flood', nBank));
      const w = len - 1.5, H = 10.2, n = Math.round(w / 3.5), pitch = w / n, yc = ROWS[1];
      const pg = new THREE.PlaneGeometry(w, H), bank = new THREE.Mesh(pg, lampM); bank.position.set(0, yc, AHEAD + 0.5); bank.name = 'lampBank';
      { const uvA = pg.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uvA.count; i++) uvA.setX(i, uvA.getX(i) * n / 24); }
      const shells: THREE.BufferGeometry[] = [];
      for (let i = 0; i < n; i++) for (const y of ROWS) { const c = new THREE.SphereGeometry(1.35, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2); c.rotateX(-Math.PI / 2); c.translate(-w / 2 + (i + 0.5) * pitch, y, AHEAD + 0.45); shells.push(c); }
      g.add(bank, new THREE.Mesh(mergeGeometries(shells)!, shellM));
      own(g);
      { // glare from the lamps after dark, and where the bank's beam falls on the field
        const pts: THREE.Vector3[] = []; for (let x = -len / 2 + 4; x <= len / 2 - 4; x += 7) for (const y of ROWS) pts.push(v(x, y, AHEAD + 1.2));
        const gp = new THREE.Points(new THREE.BufferGeometry().setFromPoints(pts), glowM); gp.raycast = () => {}; gp.renderOrder = 5; g.add(gp);
        const halo: THREE.Vector3[] = []; for (let x = -len / 2 + len / 6; x < len / 2; x += len / 3) halo.push(v(x, yc, AHEAD + 2));
        const hp = new THREE.Points(new THREE.BufferGeometry().setFromPoints(halo), haloM); hp.raycast = () => {}; hp.renderOrder = 6; g.add(hp);
        const lamp = v(0, yc, AHEAD + 1).applyAxisAngle(v(0, 1, 0), g.rotation.y).add(g.position);
        g.userData.lamp = { bank: nBank, pos: lamp.toArray(), aim: V(e.s.a[0] - dir[0] * 170, e.s.a[1] - dir[1] * 170, 0).toArray() };
      }
      if (year >= WIN.lights) { // the W the racks make in the show: over the lamps, on their own grid
        const i0 = Math.round((n - 9) / 2);
        g.userData.win = winExtra(g, () => { const W = rackW(pitch, H); W.position.set(-w / 2 + pitch * (i0 + 4.5), yc, AHEAD + 0.8); return W; }, (ob, f) => { ((ob as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = f.w; ob.visible = f.w > 0.01; });
      }
      park.add(g);

      // the catwalk at the foot goes on to the next bank
      g.updateMatrix(); const ends = [-1, 1].map(q => v(q * (len + 3) / 2, 3, -2.4).applyMatrix4(g.matrix)).sort((a, b) => side === 0 ? b.z - a.z : a.x - b.x);
      if (last) {
        const a = last, b = ends[0], L = a.distanceTo(b), m = new THREE.Mesh(new THREE.BoxGeometry(3, 0.35, L), legM), link = new THREE.Group();
        link.position.copy(a).add(b).multiplyScalar(0.5); link.lookAt(b); link.add(m);
        for (const x of [-1.5, 1.5]) { const rl = new THREE.Mesh(new THREE.PlaneGeometry(L, 3.5), railM); rl.rotation.y = Math.PI / 2; rl.position.set(x, 1.95, 0); link.add(rl); }
        own(link); park.add(link);
      }
      last = ends[1];
    });
  }
}
