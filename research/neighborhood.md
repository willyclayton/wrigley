# Around Wrigley Field, 1914-2025: what stood on the facing blocks and west of the park

Companion data: `research/neighborhood.json` (429 buildings from `public/data/context.json` within ~520 ft of the park block, plus `lost`, `rooftops`, `signs`, `transit`). Images: `research/img/neighborhood/`. Coordinates are context.json feet (origin home plate, +u right-field line, +v left-field line).

## 0. Method, coverage and honesty about limits

| Evidence | What it gave | Limits |
|---|---|---|
| Sanborn 1894, Chicago vol. 9, sheets 99/100/101/115/116/117 (LOC, https://www.loc.gov/item/sanborn01790_001/) georeferenced to context.json by street centre-lines; every present footprint tested for overlap with a built (coloured) area | 292 footprints on lots vacant in 1894 (built 1895 or later); 79 on lots with a different/smaller 1894 building; 44 coinciding with an 1894 building; 14 not testable (inside park) | Only a lower bound. Registration checked by eye: surviving 1894 buildings (950 W Addison, Wilton Ave flats, Patterson houses) land exactly on their OSM footprints; error about 10 ft on sheets 116/117/100/115, rougher on 99/101 |
| LOC 1951 oblique aerial (Grogan, https://www.loc.gov/item/2024687346/) and LOC panorama of July 27 1929 (https://www.loc.gov/item/2007663541/), the 1914 panorama in `public/photos/`, a 1978 Commons photo | Upper bounds for the facing rows only; lost buildings | Read by eye; obliques, so positions approximate |
| Wikipedia (History of Wrigley Field, Wrigley Field, Wrigley Rooftops, Addison station, Chicago and Evanston Railroad, Chicago Surface Lines) | Dated events | |
| Web-search result summaries (chicago-l.org, Block Club, DNAinfo, Chicago YIMBY, blogs) | Dated events | The pages themselves could not be opened from this session; facts are from search summaries and are flagged in notes |

Not available: the 1923 Sanborn vol. 9 and its 1950 revision (LOC catalogues them but has no scans online); Cook County Assessor / City of Chicago footprint `year_built`; Chicago Historic Resources Survey. These are the sources that would turn most "1895 or later" entries into real dates.

**Result (429 buildings):** 18 have a single construction year (15 documented, mostly the 2017-19 Cubs developments and the park's own structures; a few estimated); 316 are "map-range", of which 289 have only the lower bound 1895, 16 on the facing rows also have an upper bound from a photo (1914, 1929 or 1951), and 26 are bounded "1894 or earlier"; 91 have no evidence (`built: null`, confidence null). No year was guessed.

Practical reading for the model: in 1894 the neighbourhood was about one-third built; nearly all of the present three-flats went up between about 1895 and 1915 (this is the general Lake View pattern, and the photos agree: the 1914 panorama already shows the big flat block north of Waveland, the 1929 panorama shows Sheffield complete). So for 1914 the surroundings were already mostly built, but not with exactly today's set: the errors in the present model are specific, and listed in section 8.

## 1. The park site before 1914

- 1894 Sanborn sheet 116 shows the block (Addison-Waveland, Sheffield-Stella Ave tracks) nearly empty: **Eliza Hall** (3.5-storey brick, built 1893), the **president's house** (2-storey brick, 1892, at the Waveland/Sheffield corner), and a 1-storey frame **mission chapel** facing Addison (chapel dated 1891 by Wikipedia). Four **professors' houses** were added by 1899 along Waveland west of Eliza Hall and down Seminary. Polygons for the first three are in `lost[]`. Confidence: documented (map + Wikipedia).
- Work on Weeghman Park began Feb 23 1914. Eliza Hall and the president's house stayed standing just beyond the left/centre-field fence all of 1914 (both visible in the April 1914 panorama: Eliza Hall behind the left-field scoreboard, the dark gabled president's house to the right). The fence was moved back about 25 ft in late April 1914, taking Eliza Hall's porch. "The old seminary buildings beyond left field" were demolished in **March 1915** for bleachers. Whether the professors' houses went in 1914 or 1915 is not established.
- Source: https://en.wikipedia.org/wiki/History_of_Wrigley_Field ; images `wc_Chicago_Lutheran_Theological_Seminary_circa_1900.jpg`, `wc_Eliza_Hall_...jpg`, `sanborn1894_v9_s116_overlay_park_block.jpg`.

## 2. West of the park: the triangle between Clark, Waveland and the ballpark

| Period | What stood there | Confidence |
|---|---|---|
| 1885-1973 | **Chicago & Evanston RR** (CM&StP "Milwaukee Road" from 1900), double track down the middle of Stella/Seminary Ave along the park's west wall, curving SW across Clark just north of Addison. Opened May 1 1885; passengers to 1917; freight after. Last train past the park reported 1973, line cut back to near Racine/Newport; rails stayed in the pavement (a piece survives in the Waveland sidewalk). Track centre-line polygon in `lost[]`. | opening documented; 1973 from enthusiast sources |
| 1894 | **Peter Connors coal yard** in the triangle north of the curve (office on Clark); **Wm. E. Dee sewer-pipe yard** with two long sheds at the NW corner of Clark/Addison. | map |
| c.1900 | Wikipedia names the "Hildebrandt Coal Factory" across the tracks from the seminary. | single source |
| 1920-1960/61 | **Collins & Wiese coal yard**: five concrete silos (demolished 1961), tipple, rail spur. The 1951 aerial shows the silo cluster close to Clark about level with third base/short left field, freight cars on the spur between the silos and the park, a "SAHARA COAL" fence billboard along Clark, and cars parked on Seminary. The Clark/Addison corner (Dee yard site) was by then a **parking lot**. | 1920/1961 from a blog (search summary); layout from the 1951 photo |
| 1961-c.2014 | Surface **parking** (Cubs lots) with one-storey businesses on Clark: a **donut shop and car wash** on the 3600 block (land bought by the Cubs in 2005), and from about 1980 a **McDonald's** with its lot at 3620 N Clark plus, later, a Cubs Store next to it. Ice houses: none found in any source. | end dates documented; start dates not found |
| 2014-17 | Seminary Ave stub vacated; triangle excavated (Oct 2014) for the clubhouse; Cubs Store razed Feb 2016, McDonald's closed Mar 1 2016 and razed from Mar 21. **Plaza (Park at Wrigley / Gallagher Way) and the 6-storey office building at 1101 W Waveland opened April 10 2017.** | documented |
| 2018 | **Hotel Zachary** opened March 28 2018 on the McDonald's site. | documented |

Model corrections: the track should persist to about 1973, not end with the coal yard in 1960; the silos (five, 1920-1961) belong further north than the present placeholder (u -285..-313, v -55), at roughly v 100-250 near Clark, but the exact footprint needs the 1923/1950 Sanborn; before 1920 show an open coal yard with low sheds and piles rather than silos.

West side of Clark (Clark frontage facing the triangle): Bernie's (3664 N Clark) sits on the footprint of an 1894 2-storey frame store, so it may be the same building altered (estimated); 3658-3660 N Clark are post-1894; the Cubby Bear (1059 W Addison) lot is not dated.

## 3. North side: Waveland, Seminary to Sheffield

- 1894: only three frame houses (old nos. 1308-1312, on the lots of today's 1048/1044/1040-42) and a 2-storey frame house at the Kenmore NE corner; everything else vacant, including the firehouse lot.
- **3701 N Kenmore / 1010 W Waveland** (sloping-roof house): press gives c.1890; an 1894 frame house is on the lot. Built 1890 (documented, low precision).
- **Engine Co. 78, 1052 W Waveland**: present two-storey house 1915 (single secondary source); the company was in an earlier frame house from 1884, whose site I could not place (the 1894 map shows this lot vacant).
- **3700-06 N Sheffield** (NW corner Sheffield/Waveland): 1895-1914; the long 3-storey block is visible in the 1914 panorama.
- **1032-34 W Waveland**: 1895-1929 by photo (light 3-storey block in the 1929 panorama; JSON gives the safer 1951 bound).
- **1038, 1040-42, 1048, 1050 W Waveland**: lots built after 1894; no upper bound. A 1978 photo (`wc_Wrigley_Rooftops_780819b.jpg`) still shows two frame gabled houses in this row either side of a 3-storey brick flat with twin pediments, so the row was not uniformly brick three-flats until late; which lots these are is not resolved.
- **1044 W Waveland (Brixen Ivy)**: modern, purpose-built for rooftop viewing; estimated 1999-2010. Draw an older 2-storey frame house on this lot before then.
- **Caretaker's house (1053 W Waveland)**: 1923.
- NE corner Waveland/Sheffield (now a parking lot): a white one-storey **gas station** with service bays in 1951; dates unknown.

## 4. East side: Sheffield, Addison to Waveland

- 1894: only **950 W Addison** (4-storey brick flats, still standing: built 1894 or earlier) and a 2-storey brick house on the 3619 lot. The "L" was not yet there.
- 1929 panorama: unbroken row of 2-3-storey flats (one with a conical turret), with an "ATLAS SPECIAL" roof billboard. So 3637, 3639, 3643-45, 3649, 3651: **1895-1929**; 3609-11, 3617, 3621-25, 952-56 W Addison: **1895-1951** (1929 view does not reach them clearly). 3619: 1951 or earlier, possibly incorporating the 1894 house.
- **3627, 3631, 3633 N Sheffield** (Skybox on Sheffield, the Torco building, Lakeview Baseball Club/"Eamus Catuli"): three-flats of about 1900, **demolished 2025-26**. They are absent from context.json, so the model has a hole there in every year; they should be drawn from the start to 2025 (see `lost[]`).
- **Murphy's Bleachers (3653)**: hot-dog/beer stand (Ernie's Bleachers) from the 1930s, tavern built in WWII (1941-45), Ray's Bleachers 1965, Murphy's 1980; upper floor/deck later. In 1914-30 the corner should be empty or a small stand.
- Temporary bleachers were built over Waveland and Sheffield for the 1929, 1932 and 1935 World Series only.

## 5. South side: Addison, Clark to Sheffield

- 1894: almost empty; a 2-storey frame store at the Clark corner and a few frame cottages.
- 1951 aerial: 2-storey brick store at the Clark corner (3555 N Clark, 1895-1951), 1031-35 W Addison (3-4 storeys, 1895-1951), low shops and garages, a 5-6-storey **"Cubs Park Storage Co." warehouse** set back mid-block, flats with rear porches, and a **filling station** with car lot at the Sheffield corner.
- The eastern two-thirds (Starbucks, Goose Island, Salt & Pepper Diner, Mullen's) was wrecked June-Aug 2016; **Addison & Clark** (148 apartments, retail) broke ground Aug 4 2016 and opened 2018-19. Before 2016 the model should show low 1-3-storey shops, not the present block.
- 1923: a bomb damaged the Addison/Sheffield entrance (Oct 14 1923); 2023 (from memory, unverified): DraftKings Sportsbook addition at that corner.

## 6. Rooftop grandstands

- Watching from roofs is as old as the park; 3619 N Sheffield sold roof admission for the 1938 World Series. Until the 1980s there were no structures, just people on flat roofs (1978 photo shows about a dozen people on one Waveland roof, no stands).
- First formal club: **3633 N Sheffield, 1988**; **3627 N Sheffield, 1993**; 1050 W Waveland "dates to 1999" (weak). Per-building years for the others were not found.
- Jan 2004 settlement with the Cubs (17% of revenue to 2023) and city licensing led to the rebuilt, engineered steel bleachers on nearly all 16 buildings in 2004-08 (3639's steel double deck was published in Dec 2008).
- Suggested modelling: none before 1988; one or two 1988-93; a few by 1998; all by 2004-08. The current single `from: 1998` switch is a reasonable midpoint but overstates 1998 and understates 2005+.
- context.json rooftop polygons 1265774515/6/8/9 (u -306..-366, v 55-184) sit west of the park on no building: they are not rooftop stands and should not be drawn as such.

## 7. Signs

Bismarck Garden (later Marigold Gardens) sign on the future Torco building from 1914; "Atlas Special" billboard on a Sheffield roof 1929; Baby Ruth neon on a Sheffield roof mid-1930s to early 1970s; Torco on 3631 N Sheffield early 1970s to early 2000s; painted sloping roof at 3701 N Kenmore since at least the 1940s (Budweiser until 2008, Horseshoe Casino 2009, then United and others); "Eamus Catuli" on 3633 until 2025; "Sahara Coal" fence on Clark in 1951. Details and sources in `signs[]`. Exact addresses for Baby Ruth and Atlas are not confirmed.

## 8. Transit and streets

- **Elevated**: Northwestern Elevated opened May 31 1900, Addison station June 6 1900 (side platforms); rebuilt with an island platform 1994. Present for every model year.
- **Streetcars**: Clark St cars until Sept 8 1957 (visible in the 1951 aerial). No streetcar line on Addison was found.
- **Paving**: not found in any source; c.1900 photo shows unpaved Sheffield, 1914 photos show kerbed, surfaced streets.

## 9. What the model should change (priority order)

1. 1914: draw Eliza Hall and the president's house beyond the outfield fence (to March 1915).
2. All years to 1973: railroad track in Seminary Ave; 1920-1961 five silos further north than now; before 1920 an open coal yard.
3. Hide Hotel Zachary, the 1101 W Waveland office building, Addison & Clark, Brixen Ivy and the west-side "rooftop" polygons before their dates; show parking/McDonald's (c.1980-2016) instead.
4. Add the three demolished Sheffield three-flats (to 2025) and the lost Addison south-side row (to 2016).
5. Murphy's corner: empty/stand before WWII. Gas stations at Waveland/Sheffield NE and Addison/Sheffield SW in mid-century.
6. Rooftop stands by era as in section 6.
7. Everything else within 500 ft: no evidence against being present in 1914 except the specific cases above, but equally no proof; `built_range` [1895, null] means "after 1894, year unknown".

## 10. Still unknown

Construction years for about 380 ordinary flats (needs 1923/1950 Sanborn or assessor data); professors' houses' demolition year; exact silo footprints; the year the rails were lifted; start dates of the McDonald's-era car wash/donut shop; dates of both gas stations and the Cubs Park Storage warehouse; the earlier (1884) Engine 78 house location; per-building rooftop-stand years for 13 of 16 buildings; paving; ice houses.
