export interface Era { id: string; name: string; from: number; to: number; blurb: string; built: boolean }

export const FIRST_YEAR = 1914, LAST_YEAR = 2025;
/** Years with a dated photograph of the whole park that the model was compared against (1914 and 1929 panoramas, 1951 aerial, present day). */
export const KEYFRAMES = [1914, 1929, 1951, 2025];
/** Earliest year the 3D model can show. */
export const MODEL_FROM = 1914;

export const ERAS: Era[] = [
  { id: 'weeghman', name: 'Weeghman Park', from: 1914, to: 1922, blurb: 'Single-deck park for the Federal League, square to the street grid, with home plate about 40 ft east of today’s.', built: true },
  { id: 'cubspark', name: 'Cubs Park', from: 1923, to: 1926, blurb: 'Grandstand cut apart, moved and widened.', built: true },
  { id: 'upperdeck', name: 'Upper deck', from: 1927, to: 1936, blurb: 'Second deck added; marquee in 1934.', built: true },
  { id: 'ivy', name: 'Bleachers and ivy', from: 1937, to: 1987, blurb: 'Brick bleachers, hand-turned scoreboard, ivy.', built: true },
  { id: 'lights', name: 'Lights', from: 1988, to: 2005, blurb: 'Night baseball, suites and a new press box.', built: true },
  { id: 'expansion', name: 'Bleacher expansion', from: 2006, to: 2014, blurb: 'Bleachers widened over the sidewalks.', built: true },
  { id: '1060', name: '1060 Project', from: 2015, to: 2025, blurb: 'Video boards, new bleachers, plaza and hotel.', built: true },
];
export const eraOf = (y: number) => ERAS.find(e => y >= e.from && y <= e.to)!;

export function parkName(y: number): string { return y <= 1919 ? 'Weeghman Park' : y <= 1926 ? 'Cubs Park' : 'Wrigley Field'; }

/** Seating capacity. 1914: Chicago Tribune, April 1914 ("about 18,000"; other lists say 14,000). 1923: Tribune, April 1923
 *  (31,000-32,000; Engineering News-Record gave 29,300). 1927 on: the figures usually published. The nearest earlier one is shown. */
const CAPACITY: [number, number][] = [[1914, 18000], [1923, 31000], [1927, 38396], [1987, 38143], [1989, 39600], [1990, 38711], [1994, 38765], [1998, 38884],
  [2001, 39059], [2002, 39111], [2004, 39345], [2005, 39538], [2006, 41118], [2007, 41160], [2009, 41210], [2011, 41159], [2012, 41009], [2013, 41019], [2014, 41072],
  [2015, 40929], [2016, 41268], [2017, 41649]];
export function capacity(y: number): number { let c = CAPACITY[0][1]; for (const [yy, v] of CAPACITY) if (y >= yy) c = v; return c; }
/** Share of the seats taken at a game, for the crowd in the model: the paid attendance (Retrosheet) over the capacity, at most 1.
 *  Paid is not the same as present, and no-shows are not known, so the model seats everyone who paid. 2020: Retrosheet has no
 *  attendance because the season was played without fans in the stands, so the stands are empty. Undefined when unknown. */
export function crowdShare(y: number, att: number | null): number | undefined {
  if (att === null) return y === 2020 ? 0 : undefined;
  return Math.min(1, att / capacity(y));
}

/** Outfield distances. Nothing was posted before 1923; left field in 1914-22 is Ron Selter's estimate, center and right are measured on
 *  the plan fitted to the photographs of 1914 (src/scene/earlyPlan.ts; Selter has right field at 298). */
export function dimensions(y: number): string | null {
  if (y >= 1937) return 'LF 355 · CF 400 · RF 353 ft';
  if (y >= 1926) return 'LF 364 · CF 440 · RF 321 ft';
  if (y >= 1923) return 'LF 319 · CF 446 · RF 318 ft';
  if (y >= 1915) return 'LF 327 · CF 450 · RF 322 ft (est.)';
  return 'LF 302–327 · RF 322 ft (est.)';
}

