# Year audit: model against dated photographs

Audit of the committed model (`2d9c29f`, base build on port 5182), 27 December 2026. No code was changed.
Cameras are in `research/realism/cameras.json`: the brief's shot format plus `quality` and `note`.

How to read it:

- **fitted**: solved from known points; position differences count. **estimate**: solved with assumptions, or set by eye close to the picture; only large position differences count. **guess**: placed by eye; only missing, extra or wrongly coloured things count.
- "Contradicted by photo" means that the picture shows it otherwise. "Not visible / unknown" is listed apart and is no reason for a change.
- Light, tree shape and turf tone are left out: other agents have them.
- The year span says where the same object is drawn. Beyond the photo's own year it is the last state seen, so an assumption.
- Source files are the likely place, not confirmed by a trace.

## 1. Coverage

"Photo-backed" means that a dated picture is on disk. "Cited" means that the catalog or matches files name a picture for the year but it is not on disk, so this audit could not look at it. "Held" means no picture at all: the model carries the last state seen.

| Year | Status | Rows in catalog and matches | Photo on disk |
|---|---|---|---|
| 1914 | photo-backed | 28 | interior only |
| 1915 | cited, no picture on disk | 3 | none (cited only) |
| 1916 | held | 0 | none; between 1915 and 1917 |
| 1917 | cited, no picture on disk | 1 | none (cited only) |
| 1918 | held | 0 | none; between 1917 and 1920 |
| 1919 | held | 0 | none; between 1917 and 1920 |
| 1920 | cited, no picture on disk | 1 | none (cited only) |
| 1921 | held | 0 | none; between 1920 and 1922 |
| 1922 | cited, no picture on disk | 2 | none (cited only) |
| 1923 | cited, no picture on disk | 4 | none (cited only) |
| 1924 | cited, no picture on disk | 1 | none (cited only) |
| 1925 | cited, no picture on disk | 1 | none (cited only) |
| 1926 | held | 0 | none; between 1925 and 1928 |
| 1927 | held | 0 | none; between 1925 and 1928 |
| 1928 | photo-backed | 1 | interior only |
| 1929 | photo-backed | 8 | interior only |
| 1930 | photo-backed | 1 | interior only |
| 1931 | cited, no picture on disk | 2 | none (cited only) |
| 1932 | held | 0 | none; between 1931 and 1935 |
| 1933 | held | 0 | none; between 1931 and 1935 |
| 1934 | held | 0 | none; between 1931 and 1935 |
| 1935 | cited, no picture on disk | 2 | none (cited only) |
| 1936 | held | 0 | none; between 1935 and 1938 |
| 1937 | held | 0 | none; between 1935 and 1938 |
| 1938 | photo-backed | 1 | street or aerial |
| 1939 | photo-backed | 1 | street or aerial |
| 1940 | cited, no picture on disk | 1 | none (cited only) |
| 1941 | held | 0 | none; between 1940 and 1943 |
| 1942 | held | 0 | none; between 1940 and 1943 |
| 1943 | cited, no picture on disk | 1 | none (cited only) |
| 1944 | cited, no picture on disk | 2 | none (cited only) |
| 1945 | held | 0 | none; between 1944 and 1950 |
| 1946 | held | 0 | none; between 1944 and 1950 |
| 1947 | held | 0 | none; between 1944 and 1950 |
| 1948 | held | 0 | none; between 1944 and 1950 |
| 1949 | held | 0 | none; between 1944 and 1950 |
| 1950 | photo-backed | 1 | street or aerial |
| 1951 | photo-backed | 9 | street or aerial |
| 1952 | held | 0 | none; between 1951 and 1953 |
| 1953 | cited, no picture on disk | 1 | none (cited only) |
| 1954 | photo-backed | 1 | interior only |
| 1955 | held | 0 | none; between 1954 and 1958 |
| 1956 | held | 0 | none; between 1954 and 1958 |
| 1957 | held | 0 | none; between 1954 and 1958 |
| 1958 | photo-backed | 2 | street or aerial |
| 1959 | held | 0 | none; between 1958 and 1970 |
| 1960 | held | 0 | none; between 1958 and 1970 |
| 1961 | held | 0 | none; between 1958 and 1970 |
| 1962 | held | 0 | none; between 1958 and 1970 |
| 1963 | held | 0 | none; between 1958 and 1970 |
| 1964 | held | 0 | none; between 1958 and 1970 |
| 1965 | held | 0 | none; between 1958 and 1970 |
| 1966 | held | 0 | none; between 1958 and 1970 |
| 1967 | held | 0 | none; between 1958 and 1970 |
| 1968 | held | 0 | none; between 1958 and 1970 |
| 1969 | held | 0 | none; between 1958 and 1970 |
| 1970 | photo-backed | 7 | interior only |
| 1971 | held | 0 | none; between 1970 and 1977 |
| 1972 | held | 0 | none; between 1970 and 1977 |
| 1973 | held | 0 | none; between 1970 and 1977 |
| 1974 | held | 0 | none; between 1970 and 1977 |
| 1975 | held | 0 | none; between 1970 and 1977 |
| 1976 | held | 0 | none; between 1970 and 1977 |
| 1977 | photo-backed | 3 | street or aerial |
| 1978 | photo-backed | 2 | interior only |
| 1979 | held | 0 | none; between 1978 and 1981 |
| 1980 | held | 0 | none; between 1978 and 1981 |
| 1981 | cited, no picture on disk | 5 | none (cited only) |
| 1982 | cited, no picture on disk | 1 | none (cited only) |
| 1983 | held | 0 | none; between 1982 and 1987 |
| 1984 | held | 0 | none; between 1982 and 1987 |
| 1985 | held | 0 | none; between 1982 and 1987 |
| 1986 | held | 0 | none; between 1982 and 1987 |
| 1987 | cited, no picture on disk | 1 | none (cited only) |
| 1988 | photo-backed | 11 | interior only |
| 1989 | held | 0 | none; between 1988 and 1990 |
| 1990 | cited, no picture on disk | 3 | none (cited only) |
| 1991 | held | 0 | none; between 1990 and 1993 |
| 1992 | held | 0 | none; between 1990 and 1993 |
| 1993 | cited, no picture on disk | 2 | none (cited only) |
| 1994 | photo-backed | 2 | interior only |
| 1995 | photo-backed | 7 | interior only |
| 1996 | cited, no picture on disk | 3 | none (cited only) |
| 1997 | photo-backed | 5 | interior only |
| 1998 | cited, no picture on disk | 1 | none (cited only) |
| 1999 | cited, no picture on disk | 1 | none (cited only) |
| 2000 | cited, no picture on disk | 3 | none (cited only) |
| 2001 | held | 0 | none; between 2000 and 2002 |
| 2002 | cited, no picture on disk | 2 | none (cited only) |
| 2003 | photo-backed | 18 | street or aerial |
| 2004 | photo-backed | 8 | street or aerial |
| 2005 | photo-backed | 39 | street or aerial |
| 2006 | photo-backed | 48 | street or aerial |
| 2007 | photo-backed | 61 | street or aerial |
| 2008 | photo-backed | 55 | street or aerial |
| 2009 | cited, no picture on disk | 50 | none (cited only) |
| 2010 | photo-backed | 59 | interior only |
| 2011 | cited, no picture on disk | 27 | none (cited only) |
| 2012 | photo-backed | 48 | street or aerial |
| 2013 | cited, no picture on disk | 19 | none (cited only) |
| 2014 | photo-backed | 27 | street or aerial |
| 2015 | cited, no picture on disk | 45 | none (cited only) |
| 2016 | photo-backed | 104 | street or aerial |
| 2017 | photo-backed | 35 | street or aerial |
| 2018 | photo-backed | 50 | street or aerial |
| 2019 | photo-backed | 4 | street or aerial |
| 2020 | cited, no picture on disk | 6 | none (cited only) |
| 2021 | photo-backed | 9 | street or aerial |
| 2022 | photo-backed | 21 | street or aerial |
| 2023 | cited, no picture on disk | 4 | none (cited only) |
| 2024 | photo-backed | 43 | street or aerial |
| 2025 | photo-backed | 33 | street or aerial |

