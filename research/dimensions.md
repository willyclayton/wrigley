# Wrigley Field playing-field dimensions, 1914–2025

Companion to `dimensions.json` (one record per season; built by `tools/build_dimensions_json.py`).
Units are feet. `null` in the JSON means no source was found for that season. A value marked
`carried` in a season's `basis` is the same-configuration value from the nearest documented season,
flagged as such; nothing is interpolated.

## How much to trust this

Only Wikipedia was readable directly. SABR (Selter), Seamheads, Clem's Baseball, Green Cathedrals,
the Chicago Landmark report, ballparksofbaseball and baseball-almanac are blocked by the session
proxy, so their numbers come from **web-search excerpts, not the full pages**. Three things were
not retrieved at all and remain open:

- Selter's full dimension tables for 1915–1922 (CF, power alleys, fence heights).
- Seamheads rows for any year before 1930.
- Clem's diagram notes, and any baseball-almanac or ballparksofbaseball dimension table.

`sabr.org`, `seamheads.com` and `andrewclem.com` would need to be allowed in the network settings
to close these.

## Eras

| Era | LF | LCF | CF | RCF | RF | Backstop | Walls | Capacity | Confidence |
|---|---|---|---|---|---|---|---|---|---|
| 1914, opening day (Apr 23) | 302 (Selter est.) | – | 376 dead CF, 406 left of it (Selter est.) | – | 298 (Selter) | 62 (Selter est.) | RF brick ~10; LF wooden fence, height not found | 14,000 | low |
| 1914, from about Apr 28 | 327 (fence moved back ~25 ft) | – | not found | – | 298 | 62 | same | 14,000 | low |
| 1915–1922 | 327 (carried) | – | not found (GC 440) | – | 298/299 (Selter) | not found | RF ~10, then ~22 with a 10-ft screen from mid-1916 (Selter est.) | 15,000 (WP table) vs ~18,000 (WP History) | low |
| 1923 – Aug 1925 | 325 (Selter); 320 (WP) | – | 447 (Selter); 446 (WP) | – | 318 | not found | not found | 20,000 (WP table, Landmark) vs 31,000 (WP History) | medium-low |
| Sept 3 1925 – Aug 1937 | 364 | 364 at bleacher corner, 372 at outer wall | 440 "deep CF corner" | 354 | 318 to 1927, 321 from 1928 (GC) | 62 (Seamheads 1930) | 16 / 11 / 11 / 11 / 16 (Seamheads 1930) | 20,000 → 38,396 (1927) → 40,000 (1928–37) | medium LF/RF, low elsewhere |
| Sept 4 1937 – 2014 | 355 | 368 | 400 | 368 | 353 | 60 or 60.5 in undated sources; 55 from 2004 | bleachers 11.5, corners 15 | 38,396 … 41,072 (see JSON) | high |
| 2015–2025 | 355 | 368 | 400 | 368 | 353 | 55 | bleachers 11.5; corners 11 (WP text, our photo) vs 15–16 (WP infobox, MLB, Seamheads) | 40,929 → 41,649 | high for distances |

