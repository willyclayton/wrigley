// Step the street simulation (src/scene/traffic.ts) in a page and count broken rules.
//   BASE=http://127.0.0.1:5241/app.html node scripts/simcheck.cjs <year> [minutes of sim] [clock minute]
// Prints counts of: people in the roadway off a crosswalk, people touching a vehicle, vehicles overlapping, red lights run.
const { chromium } = require('playwright');
(async () => {
  const [year, mins = '10', clock = ''] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 480, height: 360 } });
  p.on('pageerror', e => console.log('pageerror', e.message));
  await p.goto((process.env.BASE || 'http://127.0.0.1:5173/app.html') + '#y=' + year + '&k=0');
  await p.waitForFunction(y => window.engine && window.engine.worlds.get(+y)?.ctx?.userData.sim, year, { timeout: 180000 });
  const r = await p.evaluate(([y, mins, clock]) => {
    const ctx = window.engine.worlds.get(+y).ctx, sim = ctx.userData.sim, game = ctx.userData.game;
    const minute = clock === 'after' ? game.start + game.dur + 5 : clock ? +clock : game.start - 45; sim.setMinute(minute);
    const segD = (q, a, b, open0, open1) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, t0 = ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / L2; if ((open0 && t0 < 0) || (open1 && t0 > 1)) return Infinity; const t = Math.max(0, Math.min(1, t0)); return Math.hypot(q[0] - a[0] - dx * t, q[1] - a[1] - dy * t); };
    // a street's ends are where the model clips it, not where it stops: no rounded cap past them
    const inRoad = q => sim.streets.find(s => { const n = s.p.length - 1; for (let i = 0; i < n; i++) if (segD(q, s.p[i], s.p[i + 1], i === 0, i === n - 1) < (s.curb?.(q) ?? s.hw) - 0.8) return true; return false; });
    const rect = v => { const c = v.lane.path.at(v.s - v.len / 2); return { c: c.p, a: c.ang, hl: v.len / 2, hw: v.wid / 2 }; };
    const inRect = (q, R, pad) => { const dx = q[0] - R.c[0], dy = q[1] - R.c[1], ca = Math.cos(R.a), sa = Math.sin(R.a), x = dx * ca + dy * sa, z = -dx * sa + dy * ca; return Math.abs(x) < R.hl + pad && Math.abs(z) < R.hw + pad; };
    const out = { steps: 0, walkersMax: 0, vehMax: 0, offRoad: 0, touch: 0, overlap: 0, redRun: 0, crossed: 0, examples: [], ex: {} };
    const ex = (k, v) => { const l = out.ex[k] ??= []; if (l.length < 4) l.push(v); };
    const prevS = new Map();
    for (let i = 0; i < mins * 600; i++) {
      sim.step(0.1); out.steps++;
      const vehs = sim.lanes.flatMap(l => l.veh), live = sim.walkers.filter(w => w.on);
      out.walkersMax = Math.max(out.walkersMax, live.length); out.vehMax = Math.max(out.vehMax, vehs.length);
      if (i % 2) continue;
      const rects = vehs.map(v => ({ v, R: rect(v) }));
      for (const w of live) {
        const onCw = w.edge && w.edge.cross;
        const rs = !onCw && !w.free && inRoad(w.p); if (rs) { out.offRoad++; ex('offRoad', [rs.name, w.p.map(Math.round), w.edge ? [w.edge.a.id, w.edge.b.id, Math.round(w.edge.len), w.edge.half] : 'node ' + w.node.id]); }
        if (onCw) out.crossed++;
        for (const { v, R } of rects) if (inRect(w.p, R, 1.0)) { out.touch++; ex('touch', [v.lane.street.name, v.lane.tram, Math.round(v.s), Math.round(v.v), w.p.map(Math.round), !!w.free, onCw ? onCw.street.name : (w.edge ? 'walk' : 'node')]); }
      }
      for (let a = 0; a < rects.length; a++) for (let c = a + 1; c < rects.length; c++) {
        const A = rects[a], C = rects[c]; if (Math.hypot(A.R.c[0] - C.R.c[0], A.R.c[1] - C.R.c[1]) > 40) continue;
        const pts = [-1, 1].flatMap(sx => [-1, 1].map(sz => [C.R.c[0] + Math.cos(C.R.a) * sx * C.R.hl - Math.sin(C.R.a) * sz * C.R.hw, C.R.c[1] + Math.sin(C.R.a) * sx * C.R.hl + Math.cos(C.R.a) * sz * C.R.hw]));
        if (pts.some(q => inRect(q, A.R, -0.3)) || inRect(C.R.c, A.R, 0)) { out.overlap++; ex('overlap', [A.v.lane.street.name, A.v.lane.dir, A.v.lane.tram, C.v.lane.street.name, C.v.lane.dir, C.v.lane.tram, Math.round(A.v.s), Math.round(C.v.s), A.R.c.map(Math.round)]); }
      }
      for (const v of vehs) {
        const s0 = prevS.get(v); prevS.set(v, v.s); if (s0 === undefined) continue;
        for (const ap of v.lane.app) if (ap.ix.sig && s0 <= ap.sStop && v.s > ap.sStop) { const [st] = sim.light(ap.ix, v.lane.street, sim.t); if (st === 'R') { out.redRun++; ex('red', [v.lane.street.name, ap.cross.name]); } }
      }
    }
    out.stuckCars = sim.stats.stuck; out.stuckAt = sim.stats.where; out.gaveUp = sim.stats.gaveUp; out.minute = minute;
    return out;
  }, [year, +mins, clock]);
  console.log(year, JSON.stringify(r));
  await b.close();
})();
