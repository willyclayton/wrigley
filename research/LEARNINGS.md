# Learnings: making the model match the photographs

This is a working notebook for whoever picks up the model next. It records what the photographs settled, which sources held up, the traps in the code, and the open questions. The detailed per-photo evidence is in `research/catalog/*.md`. This file says where to look and what was concluded.

## 1. Method that works

1. **Survey photos by subject, not by era.** Agents briefed per subject (facade, interior, scoreboard, street walls, outfield rooftops, Gallagher Way, Clark Street, the 2025 park) each produced a `catalog/<subject>.md` table: what the model shows, what the dated photo shows, and what to change, with UNKNOWN where no photo settles it. The briefs are `catalog/BRIEF.md` and `catalog/BRIEF3.md`. Reuse that format.
2. **Render the model at the photo's viewpoint and compare side by side** (`scripts/shot.cjs`, section 5). Most errors (mirrored text, floating objects, wrong colour) only show up in a render.
3. **Hold each state until the next dated photo shows a change.** Mark the year it changed as an assumption in a code comment. Never invent wording on a sign: leave it plain or mark it as an assumption.
4. **Check dates on a photographed board against the schedule.** A marquee or scoreboard date can be read against `public/data/schedule/<decade>.json` (Retrosheet): the 1939 marquee's "CINCINNATI SEPT. 9-10" matches, and for the blurred 1951 "PITTSBURGH APRIL 2?-24" Retrosheet has games on the 23rd and 24th only, so the model uses 23-24. The same check dated the electric board's messages from 1982: a 1997 "CUBS WIN!!" (5 Sept), a 2005 line score (15 June), the 2016 and 2024 game times. A message board changes daily, so each photographed message shows only in its year; other years show a photographed default ("WELCOME TO / WRIGLEY FIELD", 2007 and 2025) marked as an assumption (`BOARD_MSG` in textures.ts, facade-old.md §7.8, facade-new.md §7).
5. **Write the source into the code comment** next to each dated change, e.g. `// cream until 1969 (c.1954 postcard), yellow from 1970`. Also update the object's `note` and `source` in `src/data/features.ts`, because users see those when they click an object.

## 2. Sources, ranked by how far to trust them

| Source | Trust | Use it for | Watch out for |
| --- | --- | --- | --- |
| Library of Congress (`loc.gov`, `tile.loc.gov`): HABS, Highsmith (2007 and 1996), Grogan 1951 aerial, Sanborn 1894 sheet 116 | High | Facade bands and brick, 1951 footprints of the whole block, 1890s lot lines | Large TIFFs; fetch the JPEG derivatives. The 1923 and 1950 Sanborn sheets of the park are **not online**. The 1951 Grogan postcard's master TIFF is no sharper than the 3369 px JPEG already in `research/img/neighborhood/`. |
| USGS c.2002 orthophoto | High for plan | Footprints 1965-2014 (about ±15 ft), the c.2002 parking lot, car wash, McDonald's | Only gives a plan; no heights |
| OpenStreetMap (`overpass-api.de`), built into `public/data/context.json` | High for today's footprints | Current buildings, rooftop-stand outlines, names | `levels` is often wrong or missing: override it in `STOREYS`. OSM puts the Cubby Bear **west** of the Clark centreline in our grid. Trust OSM over memory there. |
| Flickr via Openverse (`api.openverse.org`, images on `live.staticflickr.com`) | Medium-high | Dated colour photos 2004-2024 (rooftops, signs, 2015-17 construction) | The "taken" date of a scanned postcard or print is the **scan date**. Titles sometimes name the wrong year. Check the content (signs, boards) against known dates. |
| Wikimedia Commons (`commons.wikimedia.org`, `upload.wikimedia.org`) | Medium-high | Dated photos of every era, aerials | The date is sometimes the upload date. Many files are crops of the same original, so dedupe before counting them as independent evidence. |
| Postcards (c.1954 colour, 1930s) | Medium | Colours that B/W can't give (foul poles, bench green, Fox Head board) | Hand-tinted: colours are approximate; layout is fine |
| Pathy, *Wrigley Field Year by Year*; *Green Cathedrals*; Wikipedia | Medium | Event years (lights 1988, ivy 1937, bleachers 1937, video boards 2015) | Exact months or sizes are often missing. Wikipedia's "late 1940s or 1950s" style ranges are not dates. |
| Press reports (demolitions, openings) | Low-medium | Brackets ("demolished 2025-26") | The month is usually missing. Treat as bounds. |
| Recollection or "everyone knows" | Low | Nothing, until a photo backs it | Many "known" facts turned out wrong (see section 3) |

**File names can be wrong.** Two "Sheffield" photos show Waveland (streetwalls.md 1a). `2018_sheffield_rf_gate_stair_3625630f.jpg` is the same Flickr picture as the 2018 Waveland left-field-corner shot. Check the content, not the name.

Reachable hosts in this environment include loc.gov, tile.loc.gov, archive.org, commons.wikimedia.org, upload.wikimedia.org, api.openverse.org, live.staticflickr.com, overpass-api.de and en.wikipedia.org. Use a generic User-Agent (`wrigley-model-research/1.0`) and never put personal details in requests. Downloaded images go in `research/img/`, which is gitignored. Only the catalog text is committed.

## 3. Findings that changed the model (and surprised us)