/** One line on what the model for a year rests on, shown under the header. */
export function modelBasis(y: number): string {
  if (y <= 1914) return 'Built from the 1894 Sanborn map, two opening-day panoramas and Tribune reports. Fence positions and all heights are estimates.';
  if (y <= 1922) return 'Built from the 1914 photographs, the Sanborn map and Ron Selter’s reconstruction. No photograph of the 1915–22 outfield was available; bleachers and scoreboard are estimates.';
  if (y <= 1926) return 'Grandstand plan from today’s mapped outline (the stand has stood there since 1923); bleachers and roof from the 1923 Engineering News-Record account. Heights are estimates.';
  if (y <= 1936) return 'Compared with the July 1929 panorama. Bleacher sizes are from 1923 engineering figures; deck heights are scaled from photographs (about ±15%).';
  if (y <= 1987) return 'Compared with a 1951 aerial photograph. Wall, scoreboard and field dimensions are published figures; deck and bleacher heights are scaled from photographs.';
  return 'Plan from the 2026 OpenStreetMap outline. Published sizes for the scoreboard, video boards and wall; deck, roof and pole heights are measured from 2024 photographs (±3 to ±6 ft).';
}

export interface Tenant { name: string; from: number; to: number; sport: string }
export const TENANTS: Tenant[] = [
  { name: 'Chicago Federals (“Chi-Feds”)', from: 1914, to: 1914, sport: 'Federal League baseball' },
  { name: 'Chicago Whales', from: 1915, to: 1915, sport: 'Federal League baseball' },
  { name: 'Chicago Cubs', from: 1916, to: 9999, sport: 'National League baseball' },
  { name: 'Chicago Staleys', from: 1921, to: 1921, sport: 'NFL football' },
  { name: 'Chicago Bears', from: 1922, to: 1970, sport: 'NFL football' },
  { name: 'Chicago Cardinals', from: 1931, to: 1938, sport: 'NFL football' },
];
export const tenants = (y: number) => TENANTS.filter(t => y >= t.from && y <= t.to);

