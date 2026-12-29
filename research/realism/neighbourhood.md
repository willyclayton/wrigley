# Neighbourhood: the buildings outside the park

Branch `realism-hood`. Files: `src/scene/blocks.ts` (new), `context.ts`, `houses.ts`, `roofs.ts`, `far.ts`.

## What changed, by year

| Years | Change | Evidence |
|---|---|---|
| 1970, 1977 | 3617 N Sheffield is gone from 1970 and 3619 (two storeys, not three) from 1977. They had stood to 1995. The lot in their place is open from 1970 / 1977 | `public/photos/cubs-reds-1970.jpg`; Library of Congress afc1981004.b71991, frames 17-26 (6 Aug 1977) |
| all; 1977 on | 3621-25 N Sheffield: a porch of five columns, stone courses. From 1977 the iron fire escape. 1977-2005 the painted parking sign on its side wall | the same frames |
| 2017-18 | Addison & Clark's shell takes the plan and height of the finished building | the two 2022 aerials |
| 2019 on | Addison & Clark (item D05 of the year audit): 37 ft podium, dark floor to 56 ft, tower to 102 ft set back from Sheffield, white roof with planted beds, three signs | `aerial-from-center-field-2022.jpg`, `aerial-clark-addison-2022.jpg`, `2025_addison-sheffield-corner-sportsbook_4921.jpg` |
| 2018 on | The drum over Hotel Zachary is an oval, 107 by 56 ft, moved to its place in the aerial | `aerial-clark-addison-2022.jpg` |
| 2022 | The right-field corner site: steel frame, crane, lifts, fence | both 2022 aerials |
| 2022 on | 1031-35 W Addison two storeys under a white roof | `aerial-clark-addison-2022.jpg` |
| 2023 on | The sportsbook: dark green steel, glass bays, terrace, rooftop bar | the 2025 corner photograph |
| 1951-93 | 3701 N Kenmore: two boards on the roof slope facing the park, one plain and pale, one with a white frame round grey. No lettering: it cannot be read. This is item D20 of the year audit | `research/img/p2/facade-old/1951_aerial_grandstand_grogan.jpg` at (365,178) |
| 2006 on | Pale membranes on about three in four of the old flat roofs near the park | `aerial-from-center-field-2022.jpg`; the start year is an assumption |
| all | Roofs by period: stair heads, chimneys on party walls, skylights, aerials (1950-88), condensers (1992 on), decks (1995 on). Brick differs from building to building, with worn paint, repointing and bricked-up windows. Distant roofs have a parapet, its shadow and marks. High-rises have five kinds of face | generic, not read from a photograph of each building |

## How the 1977 house was identified

The frames give no number. The scoreboard alone does not fix the camera: a 35 mm lens puts the lot at 3617-19, a 50 mm lens at the
Addison corner. The plan decides it. 3621-25 has two bays of about 15 ft, a 19 ft recess between them, and a 6 ft return before the side
wall steps out, all visible in the frames. 3609-11 has one 48 ft front. The 1970 photograph shows the gap in the same place, and the c.2002
orthophoto shows the lot.

## Held or unsettled

- 1031-35 W Addison: `clark.md` reads three storeys in July 2018, the 2022 aerial measures 22-26 ft. The model has three to 2021 and two after.
  The 2018 photograph (42488204465) is not on disk, so it was not read again.
- 3617 and 3619 are held to the year before each is seen gone. Parking at 3617 in 1970-76 is an assumption; the photograph shows only a gap.
- 3621-25: the doors behind the columns are a guess. The painted sign is held to 2005 with no later photograph of that wall.
- Addison & Clark's south and Clark faces are read from the roofs; their windows are an assumption.
- 3701 N Kenmore: the boards are held from 1951 to 1993. No photograph found shows this roof between 1951 and the painted slope, whose
  own start (1994) is also assumed. They are not drawn before 1951.
- 210329942's roof slopes are grey in 2022; held for the earlier years.

## Checked

| View | Compared with | Seen |
|---|---|---|
| 2022 from Clark and Addison | `aerial-clark-addison-2022.jpg` | The Gallagher drum, the steel frame, the dark block and the low white roof stand where the photograph has them |
| 2022 from centre field | `aerial-from-center-field-2022.jpg` | The far city, Addison & Clark's planted roofs and the pale near roofs. This view first showed the far city missing: a reserved word, `cast`, stopped the far shader compiling (fixed in d6a87b4) |
| 1977, Sheffield | `loc1977-17.jpg` | The sign, the stone return and the fire escape. The porch is seen only edge on |
| 1951, Waveland and Kenmore | the 1951 aerial, by eye, from another angle | The two boards lie clear of the slope |

`tsc` passes. No page or shader errors: 1977 and 2025 on bdcef9c, 1951 and 2022 on d6a87b4.

Draw calls and triangles after (engine.cost, q=0). The totals include the park and crowd.

| View | Calls | Triangles | Commit |
|---|---|---|---|
| 2022, Clark and Addison | 1,246 | 5,346,287 | d6a87b4 |
| 1951, Waveland and Kenmore | 549 | 3,601,003 | bdcef9c |
| 1977, Sheffield | 672 | 4,104,659 | bdcef9c |

