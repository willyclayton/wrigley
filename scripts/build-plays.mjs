// Writes the play-by-play of each year's featured game (src/data/featured.ts, the game the page draws) to
// public/data/plays/<year>.json, from Retrosheet's event files: the Cubs' (and the 1914-15 Chicago Federals') regular files
// first, then the deduced files, which rebuild games from newspaper accounts. The box-score files have no plays, so a game
// found only there gets no file and the page plays a reconstruction (src/scene/plays.ts).
// The information used here was obtained free of charge from and is copyrighted by Retrosheet (www.retrosheet.org).
// Usage: node --experimental-strip-types scripts/build-plays.mjs [firstYear] [lastYear]; RETRO=<path of a
// chadwickbureau/retrosheet clone> reads the files from disk instead of raw.githubusercontent.com.
import fs from 'fs';
import { FEATURED_GAME } from '../src/data/history.ts';
import { peakPick, pickFeatured } from '../src/data/featured.ts';

const first = +(process.argv[2] || 1914), last = +(process.argv[3] || 2025);
const BASE = 'https://raw.githubusercontent.com/chadwickbureau/retrosheet/master/seasons', LOCAL = process.env.RETRO;
async function file(y, name) {
  if (LOCAL) { const p = `${LOCAL}/seasons/${y}/${name}`; return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null; }
  for (let a = 0; a < 4; a++) {
    try { const r = await fetch(`${BASE}/${y}/${name}`); if (r.ok) return await r.text(); if (r.status === 404) return null; } catch { /* retry */ }
    await new Promise(r => setTimeout(r, 1500 * (a + 1)));
  }
  return null;
}
const sources = y => [[`${y}CHN.EVN`, 'event'], [`${y}CHF.EVF`, 'event'], [`${y}.EDN`, 'deduced'], [`${y}.EDF`, 'deduced']];
/** A CSV line with quoted fields. */
const csv = line => { const out = []; let cur = '', q = false; for (const ch of line) { if (ch === '"') q = !q; else if (ch === ',' && !q) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out; };

fs.mkdirSync('public/data/plays', { recursive: true });
const decades = new Map(), report = [];
for (let y = first; y <= last; y++) {
  const dp = `public/data/schedule/${Math.floor(y / 10) * 10}s.json`; if (!fs.existsSync(dp)) continue;
  if (!decades.has(dp)) decades.set(dp, JSON.parse(fs.readFileSync(dp, 'utf8')));
  const season = decades.get(dp)[y]; if (!season?.games?.length) continue;
  const g = pickFeatured(season.games, FEATURED_GAME[y]?.date, peakPick(season.games).g); if (!g) continue;
  const id = `${g.home}${g.date}${g.dh || 0}`, out = `public/data/plays/${y}.json`;
  let found = null;
  for (const [name, kind] of sources(y)) {
    const txt = await file(y, name); if (!txt) continue;
    const lines = txt.split(/\r?\n/), i = lines.findIndex(l => l.startsWith('id,' + id)); if (i < 0) continue;
    const rec = [];
    for (let k = i + 1; k < lines.length && !lines[k].startsWith('id,'); k++) {
      const f = csv(lines[k].trim()); if (!f[0]) continue;
      if (f[0] === 'play') rec.push(['p', +f[1], +f[2], f[3], f[4], f[5], f[6]]);
      else if (f[0] === 'start' || f[0] === 'sub') rec.push([f[0] === 'start' ? 's' : 'u', f[1], f[2], +f[3], +f[4], +f[5]]);
      else if (f[0] === 'radj') rec.push(['r', f[1], +f[2]]);   // a runner placed on base (the extra-inning runner from 2020)
      else if (f[0] === 'info' && ['visteam', 'hometeam', 'starttime', 'timeofgame', 'attendance', 'usedh'].includes(f[1])) rec.push(['i', f[1], f[2]]);
    }
    if (rec.some(r => r[0] === 'p')) { found = { kind, name, rec }; break; }
  }
  if (!found) { if (fs.existsSync(out)) fs.unlinkSync(out); report.push([y, g.date, 'none']); continue; }
  const plays = found.rec.filter(r => r[0] === 'p').length;
  // each player's batting and throwing hand, from the season's roster files: { id: 'LR' } (bats, throws; B for both)
  const ids = new Set(found.rec.filter(r => r[0] === 's' || r[0] === 'u').map(r => r[1])), hands = {};
  for (const team of new Set(found.rec.filter(r => r[0] === 'i' && (r[1] === 'visteam' || r[1] === 'hometeam')).map(r => r[2]))) {
    const ros = await file(y, `${team}${y}.ROS`) ?? await file(y, `${y}${team}.ROS`); if (!ros) continue;
    for (const line of ros.split(/\r?\n/)) { const f = csv(line.trim()); if (ids.has(f[0]) && f[3] && f[4]) hands[f[0]] = f[3] + f[4]; }
  }
  fs.writeFileSync(out, JSON.stringify({ id, source: found.kind, file: found.name, hands, rec: found.rec }));
  report.push([y, g.date, found.kind, plays, `hands ${Object.keys(hands).length}/${ids.size}`]);
}
for (const r of report) console.log(r.join(' '));
console.log('with plays', report.filter(r => r[2] !== 'none').length, 'of', report.length);
