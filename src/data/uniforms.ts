// The home club's uniforms by season: home, road, alternates and specials. Each set is dated from a
// photograph or a document; the evidence is in research/catalog/uniforms.md and each set's `sources`.
// Drawn in the interface by src/ui/kits.ts, and the Cubs home set dresses the players in the model
// (src/scene/uniforms.ts).

/** A chest or cap mark: a logo file from public/, or lettering. `side` is the player's own left or right. */
export interface Mark {
  /** a logo file, lettering, or a plain disc standing for a logo there is no free file of (`color` fill, `edge` ring) */
  kind: 'logo' | 'text' | 'badge';
  logo?: string;
  text?: string;
  font?: 'block' | 'serif' | 'script' | 'slab';
  shape?: 'straight' | 'arch' | 'diagonal';
  color?: string; edge?: string | null;
  /** a line under the lettering, following its arch */
  underline?: string;
  side?: 'left' | 'right' | 'center';
  /** placement in the drawing's 120 x 172 units, when the default does not fit */
  y?: number; w?: number; h?: number;
}
export interface Patch { sleeve: 'left' | 'right'; what: string; logo?: string; color?: string; edge?: string }
/** Something worn in a season that is not drawn: a throwback day, a patch, a one-off set. `year` links to a drawn set. */
export interface KitNote { year: number; text: string; link?: number; source?: { label: string; url?: string } }
export interface Kit {
  id: string; club: 'CHF' | 'CHN';
  kind: 'home' | 'road' | 'alt' | 'special';
  label: string; from: number; to: number;
  /** for a special: when it was worn */
  worn?: string;
  jersey: {
    base: string; pin: string | null;
    front: 'button' | 'zip' | 'pullover'; placket?: boolean;
    neck: 'collar' | 'band' | 'crew' | 'v' | 'plain'; collarColor?: string; neckTrim?: string[];
    sleeve: 'long' | 'elbow' | 'short' | 'vest'; under: string;
    sleeveStripes?: string[];
    /** stripes round the undershirt cuffs, at the wrist */
    underStripes?: string[];
    piping?: { color: string; where: ('placket' | 'collar' | 'sleeves' | 'armholes' | 'shoulders')[] };
    chest?: Mark; chest2?: Mark;
    /** a mark was there but no photo shows it clearly: drawn as a question mark */
    chestUnknown?: boolean | 'left' | 'right';
    number?: { color: string; edge?: string | null; side: 'left' | 'right' | 'center'; font?: Mark['font']; y?: number };
    patches?: Patch[];
  };
  cap: { crown: string; bill: string; shape?: 'round' | 'pillbox'; bands?: string[]; panel?: string; button?: string; pin?: string; seams?: string; mark?: Mark };
  pants: { color: string; pin?: string | null; stripe?: string[]; length: 'knee' | 'calf' | 'full' };
  socks: { color: string; stirrup: boolean; sanitary?: string; cut?: number; stripes?: string[]; /** one wide band */ band?: string; /** a stocking dark above and white below */ lower?: string };
  belt?: string; beltless?: boolean; shoes?: string;
  /** what the drawing cannot show: back numbers and names, the exact typeface, patches */
  details: string[];
  confidence: 'photo' | 'document' | 'assumption' | 'unverified';
  sources: { label: string; url?: string }[];
}

const src = (label: string, url?: string) => ({ label, url });
const LAST = 9999;
const CM = 'https://commons.wikimedia.org/wiki/File:', LOC = 'https://www.loc.gov/pictures/item/';
// Before 1937 the club's color was navy ("Navy blue and sometimes red served as the team colors through the
// mid-1940s": Wikipedia, Chicago Cubs, Past designs). The photos are black and white, so dark parts are drawn
// navy and nothing is drawn red. Flannel white is warm; road flannel is a mid gray.
const NAVY = '#1b2a52', FW = '#ebe5d6', FG = '#a3a29b', LIGHT = '#dedad0', LEATHER = '#2a1f18';