No photograph of any kind (49 years): 1916, 1918, 1919, 1921, 1926, 1927, 1932, 1933, 1934, 1936, 1937, 1941, 1942, 1945, 1946, 1947, 1948, 1949, 1952, 1955, 1956, 1957, 1959, 1960, 1961, 1962, 1963, 1964, 1965, 1966, 1967, 1968, 1969, 1971, 1972, 1973, 1974, 1975, 1976, 1979, 1980, 1983, 1984, 1985, 1986, 1989, 1991, 1992, 2001.

Exterior gaps that matter most: no street photograph of the facade on disk for 1914-37, 1959-76 or 1979-2002 (the 1987 Clark and Addison photo is cited only); 1977 shows only Sheffield Avenue. The whole 1960-87 facade is a reconstruction.

During the audit the research agent put about 80 new pictures in `research/img/realism-new/` (among them 1928, eight frames of Sheffield Avenue in 1977, 2005, 2014, October 2016, January 2025 and November 2025). They are counted in the table. I looked at them on contact sheets only; they still need cameras and pairs.

## 2. Differences contradicted by a photograph, ranked

Pixel positions are in the photo as shown in the pair (1280 wide unless noted). Short names (sw22, c19 ...) are the entries in `cameras.json`.

### A. Breaks the match at first look

