// Does everybody stay on the field? Every featured game stepped through (its plays at 5 fps, the rest every 3 s) against the edge of its own park (fieldOutline):
// a man outside it, or nearer than 2 ft to the outfield wall, more than 20 ft from a dugout (they do go in). Also: nobody faster
// than a man runs, no outfielder at an infield base during a play, no two fielders on one spot.
//   npx vite build --ssr scripts/field-check.ts --outDir node_modules/.check --logLevel error && node node_modules/.check/assets/app.js [year ...]      (V=1: where; OLD=1: by the posted distances only, as it was)
import fs from 'node:fs';
import { fieldOutline } from '../src/scene/park';
import { fieldOutline as early } from '../src/scene/parkEarly';
import { Game, type P2 } from '../src/scene/plays';

const moving = (pose: string) => /run|walk|jog|slide/i.test(pose);   // two men passing are not two men on one spot
const RADIUS = +(process.env.DUG ?? 20); // men go into the dugouts, which lie outside the edge: within this of one they are let be
const dir = process.cwd() + '/public/data/plays/', years = process.argv.slice(2).map(Number); let bad = 0, games = 0; const total: Record<string, number> = {};
if (!years.length) years.push(...fs.readdirSync(dir).filter(f => /^\d{4}\.json$/.test(f)).map(f => +f.slice(0, 4)).sort());
for (const year of years) {
  const line = year < 1923 ? early(year) : fieldOutline(year), G = new Game(JSON.parse(fs.readFileSync(dir + year + '.json', 'utf8')), year, null, undefined, process.env.OLD ? null : line); games++;
  /** Feet inside the edge (minus: outside), and whether the nearest edge is the outfield's. */
  const depth = (u: number, v: number): [number, boolean] => {
    let d = 1e9, far = false, inside = false;
    for (let i = 0, j = line.length - 1; i < line.length; j = i++) {
      const [ax, ay] = line[j], [bx, by] = line[i], ex = bx - ax, ey = by - ay, k = Math.max(0, Math.min(1, ((u - ax) * ex + (v - ay) * ey) / (ex * ex + ey * ey || 1))), q = Math.hypot(ax + ex * k - u, ay + ey * k - v);
      if (q < d) { d = q; far = ax > 5 && ay > 5 || bx > 5 && by > 5; } if ((ay > v) !== (by > v) && u < (bx - ax) * (v - ay) / (by - ay) + ax) inside = !inside;
    }
    return [inside ? d : -d, far];
  };
  const dug: P2[] = [G.dug.home, G.dug.vis], worst = new Map<string, [number, string]>(); let was = '', n = 0;
  const at: number[] = []; for (let t = G.pas[0].t0 - 160; t < G.length; t += 3) at.push(t);
  for (const p of G.pas) for (const e of p.events) if (e.play) for (let t = e.play.t0; t < e.play.tEnd; t += 0.2) at.push(t);
  // and nobody goes faster than a man can run (32 ft/s) because his way was cut short or drawn out
  for (const p of G.pas) for (const e of p.events) if (e.play) { let prev = new Map<string, P2>(); for (let t = e.play.t0; t < e.play.tEnd; t += 0.2) { const now = new Map(G.frame(t).actors.map(a => [a.team + a.id, [a.u, a.v] as P2])); for (const [k, q] of now) { const w = prev.get(k), d = w ? Math.hypot(q[0] - w[0], q[1] - w[1]) : 0; if (d > 6.4) { total.jump = (total.jump ?? 0) + 1; bad++; if (process.env.V) console.log(`${year}: jump ${k} ${d.toFixed(1)} ft at ${t.toFixed(1)} s`); } } prev = now; } }
  // and the fielders keep to their parts: no outfielder at an infield base while the ball is live (one used to run in to take
  // a throw there), no two fielders standing inside each other (relay men used to be sent to the same bag)
  for (const p of G.pas) for (const e of p.events) if (e.play) { const seen = new Set<string>(); let where = ''; for (let t = e.play.t0; t < Math.min(e.play.t1 + 1, e.play.tEnd); t += 0.2) { const f = G.frame(t).actors.filter(a => a.pos !== undefined && a.pose !== 'gone');
    for (const a of f) { if (a.pos! >= 7 && [[90, 0], [90, 90], [0, 90], [0, 0]].some(q => Math.hypot(a.u - q[0], a.v - q[1]) < 30)) seen.add('outfielder at a base');
      for (const c of f) if (c !== a && c.team === a.team && c.id < a.id && !moving(a.pose) && !moving(c.pose) && Math.hypot(a.u - c.u, a.v - c.v) < 2 && !seen.has('two on one spot')) { seen.add('two on one spot'); where = `${c.pos}+${a.pos} at (${a.u.toFixed(0)},${a.v.toFixed(0)}) ${(t - e.play.t0).toFixed(1)} s in, ${c.pose}/${a.pose}`; } } }
    for (const k of seen) { n++; total[k] = (total[k] ?? 0) + 1; if (process.env.V) console.log(`  ${year} ${k}: ${e.ev.raw} at ${e.play.t0.toFixed(0)} s ${k[0] === 't' ? where : ''}`); } }
  for (const t of at) for (const a of G.frame(t).actors) {
    if (a.pos !== undefined && a.pos >= 7 && Math.hypot(a.u, a.v) < 200 && depth(a.u, a.v)[0] > 2) continue;
    if (dug.some(p => Math.hypot(a.u - p[0], a.v - p[1]) < RADIUS)) continue; const [d, far] = depth(a.u, a.v); if (d >= (far ? 2 : 0)) continue;
    const k = (far ? 'wall' : 'stand') + (a.pos ?? ' runner'), key = k + '|' + a.id; if (was !== key + Math.floor(t / 20)) { n++; total[far ? 'wall' : 'stand'] = (total[far ? 'wall' : 'stand'] ?? 0) + 1; was = key + Math.floor(t / 20); }
    if (d < (worst.get(k)?.[0] ?? 1e9)) worst.set(k, [d, `${t.toFixed(1)} s (${a.u.toFixed(0)},${a.v.toFixed(0)}) ${a.pose}`]);
  }
  bad += n; if (n) console.log(`${year}: ${n}  ` + [...worst].map(([k, [d, s]]) => `${k} ${d.toFixed(1)} ft${process.env.V ? ' ' + s : ''}`).join(', '));
}
console.log(`${games} games: ${bad} times off the field`, JSON.stringify(total)); process.exit(bad ? 1 : 0);
