// Builds public/data/schedule/<decade>s.json (seasons keyed by year) from Retrosheet game logs (park CHI11 = Wrigley Field / Weeghman Park).
// The information used here was obtained free of charge from and is copyrighted by Retrosheet (www.retrosheet.org).
// Usage: node scripts/build-schedules.mjs [firstYear] [lastYear]
import fs from 'fs';
const first = +(process.argv[2] || 1914), last = +(process.argv[3] || 2025);
const BASE = 'https://raw.githubusercontent.com/chadwickbureau/retrosheet/master/seasons';
const parse = line => { const o = []; let cur = '', q = false; for (const ch of line) { if (ch === '"') q = !q; else if (ch === ',' && !q) { o.push(cur); cur = ''; } else cur += ch; } o.push(cur); return o; };
fs.mkdirSync('public/data/schedule', { recursive: true });
const index = {};
for (let y = first; y <= last; y++) {
  let txt = null;
  for (let a = 0; a < 4 && txt === null; a++) {
    try { let r = await fetch(`${BASE}/${y}/GL${y}.TXT`); if (r.status === 404) r = await fetch(`${BASE}/${y}/gl${y}.txt`); if (r.ok) txt = await r.text(); else if (r.status === 404) break; } catch { await new Promise(r => setTimeout(r, 1500 * (a + 1))); }
  }
  if (txt === null) { console.log(y, 'missing'); continue; }
  const games = [];
  for (const line of txt.split(/\r?\n/)) {
    if (!line.includes('"CHI11"')) continue;
    const f = parse(line);
    const lineup = s => { const a = []; for (let i = 0; i < 9; i++) a.push([f[s + i * 3 + 1], +f[s + i * 3 + 2]]); return a; };
    games.push({
      date: f[0], dh: +f[1], dow: f[2], vis: f[3], home: f[6], vs: +f[9], hs: +f[10], dn: f[12],
      att: +f[17] || null, mins: +f[18] || null, vline: f[19], hline: f[20],
      wp: f[94], lp: f[96], sv: f[98] === '(none)' ? '' : f[98], vsp: f[102], hsp: f[104],
      vmgr: f[90], hmgr: f[92], vlu: lineup(105), hlu: lineup(132),
    });
  }
  games.sort((a, b) => a.date.localeCompare(b.date) || a.dh - b.dh);
  const home = games.length ? games[0].home : null;
  let w = 0, l = 0, t = 0; for (const g of games) { if (g.hs > g.vs) w++; else if (g.hs < g.vs) l++; else t++; }
  const dp = `public/data/schedule/${Math.floor(y / 10) * 10}s.json`;
  const dec = fs.existsSync(dp) ? JSON.parse(fs.readFileSync(dp)) : {};
  dec[y] = { year: y, home, record: [w, l, t], games };
  fs.writeFileSync(dp, JSON.stringify(dec));
  index[y] = { n: games.length, home, w, l, t };
  console.log(y, games.length, home, `${w}-${l}-${t}`);
}
const ip = "public/data/schedule/index.json"; fs.writeFileSync(ip, JSON.stringify({ ...(fs.existsSync(ip) ? JSON.parse(fs.readFileSync(ip)) : {}), ...index })); if (false) fs.writeFileSync('public/data/schedule/index.json', JSON.stringify(index));