- **D01. Rear wall of the upper deck: open arches (1928 to the 1950s, held to the end of the 1960s and after).** `marquee-snapshot-1939.jpg` top left, `aerial-postcard-tichnor.jpg` (p38, fitted), `aerial-linen-postcard-1950.jpg` (p50, fitted), `1951_aerial_grandstand_grogan.jpg`, `1958_aerial_clark_addison_14892326362.jpg`. All five show tall, dark, open segmental arches, one to a bay, round the whole curve, broken by short runs with a few small square windows. Model: a closed white wall with a pair of small windows in every bay and only a ghost of an arch. The arches are the strongest thing in every aerial. `upperRear.ts` rearTexture, rearWall.
- **D02. Dormers are ramp houses, not eyebrows (1928-58, probably to the 2015 works).** Same five pictures, and the 1958 aerial best of all (400,250): each dormer is a long pale-walled house with a flat or shallow roof that runs from the rear wall right across the terrace roof to the street edge. Model: a short curved hood that tapers to nothing halfway. `upperRear.ts`.
- **D03. Bleachers from behind, below the scoreboard (2015-25).** LARGELY DONE (28 December 2026): deck, food stand, pale girder and columns, hedge, chain-link, standing crowd and the scoreboard's back rebuilt; open: green boxes and stairs beside the upper stand, equipment under it, heaters, flagpoles. The posts along Sheffield are real. Original note: cf22 bottom centre (fitted): an open two-level green steel concourse with stairs, curved cream canopies and a round deck. Model: a tall blank grey curved wall with columns, plus about a dozen tall green posts that are not in the photo. `bleacherStreet.ts` deck2015, `park.ts` bleacherOuter.
- **D04. Sheffield and Addison corner (2022-25).** sw22 (1160,440) (fitted): a pale steel frame going up behind a fence. `2025_sportsbook-rightfield-gate_4923.jpg`, `2025_addison-sheffield-corner-sportsbook_4921.jpg` (winter 2024-25): the finished two-storey dark green steel and glass building with a curved corner. Model in 2022: an empty brick plaza. The finished state was not checked in a render. `facade.ts`, `park.ts`, `plaza.ts`.
- **D05. Block south of Addison at Clark (about 2018-25).** sw22 right edge, cf22 upper left (fitted): a dark grey metal building with yellow-green sedum roofs, brick only in part, and a low white-roofed building. Model: a red-brown brick block with plain grey roofs. `modern.ts`, `context.ts`.
- **D06. Dark green windowless boxes at both ends of the grandstand (2015-25).** cf22 (180,1100) and (1145,1105) of the pair, s22 (1110,1360) (fitted): open seating and flat open roof decks, and a dark glass and steel gate front at the Waveland end. `bleacherStreet.ts` streetEnds2006, `park.ts` backs2015.
- **D07. Upper-deck end frames (all steel years).** s22 (980,1240 of the pair) (fitted), the 2018 left-field gate photo, `realism-new/Wrigley_Field_(24090297285).jpg.jpg`: raked trusses following roof and seats, a lattice column, a stepped seat underside. Model: one big white box with an X. `park.ts`, `exterior.ts`.
- **D08. West side, stair tower and bridge at bays 10-14 (2016-25).** w24 (610,350), n24 right (fitted), w18 (750,440) (fitted): a green steel stair tower and bridge. Model: missing. In 2018 also a large "Gallagher Way" sign and an open steel gate and deck. `facade.ts`, `plaza.ts`. (New uncommitted work in `westDeck.ts` may cover this; not checked.)
- **D09. Rear upper wall behind home (about 1996-2014, and still in October 2016).** `2007_clark_addison_overall_highsm64239.jpg`, `realism-new/Wrigley_Field_at_dusk._(29988365643).jpg.jpg`: a tall continuous glazed band, about half of the visible wall, over low cream arches half hidden by the railing. Model: a thin strip of small windows over tall arches trimmed in green. `upperRear.ts`.
- **D10. Upper-deck front (1970, 2004 and 2012 checked; drawn 1928-2025).** `cubs-reds-1970.jpg` right (fitted): a thin pale rail and edge. `night-from-rooftop-2004.jpg` and `first-base-grandstand-2012.jpg` agree; in 2012 the ribbon board covers only the outer end and a light green rail runs behind home. Model: a deep solid dark green band, about four times as high. `park.ts`.
- **D11. Bleacher aisles (1938-2025).** c95, `sandberg-at-bat-1988.jpg`, 1951 aerial: narrow aisles, two or three across the upper centre-field bank. Model: a dozen wide pale concrete stripes fanning out, the first thing seen in every view of the outfield. `park.ts` (bleachers).

