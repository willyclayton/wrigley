// Adds each game's weather and first pitch to public/data/schedule/<decade>s.json, from Retrosheet event files (the `info`
// records of every game played at CHI11: the Cubs' event file, the 1914-15 Chicago Federals', and the box-score and deduced
// files). Fields, only where Retrosheet knows them: sky ('sunny' | 'cloudy' | 'overcast'), precip ('drizzle' | 'rain' |
// 'showers' | 'snow'), temp (degrees F), start (first pitch, minutes after midnight on Chicago's clock).
// The information used here was obtained free of charge from and is copyrighted by Retrosheet (www.retrosheet.org).
// Usage: node scripts/build-weather.mjs [firstYear] [lastYear]; RETRO=<path of a chadwickbureau/retrosheet clone> reads the
// files from disk instead of raw.githubusercontent.com.
import fs from 'fs';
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
// Event file first: where a game is in more than one file, the first known value wins.
const names = y => [`${y}CHN.EVN`, `${y}CHF.EVF`, `${y}.EBN`, `${y}.EBF`, `${y}.EDN`, `${y}.EDF`];
// "1:20PM", "01:20" or "1:22" (no AM/PM: 10 and 11 are morning, anything else afternoon or evening); "0:00" is unknown
const clockMin = s => {
  const m = /^(\d{1,2}):(\d{2})\s*([AP]M)?$/i.exec(s.trim()); if (!m || +m[1] === 0) return null;
  let h = +m[1] % 12; if (m[3] ? /pm/i.test(m[3]) : h < 10) h += 12;
  const v = h * 60 + +m[2]; return v >= 600 && v <= 1260 ? v : null;
};
const decades = new Map();
let added = 0, known = 0;
for (let y = first; y <= last; y++) {
  const dp = `public/data/schedule/${Math.floor(y / 10) * 10}s.json`;
  if (!fs.existsSync(dp)) continue;
  if (!decades.has(dp)) decades.set(dp, JSON.parse(fs.readFileSync(dp, 'utf8')));
  const season = decades.get(dp)[y]; if (!season) continue;
  const games = new Map(); // "YYYYMMDD-n" -> info
  for (const n of names(y)) {
    const txt = await file(y, n); if (!txt) continue;
    let cur = null, key = null;
    const flush = () => { if (cur && key && cur.site === 'CHI11') { const g = games.get(key) ?? {}; for (const [k, v] of Object.entries(cur)) if (g[k] === undefined && v !== undefined) g[k] = v; games.set(key, g); } };
    for (const line of txt.split(/\r?\n/)) {
      if (line.startsWith('id,')) { flush(); const id = line.slice(3).trim(); key = `${id.slice(3, 11)}-${id.slice(11) || '0'}`; cur = {}; continue; }
      if (!cur || !line.startsWith('info,')) continue;
      const [, k, v = ''] = line.split(','); const val = v.trim().replace(/"/g, '');
      if (k === 'site') cur.site = val;
      else if (k === 'sky' && ['sunny', 'cloudy', 'overcast'].includes(val)) cur.sky = val;
      else if (k === 'precip' && ['drizzle', 'rain', 'showers', 'snow'].includes(val)) cur.precip = val;
      else if (k === 'temp' && +val > 0) cur.temp = +val;
      else if (k === 'starttime') { const m = clockMin(val); if (m !== null) cur.start = m; }
    }
    flush();
  }
  for (const g of season.games) {
    const w = games.get(`${g.date}-${g.dh || 0}`); if (!w) continue; known++;
    for (const k of ['sky', 'precip', 'temp', 'start']) { delete g[k]; if (w[k] !== undefined) { g[k] = w[k]; added++; } }
  }
  const n = season.games.length, c = k => season.games.filter(g => g[k] !== undefined).length;
  console.log(y, `${n} games`, `sky ${c('sky')}`, `start ${c('start')}`, `temp ${c('temp')}`);
}
for (const [dp, dec] of decades) fs.writeFileSync(dp, JSON.stringify(dec));
console.log('games matched', known, 'fields added', added);
