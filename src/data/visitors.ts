// The visiting clubs' road uniforms, for the club each year's featured game was played against (S8). Each set is dated
// from a photograph or a written source; the evidence is in research/catalog/visitors-{A,B,C,D}.md. Lettering is set in a
// stock font, so its shape stands for the real typeface; a club logo with no free file is left off, never drawn from memory.
// Where no source settles a part, the part is left plain (the period's road grey, a plain cap, solid stockings).
import type { Mark } from './uniforms';

export interface RoadSet {
  club: string; from: number; to: number;
  /** the road cloth; omitted: the period's road grey */
  base?: string; pin?: string | null;
  /** trousers, where they differ from the shirt, and the stripe down their side (outer colour first) */
  pants?: string; pantsStripe?: string[];
  /** a sleeveless jersey over the undershirt */
  vest?: boolean;
  /** lettering across the chest, or a lone letter or word on the left chest */
  chest?: Mark | null;
  cap: { crown: string; bill: string; mark?: string; color?: string; edge?: string | null; serif?: boolean };
  socks?: { color: string; stripes?: string[] };
  /** back numbers */
  numbers?: string | null; numEdge?: string | null;
  /** undershirt and trim colour, where it differs from the cap */
  trim?: string;
  confidence: 'photo' | 'document' | 'assumption';
  source: string;
}

/** Lettering in a stock font standing for the club's (see above). */
const txt = (text: string, font: Mark['font'], shape: Mark['shape'], color: string, edge: string | null = null, underline?: string, side: Mark['side'] = 'center'): Mark =>
  ({ kind: 'text', text, font, shape, color, edge, underline, side });
/** a light stocking band where a photograph shows one but not its colour */
const LIGHT = '#e9e4d6';
const POWDER_BLUE = '#a9c9e6';
// colours a source gives only as "dark" are held at the club's colour (history.ts TEAM_COLOR), an assumption
const NY_DARK = '#20242e', BRO_DARK = '#1d3f8f', STL_RED = '#c41e3a', NAVY_STL = '#0c2340', BRAVES_RED = '#ce1141', BRAVES_NAVY = '#13274f';
const GIANTS_BLACK = '#27251f', GIANTS_ORANGE = '#fd5a1e', DODGER_BLUE = '#005a9c', METS_BLUE = '#002d72', METS_ORANGE = '#ff5910';
const PIT_BLACK = '#27251f', PIT_GOLD = '#fdb827', PIT_NAVY = '#1b2a52', REDS = '#c6011f', REDS_WHITE = '#f6f6f2';
/** pinstripes a photograph shows dark but whose colour no source gives */
const DARK_PIN = '#3a3d48';

