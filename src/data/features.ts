export type Tier = 'measured' | 'documented' | 'derived' | 'inferred';

export const TIERS: Record<Tier, { label: string; color: string; meaning: string }> = {
  measured: { label: 'Measured', color: '#3ddc97', meaning: 'From an on-site scan or LiDAR. None yet — reserved for a future capture of today’s park.' },
  documented: { label: 'Documented', color: '#4aa8ff', meaning: 'From published dimensions or photos checked against the model.' },
  derived: { label: 'Derived', color: '#f5c04a', meaning: 'From maps (OpenStreetMap, Sanborn) or written descriptions.' },
  inferred: { label: 'Inferred', color: '#ff7a59', meaning: 'Best guess, filled in to complete the scene.' },
};

export interface Feature {
  name: string;
  /** First and last season the feature stood in this form (inclusive). */
  from: number; to?: number;
  tier: Tier | ((year: number) => Tier);
  source: string;
  note: string;
  seating?: boolean;
}

const OSM = 'OpenStreetMap footprint (2026 extract)';

/** Every pickable thing in the model. The geometry code tags meshes with these ids. */
export const FEATURES: Record<string, Feature> = {
  field: { name: 'Playing field', from: 1914, tier: 'documented', source: 'Published dimensions: 355 ft left, 400 ft center, 353 ft right; 60.5 ft to the backstop', note: 'The diamond has sat in the same corner of the block since 1914, with home plate toward Clark and Addison. The foul-line distances have been fixed since the 1937 bleachers.' },
  wall: { name: 'Outfield wall and ivy', from: 1937, tier: 'derived', source: `${OSM}; published wall height of 11.5 ft (15 ft in the corners)`, note: 'Brick wall built with the 1937 bleachers. Bill Veeck had Boston ivy and bittersweet planted that September, so in 1938 the vines were still thin and climbing from the base. The wells in each corner are where the bleachers step back.' },
  basket: { name: 'The basket', from: 1970, tier: 'documented', source: 'Cubs ballpark history', note: 'Wire basket angled out from the top of the wall, added in 1970 to keep fans from falling or reaching onto the field.' },
  bleachers: { name: 'Bleachers', from: 1937, tier: 'derived', source: `${OSM} for today’s outline; 1937–2005 outline set back to the original property line`, note: 'The boomerang-shaped bleachers date from 1937. They were enlarged over the sidewalks in 2006 and rebuilt further out over Waveland and Sheffield in 2015.', seating: true },
  battersEye: { name: 'Batter’s eye', from: 1952, tier: 'derived', source: 'Cubs ballpark history', note: 'The center-field bleacher section was closed in 1952 so hitters had a dark background. In 1938 fans still sat there.' },
  scoreboard: { name: 'Center-field scoreboard', from: 1937, tier: 'documented', source: `${OSM} footprint; published size 27 ft tall by 75 ft wide`, note: 'Built in 1937 and still turned by hand. It was reddish-brown when new, was painted green in 1944, and gained its clock in 1941.' },
  clock: { name: 'Scoreboard clock', from: 1941, tier: 'documented', source: 'Cubs ballpark history', note: 'The 10-foot clock was added to the top of the scoreboard in 1941.' },
  lowerDeck: { name: 'Lower grandstand', from: 1914, tier: 'derived', source: `${OSM} footprint; seat rake estimated`, note: 'The single deck of 1914 was cut apart, moved and widened in the winter of 1922–23, and its outfield ends were curved toward the new bleachers in 1937–38. The steel frame along Addison is original.', seating: true },
  upperDeck: { name: 'Upper deck', from: 1927, tier: 'derived', source: `${OSM} footprint; heights estimated from photographs`, note: 'Added along the third-base side in 1927 and the first-base side in 1928, which took capacity past 38,000. The decking was replaced section by section from 1968 to 1971.', seating: true },
  roof: { name: 'Grandstand roof', from: 1927, tier: 'inferred', source: 'Heights estimated from photographs', note: 'Flat roof carried on columns over the upper deck. From 1988 it also carries the light towers.' },
  facade: { name: 'Exterior walls', from: 1914, tier: 'inferred', source: `${OSM} footprint; surface treatment simplified`, note: 'The outside of the park has been re-skinned several times. The 1060 Project brought back the green ironwork and terracotta-colored roof of the 1930s.' },
  marquee: { name: 'Marquee', from: 1934, tier: 'documented', source: 'Cubs ballpark history', note: 'Installed over the main gate at Clark and Addison in 1934. It was green at first and was painted red in 1965. An electronic message board replaced the changeable letters in the 1980s.' },
  lights: { name: 'Light towers', from: 1988, tier: 'derived', source: 'Six banks on the roof; positions estimated', note: 'Wrigley was the last major-league park without lights. Steel bought for them in 1941 was given to the war effort after Pearl Harbor. The first full night game was August 9, 1988.' },
  suites: { name: 'Mezzanine suites', from: 1989, tier: 'inferred', source: 'Cubs ballpark history', note: 'Private boxes hung below the upper deck in 1989, where the old press box had been.' },
  pressBox: { name: 'Press box', from: 1927, tier: 'inferred', source: 'Position by era from written descriptions', note: 'Until 1989 the press sat in a box hung from the front of the upper deck behind home plate. Since then it has been at the top of the upper deck.' },
  dugouts: { name: 'Dugouts', from: 1914, tier: (y) => (y >= 2018 ? 'derived' : 'inferred'), source: `${OSM} for the post-2018 positions; earlier positions estimated`, note: 'The Cubs use the third-base dugout. Both dugouts were rebuilt further down the lines in 2018.' },
  foulPoles: { name: 'Foul poles', from: 1914, tier: 'documented', source: 'Published distances: 355 ft and 353 ft', note: 'The poles today carry flags with the Cubs’ retired numbers.' },
  videoLF: { name: 'Left-field video board', from: 2015, tier: 'derived', source: `${OSM} footprint; published area about 3,990 sq ft`, note: 'The first video board in the park’s history, switched on in April 2015 as part of the 1060 Project.' },
  videoRF: { name: 'Right-field video board', from: 2015, tier: 'derived', source: `${OSM} footprint; published area about 2,250 sq ft`, note: 'The smaller of the two boards, above the right-field bleachers.' },
  players: { name: 'Players', from: 1914, tier: 'inferred', source: 'Starting line-ups from Retrosheet; uniform styling generic to the era', note: 'Figures stand at their starting positions for one real game of the season. Uniform cut and colors follow the era, without team marks.' },
  blockOld: { name: 'Neighborhood buildings', from: 1914, tier: (y) => (y >= 2015 ? 'derived' : 'inferred'), source: `${OSM} footprints; heights estimated from storey counts`, note: 'Most of the flats on Waveland and Sheffield are older than the bleachers. For historic years the model assumes today’s footprints were already standing, which is not yet checked building by building.' },
  rooftops: { name: 'Rooftop bleachers', from: 1998, tier: 'derived', source: OSM, note: 'Neighbors watched from their roofs for decades. Purpose-built rooftop grandstands spread in the 1990s and were formalized in a 2004 agreement with the club.' },
  hotel: { name: 'Hotel Zachary', from: 2018, tier: 'derived', source: OSM, note: 'Opened in 2018 across Clark Street. It is named for Zachary Taylor Davis, the architect of the ballpark.' },
  gallagher: { name: 'Gallagher Way and office building', from: 2017, tier: 'derived', source: OSM, note: 'The plaza and office building west of the park opened in 2017 on land that had been parking lots and, before that, a rail line and coal yard.' },
  newBuild: { name: 'Recent development', from: 2018, tier: 'derived', source: OSM, note: 'Built during or after the 1060 Project.' },
  coalYard: { name: 'Coal yard and rail line', from: 1914, to: 1960, tier: 'inferred', source: 'Written descriptions of the block; layout not yet checked against the 1923 Sanborn sheet', note: 'A branch of the Milwaukee Road ran past the west wall of the park, serving a coal yard on Clark Street. Sheds, piles and track positions here are placeholders.' },
  streets: { name: 'Streets', from: 1914, tier: 'derived', source: 'OpenStreetMap centerlines', note: 'Addison to the south, Clark to the west, Waveland to the north and Sheffield to the east. The street grid has not moved.' },
  elevated: { name: 'Elevated railway', from: 1900, tier: 'derived', source: 'OpenStreetMap', note: 'The North Side “L” has run just east of Sheffield since 1900, with a station at Addison.' },
  caretaker: { name: 'Caretaker’s house', from: 1923, tier: 'derived', source: OSM, note: 'A small house built into the left-field corner in 1923 for the groundskeeper.' },
};

export function tierOf(id: string, year: number): Tier {
  const f = FEATURES[id]; if (!f) return 'inferred';
  return typeof f.tier === 'function' ? f.tier(year) : f.tier;
}