/** 1914-1936: research/catalog/uniforms.md, part A. */
const EARLY: Kit[] = [
  { id: 'chf-home-1914', club: 'CHF', kind: 'home', label: 'Chicago Federals home', from: 1914, to: 1914,
    jersey: { base: FW, pin: NAVY, front: 'button', neck: 'plain', sleeve: 'elbow', under: NAVY, chest: { kind: 'logo', logo: 'logos/federals-1914.png', side: 'left' } },
    cap: { crown: NAVY, bill: NAVY }, pants: { color: FW, pin: NAVY, length: 'knee' }, socks: { color: NAVY, stirrup: false }, belt: LEATHER,
    details: ['Pinstriped, collarless, buttoned, with a C enclosing FEDS on the left chest. The logo file is a modern redrawing whose shape matches the team photo; its colors are not confirmed.', 'Plain dark cap, dark stockings, no numbers.', 'A photo taken at the park by 1 May 1914 also shows plain light uniforms with a lone C. Which club wore those is not settled.', 'No road uniform has been found.'],
    confidence: 'photo', sources: [src('1914 Chi-Feds team photo', CM + '1914_Chicago_Chi-Feds_baseball_team.jpg'), src('Weeghman Park, spring 1914', CM + 'Weeghman_Park_left_field_April_1914.jpg')] },
  { id: 'chf-home-1915', club: 'CHF', kind: 'home', label: 'Chicago Whales home', from: 1915, to: 1915,
    jersey: { base: FW, pin: null, front: 'button', neck: 'plain', sleeve: 'elbow', under: NAVY, chest: { kind: 'text', text: 'C', font: 'serif', color: NAVY, side: 'left', h: 20 } },
    cap: { crown: NAVY, bill: NAVY }, pants: { color: FW, length: 'knee' }, socks: { color: NAVY, stirrup: false, lower: FW }, belt: LEATHER,
    details: ['White, collarless, buttoned, with a large C on the left chest. A 1915 newspaper quoted on Wikipedia says a whale "with its tail flopped high" sat inside the C. The photos are too small to draw it, so only the C is shown.', 'Pinstripes cannot be made out at the photos’ size. Dark cap; stockings dark above and white below.', 'No road uniform has been found.'],
    confidence: 'photo', sources: [src('1915 Whales team photo', CM + '1915_Chicago_Whales_baseball_team.jpg'), src('Mayor Thompson at Weeghman Park, 1915', CM + 'Mayor_William_Hale_Thompson_at_Weeghman_Park,_1915.png'), src('Wikipedia: Chicago Whales', 'https://en.wikipedia.org/wiki/Chicago_Whales')] },
  { id: 'chn-home-1916', club: 'CHN', kind: 'home', label: 'Home', from: 1916, to: 1917,
    jersey: { base: FW, pin: null, front: 'button', neck: 'plain', sleeve: 'elbow', under: NAVY, chest: { kind: 'text', text: 'C', font: 'serif', color: NAVY, side: 'left', h: 20 } },
    cap: { crown: NAVY, bill: NAVY }, pants: { color: FW, length: 'knee' }, socks: { color: NAVY, stirrup: false }, belt: LEATHER,
    details: ['The Cubs’ first year at the park. A 1916 photo, about 300 pixels wide, shows white with a dark C emblem on the left chest; what is inside the C and whether there were pinstripes cannot be seen.', 'Dark cap and stockings.', '1917 is held from 1916 (an assumption): the one April 1917 photo shows the team in mackinaw coats.'],
    confidence: 'photo', sources: [src('Mordecai Brown, 1916', CM + 'Mordecai_Brown_1909_and_1916.JPG'), src('The Cubs in mackinaws, April 1917', CM + '1917_Chicago_Cubs_(cropped).jpg')] },
  { id: 'chn-home-1918', club: 'CHN', kind: 'home', label: 'Home', from: 1918, to: 1919,
    jersey: { base: FW, pin: NAVY, front: 'button', neck: 'band', collarColor: NAVY, sleeve: 'elbow', under: NAVY, chest: { kind: 'text', text: 'CUBS', font: 'block', shape: 'arch', color: FW, edge: NAVY, side: 'center' } },
    cap: { crown: FW, pin: NAVY, bill: NAVY }, pants: { color: FW, pin: NAVY, length: 'knee' }, socks: { color: '#59627a', stirrup: false, stripes: [NAVY, FW, NAVY] }, belt: LEATHER,
    details: ['Pinstriped, with a narrow dark collar band. CUBS is in outlined (open) block capitals, slightly arched across the chest.', 'Pinstriped cap with a dark bill; pinstriped knickers.', 'Stockings are mid-toned with dark, white and dark bands at the calf; their colors are unknown.', 'No numbers. 1919 is held from 1918 (an assumption).'],
    confidence: 'photo', sources: [src('Mitchell, Alexander and Weeghman, 1918', CM + 'Fred_Mitchell,_Grover_Cleveland_Alexander,_and_Charley_Weeghman_photograph,_1918_BBHOF.jpg'), src('Bob O’Farrell, 1918', CM + '1918_Bob_O%27Farrell.jpeg'), src('Hippo Vaughn at home, 1916-21', CM + 'Jim_Hippo_Vaughn.JPG')] },
  { id: 'chn-road-1918', club: 'CHN', kind: 'road', label: 'Road', from: 1918, to: 1919,
    jersey: { base: FG, pin: NAVY, front: 'button', neck: 'v', sleeve: 'elbow', under: LIGHT, chest: { kind: 'logo', logo: 'logos/cubs-1918.png', side: 'left', w: 19, h: 13 } },
    cap: { crown: FG, pin: NAVY, bill: NAVY }, pants: { color: FG, pin: NAVY, length: 'knee' }, socks: { color: NAVY, stirrup: false, band: FW }, belt: LEATHER,
    details: ['Gray with dark pinstripes spaced wider than at home; collarless; a light undershirt.', 'On the left chest, a squared C whose arms frame UBS, with a thin light line inside the C. The logo file is a modern redrawing of that mark.', 'Pinstriped cap with no mark; pinstriped knickers; dark stockings with one wide white band.', 'Nine Library of Congress photos from the Polo Grounds, about 1 August 1918. 1919 is held from 1918 (an assumption).'],
    confidence: 'photo', sources: [src('Hollocher, Aug 1918 (LoC)', LOC + '2014707206/'), src('Vaughn, 1918 (LoC)', LOC + '2014707192/'), src('Knabe, 4 Aug 1918 (LoC)', LOC + '2014707196/')] },
  { id: 'chn-home-1920', club: 'CHN', kind: 'home', label: 'Home', from: 1920, to: 1921,
    jersey: { base: FW, pin: null, front: 'button', neck: 'plain', sleeve: 'elbow', under: NAVY, chest: { kind: 'logo', logo: 'logos/cubs-1919.png', side: 'left', w: 20, h: 14 } },
    cap: { crown: NAVY, bill: NAVY }, pants: { color: FW, length: 'knee' }, socks: { color: NAVY, stirrup: false, lower: FW }, belt: LEATHER,
    details: ['White and collarless, with the dark undershirt showing at the neck. A round C, open at the right, encloses UBS on the left chest. The logo file is a modern redrawing, and its red is not confirmed.', 'Pinstripes cannot be made out (a 471-pixel photo). Dark cap; stockings dark above, white below.', '1921 is held from 1920 (an assumption).'],
    confidence: 'photo', sources: [src('Max Flack at home, 1920', CM + 'Max_Flack_Cubs_1920.jpg')] },
  { id: 'chn-road-1920', club: 'CHN', kind: 'road', label: 'Road', from: 1920, to: 1923,
    jersey: { base: FG, pin: null, front: 'button', neck: 'plain', sleeve: 'elbow', under: LIGHT, chest: { kind: 'text', text: 'CUBS', font: 'block', color: NAVY, side: 'center' } },
    cap: { crown: LIGHT, bill: NAVY }, pants: { color: FG, length: 'knee' }, socks: { color: NAVY, stirrup: false }, belt: LEATHER,
    details: ['Gray by tone, collarless, with dark block CUBS across the chest.', 'Light cap with a darker bill (1920); light caps with a band (1923).', 'That these photos were taken on the road rests on the gray tone. 1921-22 are held (an assumption).'],
    confidence: 'photo', sources: [src('Charlie Hollocher, 1920', CM + '1920_Charlie_Hollocher.jpeg'), src('Boston Globe, 23 May 1923', CM + 'New_England_Boys_Playing_With_The_Chicago_Cubs_1923.jpg')] },
  { id: 'chn-home-1922', club: 'CHN', kind: 'home', label: 'Home', from: 1922, to: 1923,
    jersey: { base: FW, pin: null, front: 'button', neck: 'v', neckTrim: [NAVY], sleeve: 'elbow', under: NAVY, chest: { kind: 'text', text: 'CUBS', font: 'slab', shape: 'arch', color: NAVY, side: 'center' } },
    cap: { crown: FW, bill: FW }, pants: { color: FW, length: 'knee' }, socks: { color: NAVY, stirrup: false }, belt: LEATHER,
    details: ['White with no pinstripes visible; a collarless V neck with dark trim.', 'CUBS is in solid dark block capitals with small serifs, slightly arched across the chest.', 'White cap; solid dark stockings with white sanitaries.'],
    confidence: 'photo', sources: [src('Charlie Hollocher, 1922', CM + 'Charlie_Hollocher_1922.jpeg'), src('Ray Grimes, 1922', CM + 'Ray_Grimes.jpg'), src('Chicago Tribune, 15 Apr 1923', CM + 'Charley_Hollocher_shortstop_1923_Chicago_Cubs.jpg')] },
  { id: 'chn-home-1924', club: 'CHN', kind: 'home', label: 'Home', from: 1924, to: 1927,
    jersey: { base: FW, pin: null, front: 'button', neck: 'v', neckTrim: [NAVY], sleeve: 'elbow', under: LIGHT, chest: { kind: 'logo', logo: 'logos/cubs-1919.png', side: 'left', w: 20, h: 14 } },
    cap: { crown: FW, bill: FW }, pants: { color: FW, length: 'knee' }, socks: { color: NAVY, stirrup: false }, belt: LEATHER,
    details: ['White and collarless with a light undershirt. The round C enclosing UBS is back on the left chest; the logo file is a modern redrawing.', 'Light cap (April 1925). A July 1924 portrait shows light lines on the crown seams.', 'Dark stockings.', '1926-27 are held from 1925 (an assumption). A July 1926 photo is too small to show the mark.'],
    confidence: 'photo', sources: [src('Chicago Tribune, 26 Apr 1924', CM + 'Cub_Catcher_Bangs_Out_Second_Home_Run_of_National_League_Season,_Apr._25,_1924.jpg'), src('Chicago Tribune, 12 Apr 1925', CM + 'Chicago_pitchers_picked_to_open,_Apr._1925.jpg')] },
  { id: 'chn-road-1924', club: 'CHN', kind: 'road', label: 'Road', from: 1924, to: 1927,
    jersey: { base: FG, pin: null, front: 'button', neck: 'plain', sleeve: 'elbow', under: LIGHT, chestUnknown: true },
    cap: { crown: LIGHT, bill: NAVY }, pants: { color: FG, length: 'knee' }, socks: { color: NAVY, stirrup: false, stripes: [FW, FW] }, belt: LEATHER,
    details: ['Gray, with banded stockings, at Ebbets Field in May 1925. The chest mark cannot be read.', 'The cap is held from the 1923 road photos, and 1924, 1926 and 1927 are held from 1925 (assumptions).'],
    confidence: 'photo', sources: [src('New York Daily News, 22 May 1925', CM + 'Bruins_Dazzled,_May_21,_1925.jpg')] },
  { id: 'chn-home-1928', club: 'CHN', kind: 'home', label: 'Home', from: 1928, to: 1929,
    jersey: { base: FW, pin: NAVY, front: 'button', neck: 'plain', sleeve: 'elbow', under: NAVY, chest: { kind: 'logo', logo: 'logos/cubs-1927.png', side: 'left', w: 19, h: 14 } },
    cap: { crown: NAVY, bill: NAVY }, pants: { color: FW, pin: NAVY, length: 'knee' }, socks: { color: NAVY, stirrup: false }, belt: LEATHER,
    details: ['White with dark pinstripes (clear in 1929), collarless.', 'On the left chest, a dark round C enclosing a standing bear cub. It is clear in 1929; in 1928 the emblem inside the C cannot be resolved. The logo file is a modern redrawing, and its red is not confirmed.', 'Dark cap; dark stockings with white sanitaries; no numbers. Worn in the 1929 World Series here too.'],
    confidence: 'photo', sources: [src('1929 team photo (Tribune, 18 Aug)', CM + '1929_Chicago_Cubs_team_photograph_by_Kaufman_%26_Fabry.jpg'), src('Guy Bush, Aug 1929', CM + 'Guy_Bush,_Aug._5,_1929.jpg'), src('Cubs dugout, 1929 World Series (LoC)', LOC + '92508756/')] },
  { id: 'chn-road-1928', club: 'CHN', kind: 'road', label: 'Road', from: 1928, to: 1929,
    jersey: { base: FG, pin: null, front: 'button', neck: 'plain', sleeve: 'elbow', under: NAVY, piping: { color: NAVY, where: ['collar', 'placket'] }, chest: { kind: 'text', text: 'CHICAGO', font: 'serif', shape: 'arch', color: NAVY, side: 'center' }, patches: [{ sleeve: 'left', what: 'a C enclosing a standing bear', logo: 'logos/cubs-1914.png' }] },
    cap: { crown: NAVY, bill: NAVY }, pants: { color: FG, length: 'knee' }, socks: { color: NAVY, stirrup: false, stripes: [FW, FW, FW] }, belt: LEATHER,
    details: ['Gray, collarless, with dark piping round the neck and down the front.', 'CHICAGO in serif capitals with flared serifs, in an arch across the chest.', 'Left sleeve: a C enclosing a standing bear (drawn with the 1914 logo file, which has that shape).', 'Dark cap; dark stockings with about three thin light stripes.'],
    confidence: 'photo', sources: [src('Charlie Root, 1928', CM + 'Charlie_Root_1928.jpg'), src('Former Giants now Cubs, May 1929', CM + 'Former_Giants_Now_on_Chicago_Cubs,_1929.jpg'), src('1929 pennant team panorama (LoC)', LOC + '2007663785/')] },
  { id: 'chn-home-1930a', club: 'CHN', kind: 'home', label: 'Home, April 1930', from: 1930, to: 1930,
    jersey: { base: FW, pin: null, front: 'button', neck: 'plain', sleeve: 'elbow', under: LIGHT, piping: { color: NAVY, where: ['collar', 'placket'] }, chest: { kind: 'logo', logo: 'logos/cubs-1927.png', side: 'left', w: 19, h: 14 } },
    cap: { crown: NAVY, bill: NAVY }, pants: { color: FW, length: 'knee' }, socks: { color: NAVY, stirrup: false }, belt: LEATHER,
    details: ['Collarless, with dark piping round the neck and down the front; the bear in a C on the left chest (23 April 1930).', 'Pinstripes are not visible in the 518-pixel photo.'],
    confidence: 'photo', sources: [src('Joe McCarthy, 23 Apr 1930 (LoC)', LOC + '99472468/'), src('Opening day, 22 Apr 1930 (LoC)', LOC + '89714947/')] },
  { id: 'chn-home-1930', club: 'CHN', kind: 'home', label: 'Home', from: 1930, to: 1932,
    jersey: { base: FW, pin: NAVY, front: 'button', neck: 'plain', sleeve: 'elbow', under: LIGHT, piping: { color: NAVY, where: ['collar', 'placket', 'sleeves'] }, chest: { kind: 'logo', logo: 'logos/cubs-1919.png', side: 'left', w: 20, h: 14 } },
    cap: { crown: NAVY, bill: NAVY, mark: { kind: 'text', text: 'C', font: 'serif', color: NAVY, edge: FW } },
    pants: { color: FW, pin: NAVY, length: 'knee' }, socks: { color: NAVY, stirrup: false }, belt: LEATHER,
    details: ['Seen on 27 September 1930: dark pinstripes, and piping round the neck, down the front and at the sleeve ends. A round C enclosing UBS is on the left chest, drawn with a modern redrawing of the mark.', 'Dark cap with an outlined C; light undershirt; dark stockings.', '1931-32 are held from September 1930 (an assumption). Numbers were on the backs by the 1932 World Series (Wikipedia).'],
    confidence: 'photo', sources: [src('Wilson, Hornsby, Cuyler, 27 Sep 1930 (LoC)', LOC + '2008678863/'), src('Wikipedia: 1932 World Series', 'https://en.wikipedia.org/wiki/1932_World_Series')] },
  { id: 'chn-road-1930', club: 'CHN', kind: 'road', label: 'Road', from: 1930, to: 1936,
    jersey: { base: FG, pin: null, front: 'button', neck: 'plain', sleeve: 'elbow', under: NAVY, piping: { color: NAVY, where: ['collar', 'sleeves'] }, chest: { kind: 'text', text: 'CHICAGO', font: 'serif', shape: 'arch', color: NAVY, edge: FW, side: 'center' } },
    cap: { crown: NAVY, bill: NAVY, mark: { kind: 'text', text: 'C', font: 'serif', color: NAVY, edge: FW } },
    pants: { color: FG, length: 'knee' }, socks: { color: NAVY, stirrup: false, stripes: [FW, FW, FW] }, belt: LEATHER,
    details: ['Gray, collarless, with dark piping at the neck and sleeve ends. CHICAGO is in serif capitals with a thin light outline, arched across the chest (1932).', 'Dark cap with an outlined C.', 'The stocking stripes are held from 1929. 1930 and 1933-36 are held from 1932 (assumptions).'],
    confidence: 'photo', sources: [src('Lon Warneke, 1932', CM + 'Lou_Warneke_1932.jpg'), src('Gabby Hartnett, 1931 (LoC)', LOC + '99472813/')] },
  { id: 'chn-home-1933', club: 'CHN', kind: 'home', label: 'Home', from: 1933, to: 1936,
    jersey: { base: FW, pin: NAVY, front: 'button', neck: 'plain', sleeve: 'elbow', under: LIGHT, chest: { kind: 'logo', logo: 'logos/cubs-1927.png', side: 'left', w: 21, h: 16 } },
    cap: { crown: FW, bill: FW, seams: NAVY }, pants: { color: FW, pin: NAVY, length: 'knee' }, socks: { color: NAVY, stirrup: false }, belt: LEATHER,
    details: ['White with dark pinstripes and a large C enclosing a standing bear on the left chest (1933).', 'The 1933 photo shows a light cap with dark piping on the seams; it may be a spring-training cap.', '1934-36 are held from 1933 (an assumption): no photo has been found, and the 1935 World Series is not yet covered.'],
    confidence: 'photo', sources: [src('Babe Herman, 1933', CM + 'Babe_Herman_1933.jpg')] },
];



