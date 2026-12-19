// Which game a year shows. Shared by the page (main.ts) and scripts/build-plays.mjs, so the plays fetched are the game drawn.
// No imports: node runs this file directly (--experimental-strip-types).

export interface GameLite { date: string; dh: number; dn: string; att: number | null; sky?: string }

/** A year with no FEATURED_GAME shows a peak-season game: the best-attended home day game of July and August, so the park is
 *  as full, the sun as high and the ivy as green as a summer game makes them. The second game of a doubleheader is left out
 *  (its first pitch is seldom recorded). Where Retrosheet records the sky for at least half of these games (most seasons
 *  from 1962), only those count, so the sky drawn is the game's own. Without attendance (2020: no fans), the first such game;
 *  with no such game, none. */
export function peakPick<G extends GameLite>(games: G[]): { g: G | null; skyOnly: boolean } {
  let c = games.filter(g => (g.date.slice(4, 6) === '07' || g.date.slice(4, 6) === '08') && g.dn === 'D' && g.dh !== 2);
  const skyOnly = c.length > 0 && c.filter(g => g.sky).length * 2 >= c.length; if (skyOnly) c = c.filter(g => g.sky);
  return { g: c.reduce<G | null>((b, g) => !b || (g.att ?? 0) > (b.att ?? 0) ? g : b, null), skyOnly };
}

/** The game a year shows: the one named in FEATURED_GAME, else the peak-season game, else the opener. */
export function pickFeatured<G extends GameLite>(games: G[], featuredDate: string | undefined, peak: G | null): G | null {
  if (!games.length) return null;
  return (featuredDate ? games.find(g => g.date === featuredDate) : undefined) || peak || games[0];
}