export interface HistEvent { year: number; title: string; text: string; kind: 'build' | 'game' | 'club' }
export const EVENTS: HistEvent[] = [
  { year: 1914, kind: 'build', title: 'Weeghman Park opens', text: 'Charles Weeghman builds a steel-and-concrete park for his Federal League club on the grounds of a former Lutheran seminary. Architect Zachary Taylor Davis designs it; it goes up in about two months and opens on April 23. The Tribune puts its capacity at about 18,000. Two seminary buildings still stand just beyond the left-field fence.' },
  { year: 1915, kind: 'club', title: 'Whales win the pennant, league folds', text: 'In March the seminary buildings come down and wooden bleachers are built across left field. The renamed Chicago Whales take the Federal League title. The league collapses that winter.' },
  { year: 1916, kind: 'club', title: 'The Cubs move in', text: 'Weeghman buys the Cubs and brings them north from the West Side Grounds. Their first game here, on April 20, is a 7–6 win over Cincinnati in 11 innings.' },
  { year: 1918, kind: 'game', title: 'A World Series played elsewhere', text: 'The Cubs win the pennant but play their home World Series games at larger Comiskey Park.' },
  { year: 1920, kind: 'club', title: 'Renamed Cubs Park', text: 'With Weeghman gone and William Wrigley Jr. taking control of the club, the park becomes Cubs Park.' },
  { year: 1921, kind: 'club', title: 'Football arrives', text: 'The Chicago Staleys, renamed the Bears a year later, begin half a century of football here.' },
  { year: 1923, kind: 'build', title: 'Grandstand moved and widened', text: 'Over the winter the grandstand is cut into sections and rolled apart, new seating fills the gaps, the field is lowered and home plate moves about 40 feet west. Steel bleachers go up in left and right field and capacity rises to about 31,000.' },
  { year: 1927, kind: 'build', title: 'Wrigley Field, and an upper deck', text: 'The park takes the Wrigley name. An upper deck goes up along the third-base side in 1927 and the first-base side in 1928, lifting capacity past 38,000.' },
  { year: 1929, kind: 'game', title: 'First World Series here', text: 'Temporary bleachers are built over Waveland and Sheffield for the Series against the Philadelphia Athletics.' },
  { year: 1932, kind: 'game', title: 'The called shot', text: 'In Game 3 of the World Series on October 1, Babe Ruth gestures toward the outfield and then homers to center. Whether he was calling it is still argued.' },
  { year: 1934, kind: 'build', title: 'The marquee', text: 'The sign goes up over the main gate at Clark and Addison. It starts out green with gold trim and reads “Home of the Cubs”.' },
  { year: 1937, kind: 'build', title: 'Bleachers, scoreboard and ivy', text: 'The outfield is rebuilt in brick with boomerang-shaped bleachers and a hand-operated scoreboard. In September Bill Veeck has ivy planted along the new wall.' },
  { year: 1938, kind: 'game', title: 'The Homer in the Gloamin’', text: 'On September 28, with darkness about to end the game, player-manager Gabby Hartnett homers in the ninth to beat Pittsburgh 6–5. The Cubs take the pennant days later.' },
  { year: 1941, kind: 'build', title: 'Lights that never arrived', text: 'Steel bought for light towers is donated to the war effort after Pearl Harbor. The scoreboard gets its clock and the park its first organ.' },
  { year: 1944, kind: 'build', title: 'Scoreboard painted green', text: 'The reddish-brown scoreboard takes the green it has worn since.' },
  { year: 1945, kind: 'game', title: 'Last Series for 71 years', text: 'The Cubs lose the World Series to Detroit in seven games. They will not play another until 2016.' },
  { year: 1952, kind: 'build', title: 'Center-field bleachers closed', text: 'A section of seats in dead center is closed to give hitters a dark background.' },
  { year: 1960, kind: 'build', title: 'Marquee painted red', text: 'The main-gate sign, green when new and dark blue since about 1938, is painted red. Most accounts give March 1960; some say 1965.' },
  { year: 1968, kind: 'build', title: 'Upper deck rebuilt', text: 'From 1968 to 1971 the upper-deck seating is replaced a section at a time.' },
  { year: 1970, kind: 'build', title: 'The basket; the Bears leave', text: 'A wire basket is added along the top of the outfield wall. After the season the Bears move to Soldier Field.' },
  { year: 1981, kind: 'club', title: 'Tribune Company buys the Cubs', text: 'The Wrigley family sells the club after 65 years.' },
  { year: 1988, kind: 'build', title: 'Lights', text: 'Six light banks go up on the roof. The first night game, on August 8, is rained out after three and a half innings; the first official one is played the next night against the Mets.' },
  { year: 1989, kind: 'build', title: 'Suites and a new press box', text: 'Private boxes are hung under the upper deck and the press moves to the top of it.' },
  { year: 2004, kind: 'club', title: 'Chicago Landmark', text: 'The city gives landmark protection to the marquee, the scoreboard, the ivy-covered wall and the shape of the grandstand and bleachers.' },
  { year: 2006, kind: 'build', title: 'Bleachers expanded', text: 'About 1,800 seats are added by widening the bleachers out over the sidewalks.' },
  { year: 2009, kind: 'club', title: 'Ricketts family buys the Cubs', text: 'The sale sets up the renovation that follows.' },
  { year: 2015, kind: 'build', title: 'The 1060 Project: video boards', text: 'The renovation of 2014–19, called the 1060 Project, rebuilds the bleachers further out over Waveland and Sheffield. Video boards rise in left and right field, the first in the park’s history.' },
  { year: 2016, kind: 'game', title: 'Champions', text: 'A new clubhouse opens under the plaza site, the World Series returns to Wrigley for Games 3 to 5, and the Cubs win their first title since 1908.' },
  { year: 2017, kind: 'build', title: 'Gallagher Way', text: 'The plaza west of the park opens with an office building beside it. The bullpens move from the foul lines to under the bleachers.' },
  { year: 2018, kind: 'build', title: 'Hotel Zachary', text: 'A hotel opens across Clark Street, and both dugouts are rebuilt further down the lines.' },
  { year: 2020, kind: 'club', title: 'National Historic Landmark', text: 'The federal designation follows the end of the main renovation work.' },
];