// From 1937 the club's blue is royal blue with red; knit and polyester whites are cooler than flannel.
const BLUE = '#0e3386', RED = '#cc3433', WHITE = '#f6f6f2', GRAY = '#a9abad', POWDER = '#a9c9e6';
const WALKING = { kind: 'badge' as const, color: '#f6f6f2', edge: RED };
const CAP = (bill = BLUE): Kit['cap'] => ({ crown: BLUE, bill, mark: { kind: 'text', text: 'C', font: 'serif', color: RED, edge: WHITE } });
const D01 = src('Wikipedia: Chicago Cubs, Uniforms', 'https://en.wikipedia.org/wiki/Chicago_Cubs#Uniforms');

/** 1937-1971: research/catalog/uniforms.md, part B. Navy until the mid-1940s (the year of the change to royal blue and red is not known; 1946 is assumed), royal blue and red after. */
const C_NAVY: Kit['cap'] = { crown: NAVY, bill: NAVY, mark: { kind: 'text', text: 'C', font: 'serif', color: NAVY, edge: FW } };
const MID: Kit[] = [
  { id: 'chn-home-1937', club: 'CHN', kind: 'home', label: 'Home', from: 1937, to: 1939,
    jersey: { base: FW, pin: null, front: 'zip', neck: 'plain', sleeve: 'short', under: NAVY, piping: { color: NAVY, where: ['placket', 'collar', 'shoulders'] }, chest: { kind: 'logo', logo: 'logos/cubs-1946.png', side: 'left' } },
    cap: C_NAVY, pants: { color: FW, stripe: [NAVY], length: 'knee' }, socks: { color: NAVY, stirrup: true, cut: 0.3 }, belt: LEATHER,
    details: ['White with a zipper, and a wide dark band of piping down both sides of the zip, round the neck and over the shoulders (1939).', 'On the left chest, a round mark: a dark outer ring round a large C holding UBS. It is drawn with the later logo file of that shape, whose red is not confirmed for these years.', 'Dark cap with an outlined C. Pants and stockings are held from 1941 (assumption).', '1937-38 are held from 1939 (an assumption): only a 1938 head shot survives.'],
    confidence: 'photo', sources: [src('Gabby Hartnett, 1939 card', CM + 'GabbyHartnett.png'), src('Claude Passeau, 1939', CM + 'ClaudePasseauCHI.png'), src('Stan Hack, 1938', CM + 'Stan_Hack_1938.jpeg')] },
  { id: 'chn-road-1937', club: 'CHN', kind: 'road', label: 'Road', from: 1937, to: 1939,
    jersey: { base: FG, pin: null, front: 'button', neck: 'plain', sleeve: 'short', sleeveStripes: [NAVY, FW, NAVY], under: NAVY, piping: { color: NAVY, where: ['placket', 'collar'] }, chest: { kind: 'text', text: 'CHICAGO', font: 'block', color: NAVY, edge: FW, side: 'center' } },
    cap: C_NAVY, pants: { color: FG, stripe: [NAVY], length: 'knee' }, socks: { color: NAVY, stirrup: true, cut: 0.3 }, belt: LEATHER,
    details: ['Gray and buttoned, with piping down the front and round the neck, and a band of stripes at the sleeve ends.', 'CHICAGO straight across in dark outlined block letters; a dark stripe down the pants.', 'The one photo is dated only “between 1932 and 1939”, so these years are weak.'],
    confidence: 'photo', sources: [src('Stan Hack, Cubs road (UCLA, 1932-39)', CM + 'Stan_Hack_of_the_Chicago_Cubs.jpg')] },
  { id: 'chn-home-1940', club: 'CHN', kind: 'home', label: 'Home vest', from: 1940, to: 1942,
    jersey: { base: FW, pin: null, front: 'zip', neck: 'plain', sleeve: 'vest', under: NAVY, underStripes: [FW, FW, FW], piping: { color: NAVY, where: ['placket', 'collar', 'armholes'] }, chest: { kind: 'logo', logo: 'logos/cubs-1946.png', side: 'left' } },
    cap: C_NAVY, pants: { color: FW, stripe: [NAVY], length: 'knee' }, socks: { color: NAVY, stirrup: true, cut: 0.3 }, belt: LEATHER,
    details: ['A sleeveless zip-front vest over a colored undershirt (two Wikipedia articles), with about three light stripes round the cuffs.', 'Dark piping down the front, round the neck and round the arm holes; the round C-UBS mark on the left chest.', 'White pants with one dark side stripe; dark stirrups over white.', 'The undershirt’s color is not recorded; navy is an assumption.'],
    confidence: 'photo', sources: [src('Cubs welcome Kiki Cuyler, Aug 1941', CM + '1941_Chicago_Cubs_welcome_Kiki_Cuyler.jpg'), src('Lou Novikoff, 1941', CM + 'Lou_Novikoff_1941.jpg'), src('Novikoff and Stringer, 1942', CM + 'Lou_Novikoff_and_Lou_Stringer_1942_1942.jpg')] },
  { id: 'chn-road-1940', club: 'CHN', kind: 'road', label: 'Road vest', from: 1940, to: 1942,
    jersey: { base: FG, pin: null, front: 'zip', neck: 'plain', sleeve: 'vest', under: NAVY, underStripes: [FW, FW], piping: { color: NAVY, where: ['collar', 'armholes'] }, chest: { kind: 'text', text: 'CHICAGO', font: 'block', color: NAVY, underline: NAVY, side: 'center' } },
    cap: C_NAVY, pants: { color: FG, stripe: [NAVY], length: 'knee' }, socks: { color: NAVY, stirrup: true, cut: 0.3, stripes: [FW, FW] }, belt: LEATHER,
    details: ['A gray zip-front vest over a dark undershirt with two light cuff stripes.', 'CHICAGO in dark block letters with a line under the word; dark-light-dark piping at the neck.', 'Striped pants; long dark stirrups with light stripes. Cap with an outlined C.'],
    confidence: 'photo', sources: [src('Jimmy Brown and Stan Hack, 15 Aug 1941', CM + 'Jimmy_Brown_and_Stan_Hack_1941.jpg'), src('Stan Hack in the road vest (filed as 1945)', CM + 'Stan_Hack_1945.jpeg')] },
  { id: 'chn-home-1943', club: 'CHN', kind: 'home', label: 'Home', from: 1943, to: 1945,
    jersey: { base: FW, pin: null, front: 'button', neck: 'plain', sleeve: 'short', under: NAVY, chest: { kind: 'logo', logo: 'logos/cubs-1946.png', side: 'left' } },
    cap: C_NAVY, pants: { color: FW, length: 'knee' }, socks: { color: NAVY, stirrup: true, cut: 0.3 }, belt: LEATHER,
    details: ['Plain white with no piping (1945), the round C-UBS mark on the left chest, a dark undershirt.', 'White pants with no stripe; plain dark stirrups; dark belt. Worn in the 1945 World Series; no Series patch is seen.', 'The front is buttoned in a 1951 painting; the 1945 photos do not show it. 1943-44 are held from 1945 (an assumption).'],
    confidence: 'photo', sources: [src('Cavarretta and Holmes, 1945', CM + 'Phil_Cavarretta_and_Tommy_Holmes_1945.jpg'), src('Lowrey, Nicholson and Pafko, 1945', CM + 'Peanuts_Lowrey_Bill_Nicholson_and_Andy_Pafko_1945.jpg'), src('Hack and Grimm, 1945 World Series', CM + 'Stan_Hack_and_Charlie_Grimm_1945_World_Series.jpg')] },
  { id: 'chn-road-1943', club: 'CHN', kind: 'road', label: 'Road', from: 1943, to: 1945,
    jersey: { base: FG, pin: null, front: 'button', neck: 'plain', sleeve: 'short', under: NAVY, chest: { kind: 'text', text: 'CHICAGO', font: 'block', color: NAVY, underline: NAVY, side: 'center' } },
    cap: C_NAVY, pants: { color: FG, stripe: [NAVY], length: 'knee' }, socks: { color: NAVY, stirrup: true, cut: 0.3 }, belt: LEATHER,
    details: ['Gray with sleeves and buttons; CHICAGO straight across in dark block letters with a line under it; a stripe down the pants (27 September 1945).', '1943-44 are held from 1945 (an assumption).'],
    confidence: 'photo', sources: [src('Warneke, Johnson and Lotshaw, 27 Sep 1945', CM + 'Lon_Warneke_and_Don_Johnson_and_Andy_Lotshaw_1945.jpg')] },
  { id: 'chn-home-1946', club: 'CHN', kind: 'home', label: 'Home', from: 1946, to: 1956,
    jersey: { base: FW, pin: null, front: 'button', neck: 'plain', sleeve: 'short', under: BLUE, chest: { kind: 'logo', logo: 'logos/cubs-1946.png', side: 'left' } },
    cap: CAP(), pants: { color: FW, length: 'knee' }, socks: { color: BLUE, stirrup: true, cut: 0.35 }, belt: LEATHER,
    details: ['Plain white, buttoned, no piping (1946, 1951, 1953), with the round mark on the left chest: a blue ring, a white disc, a red C and blue UBS in a 1951 painting.', 'Royal blue cap with a red C outlined in white, seen on 1953 color cards (Wikipedia dates that cap to 1959).', 'The change from navy to royal blue is put at 1946 (an assumption: Wikipedia says “the mid-1940s”). 1954-56 are held from 1953.'],
    confidence: 'photo', sources: [src('Baseball Digest cover, Sep 1946', CM + 'Baseball_Digest_v05n07_(1946-09)_(cape1736)_0000.jpg'), src('1951 Bowman (painting)', CM + 'Dubiel_1951.jpg'), src('Fondy, Sauer, Serena and Jackson, 1953', CM + 'Dee_Fondy_Hank_Sauer_Bill_Serena_and_Randy_Jackson_1953.jpg'), D01] },
  { id: 'chn-road-1946', club: 'CHN', kind: 'road', label: 'Road', from: 1946, to: 1952,
    jersey: { base: FG, pin: null, front: 'button', neck: 'plain', sleeve: 'short', under: BLUE, chest: { kind: 'text', text: 'CHICAGO', font: 'block', shape: 'arch', color: BLUE, underline: BLUE, side: 'center' } },
    cap: CAP(), pants: { color: FG, stripe: [BLUE], length: 'knee' }, socks: { color: BLUE, stirrup: true, cut: 0.35 }, belt: LEATHER,
    details: ['Gray and buttoned; CHICAGO in dark block letters, arched over a curved line (March 1948).', 'Colors are assumed from the change to royal blue; 1946-47 and 1949-52 are held from 1948 (assumptions).'],
    confidence: 'photo', sources: [src('Charlie Grimm, 7 Mar 1948', CM + 'Charlie_Grimm_1948.jpg')] },
  { id: 'chn-road-1953', club: 'CHN', kind: 'road', label: 'Road', from: 1953, to: 1956,
    jersey: { base: FG, pin: null, front: 'zip', neck: 'plain', sleeve: 'short', under: BLUE, chest: { kind: 'text', text: 'CHICAGO', font: 'block', shape: 'arch', color: BLUE, underline: RED, side: 'center' } },
    cap: CAP(), pants: { color: FG, length: 'knee' }, socks: { color: BLUE, stirrup: true, cut: 0.35 }, belt: LEATHER,
    details: ['Gray with a zipper; CHICAGO in blue block letters, slightly arched, over a thin red curved line (1953 color photo cards). In 1954 the blue letters have a red outline too.', 'Royal blue cap with a red C outlined in white; blue undershirt.', 'Pants and stockings are not seen; 1955-56 are held (an assumption).'],
    confidence: 'photo', sources: [src('Harry Chiti, 1953 Bowman Color', CM + 'Harry_Chiti.jpg'), src('Bob Rush, 1953 Bowman', CM + 'BobRush1953bowman.jpg'), src('Johnny Klippstein, 1954 Bowman', CM + 'Johnny_Klippstein_1954.jpg')] },
  { id: 'chn-home-1957', club: 'CHN', kind: 'home', label: 'Home', from: 1957, to: 1961,
    jersey: { base: WHITE, pin: BLUE, front: 'button', neck: 'v', sleeve: 'short', under: BLUE, chest: { kind: 'logo', logo: 'logos/cubs-1957.png', side: 'left' } },
    cap: CAP(), pants: { color: WHITE, pin: BLUE, length: 'knee' }, socks: { color: BLUE, stirrup: true, cut: 0.4 }, belt: '#1d1d1f',
    details: ['Pinstripes from 1957, the first version of today’s home uniform (Wikipedia), with the bullseye logo on the left chest and blue back numbers.', 'Buttoned, with a V neck and no piping (c.1960-61). Wikipedia says the Cubs wore zippers until the 1972 pullovers, but every 1960s photo where the front shows has buttons.', '1957-59 rest on Wikipedia alone: the first dated photo is from about 1960.'],
    confidence: 'photo', sources: [src('Al Heist, c.1960-61', CM + 'Al_Heist.JPG'), D01] },
  { id: 'chn-home-1962', club: 'CHN', kind: 'home', label: 'Home', from: 1962, to: 1966,
    jersey: { base: WHITE, pin: BLUE, front: 'button', neck: 'v', sleeve: 'short', under: BLUE, chest: { kind: 'logo', logo: 'logos/cubs-1957.png', side: 'left' }, patches: [{ sleeve: 'right', what: 'a blue cub head', color: BLUE, edge: '#c9a45c' }] },
    cap: CAP(), pants: { color: WHITE, pin: BLUE, length: 'knee' }, socks: { color: BLUE, stirrup: true, cut: 0.4 }, belt: '#1d1d1f',
    details: ['A cub-head sleeve patch from 1962 (Wikipedia). Photos of 1963 (road) and 1966 (home) show it on the right sleeve; by 1967 it is on the left.'],
    confidence: 'photo', sources: [src('John Boccabella, 1966', CM + 'John_Boccabella.jpg'), D01] },
  { id: 'chn-home-1967', club: 'CHN', kind: 'home', label: 'Home', from: 1967, to: 1971,
    jersey: { base: WHITE, pin: BLUE, front: 'button', neck: 'v', sleeve: 'short', under: BLUE, chest: { kind: 'logo', logo: 'logos/cubs-1957.png', side: 'left' }, patches: [{ sleeve: 'left', what: 'a blue cub head with white features', color: BLUE, edge: '#c9a45c' }] },
    cap: CAP(), pants: { color: WHITE, pin: BLUE, length: 'knee' }, socks: { color: BLUE, stirrup: true, cut: 0.45 }, belt: '#1d1d1f',
    details: ['Blue pinstripes, buttoned; on the left chest a white disc in a thin blue ring with a red C and red UBS (1969 color).', 'Left sleeve: a royal blue cub head with white features and no circle (1967 and 1969 color).', 'Blue back numbers; royal blue undershirt and low-cut stirrups over white; black belt. 1970-71 are held from 1969 (an assumption).'],
    confidence: 'photo', sources: [src('Ernie Banks color disc, 1967', CM + '1967_Ernie_Banks_Pros_Pizza_Color_Disc.jpg'), src('Phil Regan, 1969', CM + 'Phil_Regan_1969.jpg'), src('Ernie Banks, 1969', CM + 'Ernie_Banks_1969.jpg')] },
  { id: 'chn-road-1957', club: 'CHN', kind: 'road', label: 'Road', from: 1957, to: 1957,
    jersey: { base: FG, pin: null, front: 'button', neck: 'plain', sleeve: 'short', under: BLUE, chest: { kind: 'text', text: 'CHICAGO CUBS', font: 'block', color: RED, side: 'center', w: 46, h: 11 } },
    cap: CAP(), pants: { color: FG, length: 'knee' }, socks: { color: BLUE, stirrup: true, cut: 0.4 }, belt: '#1d1d1f',
    details: ['For its first season the new road set had the full team name in red letters (Wikipedia). No photo has been found; the rest is held from 1958 (assumption).'],
    confidence: 'document', sources: [D01] },
  { id: 'chn-road-1958', club: 'CHN', kind: 'road', label: 'Road', from: 1958, to: 1961,
    jersey: { base: FG, pin: null, front: 'button', neck: 'v', neckTrim: [BLUE, WHITE, BLUE], sleeve: 'short', sleeveStripes: [BLUE, WHITE, BLUE], under: BLUE, chest: { kind: 'text', text: 'CHICAGO', font: 'block', color: BLUE, edge: RED, side: 'center' } },
    cap: CAP(), pants: { color: FG, stripe: [BLUE], length: 'knee' }, socks: { color: BLUE, stirrup: true, cut: 0.45 }, belt: '#1d1d1f',
    details: ['Gray and buttoned, with dark-light-dark piping at the neck and sleeve ends; CHICAGO in blue with red trim (Wikipedia; photos show dark letters with a thin lighter outline).', 'The piping colors are an assumption. 1958-59 are held from about 1960 (assumption).'],
    confidence: 'photo', sources: [src('Ron Santo, c.1960-62', CM + 'Ron_Santo_1961.JPG'), src('Baseball Digest cover, May 1961', CM + 'May_1961_Baseball_Digest_cover.jpg'), D01] },
  { id: 'chn-road-1962', club: 'CHN', kind: 'road', label: 'Road', from: 1962, to: 1968,
    jersey: { base: FG, pin: null, front: 'button', neck: 'v', neckTrim: [BLUE, WHITE, BLUE], sleeve: 'short', sleeveStripes: [BLUE, WHITE, BLUE], under: BLUE, chest: { kind: 'text', text: 'CHICAGO', font: 'block', color: BLUE, edge: RED, side: 'center' }, patches: [{ sleeve: 'right', what: 'a blue cub head', color: BLUE, edge: '#c9a45c' }] },
    cap: CAP(), pants: { color: FG, stripe: [BLUE], length: 'knee' }, socks: { color: BLUE, stirrup: true, cut: 0.45 }, belt: '#1d1d1f',
    details: ['As before, with the cub-head patch from 1962: on the right sleeve about 1963. The 1962 All-Star photo shows an unclear patch on the left sleeve.', 'A stripe down the pants; dark stirrups cut low over white (1962, 1966). 1967-68 are held (an assumption).'],
    confidence: 'photo', sources: [src('JFK at the 1962 All-Star Game', CM + 'President_John_F._Kennedy_Attends_the_1962_All_Star_Baseball_Game_at_DC_Stadium_-_DPLA_-_81a2a24c95d6c0edf16760e52ffcb0be.jpg'), src('Dick Ellsworth, c.1963', CM + 'Dick_Ellsworth.jpg'), D01] },
  { id: 'chn-road-1969', club: 'CHN', kind: 'road', label: 'Road', from: 1969, to: 1971,
    jersey: { base: FG, pin: null, front: 'button', neck: 'v', neckTrim: [BLUE, WHITE, BLUE], sleeve: 'short', sleeveStripes: [BLUE, WHITE, BLUE], under: BLUE, chest: { kind: 'text', text: 'CHICAGO', font: 'block', color: BLUE, side: 'center' }, number: { color: BLUE, side: 'left' }, patches: [{ sleeve: 'left', what: 'a blue cub head', color: BLUE, edge: '#c9a45c' }] },
    cap: CAP(), pants: { color: FG, stripe: [BLUE], length: 'knee' }, socks: { color: BLUE, stirrup: true, cut: 0.5 }, belt: '#1d1d1f',
    details: ['“By 1969, the red trim was removed, and chest numbers were added” (Wikipedia). Its account of 1972-73 implies the numbers sat on the left.', 'No photo has been found; the rest is held from the 1960s (assumption).'],
    confidence: 'document', sources: [D01] },
];

