import { TEAM_COLOR } from '../data/history';
import { kitsFor, type Mark } from '../data/uniforms';
import { roadSet } from '../data/visitors';

/**
 * What a ballplayer wore, by season. Cut and cloth are generic to the period. The visiting club in the featured game wears
 * its documented road set (src/data/visitors.ts: cloth, chest lettering, cap, stockings); a club and year with none keeps
 * its colour, a plain city initial and plain stockings. The home club wears its documented
 * home set from src/data/uniforms.ts (the same data the interface draws): cloth, pinstripes, front, sleeves,
 * stockings, cap and the chest mark, which is a public-domain logo file or lettering set in a stock font.
 */
export interface Style {
  key: string; year: number; home: boolean;
  base: string; pin: string | null; trim: string; accent: string | null;
  fabric: 'flannel' | 'knit' | 'poly';
  front: 'button' | 'zip' | 'pullover'; collar: boolean; vest: boolean;
  /** share of the upper arm, then of the forearm, covered by the jersey sleeve */
  sleeve: number; cuff: number; under: string;
  letter: string; letterColor: string; letterEdge: string | null; serif: boolean;
  numbers: boolean; numColor: string; numEdge: string | null;
  baggy: number;
  /** share of the shin covered by the trouser leg: about 0.2 is bloused at the knee, 1 reaches the shoe */
  hem: number;
  sock: 'solid' | 'stirrup'; cut: number; stripes: string[];
  belt: 'leather' | 'elastic';
  capCrown: string; capBill: string; capShape: 0 | 1 | 2; capLetter: string; capLetterColor: string;
  helmet: 'none' | 'flapless' | 'flap';
  /** the documented chest mark (home club only); without it the plain initial is drawn */
  chest?: Mark | null;
  capSerif?: boolean; capLetterEdge?: string | null;
  /** trousers that differ from the shirt: colour and pinstripes */
  pants?: { color: string; pin: string | null; stripe: string[] } | null;
}

const INITIAL: Record<string, string> = {
  CHN: 'C', CHF: 'C', PIT: 'P', CIN: 'C', SLN: 'S', BSN: 'B', NY1: 'N', BRO: 'B', PHI: 'P', MLN: 'M', LAN: 'L', SFN: 'S', HOU: 'H', NYN: 'N', ATL: 'A', MON: 'M',
  SDN: 'S', COL: 'C', FLO: 'F', MIA: 'M', MIL: 'M', ARI: 'A', WAS: 'W', KCA: 'K', MIN: 'M', CHA: 'C', CLE: 'C', DET: 'D', TEX: 'T', TBA: 'T', NYA: 'N', OAK: 'O',
  TOR: 'T', BOS: 'B', SEA: 'S', BAL: 'B', ANA: 'A', KCF: 'K', BLF: 'B', PTF: 'P', BUF: 'B', BRF: 'B', SLF: 'S', IND: 'I', NEW: 'N',
};
/** Clubs that travelled in powder blue instead of gray, and when. */
const POWDER: Record<string, [number, number]> = { PHI: [1972, 1988], SLN: [1976, 1984], MON: [1969, 1991], ATL: [1980, 1986], MIL: [1970, 1984], KCA: [1973, 1991], TOR: [1977, 1988], TEX: [1975, 1982], MIN: [1973, 1986], SEA: [1977, 1984] };

const pick = <T>(year: number, table: [number, T][]): T => { let out = table[0][1]; for (const [y, v] of table) if (year >= y) out = v; return out; };

