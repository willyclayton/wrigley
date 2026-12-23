// Walks the guided route through the built park of one or more years and names whatever stands in the way.
//   BASE=http://127.0.0.1:5210/app.html node scripts/route-check.cjs 1914 1923-1930 2025
// For each year it prints one line, "ok" or the things met: the distance along the walk in feet, what was met, and where.
// The visitor is a box 2 ft wide from 1 ft over the floor to 0.4 ft over the eyes, swept along the route in half-foot steps.
// It also reads the floor under every step, so a missing floor or a buried camera shows as an eye height out of range.
// VERBOSE=1 prints the eye height along the way. Building a year takes a few seconds; run three ranges side by side.
const { chromium } = require('playwright');
(async () => {
  const years = process.argv.slice(2).flatMap(a => { const [x, y = x] = a.split('-').map(Number); return Array.from({ length: y - x + 1 }, (_, i) => x + i); });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 160, height: 100 } }); let bad = 0;
  p.on('pageerror', e => { bad++; console.log('[pageerror]', e.message.slice(0, 300)); });
  await p.goto((process.env.BASE || 'http://127.0.0.1:5173/app.html') + '#' + years[0]);
  await p.waitForFunction(() => window.engine && engine.worlds && engine.worlds.size > 0, null, { timeout: 120000 });
  await p.evaluate(() => { engine.renderer.setAnimationLoop?.(null); engine.animOn = false; });
  for (const year of years) {
    const out = await p.evaluate(y => {
      engine.setYear(y); const w = engine.worlds.get(y), walk = engine.walkFor(y), v3 = engine.camera.position, N = Math.ceil(walk.length * 2);
      const pts = Array.from({ length: N + 1 }, (_, i) => walk.point(i / N, v3.clone()));
      const cell = 6, grid = new Map(), key = (x, z) => Math.floor(x / cell) + ',' + Math.floor(z / cell);
      pts.forEach((q, i) => { for (const dx of [-3, 0, 3]) for (const dz of [-3, 0, 3]) { const k = key(q.x + dx, q.z + dz); let s = grid.get(k); if (!s) grid.set(k, s = new Set()); s.add(i); } });
      w.root.updateMatrixWorld(true);
      const near = [], people = [], a = v3.clone(), B = v3.clone(), c = v3.clone();
      const cells = (x0, x1, z0, z1) => { if (x1 - x0 > 400 || z1 - z0 > 400) return null; for (let i = Math.floor(x0 / cell); i <= Math.floor(x1 / cell); i++) for (let j = Math.floor(z0 / cell); j <= Math.floor(z1 / cell); j++) if (grid.has(i + ',' + j)) return true; return false; };
      const bb = { x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity }; for (const q of pts) { bb.x0 = Math.min(bb.x0, q.x - 3); bb.x1 = Math.max(bb.x1, q.x + 3); bb.z0 = Math.min(bb.z0, q.z - 3); bb.z1 = Math.max(bb.z1, q.z + 3); }
      const name = o => { let q = o, f = ''; while (q && !f) { f = q.userData.feature || (q.name && q !== w.root ? q.name : ''); q = q.parent; } return (f || 'context') + (o.material && o.material.name ? ':' + o.material.name : '') + (o.material && o.material.color ? '#' + o.material.color.getHexString() : ''); };
      w.root.traverse(m => {
        if (!m.isMesh || !m.visible || !m.geometry.attributes.position) return;
        const inst = m.isInstancedMesh ? m.count : 1, P = m.geometry.attributes.position, I = m.geometry.index, n = I ? I.count : P.count, M = m.matrixWorld.clone();
        if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
        const nm = name(m); if (m.isInstancedMesh && nm.startsWith('streets')) return; // the people and cars on the streets move
        for (let q = 0; q < inst; q++) {
          if (m.isInstancedMesh) { m.getMatrixAt(q, M); M.premultiply(m.matrixWorld); }
          const s = m.geometry.boundingSphere, sc = Math.max(M.getMaxScaleOnAxis(), 0); a.copy(s.center).applyMatrix4(M);
          if (a.x + s.radius * sc < bb.x0 || a.x - s.radius * sc > bb.x1 || a.z + s.radius * sc < bb.z0 || a.z - s.radius * sc > bb.z1) continue;
          if (m.isInstancedMesh && n > 900) { people.push([a.x, a.y, a.z, Math.min(1.2, s.radius * sc * 0.6), nm]); continue; } // a person: taken as a post
          for (let i = 0; i + 2 < n; i += 3) {
            a.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(M); B.fromBufferAttribute(P, I ? I.getX(i + 1) : i + 1).applyMatrix4(M); c.fromBufferAttribute(P, I ? I.getX(i + 2) : i + 2).applyMatrix4(M);
            const x0 = Math.min(a.x, B.x, c.x), x1 = Math.max(a.x, B.x, c.x), z0 = Math.min(a.z, B.z, c.z), z1 = Math.max(a.z, B.z, c.z);
            if (x1 < bb.x0 || x0 > bb.x1 || z1 < bb.z0 || z0 > bb.z1 || Math.min(a.y, B.y, c.y) > 24) continue;
            if (cells(x0, x1, z0, z1) === false) continue;
            near.push([a.clone(), B.clone(), c.clone(), nm, x0, x1, z0, z1]);
          }
        }
      });
      const hitTri = (o, d, t, far) => { // distance along the ray, or Infinity
        const e1 = t[1].clone().sub(t[0]), e2 = t[2].clone().sub(t[0]), h = d.clone().cross(e2), q = e1.dot(h); if (Math.abs(q) < 1e-9) return Infinity;
        const s = o.clone().sub(t[0]), u = s.dot(h) / q; if (u < 0 || u > 1) return Infinity; const g = s.cross(e1), v = d.dot(g) / q; if (v < 0 || u + v > 1) return Infinity;
        const r = e2.dot(g) / q; return r >= 0 && r <= far ? r : Infinity;
      };
      const hits = new Map(), eyes = []; let lo = Infinity, hi = -Infinity;
      const note = (ft, nm, q) => { const k = nm; let h = hits.get(k); if (!h) hits.set(k, h = { from: ft, to: ft, lo: q.y, hi: q.y, at: [q.x.toFixed(1), (-q.z).toFixed(1), q.y.toFixed(1)].join(',') }); h.to = ft; h.lo = Math.min(h.lo, q.y); h.hi = Math.max(h.hi, q.y); };
      const down = v3.clone().set(0, -1, 0);
      for (let i = 0; i < N; i++) {
        const q = pts[i], r = pts[i + 1], ft = +(i / N * walk.length).toFixed(1), dir = r.clone().sub(q), L = dir.length(); dir.normalize();
        const loc = near.filter(t => t[4] <= Math.max(q.x, r.x) + 2 && t[5] >= Math.min(q.x, r.x) - 2 && t[6] <= Math.max(q.z, r.z) + 2 && t[7] >= Math.min(q.z, r.z) - 2);
        let best = Infinity; for (const t of loc) best = Math.min(best, hitTri(q, down, t, 60));
        const eye = best; lo = Math.min(lo, eye); hi = Math.max(hi, eye); eyes.push([ft, +eye.toFixed(1)]);
        const side = v3.clone().set(-dir.z, 0, dir.x).normalize(), seated = i / N * walk.length > walk.length - 4;
        for (const lat of seated ? [0] : [-1, 0, 1]) for (const up of seated ? [0.4, 0, -1] : [0.4, 0, -1.4, -2.8, -4.4]) {
          const o = q.clone().addScaledVector(side, lat); o.y += up;
          for (const t of loc) if (hitTri(o, dir, t, L + 0.01) < Infinity) note(ft, t[3], o);
        }
        if (!seated) for (const f of people) if (Math.hypot(f[0] - q.x, f[2] - q.z) < 1 + f[3] && Math.abs(f[1] - (q.y - 2.5)) < 4) note(ft, 'person:' + f[4], q);
      }
      return { len: walk.length, lo, hi, eyes, tris: near.length, hits: [...hits].map(([k, h]) => `${h.from}-${h.to} ft ${k}, ${h.lo.toFixed(1)} to ${h.hi.toFixed(1)} ft up, first at ${h.at}`) };
    }, year);
    const floor = out.lo < 3 || out.hi > 6.7; if (out.hits.length || floor) bad++;
    console.log(`${year}: ${out.len.toFixed(0)} ft, eye ${out.lo.toFixed(1)} to ${out.hi.toFixed(1)} ft over the floor, ${out.hits.length ? 'MEETS\n   ' + out.hits.join('\n   ') : floor ? 'FLOOR out of range' : 'ok'}`);
    if (process.env.VERBOSE) console.log('   ' + out.eyes.filter((_, i) => i % 8 === 0).map(e => e.join(':')).join(' '));
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
