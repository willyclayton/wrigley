// Every featured game stepped through Game.frame at 10 fps, in node: anything a viewer would see as a glitch.
//   node --experimental-strip-types scripts/motion.mts [year ...]      (V=1 prints examples)
// Counts, per game: a figure moving over 3.2 ft in a tenth of a second (a jump), one drawn twice at once, one appearing
// or vanishing away from the dugouts, a NaN; and slides: over 5 ft/s for 0.4 s or more in one pose that has no stride. A man
// taking his lead, or set for the pitch, moves by quick side steps, which playerRig.ts takes for him (his feet stay where
// they are on the ground until they step): for those two poses it is over 9 ft/s, more than such steps can cover.
// Without the page's dugouts (players.ts sets them from the benches) times run a few seconds off the page's.
import fs from 'node:fs';
const root = new URL('..', import.meta.url).pathname;
const { Game } = await import(root + 'src/scene/plays.ts');
const dir = root + 'public/data/plays/';
let years = process.argv.slice(2).map(Number);
if (!years.length) years = fs.readdirSync(dir).filter(f => /^\d{4}\.json$/.test(f)).map(f => +f.slice(0, 4)).sort();
const total: Record<string, number> = {}, gait = /^(run|walk|slide)/, steps = /^(lead|readySet)$/;
let all = 0;
for (const year of years) {
  const G = new Game(JSON.parse(fs.readFileSync(dir + year + '.json', 'utf8')), year, null);
  const dug = [G.dug.vis, G.dug.home], near = (a: any) => Math.hypot(a.u - dug[a.team][0], a.v - dug[a.team][1]) < 12;
  const counts: Record<string, number> = {}, ex: Record<string, string[]> = {};
  const add = (k: string, s: string) => { counts[k] = (counts[k] || 0) + 1; (ex[k] ??= []).length < 2 && ex[k].push(s); };
  let prev: Map<string, any> | null = null;
  const slide = new Map<string, { n: number; poses: Set<string>; at: string }>();
  for (let t = G.pas[0].t0 - 160; t < G.length; t += 0.1) {
    const fr = G.frame(t), cur = new Map<string, any>(), cap = fr.hud.text.slice(0, 40);
    for (const a of fr.actors) {
      const k = a.id + '|' + a.team;
      if (cur.has(k)) add('double', `${t.toFixed(1)} ${k} ${a.pose} ${cap}`);
      if (!isFinite(a.u) || !isFinite(a.v) || !isFinite(a.face)) add('NaN', `${t.toFixed(1)} ${k}`);
      cur.set(k, a);
    }
    if (prev) {
      for (const [k, a] of cur) {
        const q = prev.get(k), at = `${t.toFixed(1)} ${k} (${a.u.toFixed(0)},${a.v.toFixed(0)}) ${cap}`;
        if (!q) { if (!near(a)) add('appear', `${at} ${a.pose}`); continue; }
        const d = Math.hypot(a.u - q.u, a.v - q.v);
        if (d > 3.2) add('jump', `${t.toFixed(1)} ${k} ${q.pose}>${a.pose} ${d.toFixed(1)} ft (${q.u.toFixed(0)},${q.v.toFixed(0)})>(${a.u.toFixed(0)},${a.v.toFixed(0)}) ${cap}`);
        const s = slide.get(k);
        if (d > (steps.test(a.pose) ? 0.9 : 0.5) && !gait.test(a.pose)) { if (s) { s.n++; s.poses.add(a.pose); } else slide.set(k, { n: 1, poses: new Set([a.pose]), at: `${at} ${a.pose}` }); }
        else if (s) { if (s.n >= 4 && s.poses.size === 1) add('slide', `${s.at} ${(s.n / 10).toFixed(1)} s`); slide.delete(k); }
      }
      for (const [k, q] of prev) if (!cur.has(k) && !near(q)) add('vanish', `${t.toFixed(1)} ${k} (${q.u.toFixed(0)},${q.v.toFixed(0)}) ${q.pose} ${cap}`);
    }
    prev = cur;
  }
  const n = Object.values(counts).reduce((a, x) => a + x, 0); all += n;
  for (const [k, c] of Object.entries(counts)) total[k] = (total[k] || 0) + c;
  if (n) console.log(`${year}: ${n}  ` + Object.entries(counts).map(([k, c]) => `${k}=${c}`).join(', ') + (process.env.V ? '\n' + Object.entries(ex).map(([k, l]) => l.map(s => `      ${k}: ${s}`).join('\n')).join('\n') : ''));
}
console.log(`${years.length} games: ${all}`, JSON.stringify(total));