export function styleFor(year: number, team: string, home: boolean): Style {
  const fabric: Style['fabric'] = year < 1972 ? 'flannel' : year < 1990 ? 'knit' : 'poly';
  const baggy = pick(year, [[0, 1.2], [1925, 1.16], [1940, 1.12], [1955, 1.08], [1965, 1.04], [1972, 0.97], [1990, 1.04], [1998, 1.12], [2014, 1.05]]);
  const hem = pick(year, [[0, 0.2], [1950, 0.23], [1972, 0.2], [1988, 0.4], [1993, 0.75], [2000, 1]]);
  const cut = pick(year, [[0, 0], [1922, 0.07], [1935, 0.11], [1948, 0.16], [1958, 0.26], [1966, 0.4], [1972, 0.6], [1980, 0.8], [1990, 0.55], [2000, 0]]);
  const sock: Style['sock'] = year < 1922 || year >= 2000 ? 'solid' : 'stirrup';
  const sleeve = pick(year, [[0, 1], [1920, 0.95], [1937, 0.82], [1960, 0.68], [1972, 0.52], [1990, 0.66], [2000, 0.74]]);
  const cuff = year < 1920 ? 0.3 : 0;
  const capShape = (year < 1930 ? 0 : year < 1976 ? 1 : 2) as 0 | 1 | 2;
  const helmet: Style['helmet'] = year < 1957 ? 'none' : year < 1974 ? 'flapless' : 'flap';
  const numbers = year >= 1932;
  const letter = INITIAL[team] ?? team[0] ?? 'C';
  const common = { year, home, fabric, baggy, hem, cut, sock, sleeve, cuff, capShape, helmet, numbers, letter, collar: year < 1920, serif: year < 1937 };

  if (home) {
    // Chicago: Federal League 1914-15, National League since.
    const trim = year < 1937 ? '#1b2a52' : '#0e3386', red = '#c21f32';
    const pin = year >= 1957 ? '#3a56a4' : year >= 1917 && year <= 1921 ? '#34426e' : year === 1930 ? '#7a84a6' : null;
    const front: Style['front'] = year < 1937 ? 'button' : year < 1972 ? 'zip' : year < 1990 ? 'pullover' : 'button';
    const vest = year >= 1940 && year <= 1942;
    const base = {
      ...common, key: `h${year}`, base: year < 1960 ? '#ebe5d6' : year < 1972 ? '#f0eee6' : '#f5f5f1', pin, trim, accent: year >= 1937 ? red : null,
      front, vest, sleeve: vest ? 0 : sleeve, under: trim,
      letterColor: year >= 1957 ? red : trim, letterEdge: year >= 1957 ? trim : null, numColor: trim, numEdge: null,
      stripes: year < 1937 ? ['#e9e4d6', '#e9e4d6'] : year < 1972 ? ['#f1eee6', red, '#f1eee6'] : [],
      belt: year >= 1972 && year < 1990 ? 'elastic' : 'leather',
      capCrown: trim, capBill: trim, capLetter: 'C', capLetterColor: year >= 1957 ? red : '#f1eee6',
    } as Style;
    return homeKit(base);
  }
  const trim = TEAM_COLOR[team] ?? '#1c2a4a';
  const pw = POWDER[team], powder = !!pw && year >= pw[0] && year <= pw[1];
  const grey = fabric === 'flannel' ? (year < 1940 ? '#a09f98' : '#a8a8a3') : '#b4b7b9';
  const plain: Style = {
    ...common, key: `v${year}${team}`, base: powder ? '#a9c9e6' : grey, pin: null, trim, accent: null,
    front: year >= 1972 && year < 1993 ? 'pullover' : 'button', vest: false, under: trim,
    letterColor: trim, letterEdge: powder ? '#f4f4f0' : null, numColor: trim, numEdge: powder ? '#f4f4f0' : null,
    // stockings plain where no source gives their stripes (an earlier version made stripes up from the club's code)
    stripes: [],
    belt: year >= 1972 && year < 1993 ? 'elastic' : 'leather',
    capCrown: trim, capBill: trim, capLetter: letter, capLetterColor: '#f1eee6',
  };
  const r = roadSet(team, year);
  if (!r) return plain;
  const t = r.trim ?? r.cap.crown;
  return {
    ...plain, key: `v${year}${team}${r.from}`, base: r.base ?? plain.base, pin: r.pin ?? null, trim: r.socks?.color ?? t, under: t,
    // a chest given as null is left blank: a logo with no free file, or a plain front
    chest: r.chest ?? null, letter: r.chest === undefined ? plain.letter : '',
    pants: r.pants || r.pantsStripe ? { color: r.pants ?? r.base ?? plain.base, pin: r.pants ? null : r.pin ?? null, stripe: r.pantsStripe ?? [] } : null,
    vest: r.vest ?? false, sleeve: r.vest ? 0 : plain.sleeve,
    letterColor: t, letterEdge: plain.letterEdge,
    numbers: plain.numbers && r.numbers !== null, numColor: r.numbers ?? t, numEdge: r.numEdge ?? null,
    stripes: r.socks?.stripes ?? [],
    capCrown: r.cap.crown, capBill: r.cap.bill, capLetter: r.cap.mark ?? '', capLetterColor: r.cap.color ?? '#f1eee6',
    capSerif: r.cap.serif ?? false, capLetterEdge: r.cap.edge ?? null,
  };
}