export const ROAD: RoadSet[] = [
  // ---- New York and San Francisco Giants (research/catalog/visitors-A.md)
  { club: 'NY1', from: 1916, to: 1923, pin: '#3a3d48', chest: txt('NY', 'serif', 'straight', NY_DARK, null, undefined, 'left'), cap: { crown: NY_DARK, bill: NY_DARK }, numbers: null, confidence: 'assumption',
    source: 'No road photograph 1916–23: holds the 1924 set (LoC 2005685872); the NY monogram is on the 1916 home set too (LoC 2014702356). Cap and stockings unknown.' },
  { club: 'NY1', from: 1924, to: 1928, pin: '#3a3d48', chest: txt('NY', 'serif', 'straight', NY_DARK, null, undefined, 'left'), cap: { crown: '#a09f98', bill: '#a09f98' }, socks: { color: NY_DARK, stripes: [LIGHT] }, numbers: null, confidence: 'photo',
    source: '1924 World Series at Griffith Stadium (LoC 2005685872, 99404757); Ott at Ebbets Field, 23 May 1928 (Commons). Grey pinstriped cap, no mark seen; no back numbers before 1929.' },
  { club: 'NY1', from: 1934, to: 1934, chest: txt('NEW YORK', 'serif', 'arch', NY_DARK), cap: { crown: NY_DARK, bill: NY_DARK, mark: 'NY', color: GIANTS_ORANGE, serif: true }, socks: { color: NY_DARK, stripes: [LIGHT, LIGHT, LIGHT] }, confidence: 'assumption',
    source: 'October 1933 World Series photograph at Washington, held (LoC 2019675765). Letter hue unknown; the orange NY on the cap from a secondary cap drawing (1933–35).' },
  { club: 'NY1', from: 1937, to: 1939, chest: txt('NEW YORK', 'serif', 'arch', NY_DARK), cap: { crown: '#2b3f73', bill: '#2b3f73', mark: 'NY', color: '#f4f4f0', serif: true }, confidence: 'photo',
    source: 'Bill Terry at the 1937 All-Star Game, Griffith Stadium (LoC 2016871963), held to 1939. Letter hue and the cap’s shade of blue unknown.' },
  { club: 'NY1', from: 1952, to: 1957, chest: txt('NEW YORK', 'serif', 'arch', GIANTS_BLACK, GIANTS_ORANGE), cap: { crown: GIANTS_BLACK, bill: GIANTS_BLACK, mark: 'NY', color: GIANTS_ORANGE, serif: true }, confidence: 'assumption',
    source: 'Layout from a 1954 Mays road photograph (LoC 2008678813); colours from Wikipedia, “San Francisco Giants” (in 1958 they kept the New York set: black letters trimmed orange).' },
  { club: 'SFN', from: 1963, to: 1966, chest: txt('SAN FRANCISCO', 'block', 'arch', GIANTS_BLACK, GIANTS_ORANGE), cap: { crown: GIANTS_BLACK, bill: GIANTS_BLACK, mark: 'SF', color: GIANTS_ORANGE }, confidence: 'document',
    source: 'Wikipedia, “San Francisco Giants”, uniforms 1958–72: “San Francisco” in black block letters with orange trim. The arch, stockings and numbers are not given; the arch is an assumption.' },
  { club: 'SFN', from: 1980, to: 1980, base: GIANTS_BLACK, pants: '#f5f5f1', chest: txt('Giants', 'script', 'diagonal', GIANTS_ORANGE, '#ffffff'), cap: { crown: GIANTS_BLACK, bill: GIANTS_ORANGE, mark: 'SF', color: GIANTS_ORANGE }, socks: { color: GIANTS_BLACK }, numbers: GIANTS_ORANGE, confidence: 'assumption',
    source: 'Holds the 1981 black road top: Morgan at Wrigley Field, 1981, and a game-worn 1981 road jersey (Commons). The road top may have been orange in 1980 (Wikipedia; 1977–78 photographs).' },
  { club: 'SFN', from: 1985, to: 1987, chest: txt('SF', 'serif', 'straight', GIANTS_BLACK, GIANTS_ORANGE, undefined, 'left'), cap: { crown: GIANTS_BLACK, bill: GIANTS_BLACK, mark: 'SF', color: GIANTS_ORANGE }, confidence: 'photo',
    source: '1986 team postcard (Commons); Wikipedia, 1983–93: an interlocking SF and black piping on the road grey, all-black caps.' },
  { club: 'SFN', from: 2008, to: 2008, chest: txt('SAN FRANCISCO', 'block', 'arch', GIANTS_BLACK, GIANTS_ORANGE), cap: { crown: GIANTS_BLACK, bill: GIANTS_BLACK, mark: 'SF', color: GIANTS_ORANGE }, numbers: GIANTS_ORANGE, numEdge: GIANTS_BLACK, confidence: 'photo',
    source: 'Zito at Dodger Stadium, 21 September 2008; Vizquel and Cain at Wrigley Field, 11 July 2008 (Commons).' },
  // ---- Brooklyn and Los Angeles Dodgers (visitors-A.md)
  { club: 'BRO', from: 1927, to: 1928, cap: { crown: BRO_DARK, bill: BRO_DARK }, socks: { color: BRO_DARK, stripes: [LIGHT, LIGHT] }, numbers: null, confidence: 'photo',
    source: 'Robins catcher at Wrigley Field, 9 July 1928 (Commons). Chest and cap not seen from the front; no back numbers before 1929.' },
  { club: 'BRO', from: 1929, to: 1930, cap: { crown: BRO_DARK, bill: BRO_DARK }, socks: { color: BRO_DARK, stripes: [LIGHT] }, confidence: 'photo',
    source: 'Frederick at Braves Field, 18 April 1929 (Commons): one wide light band on dark stockings. Chest, cap and numbers not seen.' },
  { club: 'BRO', from: 1939, to: 1957, chest: txt('Brooklyn', 'script', 'diagonal', DODGER_BLUE, null, DODGER_BLUE), cap: { crown: DODGER_BLUE, bill: DODGER_BLUE, mark: 'B', color: '#f4f4f0' }, socks: { color: DODGER_BLUE }, confidence: 'photo',
    source: 'Durocher, 1941, and the 1943 team photograph (Commons; LoC 94503275); Wikipedia, “Los Angeles Dodgers”: the royal blue road script designed in 1939, replaced on the move in 1958. Blue stockings assumed.' },
  { club: 'LAN', from: 1976, to: 1997, chest: txt('Dodgers', 'script', 'diagonal', DODGER_BLUE, '#ffffff', DODGER_BLUE), cap: { crown: DODGER_BLUE, bill: DODGER_BLUE, mark: 'LA', color: '#f4f4f0' }, socks: { color: DODGER_BLUE }, numbers: DODGER_BLUE, confidence: 'document',
    source: 'Wikipedia, “Los Angeles Dodgers”: no city name on the road set from 1970 until 1999, royal blue; Hershiser, 1993 (Commons). The red number under the script is not drawn; stockings and back numbers assumed blue.' },
  // ---- St. Louis Cardinals (visitors-C.md). The birds-on-the-bat drawing has no free file and is left off.
  { club: 'SLN', from: 1931, to: 1931, chest: txt('St. Louis', 'script', 'straight', STL_RED), cap: { crown: '#f4f4f0', bill: STL_RED }, socks: { color: '#b3162c', stripes: [LIGHT, LIGHT] }, numbers: null, confidence: 'document',
    source: 'Wikipedia, “St. Louis Cardinals”, Logos and uniforms (“St. Louis” in 1931–32); LoC 2006690087; stockings from the 1930 photograph at Wrigley Field (LoC 89714947).' },
  { club: 'SLN', from: 1935, to: 1936, chest: txt('Cardinals', 'script', 'straight', STL_RED), cap: { crown: '#f4f4f0', bill: STL_RED }, socks: { color: '#b3162c', stripes: [LIGHT, LIGHT, LIGHT] }, confidence: 'photo',
    source: 'The Dean brothers, 1934–37 (LoC 2018654463); Wikipedia: caps white with red striping and a red bill.' },
  { club: 'SLN', from: 1945, to: 1951, chest: txt('Cardinals', 'script', 'straight', STL_RED), cap: { crown: NAVY_STL, bill: STL_RED, mark: 'StL', color: STL_RED }, confidence: 'document',
    source: 'Wikipedia, “St. Louis Cardinals”: navy caps with red bills and a red StL, 1940–55; Musial, 1951 (Commons).' },
  { club: 'SLN', from: 1974, to: 1974, chest: txt('Cardinals', 'script', 'straight', STL_RED), cap: { crown: STL_RED, bill: STL_RED, mark: 'StL', color: '#f4f4f0', edge: '#000000' }, confidence: 'document',
    source: 'Wikipedia, “St. Louis Cardinals”: pullovers from 1971, red caps full-time from 1965 with a white StL trimmed black.' },
  { club: 'SLN', from: 1990, to: 1990, chest: txt('Cardinals', 'script', 'straight', STL_RED), cap: { crown: STL_RED, bill: STL_RED, mark: 'StL', color: '#f4f4f0', edge: '#000000' }, confidence: 'document',
    source: 'Wikipedia, “St. Louis Cardinals”: powder blue only 1976–84, buttons back in 1992, so the grey pullover.' },
  { club: 'SLN', from: 2011, to: 2012, chest: txt('Cardinals', 'script', 'straight', STL_RED, NAVY_STL), cap: { crown: NAVY_STL, bill: NAVY_STL, mark: 'StL', color: STL_RED, edge: '#f4f4f0' }, numbers: STL_RED, confidence: 'photo',
    source: 'Berkman, 28 June 2011 (Commons), in road grey; Wikipedia: the navy road cap until 2012.' },
  { club: 'SLN', from: 2013, to: 2017, chest: txt('Cardinals', 'script', 'straight', STL_RED, NAVY_STL), cap: { crown: STL_RED, bill: STL_RED, mark: 'StL', color: '#f4f4f0' }, numbers: STL_RED, confidence: 'document',
    source: 'Wikipedia, “St. Louis Cardinals”: red caps home and away from 2013.' },
  { club: 'SLN', from: 2023, to: 2023, base: POWDER_BLUE, chest: txt('St. Louis', 'script', 'straight', STL_RED), cap: { crown: STL_RED, bill: STL_RED, mark: 'StL', color: '#f4f4f0', edge: NAVY_STL }, numbers: STL_RED, confidence: 'document',
    source: 'Wikipedia, “St. Louis Cardinals”: powder blue alternates for Saturday road games from 2019 (the game was Saturday 22 July), red piping and “St. Louis”. The cap with them is an assumption.' },
  // ---- Boston, Milwaukee and Atlanta Braves (visitors-C.md). The tomahawk under “Atlanta” is a logo and is left off.
  { club: 'BSN', from: 1946, to: 1946, chest: txt('Boston', 'script', 'straight', BRAVES_RED, BRAVES_NAVY, BRAVES_RED), cap: { crown: BRAVES_NAVY, bill: BRAVES_RED, mark: 'B', color: '#f4f4f0' }, socks: { color: BRAVES_NAVY }, confidence: 'assumption',
    source: 'Cavarretta and Holmes, 1945 (Commons): the road “Boston” script with its tail, held to 1946; the cap’s B from the 1946–52 cap drawing; the script’s colours and the red bill from the 1948–52 home set.' },
  { club: 'MLN', from: 1953, to: 1962, chest: txt('Braves', 'script', 'straight', BRAVES_RED, BRAVES_NAVY), cap: { crown: BRAVES_NAVY, bill: BRAVES_RED, mark: 'M', color: '#f4f4f0' }, confidence: 'document',
    source: 'Wikipedia, “Milwaukee Braves”, Uniforms: red script Braves trimmed navy, the road set the same on grey; the red-billed navy cap with a block M; Spahn, 1958 (Commons).' },
  { club: 'ATL', from: 1969, to: 1969, chest: txt('Braves', 'script', 'straight', BRAVES_RED, BRAVES_NAVY), cap: { crown: BRAVES_NAVY, bill: BRAVES_NAVY, mark: 'A', color: '#f4f4f0' }, confidence: 'photo',
    source: 'Aaron’s 3000th hit, 1970, at Cincinnati (Commons): road “Braves” script, a light A on a dark cap; Wikipedia: the all-navy cap 1968–71.' },
  { club: 'ATL', from: 1979, to: 1979, chest: txt('Atlanta', 'script', 'straight', '#0033a0'), cap: { crown: '#f4f4f0', bill: '#0033a0', mark: 'a', color: BRAVES_RED, edge: '#0033a0' }, trim: '#0033a0', confidence: 'document',
    source: 'Wikipedia, “History of the Atlanta Braves”, Uniforms 1976–79: grey with blue sleeves (not drawn), script “Atlanta”, a lower-case a; the cap from a 1977 card (Commons). The script’s colour is not given; blue is an assumption.' },
  { club: 'ATL', from: 1995, to: 1995, chest: txt('Atlanta', 'script', 'straight', BRAVES_RED, BRAVES_NAVY), cap: { crown: BRAVES_NAVY, bill: BRAVES_RED, mark: 'A', color: '#f4f4f0' }, numbers: BRAVES_RED, confidence: 'document',
    source: 'Wikipedia, “History of the Atlanta Braves”: the road grey from 1987 as the home set but for “Atlanta”; the red-billed navy cap. The A’s colour is an assumption.' },
  { club: 'ATL', from: 2010, to: 2010, chest: txt('Atlanta', 'script', 'straight', BRAVES_RED, BRAVES_NAVY), cap: { crown: BRAVES_NAVY, bill: BRAVES_NAVY, mark: 'A', color: '#f4f4f0' }, numbers: BRAVES_RED, confidence: 'document',
    source: 'Wikipedia, “History of the Atlanta Braves”: the all-navy cap the primary road cap from 2009. The A’s colour is an assumption.' },
  // ---- Pittsburgh, Cincinnati and the Federal League (visitors-B.md). The Reds' C-in-a-wishbone with REDS and the Buffalo bison are
  // logos with no free file; the Phillies of 1932-33 have no source at all and keep the plain set.
  { club: 'PIT', from: 1925, to: 1925, chest: null, cap: { crown: PIT_NAVY, bill: PIT_NAVY, mark: 'P', color: '#f4f4f0', serif: true }, socks: { color: PIT_NAVY, stripes: [LIGHT, LIGHT] }, confidence: 'photo',
    source: 'Cuyler, Traynor and Carey on the road, 1925 (Bain 6424, LoC): a plain front, dark cap with a light P, dark stockings with thin light bands; navy and the white P from Wikipedia, “Pittsburgh Pirates” (“a blue cap, with either a red or white P”). The dark piping and the sleeve P are not drawn.' },
  { club: 'PIT', from: 1938, to: 1938, cap: { crown: PIT_NAVY, bill: PIT_NAVY }, confidence: 'assumption',
    source: 'Wikipedia, “Pittsburgh Pirates”: the name on the road shirts from 1933 “in a more ornate style”, a blue cap with a red or white P. No 1930s road photograph: the wording, the P’s colour and the stockings are unknown, so the chest keeps the plain initial.' },
  { club: 'PIT', from: 1948, to: 1948, chest: txt('PITTSBURGH', 'block', 'arch', PIT_BLACK, PIT_GOLD), cap: { crown: PIT_BLACK, bill: PIT_BLACK, mark: 'P', color: PIT_GOLD }, numbers: PIT_BLACK, confidence: 'assumption',
    source: 'The 1942 road set (team photograph, LoC cph 3c10520) recoloured black and gold, the colours adopted in 1948 (Wikipedia, “Pittsburgh Pirates”). A 1948 photograph of Kiner in a script “Pirates”, place unknown, may be the home set.' },
  { club: 'PIT', from: 1960, to: 1966, vest: true, trim: PIT_BLACK, chest: txt('PIRATES', 'slab', 'arch', PIT_BLACK, PIT_GOLD), cap: { crown: PIT_BLACK, bill: PIT_BLACK, mark: 'P', color: PIT_GOLD }, numbers: PIT_BLACK, numEdge: PIT_GOLD, confidence: 'assumption',
    source: 'Narron’s game-worn 1960 road vest (Commons), held to 1966; black undershirts with the vests in 1962–67 photographs (Commons; LoC). The gold and black piping is not drawn.' },
  { club: 'PIT', from: 1973, to: 1976, trim: PIT_BLACK, chest: txt('PIRATES', 'block', 'arch', PIT_BLACK), cap: { crown: PIT_GOLD, bill: PIT_BLACK, mark: 'P', color: PIT_BLACK }, socks: { color: PIT_BLACK, stripes: [LIGHT, LIGHT] }, numbers: PIT_BLACK, confidence: 'photo',
    source: 'Skinner and Stargell at Dodger Stadium, 8 October 1974 (UPI, Commons); Wikipedia, “Pittsburgh Pirates”: gold caps with black bills from 1970 (a darker gold to 1976, not matched). The cuff and waist bands are not drawn.' },
  { club: 'PIT', from: 1991, to: 1992, chest: txt('Pittsburgh', 'script', 'diagonal', PIT_BLACK, PIT_GOLD), cap: { crown: PIT_BLACK, bill: PIT_BLACK, mark: 'P', color: PIT_GOLD }, numbers: PIT_BLACK, confidence: 'document',
    source: 'Wikipedia, “Pittsburgh Pirates”: script “Pittsburgh” on the road greys 1990–2000, the black cap with a gold P from 1987. No photograph: the script’s colours are an assumption.' },
  { club: 'PIT', from: 2009, to: 2009, trim: PIT_BLACK, chest: txt('PITTSBURGH', 'serif', 'arch', PIT_BLACK, PIT_GOLD), cap: { crown: PIT_BLACK, bill: PIT_BLACK, mark: 'P', color: PIT_GOLD }, pantsStripe: [PIT_GOLD], numbers: PIT_BLACK, confidence: 'photo',
    source: 'McLouth, Díaz and Young at Nationals Park, 18 May 2009 (Commons): black serif PITTSBURGH outlined gold, gold trouser stripe. Back numbers not seen; the pirate-head sleeve patch is left off.' },
  { club: 'CIN', from: 1926, to: 1926, pin: DARK_PIN, trim: '#b01224', chest: null, cap: { crown: '#d9d6cc', bill: '#d9d6cc', mark: 'C', color: REDS, serif: true }, confidence: 'assumption',
    source: 'Held from the Reds at the Polo Grounds, July 1923 (Bain 6034, LoC): pinstripes, the C-and-REDS logo on the left chest (left off), a light cap with a dark C, red by Wikipedia, “Logos and uniforms of the Cincinnati Reds”. Three seasons held; stockings dark, hue unknown.' },
  { club: 'CIN', from: 1940, to: 1940, cap: { crown: '#b01224', bill: '#b01224', mark: 'C', color: '#f4f4f0' }, confidence: 'assumption',
    source: '1940 team-issue portraits (Commons): a dark cap with a light C, home or road not known; the dark held at the club’s red. Chest and stockings unknown.' },
  { club: 'CIN', from: 1957, to: 1957, vest: true, trim: REDS, chest: txt('C', 'serif', 'straight', REDS, null, undefined, 'left'), cap: { crown: '#a8a8a3', bill: REDS, mark: 'C', color: REDS }, socks: { color: REDS }, confidence: 'document',
    source: 'Wikipedia, “Logos and uniforms of the Cincinnati Reds”: in 1957 the road set as the home but grey, a plain red C on the left chest, grey crowns with the red C; the red bill “as before” (1961). Stocking stripes unknown.' },
  { club: 'CIN', from: 1967, to: 1978, trim: REDS, chest: txt('CINCINNATI', 'block', 'arch', REDS), cap: { crown: REDS, bill: REDS, mark: 'C', color: '#f4f4f0' }, socks: { color: REDS }, numbers: REDS, confidence: 'document',
    source: 'Wikipedia, “Logos and uniforms of the Cincinnati Reds”: arched CINCINNATI back on the road from 1961, all-red caps 1967–92, red undershirts and plain red stirrups; Seaver in the road set, 1977–82 (Gotfryd, LoC). The V-neck and cuff bands from 1972 are not drawn.' },
  { club: 'CIN', from: 1988, to: 1992, trim: REDS, chest: txt('CINCINNATI', 'block', 'arch', REDS, REDS_WHITE), cap: { crown: REDS, bill: REDS, mark: 'C', color: '#f4f4f0' }, socks: { color: REDS }, numbers: REDS, numEdge: REDS_WHITE, pantsStripe: [REDS, REDS_WHITE, REDS], confidence: 'document',
    source: 'Wikipedia, “Logos and uniforms of the Cincinnati Reds”: from 1988 a white outline on the graphics and the sleeve trim down the trousers; the pattern seen at home in 1991 (Dibble, Commons).' },
  { club: 'CIN', from: 1993, to: 1998, pin: REDS, trim: REDS, chest: txt('CINCINNATI', 'block', 'arch', REDS), cap: { crown: REDS, bill: REDS, mark: 'C', color: '#f4f4f0' }, numbers: REDS, confidence: 'document',
    source: 'Wikipedia, “Logos and uniforms of the Cincinnati Reds”: red pinstripes back in 1993, kept on the road until 1999, the all-red cap. No photograph: the outline and the stockings are unknown.' },
  { club: 'CIN', from: 2000, to: 2006, vest: true, trim: '#000000', chest: txt('CINCINNATI', 'block', 'arch', REDS), cap: { crown: '#000000', bill: REDS, mark: 'C', color: REDS }, numbers: REDS, confidence: 'document',
    source: 'Wikipedia, “Logos and uniforms of the Cincinnati Reds”: from 2000 no road pinstripes, sleeveless with black undershirts away, red, white and black trim (the layering and drop shadows not known: the letters drawn plain red), the black cap with a red bill. No photograph.' },
  { club: 'CIN', from: 2017, to: 2018, trim: REDS, chest: txt('CINCINNATI', 'serif', 'straight', REDS, '#000000'), cap: { crown: REDS, bill: '#000000', mark: 'C', color: '#f4f4f0', edge: '#000000' }, socks: { color: REDS }, numbers: REDS, numEdge: '#000000', pantsStripe: [REDS], confidence: 'photo',
    source: 'Votto, Hamilton and Suárez at Nationals Park, 4 August 2018, and Votto at Cleveland, 2017 (Commons). The white inline and the red piping are not drawn.' },
  { club: 'IND', from: 1914, to: 1914, pin: DARK_PIN, trim: '#1c2a4a', chest: txt('INDIANAPOLIS', 'block', 'arch', '#1c2a4a'), cap: { crown: '#a09f98', bill: '#a09f98' }, numbers: null, confidence: 'photo',
    source: 'Dolan, Esmond and Kaiserling on the road, 1914 (Bain 3221, LoC): pinstripes, INDIANAPOLIS arched, a light pinstriped cap with a faint Old English I (not drawn). No source gives a colour: the letters held at a dark navy, an assumption.' },
  { club: 'BUF', from: 1915, to: 1915, base: '#1c2a4a', chest: null, cap: { crown: '#1c2a4a', bill: '#1c2a4a' }, socks: { color: '#1c2a4a' }, numbers: null, confidence: 'photo',
    source: 'Schlafly at Washington Park, Brooklyn, opening day 1915 (Bain 3442, LoC): a dark shirt and knickers, not grey, a bison patch on the left chest (a logo, left off), a plain dark cap. The hue is not known; dark navy is an assumption (“Blues” was the club’s name, not a record of the cloth). The light piping is not drawn.' },
  // ---- New York Mets, Houston, Montreal, Washington (visitors-C.md)
  { club: 'NYN', from: 1972, to: 1972, chest: txt('NEW YORK', 'serif', 'arch', METS_BLUE, METS_ORANGE), cap: { crown: METS_BLUE, bill: METS_BLUE, mark: 'NY', color: METS_ORANGE }, numbers: METS_BLUE, confidence: 'document',
    source: 'Wikipedia, “Logos and uniforms of the New York Mets”, 1962–77: NEW YORK arched, blue trimmed orange, blue piping (not drawn).' },
  { club: 'NYN', from: 2006, to: 2006, chest: txt('NEW YORK', 'serif', 'arch', METS_BLUE, METS_ORANGE), cap: { crown: '#111111', bill: METS_BLUE, mark: 'NY', color: METS_BLUE, edge: METS_ORANGE }, socks: { color: '#111111' }, numbers: METS_BLUE, confidence: 'document',
    source: 'Wikipedia, “Logos and uniforms of the New York Mets”: the 1995 road wordmark; 1998–2011 the road grey only with the two-tone cap, black stockings. The black drop shadow is not drawn.' },
  { club: 'HOU', from: 1988, to: 1988, base: '#e6dfcb', chest: txt('Astros', 'block', 'straight', '#002d62'), cap: { crown: '#002d62', bill: '#002d62' }, socks: { color: '#002d62' }, confidence: 'photo',
    source: 'Ryan at Atlanta, 1983, and Jackson, 1988 (Commons); Wikipedia, “Houston Astros”: cream on the road 1982–93. The star and the rainbow sleeve stripes are not drawn.' },
  { club: 'HOU', from: 2007, to: 2007, chest: txt('Houston', 'script', 'straight', '#9a3324'), cap: { crown: '#111111', bill: '#111111' }, numbers: '#111111', confidence: 'document',
    source: 'Wikipedia, “Houston Astros”, 2000–12: “Houston” in red script, black numbers, black caps (the red star is not drawn).' },
  { club: 'MON', from: 1983, to: 1983, base: POWDER_BLUE, chest: null, cap: { crown: '#f4f4f0', bill: '#003087' }, socks: { color: '#003087' }, confidence: 'document',
    source: 'Wikipedia, “Montreal Expos”, Uniforms: powder blue with the logo over “expos” (no free file: left blank) and the tricolour cap, drawn white with a blue bill; Schatzeder (Commons).' },
  { club: 'MON', from: 1989, to: 1989, base: POWDER_BLUE, chest: null, cap: { crown: '#f4f4f0', bill: '#003087' }, socks: { color: '#003087' }, numbers: '#e4002b', confidence: 'photo',
    source: 'Brooks, 1987 card, and the powder blues at Busch Stadium (Commons); Wikipedia, “Montreal Expos”. Logo left blank, cap as 1983, red numbers.' },
  { club: 'WAS', from: 2005, to: 2005, chest: txt('WASHINGTON', 'serif', 'arch', '#14225a', '#ab0003'), cap: { crown: '#14225a', bill: '#14225a' }, numbers: '#14225a', confidence: 'document',
    source: 'Wikipedia, “Washington Nationals”, 2005–08: city name and numbers in navy trimmed red (the gold bevel is not drawn), the all-navy cap (its curly W is a logo, left off); Bonifacio, 2008 (Commons).' },
  // ---- Later clubs (research/catalog/visitors-D.md). Logos with no free file (the marlin, the D-snake, the ball in glove) are left off.
  { club: 'SDN', from: 1982, to: 1982, cap: { crown: '#3b2a1e', bill: '#3b2a1e' }, confidence: 'assumption',
    source: 'No road photograph 1980–84 found. Only the cap is documented (Wikipedia, “San Diego Padres”, 1980–84; 1983 home postcards, Commons), and its gold front panel with the brown SD is not drawn on the one-colour crown. Chest, stockings and trim unknown.' },
  { club: 'COL', from: 1994, to: 1999, chest: txt('ROCKIES', 'serif', 'straight', '#33006f', '#ffffff'), cap: { crown: '#000000', bill: '#000000', mark: 'CR', color: '#33006f', edge: '#c4ced4' }, numbers: '#33006f', numEdge: '#ffffff', confidence: 'document',
    source: 'Wikipedia, “Colorado Rockies”, Uniforms: grey with purple piping (not drawn), the team name in purple trimmed white from the second season to 1999; the black CR cap and the capitals from Galarraga, 1996 (Commons, a practice jersey). The arch is not known.' },
  { club: 'CHA', from: 2001, to: 2001, chest: txt('Chicago', 'script', 'straight', '#000000', '#ffffff'), cap: { crown: '#000000', bill: '#000000', mark: 'SOX', color: '#ffffff', serif: true }, numbers: '#000000', numEdge: '#ffffff', confidence: 'assumption',
    source: 'A game-issued 2000 road jersey from the back (Commons, “Ken Hill uniform”) and Baines’s cap, 2001; the chest script not seen before 2015 and held from it (Wikipedia, “Chicago White Sox”: the 1991 style “ever since”).' },
  { club: 'CHA', from: 2015, to: 2021, chest: txt('Chicago', 'script', 'straight', '#000000', '#ffffff'), cap: { crown: '#000000', bill: '#000000', mark: 'SOX', color: '#ffffff', serif: true }, numbers: '#000000', numEdge: '#ffffff', confidence: 'photo',
    source: 'Ramírez and García at Minute Maid Park, 31 May 2015; Robert at Citi Field, 2023, the same set (Commons). The black and white sleeve band is not drawn.' },
  { club: 'FLO', from: 2002, to: 2002, chest: txt('Florida', 'block', 'straight', '#00a3ad', '#000000'), cap: { crown: '#000000', bill: '#000000' }, numbers: '#000000', numEdge: '#00a3ad', confidence: 'document',
    source: 'Wikipedia, “Miami Marlins”, 1993–2002: “Florida” in teal trimmed black, numbers black trimmed teal, black caps late in the run. No photograph: the grey, the font and the arch are assumptions, and the marlin round the F is left off.' },
  { club: 'ARI', from: 2001, to: 2006, pin: '#4f2683', vest: true, chest: txt('ARIZONA', 'serif', 'arch', '#4f2683', '#ffffff'), cap: { crown: '#000000', bill: '#000000' }, numbers: '#4f2683', confidence: 'document',
    source: 'Wikipedia, “Arizona Diamondbacks”: grey with purple pinstripes, sleeveless over black from 2001, purple letters (the copper outline and black shadow not drawn); lettering from Brenly, 2001 (Commons). Every road photograph found 2001–05 shows the black alternate instead.' },
  { club: 'ARI', from: 2024, to: 2025, chest: txt('ARIZONA', 'serif', 'straight', '#a71930', '#30ced8'), cap: { crown: '#000000', bill: '#a71930' }, pantsStripe: ['#000000'], confidence: 'photo',
    source: 'At Nationals Park, 18 June 2024 (Commons): Sedona red ARIZONA outlined teal, black piping, black cap with a red bill (the D-snake left off). Back numbers not seen.' },
  { club: 'TEX', from: 2014, to: 2019, chest: txt('TEXAS', 'serif', 'arch', '#003278', '#c0111f'), cap: { crown: '#003278', bill: '#003278', mark: 'T', color: '#ffffff', edge: '#c0111f' }, numbers: '#003278', pantsStripe: ['#003278', '#c0111f'], confidence: 'photo',
    source: 'Mazara and Darvish at Wrigley Field, 16 July 2016, the day after the featured game (Commons): blue TEXAS outlined white then red (the white not drawn). Back-number colour assumed.' },
  { club: 'MIL', from: 2017, to: 2019, base: '#12284b', pants: '#b4b7b9', chest: txt('Milwaukee', 'script', 'diagonal', '#ffffff', '#ffc52f'), cap: { crown: '#12284b', bill: '#12284b' }, numbers: '#ffffff', numEdge: '#ffc52f', confidence: 'photo',
    source: 'The navy alternate, worn more often than the grey 2017–19 (Wikipedia, “Milwaukee Brewers”), at Wrigley Field on 31 August 2019 and at Philadelphia in May 2019 (Commons). The featured game (2 August) has no photograph; the ball-in-glove is left off.' },
  { club: 'MIL', from: 2020, to: 2025, chest: txt('MILWAUKEE', 'block', 'straight', '#12284b', '#ffc52f'), cap: { crown: '#12284b', bill: '#12284b' }, pantsStripe: ['#12284b', '#ffc52f', '#12284b'], confidence: 'photo',
    source: 'Adames and Castro at Nationals Park, 30 May 2021, the 2020 set (Commons; Wikipedia, “Milwaukee Brewers”). Back numbers not seen.' },
  { club: 'BOS', from: 2014, to: 2025, trim: '#bd3039', chest: txt('BOSTON', 'serif', 'arch', '#bd3039', '#0c2340'), cap: { crown: '#0c2340', bill: '#0c2340', mark: 'B', color: '#bd3039', edge: '#ffffff' }, socks: { color: '#bd3039' }, numbers: '#bd3039', numEdge: '#0c2340', pantsStripe: ['#bd3039'], confidence: 'photo',
    source: 'Devers at Citi Field, 4 September 2024, and Anthony, 2025 (Commons); Wikipedia, “Logos and uniforms of the Boston Red Sox”: red BOSTON from 2014, red stockings since 2003. The Friday red alternate of 2025 is not used.' },
];

export const roadSet = (club: string, year: number): RoadSet | undefined => ROAD.find(r => r.club === club && year >= r.from && year <= r.to);
