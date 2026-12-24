// What a seat behind home plate cost, and what the ticket looked like (research/catalog/tickets.md, tickets.json).
// Prices: 1914 Chicago Magazine (2014); 1927 a stub of September 9 (archive.org, 3296-cubs-ticket-stub-sept.-9-1927-jrp); 1941-2014 the
// club's media guides and scorecards, and the stubs of 1992-95; 2016, 2019 and 2023 are averages over the whole park, 2025 a "starting at"
// price: single-game prices by class were not found after 2014, so the ticket of 2016-18 carries no price (ticket.ts). A year without a price holds the last one found, and says so.
// Looks: the 1927 stub (held to 1982, an assumption); club, field and upper box stubs of 1992-95 (from 1983, when the club announced a
// computer ticket service, to 2018, an assumption at both ends); 2019 on a phone ("Cubs tickets are available exclusively as mobile
// tickets", mlb.com, April 5, 2019). No ticket of 1914-26 was found: that one carries the year, the class and the price only.
export interface Fare { look: 'plain' | 'stub' | 'tall' | 'phone'; /** "Box seat" */ kind: string; /** dollars */ price: number; /** the year the price is from */ of: number; /** an average, or the lowest */ basis: 'seat' | 'average' | 'from' }
type P = [year: number, dollars: number, basis?: 'average' | 'from'];
const PRICES: P[] = [[1914, 1], [1927, 1.5], [1941, 1.65], [1951, 2], [1955, 2.5], [1958, 2.5], [1959, 2.5], [1961, 2.5], [1962, 3], [1963, 3], [1966, 3.5], [1967, 3.5], [1969, 3.5], [1970, 3.5], [1971, 3.5], [1972, 3.5],
  [1973, 3.75], [1974, 4], [1975, 4], [1976, 4.5], [1977, 5], [1978, 5.5], [1979, 6], [1980, 6.5], [1981, 6.5], [1982, 6.5],
  [1983, 7.5], [1984, 8], [1985, 9.5], [1986, 9.5], [1987, 10.5], [1988, 10.5], [1989, 11.5], [1990, 13], [1991, 15], [1995, 19], [1996, 19], [1997, 21], [1998, 21], [2000, 25], [2002, 32], [2003, 32], [2005, 40], [2006, 43], [2009, 75], [2011, 70], [2013, 71], [2014, 71],
  [2016, 49.75, 'average'], [2019, 59.49, 'average'], [2023, 53.62, 'average'], [2025, 34, 'from']];
/** Null in 2020, when nobody was let in. */
export function fareFor(year: number): Fare | null {
  if (year === 2020) return null;
  let p = PRICES[0]; for (const q of PRICES) if (q[0] <= year) p = q;
  return { look: year < 1927 ? 'plain' : year < 1983 ? 'stub' : year < 2019 ? 'tall' : 'phone', kind: year < 1983 ? 'Box seat' : 'Field box', price: p[1], of: p[0], basis: p[2] ?? 'seat' };
}
export const dollars = (n: number) => '$' + n.toFixed(2).replace(/\.00$/, '');
/** For the walk's panel: "Box seat, $1.50". */
export function fareWords(year: number): string {
  const f = fareFor(year); if (!f) return 'No tickets: no fans were let in';
  return f.basis === 'average' ? `Ticket: about ${dollars(f.price)} on average` : f.basis === 'from' ? `Tickets from about ${dollars(f.price)}` : `${f.kind}: ${dollars(f.price)}`;
}
/** Where the figure comes from, for the line under the ticket. */
export function fareNote(year: number): string {
  const f = fareFor(year); if (!f) return 'The 2020 season was played without fans.';
  return f.basis === 'average' ? `The average ticket ${f.of === year ? 'that year' : `in ${f.of}`}. Prices change with the game.` : f.basis === 'from' ? 'The lowest starting price given for some games. Prices change with the game.' : f.of === year ? '' : `The ${f.of} price: none was found for ${year}.`;
}
