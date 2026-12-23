// Thins one mesh with meshoptimizer (MIT), for build.py:  node simplify.mjs <meshoptimizer dir> <job file> <result file>
// Job: u32 count of jobs, then per job u32 [verts, indices, target indices, attribute count], f32 error, f32 weights[attrs],
// f32 positions[3v], f32 attributes[attrs*v], u8-in-u32 lock[v], u32 indices. Result: per job u32 count, u32 indices.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const [dir, inp, out] = process.argv.slice(2);
const { MeshoptSimplifier: S } = await import(pathToFileURL(path.join(dir, 'meshopt_simplifier.js')).href); await S.ready; S.useExperimentalFeatures = true;
const b = fs.readFileSync(inp), ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), u = new Uint32Array(ab), f = new Float32Array(ab);
let p = 0; const jobs = u[p++], res = [];
for (let j = 0; j < jobs; j++) {
  const nv = u[p++], ni = u[p++], target = u[p++], na = u[p++], err = f[p++], w = Array.from(f.subarray(p, p += na));
  const pos = f.slice(p, p += nv * 3), att = f.slice(p, p += nv * na), lock = Uint8Array.from(u.subarray(p, p += nv)), idx = u.slice(p, p += ni);
  const [r, e] = S.simplifyWithAttributes(idx, pos, 3, att, na, w, lock, Math.min(target, ni), err, ['Prune']);
  res.push(new Uint32Array([r.length]), r); console.log(`  ${ni / 3} -> ${r.length / 3} triangles (wanted ${target / 3 | 0}, error ${e.toFixed(4)})`);
}
fs.writeFileSync(out, Buffer.concat(res.map(r => Buffer.from(r.buffer, r.byteOffset, r.byteLength))));
