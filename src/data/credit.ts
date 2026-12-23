// Batting credit for one Retrosheet event, shared by the page (src/scene/plays.ts: a batter's day so far) and
// scripts/build-boards.mjs (his season before the game). Checked against the published season lines in seasons.json.
/** What a turn at bat adds to a season's line [AB, H, HR, RBI, BB, HBP, SF, TB]; null when it is not one. */
export function credit(ev: string): number[] | null {
  const e = ev.replace(/[#!?]/g, ''), [head, adv = ''] = e.split(/\.(.*)/s), [main, ...mods] = head.split('/');
  const runs = adv.split(';').filter((a: string) => /^[123]-H/.test(a)), rbi = (open = true) => runs.filter((a: string) => /\(RBI\)/.test(a) || (open && !/\((NR|NORBI)\)/.test(a) && !/\(\d*E\d/.test(a))).length;
  const gdp = mods.some(m => /GDP|GTP/.test(m)), m = /^(HR|H|DGR|D|S|T)(?=\d|$)/.exec(main);
  if (/^(NP|WP|PB|BK|DI|OA|SB|CS|PO|POCS|FLE)/.test(main)) return null;
  if (m) { const k = m[1] === 'H' || m[1] === 'HR' ? 4 : m[1] === 'T' ? 3 : m[1] === 'S' ? 1 : 2; return [1, 1, +(k === 4), rbi() + +(k === 4), 0, 0, 0, k]; }
  if (/^(IW|I|W)(\+|$)/.test(main)) return [0, 0, 0, rbi(!main.includes('+')), 1, 0, 0, 0];
  if (main === 'HP') return [0, 0, 0, rbi(), 0, 1, 0, 0];
  if (main === 'C' || /^C\//.test(main)) return [0, 0, 0, rbi(false), 0, 0, 0, 0];
  if (/^K/.test(main)) return [1, 0, 0, rbi(false), 0, 0, 0, 0];
  if (mods.some(x => /^SF/.test(x))) return [0, 0, 0, rbi(), 0, 0, 1, 0];
  if (mods.some(x => /^SH/.test(x))) return [0, 0, 0, rbi(), 0, 0, 0, 0];
  if (/^\d*E\d/.test(main)) return [1, 0, 0, runs.filter((a: string) => /\(RBI\)/.test(a) || (a.startsWith('3') && !/\((NR|NORBI|UR)\)|\(\d*E\d/.test(a))).length, 0, 0, 0, 0];   // the run from third would have scored without the error
  if (/^(FC|\d)/.test(main)) return [1, 0, 0, rbi(!gdp), 0, 0, 0, 0];
  return null;
}
