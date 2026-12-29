# The lakefront high-rises (KEY `skyline`, batch 5 item S1)

What the far city's towers are built from, and how they were checked. The data files:

| File | What | Made by |
|---|---|---|
| `research/osm/towers-osm.json` | 347 OpenStreetMap outlines and `building:part`s of 85 ft or more (parts of 30 ft or more beside a tall sibling), with tags | `scripts/towers-extract.py` from Overpass and OSM API tiles |
| `research/osm/chicago-footprints.json` | `year_built`, storeys and units for the 217 `chicago:building_id`s those outlines carry | `scripts/towers-dates.py` from the City of Chicago's Building Footprints (data.cityofchicago.org, `syp8-uezg`) |
| `research/catalog/towers.json` | the evidence that overrides both: years, colours, tower blocks on lot-sized outlines, each with its `src` | by hand, from the sources below |
| `src/data/towers.ts` | the blocks the model draws (372 from 340 towers; the 7 outlines inside the modelled blocks are left to `context.json`) | `scripts/build-towers.py` |

Run `python3 -I scripts/build-towers.py` after changing any of them.

## Heights and massing

- Height: OSM `height` (metres unless marked ft), else `building:levels` x 9.6 ft + 12 ft.
- Many 1950s-70s lakefront outlines cover the whole lot (garage podium included) with the tower's storey count. An outline
  deeper than 120 ft both ways and over 20,000 sq ft is drawn as a podium of up to 24 ft and one slab 75 ft deep down its long
  axis. That is an assumption, used for 25 outlines; the three below are set from photographs.
- **3550 N Lake Shore Drive** (w210332673, city "3550 N LAKE SHORE DRIVE I & II", 1961) and **3600 N Lake Shore Drive**
  (w210332674, "3600 N LAKE SHORE DRIVE, I & II", 1959): the 1970 photograph `public/photos/cubs-reds-1970.jpg` shows two
  towers on each lot. Seen from the third-base side, the 3600 pair is about 120 ft wide each with about 100 ft between, and the
  3550 pair about 145 ft wide each with about 35 ft between (measured with the fitted camera; the whole group sits about 45 px
  to the right of where the camera puts it, a yaw error of about 1.2 degrees, the same for every tower). Drawn as two blocks
  at the north and south ends of each lot. Their footprints are not known; the depth is assumed.
- **Gill Park Cooperative** (w210328545, 1969): `outfield-from-home-1995.jpg` shows a white slab right of the scoreboard whose
  right edge falls on the outline's; the 2022 Clark-Addison aerial shows a white bay-windowed tower in the south-east of the
  lot, about 120 x 95 ft. Its top matches the 27 storeys.

## Construction years

1. The city's `year_built` by `chicago:building_id` (209 ids with a year).
2. Where OSM has no id or the city has no year: the city record found by address or by the footprint containing the outline
   (5415 N Sheridan 1974; 3150-3180 N Lake Shore Drive 1963; Sherway Tower 1979; 2800 N Lake Shore Drive 1968; 554 W Diversey
   1926; 2349 N Clark 1930).
3. Buildings newer than the footprint survey: the city's building permits (`ydr8-5enu`), the year after the full
   new-construction permit (an assumption for when the frame stands): Lincoln Park 2550 (2010, so 2011), Halsted Flats (April
   2013, so 2014), Eight Eleven Uptown (June 2017, so 2018), Lincoln Common, Viridian, 3833 N Broadway (2017, so 2018), Four50
   and Upshore Chapter (2018, so 2019), Optima Lakeview (2020, so 2021), 4611 N Broadway (2021, so 2022), Solverre (2022, so
   2023), Wilson Yard (crane 2008, so 2009), The Admiral at the Lake (crane December 2010, climbing June 2011, so 2012).
4. Park Place Tower: Wikipedia, completed 1971.
5. Otherwise 1965, an assumption: seven outlines (3730-3740 and 3800-3880 N Lake Shore Drive, both seen in 1995; 5035 and
   5430 N Sheridan; Panorama, 3310 N Clark; two unnamed).

The city's years are the assessor's and can be a few years off for the older buildings; the 1930-31 cluster may hold some
1920s hotels.

Photograph bounds, all consistent with the years above:

| Photograph | Fitted camera (`shot.cjs`) | Towers seen | Not yet there |
|---|---|---|---|
| `cubs-reds-1970.jpg` | `1970:c70:-183.5,62.3,33.2,807.5,-59.9,-21.8,26.67` (render from 60 ft further on, `-123.7,55,33.2`, as the model's stand blocks the fitted spot) | 3550 and 3600 N LSD, 3639 N Pine Grove in front, Lakeview East Cooperative, The Cornelia, 3530 N LSD | |
| `sandberg-at-bat-1988.jpg` | `1988:c88:-155.2,-83.5,24.6,655.7,501.3,0.4,42.00` (portrait) | Park Place, Lake Park Plaza, Gill Park | Halsted Flats |
| `outfield-from-home-1995.jpg` | `1995:c95:-109.8,-60.0,13.8,694.1,533.3,56.3,17.83` (render from `-49.5,-15.5,17.0`) | Park Place, Gill Park, Lake Park Plaza, 3900 N LSD | Halsted Flats |
| `outfield-postcard-1954.jpg` (c.1954, hand-tinted) | `1954:pd:-120,0,30,368,106,-30,36` (set by eye: the right-field pole over the plate, the scoreboard at the left edge; not resected) | a dark block about 20 degrees left of the pole, where 3750 N LSD (1930) stands | see Open: the postcard has more |
| `aerial-clark-addison-2022.jpg` | `2022:c22:-401.9,-410.3,218.9,286.1,271.1,-30.9,41.00` (fitted with the scoreboard and the tops of Park Place and The New York) | the row from The Waterford to The New York | |

The cameras were fitted with `research/tools/resect.py` on the bases, the plate, the rubber, the poles and the scoreboard.

## Colours

Read from the 2022 Clark-Addison aerial, the 1995 photograph and OSM `building:colour` (sampling by script hit sky and
windows, so these were read by eye): Park Place #b5b0a6 (OSM), Lake Park Plaza #cdcbcb (OSM), Gill Park #d4d3cd, 3900 N LSD
#cfcfca, The Waterford #7a5548, 3800-3880 N LSD #6e5246, 4100 N Marine #a9aaa6, The New York #5e4c42 (dark brown with a
pale stripe; OSM says tan brick), Eight Eleven Uptown #4b5a6c (glass), Halsted Flats #4a565e and #c8ccce (not the OSM teal).
From the 1970 photograph: 3600 N LSD #cfccc4 (pale masonry, punched windows) and 3550 N LSD #a7abae (a grey grid of glass and
panels); the slide has a violet cast, so only their lightness is sure.
Other OSM colours and materials are used as tagged. The rest follow their decade (`ERA` in `build-towers.py`), an assumption.

## Open

- The towers of 3550 and 3600 N Lake Shore Drive need a plan or an aerial for their real footprints.
- The c.1954 postcard shows, behind the right-centre bleachers and left of the Kenmore turret, a wide brick mid-rise group, a
  dark block with a red sign on it and a slim pale tower, all about 14-29 degrees left of the right-field pole from the camera
  above. The model has only 3750 N LSD there. The others are probably under the 85 ft cut (left to the generic far city) or
  newer than 1954 (3950 N LSD 1955, 3900 N LSD 1960, if the postcard is later than its c.1954). Not modelled until named.
- Demolished towers are not in OpenStreetMap; none is modelled.

## Added 28 December 2026: read again on the 17 June 2022 aerial

Average of each face in the photograph, haze included: Sherway 98 93 97, Montrose 64 76 94, 4540 Clarendon 115 118 124, The Boardwalk 87 99 115, Buena Shores 86 87 92, 820 Belle Plaine 93 95 100, Imperial Towers 98 106 116, 720 W Gordon 93 100 108, The Waterford 67 66 77, 732 Bittersweet 99 88 90, Lake Park Plaza 96 105 114, Viridian 74 82 91, Park Place Tower 96 100 103.

- The colours in `towers.json` marked "my reading" are the bare wall as judged by eye from these, not samples.
- Slabs were set for towers whose outline covers the whole lot. The Boardwalk's true width is not settled.
- `slabs` has no effect on an entry that has a `parent`.
- The large red-brown block left of Gill Park at the right of this skyline was in neither the map data nor the model. It is now in the `extra` list of
  `towers.json` as "Halsted block of 2005" (my label). It stands on City survey lot 834873 (2005, no storeys recorded). The west and south walls and the
  heights (brick to 168 ft, two pale storeys to 196 ft) were solved from the fitted camera; its depth north and its east wall are estimates.

**Tones, second reading.** The lakefront slabs were too warm. Park Place is now `#b3b0a8` (core `#b5b0a6` to 552 ft) and Lake Park Plaza `#c8c7c2`
with a blank west end wall `#c4c3be` and a long pale plant house whose footprint is estimated. Gill Park is `#d4d3cd` with a brown plant house. These replace the figures under "Colours".

**Fields in `towers.json`** (then run `python3 -I scripts/build-towers.py`; never edit `src/data/towers.ts`):

- `face`: 0 wide windows between slabs, 1 punched, 2 ribbons, 3 glass, 4 balcony bays, 5 wide panes between ribs 12.8 ft apart, 6 blank wall with a
  double column of small windows, 7 blank wall. Types 6 and 7 get no roof plant.
- `plant`: colour of the plant house. `add`: more blocks on a tower. `extra`: whole blocks the map leaves out.

Still different: The Viridian should be half dark brick and half glass.