export const TEAM_NAMES: Record<string, string> = {
  CHF: 'Chicago', KCF: 'Kansas City', BLF: 'Baltimore', PTF: 'Pittsburgh', BUF: 'Buffalo', BRF: 'Brooklyn', SLF: 'St. Louis', IND: 'Indianapolis', NEW: 'Newark',
  CIN: 'Cincinnati', CHN: 'Chicago', PIT: 'Pittsburgh', SLN: 'St. Louis', BSN: 'Boston', NY1: 'New York', BRO: 'Brooklyn', PHI: 'Philadelphia', MLN: 'Milwaukee',
  LAN: 'Los Angeles', SFN: 'San Francisco', HOU: 'Houston', NYN: 'New York', ATL: 'Atlanta', MON: 'Montreal', SDN: 'San Diego', COL: 'Colorado', FLO: 'Florida', MIL: 'Milwaukee',
  KCA: 'Kansas City', MIN: 'Minnesota', CHA: 'Chicago (AL)', CLE: 'Cleveland', ARI: 'Arizona', DET: 'Detroit', TEX: 'Texas', TBA: 'Tampa Bay', NYA: 'New York (AL)', OAK: 'Oakland',
  TOR: 'Toronto', BOS: 'Boston', WAS: 'Washington', SEA: 'Seattle', BAL: 'Baltimore', ANA: 'Los Angeles (AL)', MIA: 'Miami',
};
export const teamName = (code: string) => TEAM_NAMES[code] ?? code;

/** Road-uniform accent color by club (cap, socks, sleeves). Generic, no marks. */
export const TEAM_COLOR: Record<string, string> = {
  PIT: '#1c2a4a', CIN: '#b01224', SLN: '#b3162c', BSN: '#1b2c57', NY1: '#20242e', BRO: '#1d3f8f', PHI: '#a81c2c', MLN: '#1b2c57', LAN: '#1e4fa3', SFN: '#1f1d1d',
  HOU: '#0d2c58', NYN: '#1f4c9c', ATL: '#132a52', MON: '#1c4fa0', SDN: '#3b2a1e', COL: '#33236a', FLO: '#0f7f86', MIA: '#141414', MIL: '#12284b', ARI: '#8f1f2c', WAS: '#a3172b',
  KCA: '#1b4a9c', MIN: '#0f2445', CHA: '#161616', CLE: '#0f2445', DET: '#0f2445', TEX: '#103a84', TBA: '#0f2a52', NYA: '#12203d', OAK: '#0d4d36', TOR: '#1c4fa0', BOS: '#a31a2b', SEA: '#0f3550', BAL: '#d9541a', ANA: '#a8182b',
  KCF: '#1c2a4a', BLF: '#3a2a1a', PTF: '#1c2a4a', BUF: '#1c2a4a', BRF: '#1c2a4a', SLF: '#6b1d25', IND: '#1c2a4a', NEW: '#1c2a4a',
};

/** The game the figures on the field are taken from, by season. Falls back to a peak-season game (main.ts peakGame). */
export const FEATURED_GAME: Record<number, { date: string; why: string; dusk?: boolean }> = {
  1938: { date: '19380928', dusk: true, why: 'The “Homer in the Gloamin’”: Gabby Hartnett’s ninth-inning home run in near darkness beat Pittsburgh 6–5.' },
};
