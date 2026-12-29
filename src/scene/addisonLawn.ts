import * as THREE from 'three';
import type { P2 } from './geom';
import { alphaMat, mat, sharedMat } from './park';
import * as T from './textures';
import * as CT from './contextTextures';

// The lawn between the Addison sidewalk and the stand, inside a low iron fence, from a photograph of the crowd outside the park
// during the October 1929 World Series (Chicago History Museum, Getty Images 484084413; research/catalog/facade-old.md section 4):
// looking west from the Sheffield end, cut grass right up to the pickets on the sidewalk side and across the near end, a light
// strip at the foot of the stand's wall, trees and a wooden pole at the kerb. The fence stands about hip high on the men beside it.
// Held back to 1923, when the stand took this line, and on to 1934: a newspaper aerial of 1935 shows parked cars here (early.md 4.1).
// The lawn's far edges, the 5 ft walk along the wall and the open side toward the right-field gate are assumptions.
export const LAWN_FROM = 1923, LAWN_TO = 1934;
/** The inner edges of the sidewalks on Addison (north) and Sheffield (east), in feet on the street grid. */
const N0 = -219.8, E1 = 364.6, field = (e: number, n: number): P2 => [e * 0.9964 + n * 0.0842, -e * 0.0842 + n * 0.9964];
/** The lawn's edge toward the stand: 5 ft off the wall, then square across to Sheffield, clear of the right-field gate. */
const EDGE: P2[] = [[122, -216.5], [140, -208.5], [160, -202.5], [180, -196.5], [200, -193.5], [220, -184.5], [240, -178.5], [260, -167.5], [280, -163], [300, -166], [330, -172], [E1 - 13, -174], [E1, -175]];
/** Trees and poles at the kerb, read with the photograph's camera: grid (371, -203), 5 ft up, 33 degrees across. It is set by the fence
 *  line, the street's vanishing point and the three-storey flats at grid e 119-157; the trees come out about 32 and 40 ft tall. */
export const LAWN_TREES: [P2, number][] = [[field(254, -228.6), 0.8], [field(128, -228.6), 0.95]];
export const LAWN_POLES: P2[] = [field(310, -229), field(140, -229)];

/** The ground falls from the sidewalk's level to the apron's in 13 ft, as it does behind every sidewalk (context.ts). */
const ground = (e: number, n: number) => -0.02 - 0.34 * Math.min(1, Math.max(0, Math.min(n - N0, E1 - e)) / 13);

/** Bars about 5 in apart standing a little above the top rail; one tile is 4 ft by 3.6. */
const barsTex = () => T.canvasTex('lawnBars', 256, 230, (c, w, h) => {
  c.clearRect(0, 0, w, h); c.fillStyle = '#1d2122';
  for (let k = 0; k < 10; k++) { const x = (k + 0.5) * w / 10; c.fillRect(x - 2, 3, 4, h - 3); }
});

export function addisonLawn(): THREE.Group {
  const g = new THREE.Group(), pos: number[] = [], uv: number[] = [], idx: number[] = [];
  // rows across the lawn at every station: the sidewalk's edge, the foot of the slope, the edge toward the stand
  EDGE.forEach(([e, n], i) => {
    for (const m of [N0, Math.min(N0 + 13, n), n]) { const [u, v] = field(e, m); pos.push(u, ground(e, m), -v); uv.push(e / 26, m / 26); }
    if (i) for (let k = 0; k < 2; k++) { const a = (i - 1) * 3 + k, b = i * 3 + k; idx.push(a, b, b + 1, a, b + 1, a + 1); }
  });
  const lawn = new THREE.BufferGeometry(); lawn.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); lawn.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); lawn.setIndex(idx); lawn.setAttribute('color', new THREE.Float32BufferAttribute(new Array(pos.length).fill(0).map((_, i) => [0.74, 0.7, 0.62][i % 3]), 3)); lawn.computeVertexNormals();
  const grass = new THREE.Mesh(lawn, CT.groundMat('addisonLawn', () => CT.grassTex('yard'), 3, 0.5)); grass.receiveShadow = true; g.add(grass);

  // the fence: along Addison, then across the Sheffield end
  const line: P2[] = [field(EDGE[0][0], N0 + 0.5), field(E1 - 0.5, N0 + 0.5), field(E1 - 0.5, EDGE.at(-1)![1])];
  const iron = sharedMat('lawnIron', () => mat({ color: 0x1d2122, roughness: 0.65, metalness: 0.3 })), bars = alphaMat('lawnBars', barsTex(), { roughness: 0.65, metalness: 0.3 });
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), run = new THREE.Group();
    run.position.set(a[0], -0.03, -a[1]); run.rotation.y = ang;
    const p = new THREE.PlaneGeometry(L, 3.6), q = p.attributes.uv; for (let k = 0; k < q.count; k++) q.setX(k, q.getX(k) * L / 4);
    const pm = new THREE.Mesh(p, bars); pm.position.set(L / 2, 1.8, 0); run.add(pm);
    for (const y of [0.45, 3.1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(L, 0.13, 0.07), iron); r.position.set(L / 2, y, 0); r.castShadow = true; run.add(r); }
    const n = Math.round(L / 8), posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 3.7, 0.09), iron, n + 1), M = new THREE.Matrix4();
    for (let k = 0; k <= n; k++) posts.setMatrixAt(k, M.makeTranslation(L * k / n, 1.85, 0));
    posts.castShadow = true; run.add(posts); g.add(run);
  }
  g.traverse(o => { o.userData.feature = 'addisonLawn'; });
  return g;
}