/** Dress the home side in the documented home set for the season, where there is one. */
function homeKit(s: Style): Style {
  const k = kitsFor(s.year).find(k => k.kind === 'home');
  if (!k) return s;
  const j = k.jersey, cm = k.cap.mark;
  const sleeve = j.sleeve === 'vest' ? 0 : j.sleeve === 'long' ? 1 : j.sleeve === 'short' ? Math.min(s.sleeve, 0.55) : s.sleeve;
  const pants = k.pants.color !== j.base || (k.pants.pin ?? null) !== j.pin || (k.pants.stripe?.length ?? 0) > 0
    ? { color: k.pants.color, pin: k.pants.pin ?? null, stripe: k.pants.stripe ?? [] } : null;
  return {
    ...s, key: `h${s.year}${k.id}`, base: j.base, pin: j.pin, front: j.front, vest: j.sleeve === 'vest', sleeve, cuff: j.sleeve === 'long' ? s.cuff : 0,
    under: j.under, collar: j.neck === 'collar',
    trim: k.socks.color, stripes: k.socks.stripes ?? [], sock: k.socks.stirrup ? 'stirrup' : 'solid', cut: k.socks.stirrup ? (k.socks.cut ?? s.cut) : s.cut,
    chest: j.chest ?? null, letter: j.chest ? '' : s.letter, pants,
    capCrown: k.cap.crown, capBill: k.cap.bill,
    capLetter: cm?.kind === 'text' ? cm.text ?? '' : '', capLetterColor: cm?.color ?? s.capLetterColor,
    capSerif: cm?.font === 'serif', capLetterEdge: cm?.edge ?? null,
  };
}

export interface GearEra {
  /** fielder's glove: length, half-width, thickness in feet, and leather colours to draw from */
  glove: [number, number, number]; leathers: string[];
  mitt: [number, number, number];
  bat: { len: number; handle: number; barrel: number; colors: string[] };
  /** catcher: how he covers his head, and the colours of his protector and shin guards */
  catcherHead: 'cap' | 'skull' | 'hockey'; protector: string; guards: string; guardGloss: boolean;
  /** how deep the catcher sits: hip height in feet */
  squat: number;
  /** the league's umpire outfit for the season; umpKit swaps the blazer for the short-sleeved shirt on a hot day */
  ump: 'suit' | 'blazer' | 'polo' | 'black'; balloon: boolean;
  battingGloves: boolean; coachHelmet: boolean;
}

export function gearFor(year: number, trim: string): GearEra {
  return {
    glove: pick(year, [[0, [0.58, 0.26, 0.14]], [1925, [0.66, 0.29, 0.14]], [1946, [0.92, 0.38, 0.14]], [1962, [1.04, 0.41, 0.13]]] as [number, [number, number, number]][]),
    leathers: year < 1946 ? ['#4f3320', '#5e3d24', '#44301f'] : year < 1975 ? ['#7a4f2a', '#8a5a2e', '#6a4426'] : ['#8a5a2e', '#b07a45', '#2a2320', '#6a3f24', '#9a4a2a'],
    mitt: year < 1950 ? [0.84, 0.47, 0.26] : year < 1970 ? [0.92, 0.48, 0.24] : [1.0, 0.46, 0.2],
    bat: year < 1930 ? { len: 2.95, handle: 0.058, barrel: 0.105, colors: ['#b89662', '#a07a48', '#7d5a36'] }
      : year < 1975 ? { len: 2.9, handle: 0.047, barrel: 0.107, colors: ['#c9a56a', '#b89058', '#8a6238'] }
        : { len: 2.82, handle: 0.04, barrel: 0.108, colors: ['#d0ad72', '#c9a56a', '#2a2422', '#5a2f22'] },
    catcherHead: year < 1972 ? 'cap' : year < 2003 ? 'skull' : 'hockey',
    protector: year < 1950 ? '#3b352c' : year < 1975 ? '#262b38' : trim,
    guards: year < 1950 ? '#4a3a2a' : year < 1975 ? '#2a2f3c' : trim, guardGloss: year >= 1950,
    squat: pick(year, [[0, 1.85], [1930, 1.62], [1950, 1.45], [1968, 1.3]]),
    // National League umpires (Wikipedia, "Umpire (baseball)", Uniforms): navy suits, white shirts and navy ties until 1970,
    // and an inside protector worn under the coat (the 1930 photograph at the park, public/photos/home-plate-action-1930.jpg,
    // shows the plate umpire in a dark suit coat with no outside protector). From 1970 a navy blazer, with a short-sleeved
    // light blue shirt and no coat or tie for hot summer games; grey trousers from 1980; a navy polo with red and white trim
    // from 1996; black polos from the 2000 postseason, so from 2001 here.
    ump: year < 1970 ? 'suit' : year < 1996 ? 'blazer' : year < 2001 ? 'polo' : 'black', balloon: year < 1921,
    battingGloves: year >= 1982, coachHelmet: year >= 2008,
  };
}