- **D39. Bleacher structure over the Waveland and Sheffield gate (2006-14; seen in 2012).** `g12` (estimate), the whole middle of the picture. Photo: horizontal layers. A red brick wall and a green lattice fence; a thin green deck edge with raised white BLEACHERS and a tilted bow-tie; an open deck with a glass elevator booth; pale steel posts under a tan underside; a round deck with a mesh rail below the scoreboard. Model: one black sloping pyramid under white zigzag trusses, over a tall solid dark green band; black gate with white posts; no elevator booth; small flat sign plate. The building at the left is one low storey with a fenced patio, in the model two storeys with a shop front. The model's street tree hides the scoreboard (tree agent). `bleacherStreet.ts` bleacherGateSpec, `park.ts` bleacherOuter, `context.ts`.

### B. Clear at a second look

- **D12. West side ground storey (2016-25).** w24, w18, t24, w84: solid stucco piers with tile caps, ticket windows only beside the marquee, blank bays with small recessed panels further north. Model: black vertical slots beside the piers and one repeated grey panel. `facade.ts` groundTex, bayOf.
- **D13. Upper terrace rear wall, left-field third (2016-25).** w18, n24 (fitted): open steel and chain-link with a cream stair box and a low wall. Model: a continuous solid wall. Two dormers stand near bays 3.5 and 8.5 in n24; check this against the four-dormer note. `upperRear.ts`.
- **D14. Concourse bays right of the marquee (about 2005-14).** 2007 photo: full-height dark brown mesh screens in thin pale frames; solid panels under a dark slot on the left. Model: open bays with a rail. `facade.ts` lookOf.
- **D15. Terrace fascia (about 1939-2014).** 1939 and 2007 photos: a straight band of white panels with a green line above and below, one panel to a bay. Model: a plain band that bulges between the columns. `facade.ts` fasciaTex. **29 December 2026: 1938-59 drawn as one white band under a dark eave; checked in the 1939 view the same day.**
- **D16. Closed centre-field section (1982-96).** c95 (400,500), 1988: grey-green benches with two or three thin aisles and a dark tarpaulin wall behind. Model: near-black benches with eight broad pale aisles. Also missing: the camera hut at (280,430). `park.ts`.
- **D17. Pent awning and booths at the main entrance (1938-58).** p50: green awning. Model: orange-red, also in 1938 where the card shows no awning. The colour rests on a painted card; the 1951 and 1958 photos are black and white. `facade.ts`. **29 December 2026: the pent muted to a brown-grey; its colour is still an assumption.**
- **D18. Roof flags (1938-58).** p38, p50, a51, a58: a short pole at every bay on both the main and the terrace roof edges. Model: a few flags on the field side only. `upperRear.ts` teamFlags. **Poles at every bay on both roofs since the 28th; flags to 1949, then bare. Seen in the 1951 and 1939 renders of 29 December 2026.**
- **D19. Parked cars and the west yard (1938-58).** p38, p50, a51, a58: rows of parked cars right against the Clark side of the stand. Model: empty ground and a rail spur. Other agents have the cars. `context.ts`. **29 December 2026: kerb wall, cars, boxcars, cinder, pale ground, dark Addison and four trees drawn from the 1951 and 1958 aerials; the 1951 view checked the same day. 1958 still to compare.**
- **D20. Roof signs beyond left field (1951).** 1951 aerial (365,178 of 1024): two pale boards on the roof of the turreted house at Waveland and Kenmore. Model: missing. The wording cannot be read. `context.ts` roof boards.
- **D21. (Rebuilt 28 December 2026, see `catalog/early.md` 1.7.) 1914 house beyond left field.** w14 (900,440): brown brick with square-headed windows and wide shed dormers, and two white boards, "UNIVERSAL PORTLAND CEMENT / USED IN FEDERAL BALL PARK" and "BLOME SINEK CO. / BUILDING CONSTRUCTION". Model: bright red brick, arched windows, small gabled dormers, no boards. `houses.ts`, `earlyOutside.ts`.
- **D22. (Rebuilt 28 December 2026, see `catalog/early.md` 1.7.) 1914 left-field foul pole and dirt.** w14: no white pole in front of the house, and grass right up to the stand with no dirt strip or warm-up circle. Model: has all three. `parkEarly.ts`.
- **D23. Sheffield row (1970).** c70: dark red-brown bay fronts with a gap and a tree at (570,300). Model: an unbroken pale grey row and a conical turret at the left. `houses.ts`, `context.ts`. **Done 28 December 2026, dated to the slide; left: brick a little too red, trees too sparse.**
- **D24. Foul ground in right field (1970).** c70 (900,470): grass runs to the foot of the wall; the dugout roof is level with the first row. Model: a dirt strip along the wall and a dugout that stands out on the field under a white roof. `park.ts` diamond. **Done for all years (`foul.ts`); left: the gates in the wall and the unroofed bench area.**
- **D25. Columns and daylight under the roofs (1970, 2004, 2012, 2025).** Photos: pale columns, and a strip of daylight behind the last row on both decks. Model: dark columns, closed and black at the back. `park.ts`. **Done, agrees with 2012 and 2025 in renders.**
- **D26. Angled flagpole passes through the marquee (2015-25).** c19 (fitted) (575,1390 of the pair), c25: a pole tip shows on the lettering; the poles are more and steeper than the photo's two pairs. `upperRear.ts` angledPoles.
- **D27. Gallagher Way pylon (2018-25).** w24 (165,340) and the 2018 plaza photo. Model: not in the view. `plaza.ts`.
- **D28. Plaza paving (2017-25).** c25, 8465, 8506: dark and buff bands in a grid, herringbone fields, a curved drain between two concrete curbs. Model: one even brick field. `plaza.ts`, `context.ts`.
- **D29. Video boards from behind (2015-25).** cf22, s22 (fitted): a deep clad box with a rounded green frame standing on the deck. Model: a thin slab on open legs. `park.ts`.
- **D30. Batter's-eye lounge (2015-25).** vb24, sb25: a dark green box with window bands and a wide ad band. Model: mostly black with thin green lines. `bleacherStreet.ts`, `park.ts`.
- **D31. Clark and Addison street furniture (about 2005-14).** 2007 photo: black globe lampposts, a slim mast with small signals, a white and green "GATE F" pylon. Model: green cobra-head lamps, signals about twice too large that cover the marquee, no pylon. `context.ts`, `props.ts`.
- **D32. (Done: blue, and since 28 December 2026 tapered pennants on 8 ft poles.) Roof flags in 2012.** `first-base-grandstand-2012.jpg`: small blue flags. Model: yellow, red, green and white ones. `upperRear.ts` teamFlags.

