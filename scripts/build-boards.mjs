// Adds to public/data/plays/<year>.json what the scoreboards show besides the game on the field (src/scene/boards.ts):
//   others  every other major-league game of that date, with its line score, so the out-of-town rows are the real ones
//   idle    the clubs of each league with no game that day
//   bat     from 1982, when a message board began to give it: each batter's line for the season before this game
// from Retrosheet's game logs and event files. Run after build-plays.mjs, which writes the files afresh.
// The information used here was obtained free of charge from and is copyrighted by Retrosheet (www.retrosheet.org).
// Usage: RETRO=<folder with seasons/<year>/ from chadwickbureau/retrosheet> node --experimental-strip-types
// scripts/build-boards.mjs [firstYear] [lastYear]
import fs from 'fs';
import { credit } from '../src/data/credit.ts';
const first = +(process.argv[2] || 1914), last = +(process.argv[3] || 2025), RETRO = process.env.RETRO; if (!RETRO) throw new Error('RETRO=<folder>');
const csv = line => { const o = []; let cur = '', q = false; for (const ch of line) { if (ch === '"') q = !q; else if (ch === ',' && !q) { o.push(cur); cur = ''; } else cur += ch; } o.push(cur); return o; };
const LG = { NL: 0, AL: 1, FL: 2 };
/** Minutes the home city's clock is ahead of Chicago's (standard and summer time alike; Arizona by its summer clock). */
const AHEAD = { LAN: -120, SFN: -120, SDN: -120, ANA: -120, CAL: -120, OAK: -120, ATH: -120, SEA: -120, SE1: -120, ARI: -120, COL: -60, CHN: 0, CHA: 0, CHF: 0, SLN: 0, SLA: 0, SLF: 0, MLN: 0, MIL: 0, MIN: 0, KC1: 0, KCA: 0, KCF: 0, HOU: 0, TEX: 0 };
const clock = v => { const m = /^(\d+):(\d\d)([AP])M$/i.exec(v ?? ''); if (!m || +m[1] === 0) return null; return (+m[1] % 12) * 60 + +m[2] + (/P/i.test(m[3]) ? 720 : 0); };
/** Runs by inning; a half inning not played (x) is left out, and a ten-run inning is written (10). */
const line = s => (s.match(/\(\d+\)|\d/g) ?? []).map(t => +t.replace(/[()]/g, ''));

const report = [], check = process.env.CHECK ? JSON.parse(fs.readFileSync('public/data/seasons.json', 'utf8')) : null;
for (let y = first; y <= last; y++) {
  const out = `public/data/plays/${y}.json`, dir = `${RETRO}/seasons/${y}`; if (!fs.existsSync(out)) continue;
  const file = JSON.parse(fs.readFileSync(out, 'utf8')), home = file.id.slice(0, 3), date = file.id.slice(3, 11), dh = file.id.slice(11);
  const all = fs.readFileSync(`${dir}/GL${y}.TXT`, 'utf8').split(/\r?\n/).filter(Boolean).map(csv), clubs = new Map(); for (const f of all) { clubs.set(f[6], f[7]); clubs.set(f[3], f[4]); }
  const evs = fs.existsSync(dir) ? fs.readdirSync(dir).filter(n => /\.EV[ANF]$/i.test(n)) : [], text = new Map(), read = n => { if (!text.has(n)) text.set(n, fs.readFileSync(`${dir}/${n}`, 'utf8').split(/\r?\n/)); return text.get(n); };
  const startOf = f => {   // on Chicago's clock; where the event file gives none, 1:30 pm for a day game and 7:30 pm for a night game there (an assumption)
    const n = evs.find(n => n.startsWith(`${y}${f[6]}`)), l = n ? read(n) : [], i = l.findIndex(x => x.startsWith(`id,${f[6]}${date}${f[1]}`)); let s = null;
    if (i >= 0) for (let k = i + 1; k < l.length && !l[k].startsWith('id,'); k++) if (l[k].startsWith('info,starttime,')) { s = clock(l[k].split(',')[2].trim()); break; }
    if (s !== null && s < 600) s += 720;   // "1:05" with the wrong half of the day
    return [(s ?? (f[12] === 'N' ? 1170 : f[1] === '1' ? 780 : 810)) - (AHEAD[f[6]] ?? 60), s !== null];
  };
  const today = all.filter(f => f[0] === date && !(f[6] === home && f[1] === dh)), firsts = new Map(); let known = 0;
  file.others = today.sort((a, b) => a[1].localeCompare(b[1])).map(f => {
    let [s, sure] = startOf(f); known += +sure; const mins = +f[18] || 150, pair = f[3] + f[6];
    if (f[1] === '2' && !sure) s = (firsts.get(pair) ?? s) + 25; firsts.set(pair, s + mins);   // a second game follows the first by 25 minutes (assumed)
    return [LG[f[7]] ?? 0, f[3], f[6], line(f[19]), line(f[20]), +f[9], +f[10], s, mins, f[12] === 'N' ? 1 : 0];
  });
  const busy = new Set([home, file.rec.find(r => r[0] === 'i' && r[1] === 'visteam')[2], ...today.flatMap(f => [f[3], f[6]])]);
  file.idle = [...clubs].filter(([c]) => !busy.has(c)).map(([c, l]) => [LG[l] ?? 0, c]).sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1]));
  delete file.bat;
  if (y >= 1982) {
    const ids = new Set(file.rec.filter(r => r[0] === 's' || r[0] === 'u').map(r => r[1])), sum = new Map(), whole = new Map();
    for (const n of evs) { let before = false, bat = '', put = null;
      for (const l of read(n)) {
        if (l.startsWith('id,')) { const g = l.slice(6, 15).trim(); before = g.slice(0, 8) < date || (g.slice(0, 8) === date && +g[8] < +dh); }
        else if (l.startsWith('play,')) { const f = l.split(','), id = f[3]; if (!ids.has(id) && !check) continue; const c = credit(f.slice(6).join(',').trim()); if (!c) continue;
          for (const m of check ? [sum, whole] : [sum]) if (m === whole || (before && ids.has(id))) { const a = m.get(id) ?? [0, 0, 0, 0, 0, 0, 0, 0]; c.forEach((v, k) => a[k] += v); m.set(id, a); } }
      } }
    file.bat = Object.fromEntries([...sum].sort((a, b) => a[0].localeCompare(b[0])));
    if (check) { const h = check[y]?.hitter; let best = null; for (const [id, a] of whole) if (h && h.hr === a[2] && h.rbi === a[3] && a[0] > 100) best = [id, (a[1] / a[0]).toFixed(3)]; report.push([y, 'whole season', h?.name, h?.avg, h?.hr, h?.rbi, best ? 'found ' + best.join(' ') : 'NOT FOUND']); }
  }
  fs.writeFileSync(out, JSON.stringify(file));
  report.push([y, date, `${file.others.length} other games`, `${known} start times`, `idle ${file.idle.length}`, `bat ${Object.keys(file.bat ?? {}).length}`]);
}
for (const r of report) console.log(r.join(' | '));