There are no numbers from before. The baseline render was refused by the permission check and was not run another way, so the cost of
this work is not known. It was not tried on a phone.

**Not seen in a render:** the finished sportsbook and Addison & Clark from the street (2023-25), the 2017-18 shell, 1970, 1980, the 1951
aerial's own view (g51) and the wide 1951 view (n51). The 1958 aerial was looked at but not matched to a render.

## What still looks unreal, worst first

1. Trees and roofs in the distance: dark, even brown and green, where the 2022 photographs are paler and more mixed. Some far roofs are pure white.
2. Common brick on side walls is coarse and too high in contrast close up (1977 view).
3. Near flats are still boxes from above: few rear porches, yards and sheds.
4. High-rises are pale grids. Their colours and faces are mostly made up.
5. 1977: a strip of grass lies between the sidewalk and the lot, where the frames show paving; 3621-25's stone is smooth, not rough.

## Next

- Render the views listed above as not seen, the sportsbook first.
- Pave the strip in front of 3617-19 N Sheffield from 1977.

## Requests for other files

- `src/data/features.ts`: notes and sources for the feature keys touched here (`blockOld`, `sheffieldFlats`, `rooftops`, `parking`, `newBuild`), from the first table.
- Park code: check the gate pavilion north of the sportsbook against the 2025 corner photograph.
- `research/LEARNINGS.md`: `cast` is reserved in GLSL. The page still loads when the far shader fails, so read the console as well as the picture.

## The real city beyond the park (28 December 2026)

Before: `far.ts` invented a grid of houses out to 4,800 ft. Now every building within about 5,900 ft stands on its surveyed outline.

**Sources.** City of Chicago Data Portal, *Building Footprints* (`syp8-uezg`: outline, storeys, build year; drawn from the 1998 aerials, kept up to about
2015) and *Street Center Lines* (`pr57-gg9e`); OpenStreetMap for alleys, parks, cemetery, parking, mapped trees and the 'L'. `scripts/build-city.py` turns them
into `public/data/city.json` (835 KB, 270 KB gzipped): 14,767 buildings, of them 5,301 garages, and 1,644 streets and alleys. `src/scene/lowcity.ts` reads it.

**What the survey settled.**
- Large buildings land where the June 2022 aerial has them: the buff school at the top of crop `rf3`, the wide pale roof at the right of `rf1`.
- **Gables follow the build year.** Laid over the 1951 aerial (Grogan), the houses on Kenmore and by the 'L' dated 1891-1898 have gables; those dated
  from 1900 are flat-roofed flats. The model had flat brick blocks there in every year. `src/data/survey.ts` now carries the year for the near blocks and
  `far.ts` uses the same rule. The camera is about 40 px out in that corner (at 2,000 px wide), so this rests on the order of the houses, not on exact overlap.
- Three lots on Kenmore were rebuilt (survey years 1998, 2006 and 2008): 210330053, 210330085, 210330035. Before that a gabled house is drawn on today's outline.
- The survey's 1998 for 1038, 1044, 1048 and 1050 W Waveland is its base survey, not a build year: datestones and photographs give 1996-2005. Read "1998" as
  "by 1998".

**Assumptions.** Buildings with no year get one between 1895 and 1924. A lot whose building is younger than the year shown is empty before 1930, and holds an older
two- or three-storey building after. Garages come in between 1916 and 1940. Buildings pulled down before 1998 are unknown. Buildings put up after about 2015 are
missing. Wall and roof materials, windows, porches and yard trees are made up. An outline of eight storeys or more is drawn as a two-storey base and one slab,
because the survey gives the whole lot.

**Colour against the June 2022 aerial** (sRGB means, photograph then model; `field`, `rf3`, `city`, `rf1` are the crops in `rendering.md`):

| Crop | Trees | Walls and roofs |
|---|---|---|
| city | 69 80 54 / 62 78 45 | 124 118 111 / 113 106 95 |
| rf1 | 67 78 50 / 60 73 37 | 123 121 115 / 97 88 80 |
| rf3 | 66 77 49 / 60 77 41 | 120 112 103 / 122 114 104 |
| field | 65 79 47 / 58 75 41 | 125 121 114 / 119 109 97 |

`rf1` is still too dark. (Measured before the ring below was filled in.)

**Mistakes made on the way.**
- The first `city.json` left out every building in `context.json`, but `context.ts` draws only those inside its own blocks. A ring some 250 ft wide stayed empty and
  showed as lawns in the 1951 view. The test must be the line the other file really draws to.
- A sky tint of 1.22 on blue made shaded brick lilac; 1.07 is used.
- Side walls need sills, stains and more windows to read as buildings within 1,000 ft; from farther off this fades out.

**Cost.** Triangles in the scene, live build then this one: 1951 4.98 to 5.27 million, 2022 5.90 to 6.04 million. Load times did not change beyond their usual spread.

**Still different.** 1951: the houses had cross-gabled dormers and pale or dark sidings in a known order; the trees were bare; the ground was pale. 2022: skyline block at
the right, too few pale roofs in `rf1`.