### C. Detail

- **D33. Tile canopy and stucco (2016-25).** c25, c19: darker red clay with raised hips over the piers; warm cream stucco. Model: light orange, flat; greyer, streaked stucco. `facade.ts`.
- **D34. Lampposts and banners at the corner (2019-25).** c19, marq24, w24: dark hanging acorn lantern. Model: white egg globe, plain blue banners. `props.ts`.
- **D35. Planters (2018-25).** c19: about six boxy terracotta planters on the curb. Model: one or two, a raised bed at the curb and a hedge block before the west wall. `plaza.ts`, `planting.ts`.
- **D36. Terrace club behind the marquee (2016-25).** sw22 (600,490) (fitted): an open terrace with tables between two beige blocks. Model: beige boxes with two small booths. `upperRear.ts`.
- **D37 (done 28 Dec 2026: on W5, from 2024, the first year seen). Coca-Cola script sign on a roof beyond left field (2025; start unknown).** after25 (1110,490). Model: missing. `context.ts` roof boards.
- **D38. Distance numbers (1995).** c95: small yellow figures straight on the ivy. Model: figures on a bare brick panel. `park.ts`.
- **D40. Light tower lamp banks (1988-2025).** after25 and `first-base-grandstand-2012.jpg`: solid rows of white cans. Model: see-through dark rings. `lightTowers.ts`.
- **D41. Terrace roof railing (about 2005-14).** 2007 photo: a tall, dense white lattice that hides the foot of the wall behind. Model: barely visible. A dark green box also stands on the terrace in the photo. `upperRear.ts`.
- **D42. Right-field wall from a Sheffield rooftop (2004).** n04 (camera a guess): the bleachers sit straight on a dark street wall. Model: a pale gap with bent frames between them. Check with a better camera first. `park.ts` bleacherOuter, `bleacherStreet.ts`.
- **D43. Upper rear along Addison (about 2008-09, date not confirmed).** `realism-new/Wrigley_Field_-_Chicago_9_(3224937052).jpg`: between the dormers the wall is open, with seat rakes and steel showing; the ground floor is boarded and has precast panels. Model: a continuous arched wall. No matched pair yet. `upperRear.ts`, `facade.ts`.