### Park, 2015-2025
- **Dugouts** are sunk below the field: a step down, a floor about 2.2 ft under field level, the bench on that floor. Station ranges are `[72,146]` from 2018, `[44,110]` 1978-2017 and `[50,96]` before. The front is open (no roof edge low enough to cut through heads). The Cubs are on the third-base side in every era. Roof by era (details-2026.md section 1): plain light grey to 1977, plain dark from 1978, white fascia by 1996; visitors' roof "WELCOME TO THE FRIENDLY CONFINES" from 2005, two lines adding "OF WRIGLEY FIELD" from 2010; Cubs' roof "CHICAGO" 2008, "CHICAGO CUBS" from 2009. **Roof text reads upright for the fans sitting behind**, so from the field it is upside down: the texture is drawn rotated 180°.
- **Backstop:** a sloped screen on poles before 1988; a vertical net about 43 ft with sagging top cable, 1988-2017; since 2018 thin netting about 36 ft that runs to the outfield end of each dugout. It is nearly invisible in photos, so draw the cables, not the mesh.
- **Light towers (1988):** upright portal frames standing on the roof (not leaning lattices). Full semicircular arches per bay, two catwalks, banks of lamps. Arches confirmed in 2024 photos.
- **Foul poles:** cream (#f2efe4) to 1969, yellow from 1970. No screen in 1954, 1970 or 1978. The screen with "Hey Hey" (painted 1999) is drawn from 1999. It is 2.2 ft wide, from 21 to 58 ft, on the fair side facing home, with a gold ball on top. Retired-number flags on the poles:
  - Left: Banks 14 (1982), Santo 10 (2003), Jenkins 31 (2009).
  - Right: Williams 26 (1987), Sandberg 23 (2005), Maddux 31 (2009).
- **Video boards (2015):** WINTRUST in blue channel letters on the LF board, with a speaker stack at its CF end; Budweiser in red script on the RF board. The letters are 3D (face plus returns) on steel, not flat decals.
- **Roof flags:** pennants before 1988. From 1988, rectangular flags on poles. From 2016 they carry title years: 1876, 1880-82, 1885-86, 1906-08, 1910, 1918, 1929, 1932, 1935, 1938, 1945, 1984, 1989, 2003, 2007, 2008, 2015-17, 2020, filtered to years before the model's year.
- **Upper-deck LED ribbon (2012+)** on the fascia between the upper deck and the mezzanine suites: first seen August 2012 (sponsor panels and the at-bat line), none in 1997 or 2005; the 2015+ content is from 2021 and 2024. **CF batter's eye:**
  - bare benches to 1966 and 1982-96
  - green turf 1967-81
  - junipers 1997-2005
  - dark-glass lounge 2006-14
  - two-level box with LED ribbon and benches above it, 2015+
- **Outfield corners (2015+):** dark green built-up blocks beside each foul pole, not a sidewalk. The 2025 screenshot that looked like "a sidewalk through the park" was the old concrete wedge.
- **Bullpens:** along the foul lines 1937-2016; under the bleachers from 2017, so nothing shows on the field. One broad mound with two rubbers side by side, plates 60.5 ft nearer home (2003, 2010 photographs); the mound must stand where the foul strip is wide enough (`PEN` in park.ts), or the stand wall cuts it (the 1975 bug).
- **Right-field wall top:** above the ivy there is only the basket, which reads as one thin line. Its rail was green in April 2005 and yellow by July 2008. The corners carried a green board fence until an LED ribbon in a green surround replaced it: RF nearest the pole by August 2012, both corners from 2015. A dark slab here reads as "the wall is too tall".
- **Field markings:** coaches' boxes closed in 1970, three-sided by 2009; Cubs roundel on the on-deck circles from 2004; no logo on the grass behind the plate (2016), only the dirt track.
- **Bleacher gate sign:** nothing to 2005; "BUD LIGHT" 2006-c.2011; small Budweiser bow-tie 2012-14; large neon bow-tie from 2015 (last seen Nov 2024).
- **Club logos** under the year come from `public/data/logos.json` (Commons files, public domain, ranges from their descriptions).
- **Uniforms by season** are in `src/data/uniforms.ts`, with the evidence in `catalog/uniforms.md`. There are 54 sets: home, road, alternates and City Connect, plus `KIT_NOTES` for throwbacks and patches.
  - **Where they appear:**
    - `src/ui/kits.ts` draws them as flat SVG figures in the header strip and the Season tab.
    - The Cubs' home set also dresses the 3D players: `homeKit()` in `scene/uniforms.ts`, and `chestMark()` and the logo loader in `playerTextures.ts`.
  - **Chest marks:**
    - A logo is used only where a public-domain file in `public/logos` has the photographed shape.
    - A logo with no free file (walking cub, 2025 Blues mark) is a plain disc or a dashed "?". Never invent its artwork.
    - "Left chest" means the player's left, which is the viewer's right in the drawing.
  - **Traps:**
    - Wikipedia's "zippers until the 1972 pullovers" is wrong for the 1960s, which buttoned.
    - The 1982-89 road trousers are white per Wikipedia, but no game photo has been found.
    - The Hall of Fame "Dressed to the Nines" database could not be reached. Its open questions are at the end of each part of the catalog.
- **Left Field Gate (2015+)** is not in the bleacher wall. It stands west of it on Waveland, under the open steel end of the grandstand. Going west: the end of the bleacher brick, a black picket fence with a green stair behind it climbing east to the corner deck, the east pavilion (plaque, flush door), the green portal, the west pavilion (TICKETS). The streetwalls catalog had the pavilions swapped; the 2018 photo looking east from the gate settles it.
- **CF bleachers (2015+):** beside the box only head-high green parapets climb to the scoreboard (2024 photo), so the LF and RF seats see across. A full-height side wall there was wrong. The box itself sits a little left of dead centre in the photo; the model still centres it.
- **Harry Caray statue** (Lou Cella, dedicated April 12, 1999): Addison sidewalk in front of Gate D 1999-2009, bleacher gate from 2010. Leaning forward out of a mass of fans' faces between two little grandstands, microphone in the right hand, left arm wide; black granite plinth set corner-on with the call and the dedication cut in its two front faces (2005, 2010 photos).
- **Scoreboard:** the flag mast is 40 ft. Message board 1982-2014. Floods 1988-2014; small LED fixtures from 2015; a gallery deck from 1988.

### Grandstand exterior (facade-old.md, facade-new.md)
- **The 2016 rebuild came in two phases.** The whole corner, the west side and the marquee curve, is rebuilt by August 2016 (B16, the 2016 marquee photos). The Addison straight followed from November 2016 to April 2017. `bayYear(year, k)` in `facade.ts` gives each bay its own year. Anything built per bay (the gates, `gateSeg` in `park.ts`) must read it, not `year`.
- **Dormers survive the rebuild.** There are eight in the 1951 aerial (t = 0.07 to 0.9 along the upper deck) and four from 2016 (t = 0.27, 0.38, 0.62, 0.76). An earlier change had removed them all on a misread.
- **1950s west side:** cream steel and rails, with the red-orange band on the floor beam at about 24 ft, not at the 10-ft lintel.
- **2016 on:**
  - TICKETS in green steel letters on thin canopies
  - Gate 3's four-leaf gates under hipped canopies, with three GATE 3 plaques by 2019
  - an Addison ground storey 16 ft high
  - a lattice top band 2016-18, panels from 2019

### West of the park (Gallagher Way, the lot, Clark)
- **Before 2015 the triangle was a parking lot almost to the marquee:** stalls from Waveland to the tip at about n=-100, a walkway and low wall along the park, a black picket fence on Clark. There was a car wash on Waveland (to 2004) and a McDonald's set square to Clark (1980-2015).
- **2015-16:** excavation, a green construction fence, and the office steel frame. **2017+:**
  - lawn
  - glass clock tower (about 108 ft)
  - plaza video board
  - the office (brick, with glass facing the plaza)
  - planters and columnar trees on the Clark edge
  - Banks statue on the plaza from 2018
- **Clark, 1914-57:** brick outer lanes and an 18-ft strip of light granite setts over the tracks. The trolley wires hang from span wires strung kerb to kerb at about 21 ft, every 100 ft or so; there are no bracket arms (1935).
- **Cubs Park Storage Co.** (1951 and 1958 aerials) stood mid-block behind the Addison and Clark fronts, not in Clark's roadway. Its sign reads CUBS PARK / STORAGE CO. on the brick, with a light panel below lettered MOVING / STORAGE.
- **Addison & Clark:** ground broken on 4 Aug 2016; still sheathed, with a crane over it, on 13 Jul 2018; finished from 2019.
- **The lot, 1990-2014:** a yellow pipe rail runs at e≈-300 from n≈167 to Waveland. Stalls are east of it; west of it cars park loose on open asphalt.
- **Street lamps on Clark and Addison:**
  - 2007-10: green davits with a lower acorn and banners.
  - 2016: the same poles in black.
  - From 2018: tall black scroll-arm posts with paired banners, between bare black davits.
- **Clark's east side south of Addison** was a row of 2-4 storey shops and bars on narrow lots until the 2016 clearance. Truss billboards stood on the Cubby Bear and Sports World roofs about 1995-2018. Sports World's frame had **two faces**, north toward Addison and west toward Clark: two photographs from the same day in 2007 show different boards (Comcast; Jack Daniel's). Before reading a new board as a change of year, check which face the photo shows.

- **Storefronts:** `context.ts` draws a photographed front (signs, awnings, panels) only where `research/catalog/bars.json` has the wording read from a dated photo: Murphy's, Cubby Bear, Sports World, 3700 N Clark (rockit to 2020, Raising Cane's from 2021), Sports Corner, Sluggers' awnings. Generic shopfronts have blank sign boards: they used to read GROCERY / TAVERN / BAKERY / HARDWARE in every year, which was invented wording.
  - **Cubby Bear:** one diamond per face, up between the 2nd-floor windows (green diamond, blue ribbon with red edges), not in the sign band. The coping tablets differ: GUS G LOUKAS on Clark, SOPHIA LOUKAS on Addison. The 3-storey dark-brick building with the projecting CUBBY BEAR box sign is 1065 W Addison, west of the corner, not on Clark (clark.md W9 has it wrong).
  - **Sports World** is 2 storeys. Its 2018 awning lettering is on Clark only; the address valance is on Clark too.
  - **Sports Corner:** the cream banded building already stands in June 2010, and the navy SPORTS CORNER pylon at the corner is in April 2012. It used to draw as red brick because the `BUILT >= 1990` rule in the style chain came before its own line: put a building's own style line above that rule.

### Waveland and Sheffield (outfield.md has the evidence per building)
- **1932-67 street trees** on the kerbs facing the park were thin and reached only the 2nd storey. A closed canopy is wrong for those years.
- **Roof billboard on 3631 Sheffield**, held between sightings:
  - Bismarck Garden (1914)
  - Atlas Special (1929)
  - Fox Head (c.1954)
  - Schlitz (1970)
  - Torco (1988, 1994)
  - Miller Lite, blue (2008, 2009), then white with a gold glass and the "Lite" oval (2010, `ov_4515300643`; its slogan is unreadable and left plain)
  - Miller Lite "PARCHED or PERCHED" (2008), then "NOW PLAYING" (2009)
- **EAMUS CATULI and the AC counter on 3633.** The counter shows `AC` + years since the last division title + since the last pennant + since the last World Series, each counted at the end of the **previous** season (2008 shows AC006299). Seen 2008-2011; not there in April 1994.
- **3701 N Kenmore ("Budweiser roof"):** a corner turret at the Kenmore end. The whole park-facing slope was painted red with white Budweiser script to 2008, then Horseshoe Casino (2009, from text only, no photograph). The 2022 aerial shows the slope painted light purple-blue and unreadable, so from 2013 it is drawn that colour with no words. The house is sided from 2006, in a light greige (not white: measured against the white trim). The turret is an eight-sided tower built into the corner with its spire starting at the eaves; the spire is light grey in 1951, red with the Budweiser roof, and the 2022 aerial shows no turret at all, so it is left off from 2013 (year assumed). The 1951 aerial reads the house as dark as brick, not light.
- **Rooftop clubs:**
  - Several roofs were railed decks with folding chairs, not tiered stands, until about 2006 (3633, and W4, W6-W8 on Waveland).
  - Seats are blue from 2006; the Sheffield steel is green from 2008.
  - The first clubs opened on 3633 (1988) and 3627 (1993).
  - Before 1988, fans simply sat on the flat roofs.
  - **Banner names change.** Each name is drawn from its first sighting (`ROOF_NAMES` in context.ts). W4's "773-248-ROOF" (2016) is a green "WRIGLEYROOFTOPS.COM" by September 2024. "BEYOND the IVY" is carved in stone on W7 (2010) and also hangs as a small plate on W4 in 2024. The model draws W7's as a carved plate on the building's front under the roofline: a roof outline is set back from the front wall, so anything placed at its edge below the deck is hidden behind the parapet.
  - **Coca-Cola, 2024:** a red neon script and bottle on a frame above W5, seen from the third-base stand. It is not on the Kenmore roof.
- **Colours:** W1 (the Waveland-Sheffield corner block) is **buff** brick, not red-brown. 3631 is greystone; 3633 buff. Datestones date W4 to 1999 and W7 to 1996.
- **W4, W6, W7 and W8 are four storeys**; OSM says three. W6 is the cream precast one; an old override had made W7 cream, but W7 is red. 3639 Sheffield is buff; the Engine 78 firehouse is tan-brown. The Dugout (950 W Addison) is reddish-brown sandstone under a steep gable.
- **1914:** Eliza Hall had 3 storeys under a light slate hip roof. 3639 Sheffield had a corner turret with a pyramid roof until somewhere between 1954 and 1988.

### Lights and time of day
- Lights went up in **1988** (first night game 8 August 1988, rained out; the first completed one was the next night). Before 1988 there are no light towers and no night games.
- **At night (2004 photograph from a Sheffield rooftop)** the lamp racks are blown-out white bars, the field bright and even, and rows of small lamps under the upper deck and under the roof light the seats. The sky is black: no city glow shows. `night-from-rooftop-2004.jpg` was taken from Sheffield, not Waveland: the near stand on its left is the first-base side. Camera `2004@1290:sh2:455,175,60,30,70,-15,60`.
- **Peak season by default (19 Dec 2026):** the user asked for peak-season game conditions. A year with no hand-picked game (all but 1938) shows its best-attended July or August day game (not the second game of a doubleheader; only games with a recorded sky where at least half have one, which is most seasons from 1962). Before, it showed the home opener, usually a cold April day with bare trees in fact but green ivy in the model. Of the 112 years' games now shown, 40 were sunny, 16 cloudy, 2 overcast (1999 and 2016) and 54 have no recorded sky (drawn sunny); 44 have a recorded first pitch.
- **The featured game drives the scene:** the crowd is its paid attendance over the capacity (1990's opener: 7,791, about a fifth; 2020: no fans; 2021: 10,343), the sun is placed for its date on Chicago's clock of that date (summer time from the tz rules), and the clock opens at the game's first pitch from Retrosheet's event files (1:20 pm for a day game, 7:05 pm at night where they give none: nearly every game before 1967, most of 1976–87, and 1991, 1992 and 2002) and sunset for 1938's "Homer in the Gloamin'". The model's seats hold about 26,000; with the old fills the park was about 70% full.
- **Sky and haze (S5):** Retrosheet's event files (`info,sky`, `info,precip`, `info,temp`, `info,starttime`) record each game's sky as sunny, cloudy or overcast for 6% of the park's games before 1960, 63% in 1960–79, 46% in 1980–91 and 87% from 1992. `scripts/build-weather.mjs` adds them to the schedule files. The home openers of 1988, 1995, 2003 and 2024 were all overcast; the photographs agree in tone (a white to light-grey sky, pale distance), and 2024's overcast sky measures about #c4c8d2 with a muted field and no shadows. Even under a blue sky (1995) the distance is pale: the haze is set to about 10 miles' visibility on a fair day and 2.1 times as thick under overcast. Unknown start times are written `0:00` (or `0:00PM`); 1994 and later files write `1:22` with no AM/PM.

### Turf (S6)
- **The grass is yellow-green, not green.** Measured over the green pixels of the colour photographs, the turf on screen has a hue of 80–95° with red at 0.75–0.90 of green: c.1954 postcard 0.75, 1988 0.89, 1995 0.90, 1997 0.91, 2005 0.80, 2012 0.76, 2018 0.88, 2024 0.83. The model drew it at hue 100–120 (red 0.5–0.7 of green), bluer in each later era. Since 19 Dec 2026 it renders at hue 81–87, red 0.82–0.86, in sunny midsummer light. The infield dirt already sat within the photos' spread (hue 25–38°) and was left alone.

### Crowd clothing (S7)
- **Crowds read pale and muted, not confetti.** Over the stands, strongly coloured pixels (HSL saturation above 0.45) are about 1% of the crowd in the 1970 and 1988 photographs and 0–2% in 2012, 2018 and 2025, against 6–11% in the model before 19 Dec 2026. The 1970 and 1988 stands are mostly white and pale shirts with dark hair. `left-field-rooftops-1978.jpg` is a faded print (57% "saturated" from its colour cast) and cannot be used for this. The 1966–89 palette is now mostly whites, pale blues, tans and greys, and every colour from 1966 is toned down (30% before 1990, 45% after). Measured again: 1970 at 1–5%; 2018 at 4–5%, most of it the green fascia, signs and seats rather than the crowd.

### People and parking on the streets (S10, S11)
- **The streets follow the clock, not just the year.** During a game the walks are nearly empty and every kerb is parked (1951 aerial); the photographs of crowds on Waveland (2 June 2007, 2009) and Addison (2008) are taken before or after a game. So the walk-in crowd is split into five fifths that show by `walkShare` in context.ts: building over the two hours before the first pitch, a fifth left at the first pitch, all of it again after the last out (`gameLength` by era). The engine passes `{share, start}` from main.ts (`firstPitch`) to `buildContext`, and `showWalkers` runs on every `setTime`. The default view is the first pitch, so set the clock 45 minutes earlier (`@755` in shot.cjs) to see the crowd.
- Densities read from the 2007-09 photographs (about one person per foot at the gates) and held for every year: an assumption before 2007. From 2008 the park-side kerbs of Addison and Waveland are clear (tow zone; Waveland given to the crowd). From 1946 every kerb within about 300 ft of the park is parked, as in the 1951 aerial.
- Street people are standing `Crowd` figures with the stands' clothes, kept 14 ft from every camera station (`viewSpots`). About 1,150 (1914) to 1,850 (2016, 2024) per year in all, a fifth of the walk-in crowd plus the all-day scatter (about 400) at the first pitch; halved on a phone. No ballhawks yet: no dated photograph found.

### Moving streets: trains, traffic and people on foot (D1, D2)
- **A city clock** (`engine.cityT`, seconds) drives everything that moves outside the park; `k=<sec>` in the link (`%<sec>` in shot.cjs) freezes it for renders. The context group's `userData.tick(t, dt)` runs the `cityTicks`.
- **Trains** (`city.ts trains`): a closed-form stop profile per train, so any moment can be drawn without stepping. They run on the two tracks beside the Addison platforms; `arrivals(t0, t1)` feeds riders to the street model.
- **Traffic and walkers** (`traffic.ts`): the streets are joined by name and clipped to the modelled area. Crossings come from segment intersections; the walk network is corner nodes where walk lines meet, sidewalks along each side, and crosswalks between a crossing's corners where the other street has a leg. Walkers route by next hop (Dijkstra per destination). Cars use the Intelligent Driver Model with stop lines, lights, stop signs, crosswalk yielding and box clearing. The sim catches up from the last city time, at most 15 minutes, and warms up 8 minutes on load.
- **`scripts/simcheck.cjs` checks the rules**: people in a roadway off a crosswalk, people within a foot of a vehicle, vehicles overlapping, red lights run, cars stuck and removed, walkers who gave up. Run it for several eras (1914, 1935 streetcars, 1951, 2016, 2024) and with `after` for the crowd leaving. A clean run is all zeros except a few gave-ups.
- Things that broke the rules and how they were fixed:
  - **A bent street's sidewalk drawn as one chord** ran through its roadway (Patterson). Sidewalks now get a node at each bend.
  - **Skewed crossings:** a crosswalk over Clark spans several feet more of the lane than its centre suggests. Each lane measures, by sampling, the stretch every crosswalk covers for its widest vehicle (`lane.cw`), and stop lines and yielding use that.
  - **Vehicles appearing inside a crossing** where the model clips a street: they start past any crossing too near to stop for.
  - **Riders off a streetcar walking through a car alongside:** they wait until the lane beside it is clear, and cars hold behind the streetcar's rear.
  - **A green into an occupied crossing:** cars check the box on green too.
  - **Starvation:** without lights, a steady stream of cars blocked walkers at Addison and Sheffield for minutes, and walker streams held cars. Main-street crossings have lights from 1930. At unsignalled corners, whoever has waited longer goes first. A car standing behind a streetcar is not "coming" for a side street's gap.

### The game, play by play (D3)
- **Data:** `scripts/build-plays.mjs` picks each year's featured game with the same rule as the page (`src/data/featured.ts`, shared by both), finds it in Retrosheet's event files (`<y>CHN.EVN`, `<y>CHF.EVF` for the Federals, the deduced `.EDN` files where there is no event file: 1927 is the only one), and writes `public/data/plays/<y>.json`: play, start, sub and placed-runner (`radj`, the extra-inning runner from 2020) records, a few info fields, and batting and throwing hands from the season rosters. All 112 years have plays (848 KB). Credit line for Retrosheet is in the players feature's source; keep it.
- **Before about 1988 there are no pitch strings**, and before about 1950 no counts either. `plays.ts` makes up a pitch sequence that ends in the recorded result and agrees with the count where one is known, and the caption says so.
- **Parser** (`parseEvent`): main event, modifiers, advances. Scorer's marks (`#`, `!`, `?`) are stripped first, or `K#` stops parsing. `3E1` (a throwing error) is an error, not a fielded out. Runners not written down keep their base, pushed on only by a forced runner behind. `node --experimental-strip-types` can import `plays.ts` directly (it has no imports): a check that every half inning ends on three outs, the line score adds up and no advance starts from an empty base passes for all 112 games.
- **Timeline:** fixed time for each delivery (4.2 s) and each ball in play (its own script, about 9 s on average); what is left of Retrosheet's time of game is shared between pitches, batters (weight 1.6) and half-inning breaks (5, 7 from 1960, 9 from 1990). A record's event happens on its last pitch; a pickoff throw is a pitch of its own.
- **Highlights (default):** `Game.reel` scores every recorded event by its swing in the home side's chance of winning (`winHome`: a run-expectancy table for the half inning in play, then a normal model of 0.48 runs per half inning, variance 0.95), half for walks, hit batters and interference, plus a little for home runs and runs; the last play always goes in. It keeps up to eight (past five only if they matter), in game order, each from 5.5 s before its pitch to 1.5 s after the play settles, overlapping clips merged. `engine.gameAt(w)` maps the city clock into the reel (`reelAt`); each world keeps its own `reelBase`, so a compare view's other year does not restart when this one's plays arrive. `g=` still freezes the game time; `hl=0` in the link or the menu's "Highlights only" plays the whole game on the clock. `99` in the event field (an out with no play recorded: about 390 events in 14 games, 1914-46) is drawn as a common out and captioned as unrecorded.
- **Scripts** (`Game.script`): from the location code (78XD, 9LS, ...) an angle and depth, from the modifier a trajectory (else guessed from who made the play), then the ball's flight, the fielder's run, a throw through each fielder in the scorer's chain (the receiver at the bag first), runners round the bases at about 24 ft/s (17 on a home run trot), held back so an out arrives just after the ball, and the ball back to the pitcher through a cutoff man from deep. The first fielder in a chain already has the ball: only a fielder last in the chain who has it runs to the bag himself.
- **Game clock:** `engine.gameSeconds(w)` = (time of day - the game's anchor minute) x 60 + anchor seconds + city time since the clock was last set. `g=<seconds>` in the link (`^<seconds>` in shot.cjs) freezes it. Find a moment in the browser: `engine.worlds.get(<year>).game.pas` gives each turn at bat's start (`t0`) and pitch times. A node probe of `Game` without the page's dugouts (taken from the bench positions) runs a few seconds off, because runners walking off lengthen some plays and so shift everything after (1938: 3 s by the ninth).
- **Figures:** each player gets his own figure per pose, keyed by id, pose, hand and role, built the first time it is needed (`players.ts castFig`). `figure(kit, pose, seed, { lefty, role })`: role 'bat' puts the helmet on, 'field' and 'catcher' a glove or mitt in every pose and the catcher's gear on. Runs and walks are four and two mirrored poses swapped by distance travelled, and are never mirrored for the hand: the glove side is set after.
- **Motion check:** `node --experimental-strip-types scripts/motion.mts [years]` (about 2 min for all 112 games) steps `Game.frame` at 10 fps and counts jumps (over 3.2 ft in 0.1 s), men drawn twice, men appearing or vanishing away from a dugout, NaNs, and slides (over 5 ft/s for 0.4 s in one pose with no stride). Before the December 2026 fixes it found about 68,000 jumps and 560,000 doubled frames; it is now 0. Run it after any change to `plays.ts`.
- **Tracks outlive their plays:** each play, and each walk's or strikeout's `trail`, keeps per-man segment tracks (`F<team><pos>`, `R<id>`). `frame()` follows a track to its end across turns at bat (the fielder jogging back, the runner trotting off), then draws the default. A new motion must start where and when the man's last track ended (`endOf`; `carry(t)` is where everyone stood just before `t`). A fielder's track is keyed by his place, so after a mid-inning change the new man uses only this turn's tracks.
- **Change of sides:** everyone leaves from `carry(brk.t0)`. A man of the side taking the field who is still out there (a runner left on base) goes in and out again if there is time, else straight to his place. The next batter goes to the on-deck circle, and the extra-inning runner jogs out to second.
- **Leads and holds** (`leadOff`, `leadSpot`, `holdAt`) are functions of the time from the pitch and go on across a change of batter (`pitch` falls back to the last turn's last pitch). Moving along them, the pose alternates the wide stance and a step (`shuffle`; `leadStep` and `setStep` in `players.ts`), about 1.5 ft each.

### Lakefront skyline (towers.md)
- **The white slab behind the scoreboard is Park Place Tower** (1971, 56 storeys); the white one to its right is Gill Park Cooperative (1969), only its south-east block a tower. The 1970 photograph's four towers are two pairs: **3550 and 3600 N Lake Shore Drive are each "I & II"** in the city's records (1961, 1959).
- **The City of Chicago's Building Footprints carry `year_built`**, and OpenStreetMap's `chicago:building_id` joins them: 209 of 217 ids dated. Newer towers come from the building permits (`ydr8-5enu`). Both are on data.cityofchicago.org, now allowed in this environment.
- OSM draws many lakefront towers as **one outline over the whole lot** with the tower's storey count, and some only as `building:part`s under a low outline (Lake Park Plaza, Eight Eleven Uptown, The New York). Extract both.
- **The c.1954 outfield postcard shows more pre-war mid-rises** behind the right-centre bleachers than the model has (only 3750 N LSD there). Probably under the 85 ft cut; not modelled until named (towers.md, Open).
- Sampling facade colours from photos by script fails (camera error of 5-10 px against towers 30-80 px wide picks up sky and windows); read them by eye.

## 4. Code gotchas

- **Coordinates:** feet, home plate at the origin, `+u` along the RF line, `+v` along the LF line. In three.js a point is `(u, y, -v)`. The street grid is rotated:
  - `GE=(0.9964,-0.0842)`, `GN=(0.0842,0.9964)`
  - `toGrid(q) = (q·GE, q·GN)`, `fromGrid(e,n) = e*GE + n*GN`
  - `clarkE(n)` is Clark's centreline; `clarkEdge(n) = clarkE(n) + 34` is the east edge of its sidewalk.
  - Marquee at grid (-147,-174). `ADDISON_N=-251`, `WAVE_S=366`.
- **Turning a plane to face a map direction** `(nu, nv)`: `mesh.rotation.y = Math.atan2(nu, -nv)`. Use `plate()` / `roofBoard()` in `context.ts`.
- **Mirrored text is the most common bug.**
  - `ribbon(st, profile, uvScale, flip)`: a vertical segment faces the field by default. Use `flip=true` to face the concourse or street. A negative `uvScale[0]` mirrors u.
  - `GB.wall(a, b, ...)` is single-sided.
  - For text on a quad, check the render from the side people look at.
- **Canvas text:** match the canvas aspect ratio to the quad's, or the letters stretch. An invalid `ctx.font` string is ignored silently and the previous font stays.
- **context.ts:** a `//` comment inside a one-line block swallows the closing brace, so use `/* */`. TypeScript refuses `a ?? b && c` without parentheses.
- **Hip roofs** in `emit()`: `rise = hs*0.62`, eaves `ov=1.2`. A sign painted on a slope has to use the same numbers; see the Kenmore roof code.
- **Station ribbons:** every station must return the same number of profile points.
- **Camera presets** (`VIEWS` in `park.ts`): give a view a station per era with `eras: [{ to, pos, look }]`, and bound it with `from`/`to`. Read stations through `viewAt(id, year)`, never `VIEWS[id].pos`. Field views before 1923 are in the early park's frame (old plate at the origin); street views are in today's frame. Measure a station's height by casting a ray down in that year (the scratchpad `probe.cjs`), then add about 4 ft over a bench or 5.5 ft standing.
- **Canvas textures on ribbons run upside down when the profile runs downward:** `CanvasTexture` flips Y, so v = 0 (the first profile point) is the bottom row of the canvas. The 1937–2005 bleacher frame is drawn that way on purpose.
- **Game loop:** `players.ts` builds each animated figure once per pose (`alt()`), and `tick(t)` shows one. The crowd moves in the vertex shader (`CROWD_MOTION` in `seating.ts`) on `crowdClock`, using whole multiples of 0.1 Hz so the 10 s loop closes. `engine.animOn` / `animFreeze`; the `g=` link parameter or `G=` env for `shot.cjs` freezes a moment for renders.
- **A figure built visible is a ghost:** `castFig` builds each pose's figure hidden, and `tickGame` shows the one it draws (or its blend copy). Built visible, every pose first reached through the easing left its figure standing at home plate.
- **Frame-by-frame renders before 1923:** the players group sits on the old plate (moved (66, 0, 4), turned -0.084 rad), so a camera given in field feet has to go through that group's `localToWorld`.
- **Thin alpha-tested bars vanish at a distance.** Mipmapping averages the alpha below the cut-off. Thicken the bars, or paint the gaps opaque in the colour of whatever is behind (the Gate F grille).
- **A ribbon with a negative `uvScale[0]` needs a repeating texture.** With clamping, every u falls off the edge and the band shows one edge colour (the plain grey press-box parapet). `canvasTex(..., repeat = true)` is the default; don't pass `false` for a ribbon texture.
- **Bleacher stations run obliquely to the street.** An offset of `set` along a station's direction is less than `set` along the street path's normal, so things placed at `-x.set` on the 2006–14 wall were inside the brick. Place them with `x.wallOut(s)` (`bleacherStreet.ts`).
- **Sidewalk run-off:** each sidewalk band in `context.ts` is followed by a 13 ft band sloping down to the base. On the park side it lies over the apron, so it must match the apron's paving.
- **`canvasMat` in context.ts clamps its texture.** For a tiled use, set `RepeatWrapping` on the map, as the sheathing does.
- **Splitting one file's changes across commits:** a `git diff -U0` hunk can hold parts of two items. Before committing, check the staged tree on its own: `git checkout-index -a --prefix=<dir>/`, link `node_modules`, run `tsc`.
- **Cameras near Clark:** Clark runs on a diagonal. Work from `clarkE(n)` and `scripts/buildings.py`, or the camera lands inside a building.
- **Night:** materials that glow use `nightGlow(mat, day, night, key, 'flood'|'street')`; light banks carry `userData.lamp`. Glare is additive `Points` with `glowTexture()` (no post-processing): one sprite per lamp row, a 150-ft halo per bank.
- **Crowd:** every seat goes through `Crowd.seat(…, p)`; a seat is taken when `hash < p^g`, with `g` from the share (`GAMMA` table in `seating.ts`, solved against the model's seat likelihoods). Re-solve it if the fills in `park.ts` change much.
- **Towers:** never edit `src/data/towers.ts`; change `research/catalog/towers.json` and run `python3 -I scripts/build-towers.py`. Slabs are fractions of the outline's minimum-area rectangle (`frame()`).
- **The car model's front is its `-x` end** (`props.ts carGeo`): a car placed with angle `a` points its tail along `a`. Moving cars use `ang + π`; parked cars on the left of a street piece (sg 1) take the piece's angle, on the right `+ π`. Until D2 the parked cars faced against the traffic.
- **16 vertex attributes at most:** instanced people already use 13 or more (position, normal, cw, cw2, five colours, the 4-slot instance matrix). The walker shader packs the limb tags with the hair weight (`cwl`) and computes `vColor` whole, so three.js's `color` attribute is not read. Otherwise the shader fails with "Too many attributes" and the walkers vanish. In this three.js `vColor` is a `vec4`.
- **Fitted cameras** from `research/tools/resect.py` can sit inside the model's stands (1995, 1970). For far objects, move the camera forward along its view by 40-60 ft; the towers barely shift.

- **The crowd's lean-in follows the pitch, not the loop:** `crowdPitch` (uniform uP, 4.6 at the release) and `crowdCheer` (uCheer) are set by the engine from the game frame; `crowdClock` (uT) only drives the sway. The program cache key is 'crowd-v4'.
- **A live texture must not go into the canvas cache:** `canvasTex(..., keep = false)` for the video board's changing line score, and dispose the one it replaces.
- **Memory when switching years:** each year-world costs 40-65 MB of script memory plus its graphics. Five were kept and only their geometry freed, so textures climbed past 1,000 and phones reloaded the page. Now the engine keeps the years on screen plus the last one (phones) or two shown, and `dropWorld` disposes the geometries, materials and textures only the dropped year used and takes them out of the module caches (`cache.ts registerCache`; register any new module-level cache of three.js things). To check: switch 16 years through the year picker and log `renderer.info.memory` and the heap; textures should stay flat (about 300-600).
- **The backstop is drawn faint on purpose** (the user's request, 19 Dec 2026): the wire screens before 1988 read as a dark veil in photographs, but were drawn at 0.75 opacity and dimmed the whole view from the seats behind the plate. They now match the modern net (`meshTexture` alpha 0.16); the poles, frame and cables stay as they stood. Do not restore the veil.
- **The ball needs a minimum size on screen:** at its true size it is under a pixel beyond about 150 ft (60° view, 600 px), so a home run vanishes off the bat. `players.ts` scales it in `onBeforeRender` to two pixels across, from the camera drawing it; it has to call `updateMatrixWorld()` itself, as the world matrices are already computed by then.
- **Umpires dress by the National League's rules** (Wikipedia, "Umpire (baseball)", Uniforms): navy suits, white shirts and ties to 1969; from 1970 a navy blazer, or a short-sleeved light blue shirt with no coat or tie on hot days; grey trousers and an "NL" cap from 1980; a navy polo with red and white trim and a red N from 1996; black polos from the 2000 postseason. The hot-day test is Retrosheet's temperature (75 F or more) where the schedule has it, else a June to August date (`Lineup.temp`, `umpKit(year, seed, warm)`). The 1930 photograph behind the plate (`public/photos/home-plate-action-1930.jpg`) shows a dark suit coat and **no** outside protector, so the handoff's "balloon in 1930" was a misread; the code keeps the balloon only before 1921.
- **Pose easing:** a figure is one mesh per material, merged from rigid parts, so two poses of one player in one role have the same vertex count and order. `tickGame` slides the old pose's vertices into the new one's over 0.12 s of game time in a scratch copy (`poseBlend`, sharing the target's index and uv), and eases the heading over 0.15 s. Figures with different parts, and any clock jump over 0.5 s or backwards (the reel's cuts), switch at once. A long straight-line blend would shrink a rotating limb, so keep it short.
- **Visiting road uniforms (S8):** `src/data/visitors.ts ROAD` holds the documented road set for each club and year span, and `styleFor` (`uniforms.ts`) lays it over the plain visitor style. Evidence per club is in `research/catalog/visitors-A.md` to `visitors-D.md`. Rules: grey road cloth is left to the era's grey (no `base`); a logo with no free file means `chest: null` (blank, not lettered) and no cap mark; a colour the source gives only as "dark" holds the club's `TEAM_COLOR` and says so; a chest no source shows is omitted, which keeps the plain initial. A featured game's own uniform can differ from the standard set (alternates on Fridays and Saturdays from about 2016): where photographs of that season's road games all show the alternate (Milwaukee 2017-19), use it. To list which featured opponents have no set yet, compare each year's featured game (`pickFeatured` over `public/data/schedule/`) with `roadSet`.
- **The loop's figures must all be in `loopFigures`:** the ten-second loop's catcher was left out, so once Retrosheet's plays took over he stayed crouched behind the plate. When the game's catcher stood up between pitches, or the visitors' catcher came on with the Cubs batting, there were two. Any figure the loop places that the game also draws goes in that list.
- **An outline is not a massing:** OpenStreetMap gives Hotel Zachary one footprint with a 22-ft rounded corner. The 2022 aerials show a two-storey podium on that footprint, a glass slab set back about 25 ft above it, a taller brick block behind, and a drum as wide as the south end, sitting inside the rounded corner. Build such buildings as volumes clipped from the footprint (half-plane clips along and across the main street), not as one extrusion with painted bands. Draw a wall only where a volume is taller than its neighbour on that edge.
- **Measuring along a facade in an oblique photo:** a straight line in perspective maps distance to image position as x = x∞ + k/(s + m). Fix it with the two ends of the facade and one more constraint, such as the ratio of a storey's height at the two ends. A linear reading of the same photo put the entrance tower 30 ft too far south. Expect ±20 ft. Cross-check against a street-level photo that shows what stands under what (which shops are under the terrace).
- **The shadow map is not redrawn every frame** (21 Dec 2026, for smoother camera moves): `renderer.shadowMap.autoUpdate` is off and `engine.shadowDirty` asks for a redraw. It is set by the animation tick (players, traffic, trains, crowd), `setTime`, `setYear`, `setCompare` and a restored context; a frame that only moves the camera reuses the map, which saves about 40% of the draw calls (1,539 to 974 in 2025). Anything new that moves a shadow-casting object outside the animation tick must set `shadowDirty`, or its shadow stays where it was. The split compare view redraws the map for each half, as before.
- **Viewer UI (21 Dec 2026):**
  - `engine.flyTo` turns by heading and pitch (the short way round, no roll) and lifts a long move between two low points over whatever stands between them (`lift`, at most 260 ft), so a street-to-street move no longer passes through the grandstand. Duration grows with distance and turn (0.8-2.6 s). An instant move (`setView(id, true)`, the render scripts) lands on exactly the same camera as before.
  - `engine.setPad(r, b, ease)` slides the framing when the panel opens; scripts call it without `ease`, which is immediate. The standing zoom eases on the wheel and follows a pinch directly. `lens()` updates the projection without resizing the canvas.
  - A change of year fades from a copy of the last frame (`engine.snapshot`, `swapModel` in main.ts). A year the engine does not hold dims the copy and shows "Building <year>" first, painted before the blocking build (0.8-1.6 s here). A drag on the timeline builds only when it rests 450 ms or is let go.
  - The link carries the view and the compare year (`#y=1990&v=marquee`), written only after start-up (`hashLive`): `shot.cjs` reloads the page after loading it, and a hash rewritten during start-up would lose its `t=`, `g=` and `k=`.
  - New body-level elements (`#fade`, `#scrim`, `#toast`, `#building`) are hidden by the render scripts' style tag; anything added inside `#stage` would not be.
  - Turning compare on from a late year, or swapping sides, sets the right-hand year without a fade (`setCompare(y, false)`) and lets the left year's change bring both in with one fade; `loadModel` sets the engine's compare year with the new left year.
  - Under software WebGL each animated frame takes seconds and starves timers and input. To check UI behaviour in Playwright, set `engine.animOn = false` first, or clicks time out. With animation off the game caption hides, and CSS transitions can still read their old value seconds later: neither is a bug.
- **Drawing quality follows the device (22 Dec 2026):**
  - `src/scene/quality.ts` holds five steps (`LEVELS`: Full, High, Medium, Low, Lowest) and the rule that picks one from how long drawn frames take (`Governor`). A step sets the canvas resolution (1 down to 0.54 of the device's), the shadow map (4096 down to 1024; 2048 down to 1024 on a phone), how often moving things redraw the shadow map, the scene tick (30 a second, 20 at Lowest), and from Medium down the lighter crowd figure. `engine.applyQuality` puts a step into effect.
  - **An automated browser is held at Full** (`navigator.webdriver`), so every render script draws what it drew before: six views of 2025 and 1914 came out with 0 pixels different from `main` (clocks frozen with `%100^3`). `?q=auto` turns the rule on there too.
  - The address takes these before the `#`: `?fps` shows the readout (frame time, frames drawn a second, script time, draw calls, triangles, canvas size, shadow map, step), `?q=0` to `?q=4` holds a step, `?q=auto` lets the rule choose. Shift+F shows or hides the readout; a tap on it goes through automatic and each held step. The hash is not used for these because an empty hash starts the marquee walk and `#demo` must be exact.
  - What 2025 costs on a desktop at Full, from the readout: about 2,070 draw calls and 8.66 million triangles in a frame that redraws the shadow map (7.57 million without). The crowd is 27,548 people and 5.56 million of those triangles (180 to 216 each); the lighter figure (100 to 116 each, the one phones always get) makes it 3.28 million. Resolution does nothing for triangles, which is why the crowd is a step of its own.
  - The measure is the time from one drawn frame to the next, shared with the undrawn frames between. A drawn frame's own interval is not enough: the browser hands the picture to the graphics card and returns, so a slow card can delay the following frame instead. The engine tells the rule whether a frame draws because the view changed or only because the scene's clock ticked.
  - A step up tried while the view rests goes back the moment the view moves (three view-drawn frames running), before a frame is late. A step up tried in motion that turns out late is undone and the next try waits twice as long (3 windows, then 6, up to 128, about two minutes). A change of year, view, split or window size resets the wait.
  - If stepping down to Lowest makes frames no shorter, the pace is set by something quality does not touch (a phone saving power draws 30 a second; slow script). The rule then takes that pace as due and puts the quality back. This costs about 7 seconds of lower quality once per page load when the screen's beat could not be read first.
  - `node --experimental-strip-types scripts/quality.mts` runs the rule on 25 made-up devices (fast, slow, 50 and 120 Hz, 30 a second, script-bound, a card working behind the browser, rest and motion by turns). **Run it after any change to the rule.** Node cannot run TypeScript parameter properties, so `Governor` sets its fields in the constructor body.
  - **Not measured on a real device.** The rule has only met made-up frame times and software WebGL (1.2 to 2.9 s a frame, where it goes to Lowest in two changes). The numbers in `LEVELS` and the thresholds are first guesses. Open the page with `?fps` on a phone and an older laptop and note the frame time and the step it settles on before tuning anything.
  - A new lever is one field in `Level` and its handling in `applyQuality`. Anything sized in device pixels must read the renderer (`getPixelRatio`, `drawingBufferHeight`), not `devicePixelRatio`: the ratio now changes while the page is open. The crowd's two geometries hang on `mesh.userData.figure` and share their per-person buffers; `resourcesOf` lists both so a dropped year frees both.
- **A world is built before the sun moves to its year** (`engine.setYear` builds, then calls `setSunDate`): anything read while building, such as the street crowd's game times, passes the date to `sunsetMinute(date)`. Without it 1938's crowd ran on the previous year's sunset, two hours off.

## 5. Render and deploy workflow

```
npm run dev                                   # 127.0.0.1:5173, hot reload
scripts/snapshot.sh /path/to/sd 5181          # frozen build: hot reload breaks renders mid-shot
(cd /path/to/sd && python3 -I -m http.server 5181 --bind 127.0.0.1)
BASE=http://127.0.0.1:5181/app.html W=1280 H=800 \
  node scripts/shot.cjs outdir "2008:s8:0,0,30,495,80,45,20"   # year[@minutes]:name:u,v,h,lookU,lookV,lookH[,fov]
python3 -I scripts/sheet.py sheet.jpg outdir/*.png            # contact sheet
node scripts/errors.cjs 1950                                   # page errors for one year
node --experimental-strip-types scripts/quality.mts            # the drawing-quality rule on made-up devices
node scripts/ui.cjs outdir desk 1440x900 2025 shot:a click:#q-info wait:1500 shot:b   # the whole page, interface included
python3 -I scripts/buildings.py public/data/context.json --box 440 560 -100 330   # OSM buildings by grid box
npx tsc --noEmit
npm run deploy                                # builds, copies to index.html + assets/ (committed for Pages)
```

- To rebuild a snapshot that is being served, build to a new folder, empty the served folder (`find . -mindepth 1 -maxdepth 1 -exec rm -rf {} +`) and `cp -a` the new build in; there is no `rsync` here.
- Check a street camera's first frame before queueing more: a camera a few feet off the kerb can land inside a building (Gate D at (430,-240), the corner terrace at (-300,-280)).
- Each shot takes 1-3 minutes (software WebGL). Run one shot per command in a loop in the background, logging to a file. **Never run two batches into the same folder.**
- After `npm run deploy` and a push to `main`, Pages updates in about a minute. To confirm, compare `sha1sum assets/app.js` with `curl https://willyclayton.github.io/wrigley/assets/app.js?nc=$RANDOM | sha1sum`.
- Edit `app.html` and `src/`, never `index.html`.
- **Gallery photos** (`public/photos`, `public/data/photos.json`): only public domain, CC0, CC BY or CC BY-SA, checked against the Commons API (`prop=imageinfo&iiprop=extmetadata`) one title per request. `upload.wikimedia.org` answers 429 to bulk downloads from here; the surveys' copies in `research/img/` are the same files, so check each is uncropped (aspect ratio against the original) and never publish one larger than its original.

## 6. Open questions (good next targets)

- Two-level rooftop stands 2010-2025: row counts per building. W5's two projecting bays; 3643-45's two bay towers.
- The Kenmore roof's wording 2009-2025: Horseshoe Casino (2009-12) rests on text only, and from 2013 the roof is drawn without words; the start year of the Budweiser roof (assumed 1994).
- 3631 billboard faces 1915-28, 1930s-40s and 2011-24 (the 2010 face is held); when each face changed.
- Whether 3627-3633 Sheffield stood through the 2025 season (the model removes them after 2024).
- The CF scoreboard face 1923-36; ivy 1938-53; the foul-pole screen 1979-98.
- No exterior street photo for 1924-38, and only one for 1960-96 (Clark and Addison, 1987, Flickr 30124670243); no photo of the back of the scoreboard before 2003.
- Bars with dates but no viewed photo (bars.json): Bernie's, Casey Moran's, Merkle's, Wrigleyville Dogs, Old Crow, Deuces. 45 Commons candidates are listed there with metadata only (upload.wikimedia.org refused this client).

## 7. Marquee walk and rendering progress

### Live walkthrough · c11ff10

- GitHub Pages served the previous build briefly after push. Verified the deployed HTML, JS and CSS by SHA-256 against the commit with a fresh query parameter.
- In 2025, start outside Gate 3 and walk the 235-foot route in about 43 seconds. A point on the old route could pass through a closed gate. The new gate is open and the camera follows the stair pitch at stations 44–45. The path, concessions and seat are interpretations of the model, not a survey.
- Sampled the route every two feet at three heights against 879 opaque, non-instanced meshes. No intersections in that sample. Crowd clearance is separate. Look around at the turns and after sitting when testing changes.
- Touch and desktop control checks covered pause, skip, explore and the 1937 → 1936 → 2025 comparison. Physical phone frame rate remains unknown.

### Rendering work · crowd-detail

- The audience is most visible at the stairs and in the last rows before the camera sits down. Reuse the crowd batches and ten-second clock. Let heads turn separately and settle as the pitch arrives. The 2025 clothing mix and the fan jerseys with retired numbers are illustrative, not counts from a game photograph. Preserve the S7 palette and historical clothing elsewhere.
- Bake the strip positions and wall edges into a 512 × 512 RGBA plan. Red carries broad falloff, green the concentrated light near the ceiling, blue wall contact and alpha the fixture height. This gives the concourse its own lighting without adding a shadow-casting light per fixture. The spill is an approximation and does not trace occlusion.
- A paused camera polling its clock was forcing a render on every browser frame. Only redraw on changes, including drag, game updates and time-of-day changes.
- The first shirt shader passed TypeScript but dropped nearby fans in Chromium. A literal escaped newline hid a varying declaration. Check the WebGL console as well as page errors and inspect front and back numbers. Use scripts/walk-check.cjs against the built site to capture five repeatable angles at each screen size.
- In the touch test scene, the first jersey build gave 603 seated fans close detail. Limiting that detail to the seat and cross aisle cut this to 153. The lower deck kept all 15,106 spectators and 24 crowd batches. Summing instance count × indexed triangles across these batches dropped from 2,429,994 to 1,801,434 (−25.9%). This measures modeled geometry before culling, not GPU time.
- Compare the 164-foot frame at the brick stair entrance for warm light around fixtures and darkening along wall bases. Next checks are frame pacing and thermal behavior on a real phone, then replacing the flat concession artwork with recessed windows and modeled counters using dated references.

### Concourse architecture · crowd-detail

- Review the walk at 139 feet from the side to judge depth and again at 164 feet facing the stairs. The previous back bar was a single texture in front of a solid brick wall. Opening the wall let us put the menu, bottles and server behind the register while retaining the old counter footprint.
- The service bays, rolled steel profiles and overhead utilities are an interpretation for the 2025 walk. The source photographs described in the feature record do not locate individual fixtures. Keep these details out of historical years pending dated evidence.
- A wall split horizontally at the height of the shutters restarted its brick UVs. Build full-height sections between windows and align the vertical texture origin on the headers. Batch the menus and the sections separately. The bay equipment uses one batch each for painted parts, steel and lamps.
- The final geometry check counted 128 opaque non-instanced concourse meshes with 55,778 triangles and finite positions. There were 153 meshes and 38,766 triangles in the first recessed-window build. Batching reduced mesh count even with the additional pipes and housings. These counts exclude crowds and transparent effects.
- Rechecked the 234.69-foot walk against 841 opaque non-instanced meshes in the park and facade. Two-foot segments at eye height, 2.3 feet below and 0.7 feet above found no crossings. This covers the guided centerline, not free exploration.

### Navigation and live demo · showcase

- The year was behind an exit on first arrival. Expose it from both tours, keep the six season shortcuts visible above the full grid, and let either side of Compare open the same picker. On desktop the six shortcuts also live in the explorer dock. On a phone the route from 1914 to 1970 is Year → 1970.
- The direct entry point is #demo. Eight chapters use the real scene and clock. Two short excerpts use the walk path. The upper deck compares 1970 and 2025 from the same camera. A drag or a divider arrow key pauses autoplay. Chapter timing begins after the model is ready. Reduced-motion visitors start paused and can step through still views. The last stop reads the season record from the data file and opens the existing archive tabs.
- The first phone check exercised all eight stops. The live divider moved off center on its own and accepted a drag to 29% width. Independently rendered a 1970/2025 split in Chromium and verified the season handoff and a 1914/1970 pair using the two separate pickers. A one-frame capture is useful for appearance, not for estimating frame rate.
- In the 2025 concourse, increasingly positive station depth faces the queue. Using the opposite sign hid the lanterns inside the stair jambs. Verified the corrected fixtures in a portrait render. The lamps, trims and second rail are inferred. Sampled the 234.69 ft walk at three heights against 831 opaque non-instanced meshes with no crossings.
- Run scripts/showcase-check.cjs against a frozen build for keyboard, reduced-motion and year-picker regression checks. LAYOUT_ONLY=1 bypasses GPU draw calls. Use actual rendered frames separately to catch visual problems. Check the entire demo on a physical phone and a presentation laptop before an external presentation.

### Field reveal and the evening demo · field-reveal

- The old demo stopped the concourse excerpt at 172 feet and cut straight to the seat. Join the second and third chapters at 177 feet on the existing route. Preserve orientation and zoom across the join, skip the snapshot transition there and slow the final descent into the seat. A mobile-layout trace measured 0.18 feet between samples at the join with no fade. The final position matched the seat within 0.001 foot. This test suppressed rendering and does not measure frame rate.
- The chapter list pairs each stop with a related image from public/data/photos.json. Approximate dates, source links, credit and license come from that catalog. These archival views are context, not alignment references. Pause for the dialog and return to the same playback state on dismissal. The header keeps the back control reachable above long captions.
- The upper-deck evening chapter runs from 68 minutes before local sunset to 60 minutes after on the featured game's date. The visitor can drag the time control and retain that light with Explore here. The tower shader groups lit windows by apartment, with simulated colors and occupancy. Reduced motion opens on the lit field with manual controls.
- Inspected phone and desktop Chromium frames at twilight, night and the seat. The automatic lighting test reached over 95% floodlight intensity. The archive checks in scripts/showcase-check.cjs exercise all eight photos, their credits and keyboard time selection. Real phone thermal performance and playback on a presentation laptop remain unmeasured.