/** 1972-2025: research/catalog/uniforms.md, part C. */
const MODERN: Kit[] = [
  { id: 'chn-home-1972', club: 'CHN', kind: 'home', label: 'Home', from: 1972, to: 1978,
    jersey: { base: WHITE, pin: BLUE, front: 'pullover', neck: 'v', neckTrim: [BLUE, BLUE], sleeve: 'short', sleeveStripes: [BLUE, BLUE], under: BLUE, chest: { kind: 'logo', logo: 'logos/cubs-1957.png', side: 'left' }, patches: [{ sleeve: 'left', what: 'cub head', color: '#c9a45c', edge: BLUE }] },
    cap: CAP(), pants: { color: WHITE, pin: BLUE, length: 'calf' }, socks: { color: BLUE, stirrup: true, cut: 0.55 }, belt: BLUE, beltless: true,
    details: ['A double-knit pinstriped pullover with a blue knit band round the V neck and solid blue cuff bands (Wikipedia’s “sleeve stripes”).', 'The bullseye logo on the left chest; a cub-head patch on the left sleeve, tan or gold in 1973.', 'Back numbers in plain blue, with no names. Pinstriped pants with a beltless blue waistband; blue stirrups.', 'Photographed in 1973. 1972 is dated by Wikipedia’s road text, and 1974-78 are held from 1973 (assumptions).'],
    confidence: 'photo', sources: [src('Bill Bonham’s 1973 home jersey', CM + 'CHI1973H33BONHAM.jpg'), src('Billy Williams, 1973', CM + 'Billy_Williams_1973.jpg'), src('Wrigley Field, July 1973 (NARA)', CM + 'A_CHICAGO_CUBS_BATTER_AWAITS_A_PITCH_FROM_A_VISITING_OAKLAND_A%27S_PLAYER_IN_A_GAME_AT_WRIGLEY_FIELD._THE_FACILITY_ALSO..._-_NARA_-_556303.jpg'), D01] },
  { id: 'chn-home-1979', club: 'CHN', kind: 'home', label: 'Home', from: 1979, to: 1989,
    jersey: { base: WHITE, pin: BLUE, front: 'pullover', neck: 'v', neckTrim: [BLUE, BLUE], sleeve: 'short', sleeveStripes: [BLUE, BLUE], under: BLUE, chest: { kind: 'logo', logo: 'logos/cubs-1979.svg', side: 'left' }, patches: [{ sleeve: 'left', what: '“angry” cub head in a red circle', color: '#f6f6f2', edge: RED }] },
    cap: CAP(), pants: { color: WHITE, pin: BLUE, length: 'calf' }, socks: { color: BLUE, stirrup: true, cut: 0.7 }, belt: BLUE, beltless: true,
    details: ['The same pullover, with the bolder bullseye logo of 1979.', 'Left sleeve: the “angry” cub head in a red circle, from 1979 (Wikipedia).', 'Blue back numbers with no red outline and no names (photographed in 1981, 1987 and April 1989).', 'Beltless blue waistband; blue stirrups.'],
    confidence: 'photo', sources: [src('Bill Buckner, 11 Jun 1981', CM + 'Bill_Buckner_810611.JPG'), src('Andre Dawson, Aug 1988', CM + 'Andre_Dawson_(August_1988).jpg'), src('Dawson and Ramos, 8 Apr 1989', CM + 'Andre_Dawson_and_Domingo_Ramos_1989.jpg'), D01] },
  { id: 'chn-home-1990', club: 'CHN', kind: 'home', label: 'Home', from: 1990, to: 1993,
    jersey: { base: WHITE, pin: BLUE, front: 'button', neck: 'plain', sleeve: 'short', under: BLUE, chest: { kind: 'logo', logo: 'logos/cubs-1979.svg', side: 'left' }, patches: [{ sleeve: 'left', what: '“angry” cub head in a red circle', color: '#f6f6f2', edge: RED }] },
    cap: CAP(), pants: { color: WHITE, pin: BLUE, length: 'calf' }, socks: { color: BLUE, stirrup: true, cut: 0.7 }, belt: BLUE,
    details: ['Buttoned pinstripes. The pullover was still worn in April 1989 and the buttoned shirt by July 1996, so starting it in 1990, with the new road set, is an assumption.', 'Names on the back from 1993, the first season with names at home (two Wikipedia sources).', 'The angry-cub patch is held until the 1994 change (assumption).'],
    confidence: 'assumption', sources: [src('Wikipedia: 1993 Chicago Cubs season', 'https://en.wikipedia.org/wiki/1993_Chicago_Cubs_season'), D01] },
  { id: 'chn-home-1994', club: 'CHN', kind: 'home', label: 'Home', from: 1994, to: 1996,
    jersey: { base: WHITE, pin: BLUE, front: 'button', neck: 'plain', sleeve: 'short', under: BLUE, chest: { kind: 'logo', logo: 'logos/cubs-1979.svg', side: 'left' }, patches: [{ sleeve: 'left', what: 'the “cuter” cub head', color: '#f6f6f2', edge: BLUE }] },
    cap: CAP(), pants: { color: WHITE, pin: BLUE, length: 'full' }, socks: { color: BLUE, stirrup: false }, belt: BLUE,
    details: ['Buttoned pinstripes with no cuff trim (the blue at the sleeve is the undershirt); name on the back.', 'Left sleeve: a “cuter” cub head from 1994 (Wikipedia; not yet seen in a photo).', 'Long pants and a dark belt (July 1996).'],
    confidence: 'photo', sources: [src('Ryne Sandberg, 4 Jul 1996', CM + 'Ryne_Sandberg_1996.jpg'), D01] },
  { id: 'chn-home-1997', club: 'CHN', kind: 'home', label: 'Home', from: 1997, to: 2023,
    jersey: { base: WHITE, pin: BLUE, front: 'button', neck: 'plain', sleeve: 'short', under: BLUE, chest: { kind: 'logo', logo: 'logos/cubs-1979.svg', side: 'left' }, patches: [{ sleeve: 'left', what: 'the walking cub in a red circle', ...WALKING }] },
    cap: CAP(), pants: { color: WHITE, pin: BLUE, length: 'full' }, socks: { color: BLUE, stirrup: false }, belt: BLUE,
    details: ['Buttoned pinstripes, the bullseye logo on the left chest, no front number.', 'Left sleeve: the walking cub in a red circle, from 1997.', 'Back: name (arched) and number in blue outlined in red.', 'Blue belt; long pants or high blue socks.'],
    confidence: 'photo', sources: [src('Kerry Wood, 4 May 2003', CM + 'Kerry_Wood_(51009206448).jpg'), src('Kris Bryant, 27 Apr 2015', CM + 'Kris_Bryant_on_April_27,_2015.jpg'), src('Sammy Sosa’s 1998-99 jersey', CM + 'Sosa_cubs_jersey.jpg'), D01] },
  { id: 'chn-home-2024', club: 'CHN', kind: 'home', label: 'Home', from: 2024, to: LAST,
    jersey: { base: WHITE, pin: BLUE, front: 'button', neck: 'plain', sleeve: 'short', under: BLUE, chest: { kind: 'logo', logo: 'logos/cubs-1979.svg', side: 'left' }, patches: [{ sleeve: 'left', what: 'the walking cub', ...WALKING }, { sleeve: 'right', what: 'the Motorola sponsor patch', color: '#2b2d33', edge: '#2b2d33' }] },
    cap: CAP(), pants: { color: WHITE, pin: BLUE, length: 'calf' }, socks: { color: BLUE, stirrup: false }, belt: '#1d1d1f',
    details: ['As before, made by Nike (swoosh on the right chest).', 'From 2024 a Motorola sponsor patch is on one sleeve and the walking cub on the other; the player’s handedness decides which. The sponsor patch is drawn as a plain dark disc.', 'Blue knee socks or long pants (September 2025).'],
    confidence: 'photo', sources: [src('Dansby Swanson, 7 Sep 2025', CM + 'Dansby_Swanson_Cubs.jpg'), src('Seiya Suzuki, 7 Sep 2025', CM + 'Seiya_Suzuki_at_bat.jpg'), D01] },

  { id: 'chn-road-1972', club: 'CHN', kind: 'road', label: 'Road', from: 1972, to: 1972,
    jersey: { base: GRAY, pin: null, front: 'pullover', neck: 'v', neckTrim: [BLUE, BLUE], sleeve: 'short', sleeveStripes: [BLUE, BLUE], under: BLUE, chest: { kind: 'text', text: 'CHICAGO', font: 'block', color: BLUE, side: 'center', y: 52 }, number: { color: BLUE, side: 'center', y: 70 }, patches: [{ sleeve: 'left', what: 'cub head', color: '#c9a45c', edge: BLUE }] },
    cap: CAP(), pants: { color: GRAY, length: 'calf' }, socks: { color: BLUE, stirrup: true, cut: 0.55 }, belt: BLUE, beltless: true,
    details: ['A gray pullover with CHICAGO in blue and, for this one season, the chest number in the middle (Wikipedia).', 'The letter shapes, the trim and the pants are drawn from the 1973-75 set (assumption).'],
    confidence: 'document', sources: [D01] },
  { id: 'chn-road-1973', club: 'CHN', kind: 'road', label: 'Road', from: 1973, to: 1975,
    jersey: { base: GRAY, pin: null, front: 'pullover', neck: 'v', neckTrim: [BLUE, BLUE], sleeve: 'short', sleeveStripes: [BLUE, BLUE], under: BLUE, chest: { kind: 'text', text: 'CHICAGO', font: 'block', color: BLUE, side: 'center' }, number: { color: BLUE, side: 'left' }, patches: [{ sleeve: 'left', what: 'cub head', color: '#c9a45c', edge: BLUE }] },
    cap: CAP(), pants: { color: GRAY, length: 'calf' }, socks: { color: BLUE, stirrup: true, cut: 0.55 }, belt: BLUE, beltless: true,
    details: ['A gray pullover with a blue V-neck band and CHICAGO in blue block capitals; the chest number back on the left (Wikipedia).', 'Cub-head patch on the left sleeve.', 'The style is seen in portraits from 1974-77, which are too small to tell gray from the later powder blue. The pants are an assumption.'],
    confidence: 'photo', sources: [src('Bill Madlock, Cubs portrait (1974-76)', CM + 'Bill_Madlock_-_Chicago_Cubs.jpg'), D01] },
  { id: 'chn-road-1976', club: 'CHN', kind: 'road', label: 'Road', from: 1976, to: 1977,
    jersey: { base: POWDER, pin: null, front: 'pullover', neck: 'v', neckTrim: [BLUE, BLUE], sleeve: 'short', sleeveStripes: [BLUE, BLUE], under: BLUE, chest: { kind: 'text', text: 'CHICAGO', font: 'block', shape: 'arch', color: BLUE, side: 'center' }, number: { color: BLUE, side: 'left' }, patches: [{ sleeve: 'left', what: 'cub head', color: '#c9a45c', edge: BLUE }] },
    cap: CAP(), pants: { color: POWDER, length: 'calf' }, socks: { color: BLUE, stirrup: true, cut: 0.6 }, belt: BLUE, beltless: true,
    details: ['Powder blue from 1976 (Wikipedia; the color is from text only).', 'A black-and-white photo at Dodger Stadium, 17 July 1976, shows the cut: a V-neck pullover, CHICAGO in dark block capitals in a shallow arch, the number below on the left, no pinstripes, a wide beltless waistband and dark stirrups.', 'The colors of the letters and trim are assumptions.'],
    confidence: 'photo', sources: [src('Rick Rhoden pitching, 17 Jul 1976 (LA Times)', CM + 'Rick_Rhoden_pitching.jpg'), D01] },
  { id: 'chn-road-1978', club: 'CHN', kind: 'road', label: 'Road', from: 1978, to: 1981,
    jersey: { base: POWDER, pin: BLUE, front: 'pullover', neck: 'v', neckTrim: [BLUE, BLUE], sleeve: 'short', sleeveStripes: [BLUE, BLUE], under: BLUE, chest: { kind: 'text', text: 'CHICAGO', font: 'block', shape: 'arch', color: BLUE, side: 'center' }, number: { color: BLUE, side: 'left' }, patches: [{ sleeve: 'left', what: 'cub head (the angry cub from 1979, assumed)', color: '#f6f6f2', edge: RED }] },
    cap: CAP(), pants: { color: POWDER, pin: BLUE, length: 'calf' }, socks: { color: BLUE, stirrup: true, cut: 0.7 }, belt: BLUE, beltless: true,
    details: ['Powder blue with pinstripes from 1978, and players’ names on the back from 1979, as the National League required (Wikipedia).', 'The club later sold a “1979-81 replica away jersey” and wore “1978 road” and “1981 road” throwbacks (media guides), so one design ran 1979-81.', 'No photo has been found: the letters, trim and patch are held from 1976-77 (assumption).'],
    confidence: 'document', sources: [D01, src('Wikipedia: Major League Baseball uniforms', 'https://en.wikipedia.org/wiki/Major_League_Baseball_uniforms')] },
  { id: 'chn-road-1982', club: 'CHN', kind: 'road', label: 'Road', from: 1982, to: 1989,
    jersey: { base: BLUE, pin: null, front: 'pullover', neck: 'v', neckTrim: [RED, WHITE, RED], sleeve: 'short', sleeveStripes: [RED, WHITE], under: BLUE, chest: { kind: 'logo', logo: 'logos/cubs-1979.svg', side: 'left' }, patches: [{ sleeve: 'left', what: '“angry” cub head in a red circle', color: '#f6f6f2', edge: RED }] },
    cap: CAP(), pants: { color: WHITE, length: 'calf' }, socks: { color: BLUE, stirrup: true, cut: 0.7 }, belt: BLUE, beltless: true,
    details: ['A royal blue pullover worn on the road, with red-white-red trim at the neck and red and white striped cuffs (a restored 1988 jersey).', 'The bullseye logo on the front (Wikipedia; the front was not seen in a photo).', 'Back: name arched and number, red outlined in white.', 'Pants: Wikipedia says plain white; no game photo has been found to confirm it.'],
    confidence: 'document', sources: [src('Restored 1988 road jersey, back view', CM + 'CHI1988R47LANDRUM.jpg'), D01] },
  { id: 'chn-road-1990', club: 'CHN', kind: 'road', label: 'Road', from: 1990, to: 1990,
    jersey: { base: GRAY, pin: null, front: 'button', neck: 'plain', sleeve: 'short', under: BLUE, chest: { kind: 'text', text: 'CHICAGO', font: 'serif', color: BLUE, edge: WHITE, side: 'center' }, number: { color: RED, edge: WHITE, side: 'left', font: 'serif' }, patches: [{ sleeve: 'left', what: 'the bullseye logo', logo: 'logos/cubs-1979.svg' }, { sleeve: 'right', what: 'the 1990 All-Star Game patch (Wrigley Field)', color: '#f6f6f2', edge: BLUE }] },
    cap: CAP(), pants: { color: GRAY, stripe: [BLUE, WHITE, BLUE], length: 'calf' }, socks: { color: BLUE, stirrup: true, cut: 0.7 }, belt: BLUE,
    details: ['Gray and buttoned, with no piping. CHICAGO runs straight across in blue serif capitals outlined in white; the red front number, outlined in white, is on the left.', 'Back: name arched and number in blue outlined in white.', 'Left sleeve: the bullseye logo. Right sleeve: the 1990 All-Star Game patch.', 'Gray pants with a blue and white side stripe and a blue belt (game photo, Atlanta, 26 August 1990).'],
    confidence: 'photo', sources: [src('Restored 1990 road jersey', CM + 'CHI1990R45.jpg'), src('AJC photo, Atlanta, 26 Aug 1990 (GSU)', 'https://digitalcollections.library.gsu.edu/digital/collection/ajc/id/9424')] },
  { id: 'chn-road-1991', club: 'CHN', kind: 'road', label: 'Road', from: 1991, to: 1993,
    jersey: { base: GRAY, pin: null, front: 'button', neck: 'plain', sleeve: 'short', under: BLUE, chest: { kind: 'text', text: 'CHICAGO', font: 'serif', color: BLUE, edge: WHITE, side: 'center' }, number: { color: RED, edge: WHITE, side: 'left', font: 'serif' }, patches: [{ sleeve: 'left', what: 'the bullseye logo', logo: 'logos/cubs-1979.svg' }, { sleeve: 'right', what: 'the angry cub (assumed)', color: '#f6f6f2', edge: RED }] },
    cap: CAP(), pants: { color: GRAY, stripe: [BLUE, WHITE, BLUE], length: 'calf' }, socks: { color: BLUE, stirrup: true, cut: 0.7 }, belt: BLUE,
    details: ['As 1990 without the All-Star patch. Wikipedia says the lettering later grew taller and the back numbers turned red; when is not known.', 'August 1991 photos show gray top and pants; the rest is held from 1990 (assumption).'],
    confidence: 'assumption', sources: [src('Andre Dawson at Philadelphia, Aug 1991', CM + 'Andre_Dawson001_(21645927562).jpg'), D01] },
  { id: 'chn-road-1994', club: 'CHN', kind: 'road', label: 'Road', from: 1994, to: 1996,
    jersey: { base: GRAY, pin: null, front: 'button', neck: 'plain', sleeve: 'short', under: BLUE, chest: { kind: 'text', text: 'Cubs', font: 'script', shape: 'diagonal', color: BLUE, edge: WHITE, side: 'center', h: 18 }, patches: [{ sleeve: 'left', what: 'the “cuter” cub head', color: '#f6f6f2', edge: BLUE }] },
    cap: CAP(RED), pants: { color: GRAY, length: 'full' }, socks: { color: BLUE, stirrup: false }, belt: BLUE,
    details: ['Gray with a script “Cubs” written diagonally (Wikipedia). Its colors and the years are not given; blue outlined in white and 1994-96 are assumptions.', 'From 1994 the road cap had a red brim.', 'No photo has been found.'],
    confidence: 'document', sources: [D01] },
  { id: 'chn-road-1997', club: 'CHN', kind: 'road', label: 'Road', from: 1997, to: 2008,
    jersey: { base: GRAY, pin: null, front: 'button', neck: 'plain', sleeve: 'short', under: BLUE, chest: { kind: 'text', text: 'CHICAGO', font: 'block', shape: 'arch', color: BLUE, edge: WHITE, side: 'center' }, number: { color: RED, edge: WHITE, side: 'left' }, patches: [{ sleeve: 'left', what: 'the walking cub', ...WALKING }] },
    cap: CAP(RED), pants: { color: GRAY, length: 'full' }, socks: { color: BLUE, stirrup: false }, belt: BLUE,
    details: ['Gray and buttoned; CHICAGO in a radial arch in blue outlined in white; the red front number, outlined in white, on the left.', 'Back: name in blue and number in red, both outlined in white. Walking cub on the left sleeve.', 'Blue cap with a red brim, and a red-brimmed helmet (photos 2004-08). Plain gray pants.'],
    confidence: 'photo', sources: [src('Cubs at Pittsburgh, 29 May 2004', CM + 'Cubs_@_Pirates_2004.jpg'), src('Mark Prior, 21 Jul 2006', CM + 'Mark_Prior_2006_(Cropped).jpg'), src('Ryan Theriot, 26 Apr 2008', CM + 'The-Riot.jpg'), D01] },
  { id: 'chn-road-2009', club: 'CHN', kind: 'road', label: 'Road', from: 2009, to: LAST,
    jersey: { base: GRAY, pin: null, front: 'button', neck: 'plain', sleeve: 'short', under: BLUE, chest: { kind: 'text', text: 'CHICAGO', font: 'block', shape: 'arch', color: BLUE, edge: WHITE, side: 'center' }, number: { color: RED, edge: WHITE, side: 'left' }, patches: [{ sleeve: 'left', what: 'the walking cub', ...WALKING }] },
    cap: CAP(), pants: { color: GRAY, length: 'full' }, socks: { color: BLUE, stirrup: false }, belt: BLUE,
    details: ['The same gray set; from 2009 the all-blue home cap is worn on the road too (Wikipedia, 2009 season).', 'From 2014 a small bullseye logo sits on the front of the pants at the left hip. Nike from about 2020 (swoosh on the right chest, seen 2023).', 'From 2024 a Motorola sponsor patch is on one sleeve and the walking cub on the other, by handedness.'],
    confidence: 'photo', sources: [src('Cody Bellinger, London, 25 Jun 2023', CM + 'Cody_Bellinger_(7883003)_(cropped).jpg'), src('Matthew Boyd, 4 Jun 2025', CM + 'Matthew_Boyd_(250604-M-ML869-1232)_(cropped).jpg'), src('Wikipedia: 2009 MLB season', 'https://en.wikipedia.org/wiki/2009_Major_League_Baseball_season')] },

  { id: 'chn-alt-1994', club: 'CHN', kind: 'alt', label: 'Blue alternate', from: 1994, to: 1996,
    jersey: { base: BLUE, pin: null, front: 'button', neck: 'plain', sleeve: 'short', under: BLUE, chest: { kind: 'text', text: 'Cubs', font: 'script', shape: 'diagonal', color: RED, edge: WHITE, side: 'center', h: 18 }, patches: [{ sleeve: 'left', what: 'the “cuter” cub head', color: '#f6f6f2', edge: BLUE }] },
    cap: CAP(RED), pants: { color: GRAY, length: 'full' }, socks: { color: BLUE, stirrup: false }, belt: BLUE,
    details: ['A blue top with a red script “Cubs” and no chest number (Wikipedia). Whether it buttoned, the outline color and the pants are not given; buttons, white and gray are assumptions.', 'Worn again as the “1994 alternate” throwback on 24 August 2014.'],
    confidence: 'document', sources: [D01] },
  { id: 'chn-alt-1997', club: 'CHN', kind: 'alt', label: 'Blue alternate', from: 1997, to: 2008,
    jersey: { base: BLUE, pin: null, front: 'button', neck: 'plain', sleeve: 'short', under: BLUE, chest: { ...WALKING, side: 'left' }, patches: [{ sleeve: 'right', what: 'the National League logo', color: '#f6f6f2', edge: '#8a8d93' }] },
    cap: CAP(RED), pants: { color: GRAY, length: 'full' }, socks: { color: BLUE, stirrup: false }, belt: BLUE,
    details: ['Royal blue and buttoned, with the walking cub on the left chest (drawn as a disc: there is no free file of that logo) and no front number.', 'Back: name and number in red outlined in white. National League logo on the right sleeve.', 'Mostly worn on the road with gray pants and the red-brimmed cap; a home version without names was also worn (Wikipedia; years unknown).'],
    confidence: 'photo', sources: [src('Carlos Zambrano, 4 Aug 2004', CM + 'Carloszambrano1.jpg'), src('Derrek Lee, 19 Apr 2006', CM + 'Derrek_Lee.jpg'), D01] },
  { id: 'chn-alt-2009', club: 'CHN', kind: 'alt', label: 'Blue alternate', from: 2009, to: LAST,
    jersey: { base: BLUE, pin: null, front: 'button', neck: 'plain', sleeve: 'short', under: BLUE, chest: { ...WALKING, side: 'left' }, patches: [{ sleeve: 'right', what: 'the National League logo (to 2022)', color: '#f6f6f2', edge: '#8a8d93' }] },
    cap: CAP(), pants: { color: GRAY, length: 'full' }, socks: { color: BLUE, stirrup: false }, belt: BLUE,
    details: ['The same blue top with the all-blue cap from 2009. Worn in Game 7 of the 2016 World Series, with a “WORLD SERIES” sleeve patch and gray pants.', 'The National League logo left the right sleeve in 2023 (Wikipedia). Worn at home with pinstriped pants in 2009.'],
    confidence: 'photo', sources: [src('Aaron Miles, 6 May 2009', CM + 'Aaron_Miles_Cubs_2009.JPG'), src('Anthony Rizzo, World Series Game 7, 2 Nov 2016', CM + 'Cubs_first_baseman_Anthony_Rizzo_prepares_to_swing_at_a_pitch_during_World_Series_Game_7._(30707237396).jpg'), src('Javier Báez, 15 Jul 2017', CM + 'Javier_B%C3%A1ez_(35908854566).jpg'), D01] },
  { id: 'chn-alt-2014', club: 'CHN', kind: 'alt', label: 'Gray “Cubs” alternate', from: 2014, to: 2015,
    jersey: { base: GRAY, pin: null, front: 'button', neck: 'plain', sleeve: 'short', under: BLUE, piping: { color: BLUE, where: ['placket', 'collar', 'sleeves'] }, chest: { kind: 'text', text: 'CUBS', font: 'block', color: BLUE, side: 'center' }, number: { color: RED, side: 'left' }, patches: [{ sleeve: 'left', what: 'the walking cub', ...WALKING }] },
    cap: CAP(), pants: { color: GRAY, length: 'full' }, socks: { color: BLUE, stirrup: false }, belt: BLUE,
    details: ['A second gray road jersey with block CUBS lettering, blue piping and red block numbers, worn interchangeably with the CHICAGO set (Wikipedia). The letter colors are assumptions; no photo has been found.', 'In the third game of 2014 Junior Lake played an inning in a CHICAGO jersey while his team-mates wore CUBS.'],
    confidence: 'document', sources: [D01, src('Wikipedia: Major League Baseball uniforms', 'https://en.wikipedia.org/wiki/Major_League_Baseball_uniforms')] },
  { id: 'chn-alt-2025', club: 'CHN', kind: 'alt', label: 'Powder blue “Chicago Blues”', from: 2025, to: LAST,
    jersey: { base: POWDER, pin: null, front: 'button', neck: 'plain', sleeve: 'short', under: BLUE, chestUnknown: 'right', number: { color: RED, edge: WHITE, side: 'left' }, patches: [{ sleeve: 'left', what: 'a guitar pick with the city’s name', color: '#f6f6f2', edge: BLUE }] },
    cap: { crown: BLUE, bill: BLUE, panel: WHITE }, pants: { color: WHITE, length: 'full' }, socks: { color: BLUE, stirrup: false }, belt: BLUE,
    details: ['A powder blue home alternate inspired by Chicago blues, worn mostly at Friday day games in summer with plain white pants.', 'A stylized Cubs logo after the early-1900s marks, on the right chest (Wikipedia, 2025 season); it is not drawn because no photo or free file of it has been found.', 'Royal blue name trimmed in white; red chest and back numbers trimmed in white. A guitar-pick patch opposite the sponsor patch. Blue cap with a white front panel.'],
    confidence: 'document', sources: [D01, src('Wikipedia: 2025 MLB season', 'https://en.wikipedia.org/wiki/2025_Major_League_Baseball_season')] },

  { id: 'chn-cc-2021', club: 'CHN', kind: 'special', label: 'City Connect', from: 2021, to: 2024, worn: '31 Friday home games, 12 Jun 2021 – 6 Sep 2024',
    jersey: { base: '#1d2747', pin: null, front: 'button', neck: 'plain', sleeve: 'short', sleeveStripes: ['#8fbde6'], under: '#1d2747', chest: { kind: 'text', text: 'Wrigleyville', font: 'slab', color: WHITE, edge: '#8fbde6', side: 'center', w: 44, h: 12 }, patches: [{ sleeve: 'left', what: 'a navy circle with the club’s full name and a device after the Chicago flag', color: '#1d2747', edge: WHITE }] },
    cap: { crown: '#1d2747', bill: '#8fbde6', mark: { kind: 'text', text: 'C', font: 'serif', color: WHITE, edge: '#8fbde6' } },
    pants: { color: '#1d2747', length: 'full' }, socks: { color: '#8fbde6', stirrup: false }, belt: '#1d2747',
    details: ['Navy jersey and navy pants with light-blue trim; “Wrigleyville” in lettering after the marquee (set here in a stock face).', 'Names and numbers white outlined in light blue. Navy cap with a light-blue brim and a white C, trimmed light blue, with a red six-pointed star inside.', 'Replaced in 2025 by the powder blue alternate.'],
    confidence: 'photo', sources: [src('City Connect at Wrigley, 23 Jul 2021', CM + '2021_cubs_(51331256578).jpg'), src('Wikipedia: City Connect', 'https://en.wikipedia.org/wiki/City_Connect')] },
];