## 3. Not visible or unknown (no change without a new source)

- 1938 scoreboard colour: white on the Tichnor card, red-brown in the model. The card is retouched, so it proves nothing.
- Mezzanine colour on the west side in 1950-51: brick red in the model; the photos are black and white and the card is tan all over.
- Start and end of the open arches after 1958: no rear picture on disk until 2005.
- 2018-23 concourse look; 1960-87 facade; the wall face in centre field 1923-36; the left-field pole screen 1979-98 (all in LEARNINGS section 6).
- Message on the marquee in the 2024 photo differs because the model follows another day. Empty stands before a game are not a difference.
- Where the marquee and near dormers sit about 55 px left of the model in p50, the camera and the painted card can explain it.

## 4. Pairs looked at

| Camera | Photo and year | Quality | Differences |
|---|---|---|---|
| p38 | `aerial-postcard-tichnor.jpg`, c.1938 | fitted | D01 D02 D18 D19 |
| p50 | `aerial-linen-postcard-1950.jpg`, c.1950 | fitted | D01 D02 D17 D18 D19 |
| sw22, cf22, s22 | 2022 aerials | fitted | D03 D04 D05 D06 D07 D29 D36 |
| c70 | `cubs-reds-1970.jpg`, 1970 | fitted | D10 D23 D24 D25 |
| w18 | 2018 west side | fitted later; pair seen with an earlier estimate | D08 D12 D13 |
| c19 | 2019 marquee corner | fitted later; pair seen with an earlier estimate | D26 D33 D34 D35 |
| n24 | 2024 west side | fitted | D08 D13 |
| c95 | 1995 outfield | fitted, but the pair used the wrong lens | D11 D16 D38 |
| w14 | 1914 field | estimate | D21 D22 |
| o07, m07 | `2007_clark_addison_overall_highsm64239.jpg`, 2007 (one picture) | estimate | D09 D14 D15 D31 D41 |
| c25 | 2025 marquee corner | estimate | D26 D28 D33 |
| n04 | `night-from-rooftop-2004.jpg`, 2004 | guess | D10 D25 D42 |
| g12 | 2012 bleacher gate | estimate | D39 |
| w24, marq24 | 2024 | guess | D08 D12 D27 D34 |
| vb24, sb25 | 2024, 2025 scoreboard side | guess | D30 |
| after25 | 2025 interior | guess | D25 D37 D40 |
| (lab view) | `first-base-grandstand-2012.jpg`, 2012 | guess | D10 D25 D32 D40 |
| (lab views) | bleacher gate 2012 and 2021 | guess | D39; 2021 hidden by trees |
| (free view) | 1951 and 1958 aerials, 1939 marquee snapshot | no matched pair | D01 D02 D15 D18 D19 D20 |

