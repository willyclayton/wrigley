// Where does the sun get through a crack? Slivers of sunlight that fall on people and floors deep inside the stands come from
// a gap a few inches wide between two pieces that should meet. Columns of points through a year's park, each looked at from the sun:
//   node scripts/sunleak.mjs <year> [minute of the day ...]     (default 800 and 870; HOLE=ft, the widest sliver counted, default 1.5;
// AT=u,v,y[,feet] maps the sun and shade round one point instead: a row per height, a letter for each surface in the way, . for sun)
// Prints, commonest first, the two surfaces on either side of the crack, where on them it is, and how many columns it lights.
import { THREE, server, P } from './headless.mjs';
const [year, ...ms] = process.argv.slice(2).map(Number), D = await server.ssrLoadModule('/src/scene/daylight.ts'), HOLE = +(process.env.HOLE ?? 1.5), DY = 0.2;
if (D.setSunDate && process.env.DATE) D.setSunDate(process.env.DATE);
const born = new WeakMap(), was = THREE.Mesh.prototype.updateMorphTargets; Error.stackTraceLimit = 14;
THREE.Mesh.prototype.updateMorphTargets = function () { born.set(this, new Error()); return was.call(this); };
const root = new THREE.Group(); root.add(P.buildPark(year, { home: 'Cubs', vis: 'Cardinals', crowd: 0.01 })); root.updateMatrixWorld(true);
const T = []; const meshes = [];
root.traverse(o => {
  if (!o.isMesh || !o.castShadow || !o.geometry?.attributes?.position) return; for (let q = o; q; q = q.parent) if (q.visible === false || /crowd|people|fan|player|vendor/i.test((q.userData.feature ?? '') + q.name)) return;
  const m = [o.material].flat()[0], pos = o.geometry.attributes.position, ix = o.geometry.index?.array, n = ix ? ix.length : pos.count, copies = o.isInstancedMesh ? o.count : 1; if (copies * n > 3e6) return; const id = meshes.push(o) - 1, v = new THREE.Vector3(), L = new THREE.Matrix4();
  for (let k = 0; k < copies; k++) { const M = o.matrixWorld.clone(); if (o.isInstancedMesh) { o.getMatrixAt(k, L); M.multiply(L); }
    for (let i = 0; i + 2 < n; i += 3) { const t = [id]; for (let j = 0; j < 3; j++) { v.fromBufferAttribute(pos, ix ? ix[i + j] : i + j).applyMatrix4(M); t.push(v.x, v.y, v.z); } T.push(t); } }
});
const where = m => { const e = born.get(m); if (!e) return '?'; try { server.ssrFixStacktrace(e); } catch { /* raw */ } return [...new Set([...e.stack.matchAll(/src\/scene\/(\w+\.ts):(\d+)/g)].map(x => x[1] + ':' + x[2]))].slice(0, 3).join(' < '); };
for (const min of ms.length ? ms : [800, 870]) {
  const { dir: s, elev } = D.sunAt(min), a = new THREE.Vector3().crossVectors(s, new THREE.Vector3(0, 1, 0)).normalize(), b = new THREE.Vector3().crossVectors(a, s), C = 3, FACE = new THREE.Vector3().crossVectors(a, b).dot(s) > 0, bins = new Map();
  // only the faces the shadow map draws (three's rule: shadowSide, or the side turned from the light) stop the sun
  const cast = meshes.map(o => { const m = [o.material].flat()[0], flip = { [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide }; return process.env.ALL ? THREE.DoubleSide : m.shadowSide ?? flip[m.side]; });
  const S = T.map(t => { const o = []; for (let j = 0; j < 3; j++) { const x = t[1 + j * 3], y = t[2 + j * 3], z = t[3 + j * 3]; o.push([x * a.x + y * a.y + z * a.z, x * b.x + y * b.y + z * b.z, x * s.x + y * s.y + z * s.z]); } return o; });
  S.forEach((o, i) => { const x0 = Math.floor(Math.min(o[0][0], o[1][0], o[2][0]) / C), x1 = Math.floor(Math.max(o[0][0], o[1][0], o[2][0]) / C), y0 = Math.floor(Math.min(o[0][1], o[1][1], o[2][1]) / C), y1 = Math.floor(Math.max(o[0][1], o[1][1], o[2][1]) / C); for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) { const k = x * 4096 + y; let l = bins.get(k); if (!l) bins.set(k, l = []); l.push(i); } });
  /** The first thing between a point and the sun: its triangle and how far, or null in sunshine. */
  const hit = (x, y, z) => {
    const p = x * a.x + y * a.y + z * a.z, q = x * b.x + y * b.y + z * b.z, d = x * s.x + y * s.y + z * s.z; let best = null, bd = 1e9;
    for (const i of bins.get(Math.floor(p / C) * 4096 + Math.floor(q / C)) ?? []) { const [A, B, E] = S[i], ar = (B[0] - A[0]) * (E[1] - A[1]) - (B[1] - A[1]) * (E[0] - A[0]); if (Math.abs(ar) < 1e-9) continue; const side = cast[T[i][0]]; if (side !== THREE.DoubleSide && (ar > 0) !== (side === (FACE ? THREE.FrontSide : THREE.BackSide))) continue;
      const u = ((p - A[0]) * (E[1] - A[1]) - (q - A[1]) * (E[0] - A[0])) / ar, v = ((B[0] - A[0]) * (q - A[1]) - (B[1] - A[1]) * (p - A[0])) / ar; if (u < 0 || v < 0 || u + v > 1) continue;
      const h = A[2] + u * (B[2] - A[2]) + v * (E[2] - A[2]) - d; if (h > 0.4 && h < bd) { bd = h; best = i; } }
    return best === null ? null : { m: T[best][0], x: x + s.x * bd, y: y + s.y * bd, z: z + s.z * bd };
  };
  if (process.env.AT) {
    const [u0, v0, h0, R = 6] = process.env.AT.split(',').map(Number), key = new Map();
    for (const across of [0, 1]) { console.log(`== ${year} minute ${min}, ${across ? 'v' : 'u'} from ${(across ? v0 : u0) - R} to ${(across ? v0 : u0) + R}`);
      for (let y = h0 + R / 2; y > h0 - R / 2; y -= DY) { let r = ''; for (let q = -R; q <= R; q += 0.25) { const h = hit(across ? u0 : u0 + q, y, -(across ? v0 + q : v0)); if (!h) { r += '.'; continue; } const w = where(meshes[h.m]) + ' ' + (meshes[h.m].userData.feature ?? ''); if (!key.has(w)) key.set(w, { c: String.fromCharCode(97 + key.size % 26), h }); r += key.get(w).c; } console.log(y.toFixed(1).padStart(5), r); } }
    for (const [w, { c, h }] of key) console.log(c, w, 'e.g.', [h.x, -h.z, h.y].map(q => q.toFixed(1)).join(',')); continue;
  }
  const found = new Map(); let cols = 0;
  for (let u = -250; u < 330; u += 7) for (let v = -230; v < 300; v += 7) {
    const run = []; for (let y = 4; y < 62; y += DY) run.push(hit(u, y, -v)); const dark = run.filter(Boolean).length; if (dark < run.length * 0.5) continue; cols++;
    for (let i = 1; i < run.length; i++) if (!run[i] && run[i - 1]) { let j = i; while (j < run.length && !run[j]) j++; if (j >= run.length || (j - i) * DY > HOLE) { i = j; continue; }
      const A = run[i - 1], B = run[j]; if (B.y - A.y > 6 || Math.hypot(A.x - B.x, A.z - B.z) > 8) { i = j; continue; } // edges far apart along the ray: two things that need not meet
      const k = [where(meshes[A.m]), where(meshes[B.m])].sort().join('  |  '); let f = found.get(k); if (!f) found.set(k, f = { n: 0, at: [] }); f.n++; f.at.push([A.x, -A.z, A.y, B.x, -B.z, B.y, u, v, 4 + i * DY].map(q => +q.toFixed(1))); i = j; }
  }
  console.log(`== ${year} minute ${min}, sun ${elev.toFixed(0)}° up, ${cols} shaded columns`);
  for (const [k, f] of [...found].sort((x, y) => y[1].n - x[1].n).slice(0, 12)) console.log(f.n, k, '\n    ', [0.1, 0.35, 0.6, 0.85].map(t => f.at[Math.floor(t * f.n)]).map(q => `(${q.slice(0, 3)})-(${q.slice(3, 6)}) lights ${q.slice(6)}`).join('\n     '));
}
await server.close(); process.exit(0);