/** Worn but not drawn: throwbacks, patches and one-off sets, by season (media guides and Wikipedia; part C). */
export const KIT_NOTES: KitNote[] = [
  { year: 1939, text: 'Every club wore a patch for baseball’s centennial all season (Wikipedia); it has not been seen on a Cubs photo.' },
  { year: 1969, text: 'A round red, white and blue patch for professional baseball’s centennial, on the right sleeve (photos), next to the cub head on the left.' },
  { year: 1990, text: 'All-Star Game at Wrigley Field: its patch on the right sleeve.' },
  { year: 1998, text: 'A Harry Caray caricature patch on a sleeve after his death in February, and a “Hey Hey” patch for Jack Brickhouse, whose call it was and who died in August. Sources disagree on which sleeve carried which.' },
  { year: 2011, text: 'A Ron Santo “10” circle on the right sleeve.' },
  { year: 2014, text: 'The park’s 100th year: 1914 Chicago Federals throwbacks on April 23 (Arizona wore the Kansas City Packers).', link: 1914 },
  { year: 2014, text: 'Decade throwbacks at home: 1929 (May 4), 1937 (May 18), 1942 (June 8), 1953 (June 22), 1969 (July 13), 1978 road (July 27), 1988 (August 10), 1994 alternate (August 24) and 2008 (September 7).' },
  { year: 2014, text: 'Memorial Day camouflage on May 26 and June 10; a Hall of Fame 75th patch on July 26.' },
  { year: 2015, text: 'An Ernie Banks No. 14 patch. Throwbacks: 1990 road (April 24), 1915 Whales (May 31), 1958 home with every player wearing 14 (July 12), 1945 home (August 19).', link: 1915 },
  { year: 2016, text: 'A sleeve patch for 100 years at Wrigley; 1916 home (July 6), 1988 home (July 20) and 1981 road (August 6) throwbacks; a “WORLD SERIES” sleeve patch in the postseason.', link: 1916 },
  { year: 2017, text: 'Gold-trimmed names and numbers for the champions’ first home games (April 10 and 12); Players’ Weekend sets with nicknames (August 25-27).' },
  { year: 2018, text: 'Players’ Weekend sets with nicknames (August 24-26).' },
  { year: 2019, text: 'Players’ Weekend in all-white or all-black sets (August 23-25); “Cubbies” uniforms at the Little League Classic in Williamsport (August 18); 1969 home throwbacks (July 16).', link: 1969 },
  { year: 2025, text: 'A Sandberg tribute on August 2: “Ryno’s favorite ‘Cubbie Blue’ jersey with #23” (2026 media guide).' },
];

export const KITS: Kit[] = [...EARLY, ...MID, ...MODERN];

const ORDER: Record<Kit['kind'], number> = { home: 0, road: 1, alt: 2, special: 3 };
/** The sets worn in a season, home first. */
export const kitsFor = (y: number): Kit[] => KITS.filter(k => y >= k.from && y <= k.to).sort((a, b) => ORDER[a.kind] - ORDER[b.kind] || a.from - b.from);
