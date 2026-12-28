// What hangs in the air, and what disappears from behind? Every year's park and neighbourhood built without a browser (pictures
// are not drawn, only shapes) and looked at from the named views, the streets, the roofs, the seats and the air:
//   holes     a surface with one face, seen from its back: it is not drawn, and whatever is behind shows through
//   floating  solid pieces joined to nothing that reaches the ground (shapes laid out on a 1 ft grid)
//   node scripts/holes.mjs [year ...]     (no years: all; OUT=file.json for the full list; MIN=pixels, default 60;
//                                          NEAR=u,v,y,feet names the separate pieces round a point)
// Both name the line of code that made the shape. A wire fence or a leafy tree (a picture with see-through parts) holds things
// up in the second test but hides nothing in the first; so does a face meant to be seen through from behind (front side only,
// with shadowSide set to DoubleSide: the dark behind the closed gates in facade.ts).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), nm = ROOT + '/node_modules/';
// ---- a page with nothing in it: canvases that take every call and draw nothing
const ctxOf = cv => new Proxy({ canvas: cv, font: '10px x' }, {
  get(t, k) {
    if (k in t) return t[k];
    if (k === 'measureText') return s => { const px = +(/([\d.]+)px/.exec(t.font)?.[1] ?? 10), w = String(s).length * px * 0.5; return { width: w, actualBoundingBoxAscent: px * 0.7, actualBoundingBoxDescent: 0, actualBoundingBoxLeft: 0, actualBoundingBoxRight: w, fontBoundingBoxAscent: px * 0.8, fontBoundingBoxDescent: px * 0.2 }; };
    if (k === 'getImageData' || k === 'createImageData') return (a, b, w, h) => { const W = Math.max(1, Math.round(w ?? a)), H = Math.max(1, Math.round(h ?? b)); return { width: W, height: H, data: new Uint8ClampedArray(W * H * 4) }; };
    if (/^create.*Gradient$|^createPattern$/.test(String(k))) return () => ({ addColorStop() {}, setTransform() {} });
    if (k === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
    return () => undefined;
  }, set(t, k, v) { t[k] = v; return true; } });
const el = () => { const e = { width: 1, height: 1, style: {}, addEventListener() {}, removeEventListener() {}, getContext: k => (k === '2d' ? ctxOf(e) : null) }; return e; };
const g = globalThis, def = (k, v) => Object.defineProperty(g, k, { value: v, configurable: true, writable: true });
def('document', { createElement: el, createElementNS: el, addEventListener() {}, visibilityState: 'visible', documentElement: {}, body: {}, fonts: { ready: Promise.resolve(), check: () => true, load: async () => [] }, querySelector: () => null });
def('window', g); def('self', g); def('navigator', { webdriver: true, userAgent: 'node', maxTouchPoints: 0, hardwareConcurrency: 4 }); def('location', { hash: '', href: 'http://x/', search: '', pathname: '/' });
def('screen', { width: 1280, height: 800 }); def('matchMedia', () => ({ matches: false, addEventListener() {} })); def('localStorage', { getItem: () => null, setItem() {}, removeItem() {} }); def('sessionStorage', g.localStorage);
def('Image', class { set src(_) {} addEventListener() {} }); def('Path2D', class { constructor() { return new Proxy(this, { get: () => () => undefined }); } }); g.addEventListener ??= () => {}; g.innerWidth = 1280; g.innerHeight = 800; g.devicePixelRatio = 1; g.requestAnimationFrame = () => 0;
g.fetch = async f => { const p = ROOT + '/' + String(f).replace(/^\.?\//, ''); return fs.existsSync(p) ? new Response(fs.readFileSync(p)) : new Response('', { status: 404 }); };

const THREE = await import(nm + 'three/build/three.module.js'), { createServer } = await import(nm + 'vite/dist/node/index.js');
const server = await createServer({ root: ROOT, configFile: false, server: { middlewareMode: true, watch: null, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] }, logLevel: 'error', cacheDir: '/tmp/holes-cache' });
const load = f => server.ssrLoadModule('/src/scene/' + f + '.ts'), P = await load('park'), C = await load('context'), geom = await load('geom');
Error.stackTraceLimit = 14;
const born = new WeakMap(), was = THREE.Mesh.prototype.updateMorphTargets; // called by every mesh's constructor
THREE.Mesh.prototype.updateMorphTargets = function () { born.set(this, new Error()); return was.call(this); };
// NEAR=u,v,y[,feet]: name every piece of a merged mesh with a corner that close to a point, and which way it faces
const near = process.env.NEAR?.split(',').map(Number);
if (near) { const K = (await load('exterior')).Kit.prototype, push = K.push, [u, v, y, r = 4] = near, c = geom.V(u, v, y);
  const Q = (await load('concourseOld')).OldConcourse.prototype, tint = Q.tint; Q.tint = function (g, hex) { K.push.call({ skip: true }, { side: 0, color: new THREE.Color(hex) }, g); return tint.call(this, g, hex); }; // the concourse's own kit
  K.push = function (m, g) { g.computeBoundingBox(); const e = g.boundingBox.clone(), n = g.attributes.normal; if (e.distanceToPoint(c) < r) { const er = new Error(); try { server.ssrFixStacktrace(er); } catch { /* raw lines */ }
    const f = new Set(); for (let i = 0; i < n.count; i++) f.add([n.getX(i), -n.getZ(i), n.getY(i)].map(q => q.toFixed(1)).join(','));
    console.log('NEAR', [...er.stack.matchAll(/src\/scene\/(\w+\.ts):(\d+)/g)].slice(0, 5).map(x => x[1] + ':' + x[2]).filter(x => !x.startsWith('exterior')).join(' < '), '| side', m.side, m.color?.getHexString?.(), '| box', [e.min.x, -e.max.z, e.min.y, e.max.x, -e.min.z, e.max.y].map(q => q.toFixed(1)).join(' '), '| faces', [...f].slice(0, 6).join(' ')); }
    return this.skip ? undefined : push.call(this, m, g); }; }
const whereMemo = new Map();
const where = m => { const e = born.get(m); if (!e) return '?'; const raw = e.stack; if (whereMemo.has(raw)) return whereMemo.get(raw); try { server.ssrFixStacktrace(e); } catch { /* raw lines then */ }
  const at = [...e.stack.matchAll(/src\/scene\/(\w+\.ts):(\d+)/g)].map(x => x[1] + ':' + x[2]), s = [...new Set(at)].slice(0, 4).join(' < '); whereMemo.set(raw, s); return s; };

const W = 240, H = 150, V = geom.V, MIN = +(process.env.MIN ?? 60);
/** Places to look from: [name, eye, target, horizontal field of view]. */
function cameras(year) {
  const out = [];
  for (const id of Object.keys(P.VIEWS)) { const v = P.viewAt(id, year); if (!v) continue; const e = V(...v.pos), l = V(...v.look); if (v.early) { geom.fromEarly(e); geom.fromEarly(l); } out.push([id, e, l, 80]); if (!v.orbit && !v.street) { const b = e.clone().multiplyScalar(2).sub(l); b.y = e.y + 6; out.push([id + ' back', e, b, 90]); } }
  const c = V(140, 140, 15), at = (r, a, y) => new THREE.Vector3(c.x + Math.cos(a) * r, y, c.z + Math.sin(a) * r);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; out.push(['air ' + i * 30, at(560, a, 260), c, 60], ['low air ' + i * 30, at(420, a, 75), c, 75]); }
  // along the four streets, at eye height and from the roofs across
  for (const u of [0, 90, 180, 270, 360]) out.push(['Waveland walk u' + u, V(u, 425 - 0.084 * u, 5.8), V(u + 40, 340, 18), 90], ['Waveland roof u' + u, V(u, 452 - 0.084 * u, 44), V(u, 300, 5), 90]);
  for (const v of [0, 90, 180, 270, 360]) out.push(['Sheffield walk v' + v, V(415 + 0.07 * v, v, 5.8), V(340, v + 40, 18), 90], ['Sheffield roof v' + v, V(450 + 0.07 * v, v, 44), V(300, v, 5), 90]);
  for (const [u, v] of [[-200, 200], [-215, 80], [-220, -40], [-190, -190], [-60, -225], [60, -220], [200, -200], [330, -90]]) out.push([`west/south walk ${u},${v}`, V(u, v, 5.8), V(u * 0.4, v * 0.4, 30), 90]);
  for (const [u, v] of [[60, 60], [250, 60], [60, 250], [230, 230]]) for (let k = 0; k < 4; k++) out.push([`field ${u},${v} ${k * 90}`, V(u, v, 5.8), V(u + Math.cos(k * Math.PI / 2) * 50, v + Math.sin(k * Math.PI / 2) * 50, 14), 95]);
  const w = year >= 1923 ? P.walkFor?.(year)?.clear ?? [] : []; for (let i = 1; i < w.length; i += 3) { const e = w[i].clone(), l = w[i - 1].clone(); if (e.distanceTo(l) > 1) { e.y += e.y < 3 ? 5.6 : 0; l.y = e.y; out.push(['walk ' + i, e, l, 90]); } }
  return out;
}
const people = m => { for (let o = m; o; o = o.parent) if (o.userData.figure || /crowd|people|fan|walker|player|vendor/i.test((o.userData.feature ?? '') + o.name)) return true; return false; };
/** Every triangle of the solid meshes in world space, with the mesh it is from. */
function gather(root) {
  root.updateMatrixWorld(true); const items = [];
  root.traverse(o => {
    if (!o.isMesh || !o.geometry?.attributes?.position) return; for (let q = o; q; q = q.parent) if (q.visible === false) return;
    if (people(o)) return; const mats = Array.isArray(o.material) ? o.material : [o.material], pos = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : pos.count;
    const copies = o.isInstancedMesh ? o.count : 1; if (copies * n > 3e6 || !n) return;
    for (let k = 0; k < copies; k++) {
      const M = o.matrixWorld.clone(); if (o.isInstancedMesh) { const L = new THREE.Matrix4(); o.getMatrixAt(k, L); M.multiply(L); }
      const e = M.elements, p = new Float32Array(pos.count * 3), min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
      for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); for (let j = 0; j < 3; j++) { const q = e[j] * x + e[4 + j] * y + e[8 + j] * z + e[12 + j]; p[i * 3 + j] = q; if (q < min[j]) min[j] = q; if (q > max[j]) max[j] = q; } }
      const groups = o.geometry.groups.length && mats.length > 1 ? o.geometry.groups : [{ start: 0, count: n, materialIndex: 0 }];
      for (const gr of groups) { const m = mats[gr.materialIndex ?? 0]; if (m && m.visible !== false) items.push({ mesh: o, m, p, ix: ix?.array, a: gr.start, b: Math.min(n, gr.start + gr.count), min, max, flip: M.determinant() < 0, side: m.side, thin: m.transparent || m.alphaTest > 0 || m.isShaderMaterial || (m.side === 0 && m.shadowSide === 2) }); }
    }
  }); return items;
}
const zA = new Float32Array(W * H), zV = new Float32Array(W * H), who = new Int32Array(W * H), beh = new Int32Array(W * H), tri = new Int32Array(W * H);
function look(items, eye, target, hfov, tally, name, year) {
  zA.fill(0); zV.fill(0); who.fill(-1); beh.fill(-1); // 1 / depth: greater is nearer
  const f = target.clone().sub(eye).normalize(), r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), u = new THREE.Vector3().crossVectors(r, f), F = W / 2 / Math.tan(hfov * Math.PI / 360), hx = W / 2 / F, hy = H / 2 / F;
  const N = 0.8, cam = (x, y, z) => { x -= eye.x; y -= eye.y; z -= eye.z; return [x * r.x + y * r.y + z * r.z, x * u.x + y * u.y + z * u.z, x * f.x + y * f.y + z * f.z]; };
  items.forEach((it, id) => {
    if (it.thin) return; const cs = []; for (let k = 0; k < 8; k++) cs.push(cam(k & 1 ? it.max[0] : it.min[0], k & 2 ? it.max[1] : it.min[1], k & 4 ? it.max[2] : it.min[2]));
    if (cs.every(c => c[2] < N) || cs.every(c => c[0] > hx * c[2]) || cs.every(c => -c[0] > hx * c[2]) || cs.every(c => c[1] > hy * c[2]) || cs.every(c => -c[1] > hy * c[2])) return;
    const p = it.p;
    for (let t = it.a; t + 2 < it.b; t += 3) {
      const i0 = (it.ix ? it.ix[t] : t) * 3, i1 = (it.ix ? it.ix[t + 1] : t + 1) * 3, i2 = (it.ix ? it.ix[t + 2] : t + 2) * 3;
      let q = [cam(p[i0], p[i0 + 1], p[i0 + 2]), cam(p[i1], p[i1 + 1], p[i1 + 2]), cam(p[i2], p[i2 + 1], p[i2 + 2])];
      const bh = (q[0][2] < N) + (q[1][2] < N) + (q[2][2] < N); if (bh === 3) continue;
      if (bh) { const o = []; for (let k = 0; k < 3; k++) { const a = q[k], b = q[(k + 1) % 3]; if (a[2] >= N) o.push(a); if ((a[2] < N) !== (b[2] < N)) { const s = (N - a[2]) / (b[2] - a[2]); o.push([a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, N]); } } q = o; }
      const s = q.map(c => [W / 2 + c[0] / c[2] * F, H / 2 - c[1] / c[2] * F, 1 / c[2]]);
      for (let k = 1; k + 1 < s.length; k++) {
        const [A, B, D] = [s[0], s[k], s[k + 1]], ar = (B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0]); if (Math.abs(ar) < 1e-6) continue;
        const front = (ar < 0) !== it.flip, seen = it.side === 2 || (it.side === 1 ? !front : front);
        const x0 = Math.max(0, Math.ceil(Math.min(A[0], B[0], D[0]) - 0.5)), x1 = Math.min(W - 1, Math.floor(Math.max(A[0], B[0], D[0]) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(A[1], B[1], D[1]) - 0.5)), y1 = Math.min(H - 1, Math.floor(Math.max(A[1], B[1], D[1]) - 0.5));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5, wb = ((px - A[0]) * (D[1] - A[1]) - (py - A[1]) * (D[0] - A[0])) / ar, wd = ((B[0] - A[0]) * (py - A[1]) - (B[1] - A[1]) * (px - A[0])) / ar; if (wb < 0 || wd < 0 || wb + wd > 1) continue;
          const z = A[2] + (B[2] - A[2]) * wb + (D[2] - A[2]) * wd, i = y * W + x;
          if (z > zA[i] * 1.0002) { zA[i] = z; who[i] = seen ? -1 : id; tri[i] = t; } else if (seen && z > zA[i] * 0.9998) who[i] = -1;
          if (seen && z > zV[i]) { zV[i] = z; beh[i] = id; }
        }
      }
    }
  });
  const got = new Map(); let near = 0;
  for (let i = 0; i < W * H; i++) { if (who[i] < 0) continue; const d = 1 / zA[i], v = zV[i] ? 1 / zV[i] : 1e9; if (d < 5) near++; if (v - d < 1.5) continue; const e = got.get(who[i]) ?? { n: 0, sky: 0, x: 0, y: 0, d: 0, behind: new Map(), tris: new Map() }; e.n++; e.tris.set(tri[i], (e.tris.get(tri[i]) ?? 0) + 1); if (!zV[i]) e.sky++; e.x += i % W; e.y += (i / W) | 0; e.d += d; e.behind.set(beh[i], (e.behind.get(beh[i]) ?? 0) + 1); got.set(who[i], e); }
  if (near > W * H * 0.35) return; // stood inside something
  const by = new Map(); for (const [id, e] of got) { const it = items[id], k = where(it.mesh) + ' | ' + (it.mesh.userData.feature ?? it.mesh.name ?? '') + ' ' + (it.m.name || it.m.color?.getHexString?.() || ''); const c = by.get(k); if (c) { c.n += e.n; c.sky += e.sky; } else by.set(k, { ...e, id }); }
  for (const [k, e] of by) {
    if (e.n < MIN) continue; const t = tally.get(k) ?? { px: 0, sky: 0, best: 0, cams: 0, years: new Set() }; t.px += e.n; t.sky += e.sky; t.cams++; t.years.add(year);
    if (e.n > t.best) { t.best = e.n; const w = [...e.behind].sort((a, b) => b[1] - a[1])[0][0], d = e.d / got.get(e.id).n, g0 = got.get(e.id), sx = (g0.x / g0.n + 0.5 - W / 2) / F, sy = (H / 2 - g0.y / g0.n - 0.5) / F, q = eye.clone().addScaledVector(f, d).addScaledVector(r, sx * d).addScaledVector(u, sy * d);
      { const it = items[e.id], k = [...e.tris].sort((a, b) => b[1] - a[1])[0][0], c = [0, 1, 2].map(j => (it.ix ? it.ix[k + j] : k + j) * 3); t.tri = c.map(q => [it.p[q], -it.p[q + 2], it.p[q + 1]].map(x => x.toFixed(1)).join(' ')).join(' / '); } // the triangle that shows most
      t.from = `${year} ${name}`; t.eye = [eye.x, -eye.z, eye.y].map(Math.round); t.at = [q.x, -q.z, q.y].map(Math.round); t.shows = w < 0 ? 'sky' : (items[w].mesh.userData.feature ?? '') + ' ' + where(items[w].mesh).split(' ')[0]; }
    tally.set(k, t);
  }
}
// ---- the 1 ft grid over the park and the near side of the streets round it
const X0 = -330, Z0 = -520, NX = 820, NZ = 900, NY = 190, cell = new Uint8Array(NX * NZ * NY);
function floating(items, tally, year) {
  cell.fill(0); const mark = (x, y, z) => { const i = Math.floor(x - X0), j = Math.floor(z - Z0), k = Math.floor(y); if (i < 1 || j < 1 || i >= NX - 1 || j >= NZ - 1 || k >= NY - 1) return -1; return (Math.max(k, 0) * NZ + j) * NX + i; };
  const walk = (it, fn) => { const p = it.p; for (let t = it.a; t + 2 < it.b; t += 3) { const [a, b, c] = [0, 1, 2].map(k => (it.ix ? it.ix[t + k] : t + k) * 3); const L = (q, r) => Math.max(Math.abs(p[q] - p[r]), Math.abs(p[q + 1] - p[r + 1]), Math.abs(p[q + 2] - p[r + 2])), n = Math.min(900, Math.max(1, Math.ceil(Math.max(L(a, b), L(b, c), L(a, c)) / 0.7)));
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, w = 1 - u - v, m = mark(p[a] * w + p[b] * u + p[c] * v, p[a + 1] * w + p[b + 1] * u + p[c + 1] * v, p[a + 2] * w + p[b + 2] * u + p[c + 2] * v); if (m >= 0) fn(m, t); } } };
  const inside = it => it.max[0] > X0 && it.min[0] < X0 + NX && it.max[2] > Z0 && it.min[2] < Z0 + NZ && it.min[1] < NY && it.max[0] - it.min[0] < 3000;
  for (const it of items) if (inside(it)) walk(it, m => { cell[m] = 1; });
  // spread from the ground: everything in the two lowest feet, then to any of the 26 neighbours
  const S = NX * NZ; let stack = []; for (let i = 0; i < S * 2; i++) if (cell[i]) { cell[i] = 2; stack.push(i); }
  const nb = []; for (let k = -1; k < 2; k++) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (i || j || k) nb.push(k * S + j * NX + i);
  const flood = to => { while (stack.length) { const c = stack.pop(); for (const d of nb) { const q = c + d; if (q >= 0 && q < cell.length && cell[q] === 1) { cell[q] = to; stack.push(q); } } } }; flood(2);
  for (const it of items) if (inside(it)) { let un = 0, all = 0, s = null; walk(it, m => { all++; if (cell[m] === 1) { un++; s ??= m; } }); if (!un || un < 6) continue;
    const k = where(it.mesh) + ' | ' + (it.mesh.userData.feature ?? it.mesh.name ?? '') + ' ' + (it.m.name || it.m.color?.getHexString?.() || ''), t = tally.get(k) ?? { n: 0, years: new Set() }; t.n += un; t.years.add(year); t.share = Math.max(t.share ?? 0, un / all); t.at ??= [(s % NX) + X0, -(Math.floor((s % S) / NX) + Z0), Math.floor(s / S)]; tally.set(k, t); }
}
const span = s => { const y = [...s].sort((a, b) => a - b), o = []; for (let i = 0, a = 0; i < y.length; i++) if (y[i + 1] !== y[i] + 1) { o.push(a === i ? '' + y[i] : y[a] + '-' + y[i]); a = i + 1; } return o.join(' '); };
const data = JSON.parse(fs.readFileSync(ROOT + '/public/data/context.json', 'utf8')), years = process.argv.slice(2).map(Number); if (!years.length) for (let y = 1914; y <= 2025; y++) years.push(y);
const holes = new Map(), loose = new Map();
const write = () => fs.writeFileSync(process.env.OUT ?? '/tmp/holes.json', JSON.stringify({ holes: [...holes].map(([k, t]) => ({ k, ...t, years: span(t.years) })).sort((a, b) => b.px - a.px), floating: [...loose].map(([k, t]) => ({ k, ...t, years: span(t.years) })).sort((a, b) => b.n - a.n) }, null, 1));
for (const year of years) {
  const t0 = Date.now(), root = new THREE.Group(); root.add(P.buildPark(year, { home: 'Cubs', vis: 'Cardinals', crowd: 0.01 })); root.add(C.buildContext(data, year, { share: 0.01 }));
  const items = gather(root), cams = cameras(year); for (const [n, e, l, f] of cams) look(items, e, l, f, holes, n, year);
  if (!process.env.NOFLOAT) floating(items, loose, year); console.error(year, items.length + ' pieces', cams.length + ' views', ((Date.now() - t0) / 1000).toFixed(0) + ' s'); write();
}
const top = +(process.env.TOP ?? 40);
console.log('HOLES'); for (const [k, t] of [...holes].sort((a, b) => b[1].px - a[1].px).slice(0, top)) console.log(`${t.px} px, ${t.sky} to the sky, ${t.cams} views; ${span(t.years)}; worst ${t.from} at ${t.at}, shows ${t.shows}\n    ${k}\n    triangle ${t.tri}`);
console.log('FLOATING'); for (const [k, t] of [...loose].sort((a, b) => b[1].n - a[1].n).slice(0, top)) console.log(`${t.n} (${Math.round(t.share * 100)}% of the piece); ${span(t.years)}; at ${t.at}\n    ${k}`);
await server.close(); process.exit(0);