**Never rendered (camera ready, no pair).** The render queue was stopped because the Mac was short of memory. Priority first: sp23 (finished sportsbook, D04), m39 (1939 marquee), lg18 and lc18 (left-field gate 2018), sf24, sp21, g07, g21, g97, l03, s03, l19, t24, w84, f12, r78, j05, pd54, h30, o94, u18, n65, v17, d10. c88 was rendered, but a stand blocks the view, so 1988 was judged from the photo. a51 and a58 were judged against free views, not from their own cameras. In `cameras.json` these have `"rendered": false`.

`research/img/realism-new/` has no cameras and no pairs.

Photos read without a render of their own: the rest of `research/img/p2/facade-new`, `facade-old` and `public/photos`, on contact sheets or alone. Their cameras in `cameras.json` marked "guess" have not been checked in a render.



## 5. Added 28 December 2026

Changed on the local branch `realism`, not published. Evidence is in `rendering.md`, `facade-new.md` 14, `gallagher.md` and `towers.md`.

- **Done, checked in renders**: D36 (club terrace, glass at bays 24 to 33); deep-shade floor; sunny haze; steel green; asphalt from 2017; stone setts; lawn and turf; roof sheets, plant and guardrail; caretaker's house; low city and tower colours; Addison Street and Addison & Clark in June 2022; gate deck floor and huts; plaza crowd; angled-pole flags; 2022-23 banners; Waveland zebra; works crane that had come apart.
- **Seen, not done**: the crop list at the end of `rendering.md`.
- **Not settled**: wall about 5 ft inside the real one at bays 43 to 48; west piers 6 to 9 ft north of the real ones at bays 13 to 18; cornice overhang (about 4 ft in the photograph, 1.2 to 1.3 in the model); a dormer at bay 1 in 2022.
- **Side views rendered without regressions**: 1951, 2012 by day and night, 2018, 2024. Other years were not rendered after these changes.

### Second batch, 28 December 2026 (local branch, not published)

- **Done, checked in renders**: D25; lower bowl section, dugouts, tarp, deck boards and flags of 2012; the clubs at 3617-19 N Sheffield; street wall, roof and lamp banks; the red-orange message of 2007.
- **Done, only partly checked**: D23, D24; mezzanine; LED lamps from 2023.
- **Loaded without page errors**: 1925, 1997, 2012, 2022, 2025.
- **Still different**: the list at the end of `inside.md`.
- **Limit**: 49 of the 112 years have no photograph. They hold the last state seen, marked as an assumption.