Unmarked modern distances: LF "well" 357, RF "well" 363 (Turkin & Thompson 1951, repeated by
Seamheads); closest point about 360 at the front of the LF well; true straightaway CF about 390
(Wikipedia's estimate). The 400 marker is right of true center and is the deepest point.

## Dated changes

- **1914-04-23** Weeghman Park opens. After the first home series the LF fence is moved back about
  25 ft (the seminary building's porch was removed). Selter has it in place by Apr 28.
- **June 1914** Green Cathedrals lists RF going 356 → 345. Selter rejects any RF change.
- **Before 1915** Right-center jury-box bleachers removed, seminary buildings razed, wooden
  bleachers built from the LF corner to CF, scoreboard moved to CF.
- **Mid-1916** 10-ft screen added on top of the RF wall (Selter).
- **Dec 1922 – Apr 1923** Reconstruction: grandstand cut in three, home-plate section rolled about
  60 ft west, LF section about 100 ft northwest, field lowered, diamond rotated, new LF and RF
  bleachers.
- **1925-08-05 to 09-03** The foul-line half of the LF bleachers is demolished. Balls into the work
  zone are ground-rule doubles. From Sept 3 the LF line is 364 to the outer wall.
- **1927** Upper deck on the third-base side only (38,396). **1928** first-base side completed
  (40,000).
- **1937** Bleachers rebuilt behind a temporary fence. New bleachers and scoreboard unveiled
  **Sept 4, 1937** with 355 / 368 / 400 / 368 / 353. Ivy planted afterwards (Wikipedia History says
  1937; an MLB/landmark excerpt says April 1938).
- **1970** Basket added. **2006** bleachers expanded. **2007–08** infield lowered 14 in.
- **2015** Corner walls cut from 15 to 11 ft, signage above them, video boards added.

## Conflicts between sources

1. **1914 LF**: 302 (Selter, opening day), 310 (Landmark report; Selter traces it to a newspaper
   figure in yards and distrusts it), 345 / 310 / 327 (Green Cathedrals).
2. **1914 RF**: 298 (Selter), 316 (Landmark), 356 then 345 (Green Cathedrals), "around 300"
   (Wikipedia). Selter says 298/299 held from 1914 through 1922.
3. **1914 CF**: 376 to dead center (Selter) against 440 (Green Cathedrals, Landmark) and "nearly
   450" to the corner (Wikipedia). These may describe different points: the corner is not dead CF.
4. **1915–22 LF**: 327 (Selter) against 343 (SABR game recap for Aug 9, 1921). Clem says the 1915
   bleachers gave "slightly longer" LF dimensions.
5. **1916 RF wall**: about 22 ft after the screen (Selter) against "about 10 feet" in the 1921 recap.
6. **1923**: LF 325 / CF 447 (Selter) against 320 / 446 (Wikipedia). RF 318 in both; one excerpt
   gives 321 and 360 to the outer wall behind an inner fence.
7. **1923 capacity**: 20,000 (Wikipedia table, Landmark) against 31,000 (Wikipedia History).
8. **1926–37 CF**: 440 (posted marker) against 436, with 447 deepest (Seamheads 1930). Seamheads'
   LCF 361 / RCF 383 are measured at different angles from the posted 364 / 354 markers.
9. **Corner wall height**: 15 (Wikipedia infobox, MLB), 16 (Seamheads), 11 (Clem table; Wikipedia
   text for 2015 on). Our 2024 photo gives 11 ± 0.7 ft of masonry at the LF corner.
10. **Backstop**: 62 (1914, 1930), 60 (Wikipedia 2008), 60.5 (fan wikis), 55 (2004 on). No source
    dates the changes.
11. **Clem's Dimensions table** shows (352) for LCF and (395) for CF in parentheses, meaning
    non-standard marker positions, not a disagreement about the wall.

## Home plate position and foul-line bearing

| When | Shift | Evidence |
|---|---|---|
| 1914–1922 | Plate about 60 ft east of today's, roughly at (+60, 0) in model coordinates, near today's first-base coach's box | Wikipedia History; Selter excerpt ("about 60 feet to the west" in 1923) |
| 1923 | Moved about 60 ft west with the centre grandstand section. Field lowered 3 ft (Clem) or 4 ft (excerpt attributed to SABR) | medium confidence; round number, no survey |
| 1937–38 | **No plate move documented** in any source reached. The 364 → 355 and 321 → 353 changes came from the bleacher rebuild | low confidence; absence of evidence only |

Bearing: the diamond was rotated **3° counter-clockwise** in 1923 (Wikipedia) or "about four degrees
to the left" (Selter excerpt). No source reports a rotation before or after that, so 1914–22 foul
lines sat 3–4° clockwise of today's and the bearing has been constant since 1923.

## Notes for the model

- `park.ts` uses `cornerH = 15` for every season. For 2015 on it should be 11–11.5 with a
  non-playing sign panel of about 7 ft above it.
- The 1914–22 park needs its own plate origin (about +60 ft along the first-base line) and a 3–4°
  clockwise rotation. The current code has neither.
- 1925–37 needs the asymmetric outfield: 364 LF to a 16-ft outer wall, a jury-box in left-center,
  440 corner, RF bleachers at 318/321.
