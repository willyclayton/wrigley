# Outfield 1914-1979, and the buildings across Waveland and Sheffield 1914-2025 (KEY `outfield`)

Model checked: the frozen build (`scratchpad/snap`, app.html) rendered at 900 x 560 with the data files of `public/data`.
Renders (12, the full budget) are in `/tmp/claude-0/s/860497610773/scratchpad/outfield/rA/`, crops in `.../outfield/c/`:

| Render | Camera (u, v, h -> look u, v, h, vfov) |
|---|---|
| `1914-H.png`, `1925-H.png` | (-80,-80,150) -> (220,220,0), 50 |
| `1914-A.png` (no use: shows only the 1914 roof) | (-112,-112,68) -> (170,170,0), 54 |
| `1936-U`, `1945-U`, `1955-U`, `1975-U`, `1995-U`, `2025-U` (upper deck behind home; LF and RF crops `c/<year>U_lf.png`, `_rf.png`, `_cf.png`) | (-112,-112,68) -> (140,140,0), 56 |
| `1955-WAV.png`, `2025-WAV.png` (Waveland at Sheffield, looking west) | (436,356,6) -> (-110,481,22), 42 |
| `1955-SHF.png` (Sheffield at Waveland, looking south) | (424,346,6) -> (456,-189,22), 42 |

No budget was left for 1995 street views or a 2025 Sheffield street view.

Coordinates: field feet (u along the RF line, v along the LF line) or street-grid feet (e east, n north; e = 0.9964u - 0.0842v,
n = 0.0842u + 0.9964v), as `context.ts` uses them. Waveland kerb n about 400-408; Sheffield centre e about 402; Kenmore e about 72.

Scale bases: storeys 10-11 ft (shop floors 12-14); building fronts from the OSM / `LOST` footprints (3631 = 35 ft, 3633 = 23 ft,
3701 N Kenmore = 64 ft); outfield wall 11.3 ft. Colours are medians of sunlit boxes unless marked; prints with a colour cast are marked.

Photo paths below are relative to `research/img/`. New downloads are `p2/outfield/ov_<flickr id>.jpg` (listed in `outfield.json`).

## 0. Building numbers (use these to match the model)

Waveland Ave, north side, counted west from the Sheffield corner:

| No. | Address | OSM id | Grid e (front) | Front |
|---|---|---|---|---|
| W1 | 3700-06 N Sheffield (NW corner of Waveland/Sheffield); 3708-14 behind | 210329976, 210330000 | 239..356 | 117 ft |
| - | garages, set back | 210331572, 210331651 | 200..222 | |
| W2 | 3701 N Kenmore (NE corner of Kenmore; the Budweiser roof) | 210329979 | 116..180 | 64 ft |
| - | Kenmore Ave | | about 72 | |
| W3 | 1032-34 W Waveland (NW corner of Kenmore) | 1058679139 + 1058679140 | -12..36 | 48 ft |
| W4 | 1038 | 210328617 | -35..-14 | 21 ft |
| W5 | 1040-42 | 826048746 | -86..-37 | 49 ft |
| W6 | 1044 | 210328639 | -111..-88 | 23 ft |
| W7 | 1048 | 210328647 | -133..-113 | 20 ft |
| W8 | 1050 | 158622288 | -159..-137 | 22 ft |
| W9 | 1052, Engine 78 firehouse | 210328543 | -197..-162 | 35 ft |

Sheffield Ave, east side, counted south from the Waveland corner (grid n of the front):

| No. | Address | OSM id / model | n |
|---|---|---|---|
| S1 | 3653 Murphy's Bleachers | 31136054 | 319..366 |
| S2 | 3651 | 210329962 | 290..318 |
| S3 | 3649 | 210329956 | 260..284 |
| S4 | 3643-45 | 210329942 | 201..254 |
| S5 | 3639 | 210329929 | 170..200 |
| S6 | 3637 | 210329920 | 137..170 |
| S7 | 3633 | `LOST` sheffieldFlats | 114..137 |
| S8 | 3631 | `LOST` sheffieldFlats | 77..112 |
| S9 | 3627 | `LOST` sheffieldFlats | 47..74 |
| S10 | 3621-25 | 210329877 | -8..44 |
| S11 | 3619 | 210329869 | -43..-10 |
| S12 | 3617 | 210329839 | -75..-43 |
| S13 | 3609-11 | 210329826 | -156..-91 |
| S14 | 952-56 W Addison (NE corner) | 210331426 | |

How S4-S9 were matched (the photos show them side by side, north to south):
- `p2/outfield/ov_3614953812.jpg` (2009, address "3639" readable on the door) shows, north to south: 3643-45, 3639, 3637, 3633 (EAMUS CATULI), 3631 (Miller Lite board).
- `p2/outfield/ov_2611295857.jpg` (2008) shows 3637, 3633 (EAMUS), 3631 (Miller Lite) and 3627 (SKYBOX ON SHEFFIELD).
- `p2/interior/1994_opening-day-rf_349806261.jpg` and `p2/interior/1988_batting-practice_51916717909.jpg` show the TORCO board on the greystone south of the buff 3633.
- The 1914 (KWF panorama), 1954 (postcard) and 1970 (Bolinger) views show the same order of fronts with one roof billboard. That billboard stands on the same building in every view: S8, 3631.

---

## Part A. Model against photographs: the outfield, 1914-1979 (most visible first)

| # | Where | Model shows | Photographs show | Fix |
|---|---|---|---|---|
| A1 | Parkway and front-yard trees on the north kerb of Waveland (n 400-470, W1-W9) and the east kerb of Sheffield (e 402-470, S1-S14), **1932-1967** | `context.ts:729-730` tScale 1.08 and tDens 0.85, with vase elms. Renders `1936-U`, `1945-U`, `1955-U`, `1955-WAV` and `1955-SHF`: full canopies hide most of both rows up to the cornices, so the outfield backdrop reads as a wall of trees. | **1951 aerial** (`p2/streetwalls/1951_aerial_waveland.jpg`, `1951_aerial_sheffield.jpg`, `p2/facade-old/1951_aerial_grandstand_grogan.jpg`): thin, bare trees whose crowns reach the 2nd storey (about 20-28 ft), about one per 40-60 ft of kerb, with long gaps. Every facade reads clearly. **c.1954 postcard** (`p2/interior/1954_outfield-colour-postcard_nby10175.jpg`): every Sheffield front is visible over the RF bleachers; a few crowns cover the lower floors only. **1970** (`1970_rf-bleachers-buildings_bolinger2.jpg`): a few big trees in front of the row (one group about the 3627 lot); most fronts open to the cornice. **1978** (`1978_lf-bleachers-rooftops_780819a.jpg`): one big tree and one Lombardy poplar by W3/W4; the rest open. | For trees within 60 ft of these two kerbs, 1932-1967: crowns top out at 20-28 ft, about one tree per 50 ft, no closed canopy. In code terms, about tScale 0.6 and tDens 0.35 for these kerbs. Keep 1968-1991 as it is (0.72 / 0.45 matches 1970 and 1978). Other streets: no evidence; leave them. |
| A2 | Foul poles, **1937-1969** | `park.ts:442-448`: colour 0xf2c230 (yellow), about 100 ft tall, with a yellow mesh wing, for every year from 1937. Renders `1945-U`, `1955-U`, `1955-WAV` and `1955-SHF` show bright yellow poles with wings. | c.1954 postcard: RF pole pale/white, plain, flag at the top, **no wing**. 1970 (`1970_field-from-behind-home_bolinger.jpg`): RF pole yellow. 19 Aug 1978 (`1978_lf-bleachers-rooftops_780819a.jpg`): LF pole plain and cream (#b8b58c, faded print), no wing. The wing is first seen June 2006 (`interior.md` 2.5). | 1937-1969: colour #f2efe4, no wing. From 1970: yellow; no wing until 2005 (none seen in 1978; 1979-2005 UNKNOWN). Wing from 2006. Height: not measurable in these photos; the text says "ninety-foot" for the 1950s. |
| A3 | 1914: Eliza Hall (`context.ts:68`, seminary entry) | Render `1914-H`: 3.5 storeys (4 window rows); dark red-brown hip roof 0x8a4a3a; no dormers. | `p2/early/1914_outfield-april_wpout.jpg`, `1914_leftfield-may_wplfm.jpg`, `1914_panorama-rigot_wppan14.jpg`: 3 storeys of brick; a **light grey** (slate) hip roof with about 3 dormers on each long side; a central chimney stack; a stone porch/annex on the field side. | storeys 3. Roof light slate grey (B/W photos, so the hex is UNKNOWN; it must read clearly lighter than the brick). Add 3 dormers per long side, a central chimney and the porch. |
| A4 | 1914: president's house, Waveland/Sheffield corner | 2.2-storey red box with a hip roof. | Same photos: dark brick, 2½ storeys, steep gables, tall chimneys, a porch. | Steep cross-gabled roof, 2 tall chimneys, front porch, dark brick. |
| A5 | Empty centre-field section, 1952-1966 | `1955-U`: the empty lower CF section reads as pale grey concrete with no benches. | c.1954 postcard: the lower centre section is roped off and empty, but its **green benches** show (shade #434226). | Draw the benches in the closed section, green #434226 on grey risers. (`1945-U` shows the same empty pale band; there is no 1937-1951 photo of it: UNKNOWN.) |
| A6 | CF scoreboard, 1923-1936 | `1925-H`, `1936-U`: a plain green slab with a ball on top. | 1935 Tribune aerial (`p2/early/1935_ws-aerial-temp-bleachers_trib1005.jpg`): a light upright slab at the NE corner, about as tall as the temporary bleacher behind it; face not legible. Text: "green-painted". | Face, lettering and the ball: UNKNOWN. Leave it until a photo is found. |
| A7 | Ivy 1938-1953 (`park.ts` ivyCover 0.4 / 0.7 / 1.0) | Full cover from 1941 (`1945-U`). | No dated photo of 1938-1953 found. c.1954: full to the cap (agrees). | Keep. 1941-1953 UNKNOWN. |
| A8 | Right in the model | 1914 (`1914-H`): dark board fence about 10 ft, scoreboard beside Eliza Hall, 78-ft flagpole where the fence meets the Sheffield wall, RF jury box. 1925 (`1925-H`): LF bleacher full length (correct until Aug 1925). 1945/1955: green 1937 scoreboard with clock and flag mast; red doors #6b2c22; ivy to the cap. 1975 (`1975-U`): bright green Astroturf on the CF section (1967-81); trees sparse. | 1914 photos as A3; 1954 postcard; 1970 and 1978 photos. | No change. |

Things outside the fence for 1914-1979 that belong to Part B (rooftop people, billboards, facades) are in B1-B16.

---

## Part B. Model against photographs: buildings across Waveland and Sheffield, 1914-2025 (most visible first)

| # | Where | Model shows | Photographs show | Fix |
|---|---|---|---|---|
| B1 | **Roof billboard on S8, 3631 N Sheffield** (grid e about 449-540, n 77-112; faces the park, i.e. west toward the plate) | Only the 1914 BISMARCK sign (`parkEarly.ts:238`). Nothing from 1915 on: renders `1955-U`, `1955-SHF`, `1975-U`, `1995-U` and `2025-U` show bare roofs. | One board on a steel frame on the same roof in every era: **1914** "BISMARCK / GARDEN / BROADWAY AND GRACE STS." (white, black capitals, pointing hand; `p2/early/1914_kwf-pano_crop-rf-bleachers-sheffield.jpg`). **1929** "ATLAS SPECIAL" (white board, dark letters; `1923-1936/1929-kaufmann-fabry-pano-crop-lf-bleachers-waveland-flats.jpg`, whose name is wrong: it shows Sheffield). **1951** aerial: a framed board, seen from behind, on a light building in the row (which lot it is on was not measured). **c.1954** "FOX HEAD" (white board, red letters, raised on legs; postcard). **1970** Schlitz: white board, can at left, "Grab for the gusto in life." top left, red-brown Schlitz logo panel at right (bolinger2). **1988, Apr 1994** "TORCO": black board, white oval with a thin gold ring, black letters; a small "WHITECO" plate centred under it (`1988_batting-practice_51916717909.jpg`, `1994_opening-day-rf_349806261.jpg`). **2008** Miller Lite: blue board, Lite bottle at left, white "PARCHED or PERCHED / CHOOSE GREAT TASTE" (`ov_2611295857`). **2009** Miller Lite: blue, bottle at left, "GREAT TASTE NOW PLAYING" (`ov_3614953812`). **2010** Miller Lite: a white board, a gold glass and the blue-ringed "Lite" oval at right, four lines of large blue capitals at left too blurred to read ("...MILWAUKEE..." at best; `ov_4515300643`, left edge). Built Dec 2026 with the slogan area plain, held to 2024. | Build the board on 3631's roof. Sizes, scaled from the 35-ft front: c.1954 Fox Head about 24 x 8 ft, bottom about 8 ft above the roof. 1970-2009 boards about 30 x 17 ft, bottom 2-4 ft above the parapet, set back from the front (distance UNKNOWN). Faces by year: 1914 Bismarck (exists); 1929 Atlas Special; c.1954 Fox Head; 1970 Schlitz; 1988-1994 Torco (text: early 1970s to early 2000s); 2008 PARCHED/PERCHED; 2009 NOW PLAYING. The years each face changed are UNKNOWN: hold each face until the next one seen and flag it as an assumption. 1915-1928, the 1930s-40s and 2010-2024: wording UNKNOWN. |
| B2 | **EAMUS CATULI and the AC counter on S7, 3633**, at the left (north) half of the parapet | Nothing. | `ov_2611295857` (2008, "AC006299"), `ov_3656687383` and `ov_3614953812` (2009, "AC0063100"), `ov_13503760654` (2011, "AC0265102"). An upper panel "EAMUS / CATULI!" in white on royal blue sits on the roof-edge rail; under it, on top of the parapet, the counter panel: dark blue, red outline, white digits. Not on the roof in Apr 1994 (white chairs only). | Upper panel about 7 x 4.5 ft; counter about 11.5 x 4 ft (scaled from the 23-ft front). Text "AC" + DD + DD + DDD = the years from the last division title, the last pennant and the last World Series, counted at the end of the previous season (all three photos fit this). Example: 2008 season: AC 00 62 99. From 1995 (first year UNKNOWN; seen 2008) to 2024; text says it stayed until 2025. |
| B3 | **W2, 3701 N Kenmore** (the "Budweiser roof") | `LOOK` 210329979: flat brown brick, hip roof, 2.4 storeys; no turret, no sign, in every year (`1955-U`, `1975-U`, `1995-U`, `2025-U` LF crops). | **1951** (`p2/streetwalls/1951_aerial_waveland.jpg`, crop `c/51w_mid.png`): walls dark (B/W); a **conical-roofed turret at the west (Kenmore) end**; **two framed billboards on the roof**, the right one reading "...CLARK..." (left one not legible). **2006-2008** (`ov_169955121`, `ov_957133331`, `ov_2393743488`): white house; tall **red pointed turret roof** at the west end; the whole park-facing roof slope painted red (#a90c0a, sunlit) with white "Budweiser" script, a white "B" monogram at the left and the label emblem at the right; a small white glazed rooftop box with 6 windows on the slope; a railed deck at the eaves. **2022** aerial (`public/photos/aerial-from-center-field-2022.jpg`): white siding, gabled roof; its park-facing slope painted a light purple/blue sign (not legible). | Add the turret at the SW corner. Scaled from the 64-ft front: about 13 ft across, with a pointed roof about 17 ft tall rising well above the main ridge. Walls white from 2006 (before that UNKNOWN). Roof sign: 1951 two framed boards on the roof (wording partly UNKNOWN). Up to 2008: red slope with white Budweiser script about 44 ft long, cap B about 7 ft, and the turret roof red. Text: Horseshoe Casino 2009, then United and others. Wording for 2009-2025: UNKNOWN from photos. |
| B4 | **Sheffield rooftop stands, 1988-2003** | `context.ts`: an extra stand on 3633 from 1988 and on 3627 from 1993. Render `1995-U` (`c/1995U_rf.png`): two big stands of about 9-11 rows, multicoloured crowds, high above the roofs. | Apr 1994 (`1994_opening-day-rf_349806261.jpg`): **3633** a flat deck with a rail and about 10 white folding chairs, no tiers. **3627** a small bleacher of about 6-8 rows of **blue** seats on a low frame. **3631** the TORCO board only. **3621-25** a roof deck with a rail and a "FOR SALE" banner. 1988: bare roofs and the Torco board. | 3633, 1988-2003: deck, rail and loose chairs, no tiers. 3627, 1993-2003: 6-8 rows, blue seats, rise about 1.5 ft per row, on a low frame. 3631: no stand (billboard). |
| B5 | **Waveland rooftops 1996-2009** (`STAND_FROM`) | Stands from: W3 (450948749) 1996; W8 (451958286) 1999; W4 (451958287) 2001; W7 (451958285) 2003; W1 (451958288) 2004; W6 (450948750) 2005. **No rooftop polygon on W5.** All the same aluminium type. | June 2006 (`ov_169954834`, `ov_169955121`): **W6, W7 and W8 have flat decks with railings and people, no tiers.** W4: railed deck hung with "K" cards. **W5: a stand of about 7 rows of blue seats.** W3: an aluminium bleacher of about 5 rows behind a rail, full. Apr 2010 (`ov_4515317493`): W5 stepped steel stands; steel stands on W1. 1978: about 10 people on W3's bare roof. | W6-W8: decks with rails (no tiers) until at least 2006; first year of their tiers UNKNOWN (stands by 2016, see B10). Add a stand on **W5** from 2006 or earlier (start UNKNOWN), 7 rows of blue seats. W3 1996-2009: about 5 rows. |
| B6 | **W1 colour**, 3700-06 N Sheffield (`context.ts:55`) | `LOOK` face 'brown' for 210329976/210330000. `1955-WAV` and `2025-WAV`: a long red-brown brick 3-storey front. | 2022 (`p2/flickr/51816012305.jpg`, "Waveland Avenue and Sheffield Avenue"): **buff/yellow brick #ceb182** (sunlit), limestone raised basement and trim #c2b79c, a cornice band, and stacks of recessed porches with black railings. 1914 (KWF/Rigot): a long, light 3-storey block in this place. 1951 aerial: 3-storey U-plan. | Face buff #ceb182 with a stone base #c2b79c, all years. Add the recessed porch bays with black rails. |
| B7 | **S8 3631 face** (`context.ts:71`) | Face 'red'. Render `1995-U`: a red brick front. | 1988 and 1994 photos, `ov_2611295857` (2008, evening sun **#b0a092**), `ov_3614953812`: a light greystone 3-storey with a bay. 1914 (KWF): a light greystone flat with the Bismarck sign. | Face 'stone' for 1905-2024. |
| B8 | **S5 3639 corner turret** | A flat 'stone' box. | 1914 (KWF, 2nd front from the north in view): a 2-3-storey building with a **corner turret: tall pyramidal slate roof and finial**, arched windows, balustrade. 1951 aerial: the turret is in the middle of the row. c.1954 postcard: a light stone turret with a pyramid roof. By 1988: no turret, buff brick with round-arched top windows. 2009-10 (`ov_3614953812`, `ov_4564379664`): buff brick (#9f8041 overcast, warm cast), round arches, quoins, rounded bay. | Add the turret: pyramidal roof about 1 storey tall above the cornice at the north-west corner, 1905-c.1970 (gone by 1988; the year it was removed is UNKNOWN; 1970 not resolved). Face: buff brick. **Face done Dec 2026 (batch 2E):** S5 buff brick all years (held before 1988, an assumption); the turret was already drawn. |
| B9 | **S7 3633 front** | `LOST`: flat 'stone' box. | 1914: brick with a **shaped (stepped) gable** over an arched bay. c.1954: dark front with a shaped gable. 1970: a peaked top. 1988 and 1994: buff/tan brick, round-arched top-floor windows, rounded bay, flat top. 2008: tan brick #8a6d50 (sunlit), round-arched window, quoins. | Face buff #8a6d50; round-arched top-floor windows; a shaped gable on the front from 1905 to about 1970 (removed by 1988; year UNKNOWN). |
| B10 | **Rooftop stands 2010-2025: form and colour** | Every stand is the same aluminium tier (0xc4c8ca) on grey steel 0x8d9396 with a multicoloured crowd; a plain blue or green banner board on every third; no canopies, no wording (`2025-U` LF/RF crops). | 2008-2011: 2-level stands of **green-painted steel with blue seats** (3639, 3637, 3633; `ov_3614953812`, `ov_3656687383`, `ov_4564379664`). 3627: a 2-level stand with white posts and a blue fascia "SKYBOX ON SHEFFIELD.com" (`ov_2611295857`). 3617-21: cream modern 3-storey with **2-level glass boxes** (`ov_4515300643`, `ov_4800442681`, `ov_6824885874`). 2016 LF (`p2/flickr/29526815951.jpg`): W3 a big 2-level stand, blue seats above a grey aluminium section; W4 a tall stand; an orange-red glazed box on a building at the west end (W7 or W8); blue seats throughout. 2022 aerial: a large 2-level steel stand on W1, blue seats, grey frame, stairs. 2024 (`p2/flickr/53922905357.jpg`): a 2-level green steel stand on red brick. | Seats blue, not multicoloured. Steel green on Sheffield (2008-2024). Glass boxes on S11-S12 from 2006. 2-level (stacked deck) stands, not single tiers. Exact row counts per building: UNKNOWN except as given here. |
| B11 | **Wording on the rooftop stands, 2006-2025** | Plain boards, no words. | "WRIGLEYROOFTOPS.COM" (green, white capitals) along W3's parapet (2016, 2022) and on 3617-21 (2010-2012); "773-248-ROOF" on W4's stand (2016); "773-ROOF" on W6 (2016); "BEYOND the IVY" on W7 (2010); "WRIGLEY VIEW" band on W8 and "WRIGLEYVIEW" on its rooftop box (2017, `ov_34097114982`); "3639wrigleyrooftop.com" green on S5 (2009-2010); "SKYBOX ON SHEFFIELD.com" blue on S9 (2008); a green "WRIGLEYVILLE ROOFTOPS" on a Sheffield stand (2009, `ov_3917455597`; which building UNKNOWN). The 3617-21 banner is **charcoal** with white "www.WRIGLEYROOFTOPS.com", on both 3619 and 3617 (`ov_4515300643`, 2010). **28 Sep 2024** (`measure/c27_3b_stand_lf_corner_3840.jpg`, read west to east: W5 twin gables with diamond ornaments, W4 narrow brown brick, W3 buff): W4's stand carries a green "WRIGLEYROOFTOPS.COM" banner and a small "BEYOND the IVY" plate; W3 a green "WRIGLEYROOFTOPS.COM" banner and large white "NÜTRL" letters on its front; a red neon "Coca-Cola" script with a bottle on a frame above W5; a further green "WRIGLEYROOFTOPS.COM" banner on a stand west of W5 (W6 or beyond, not settled). | Put these words on the boards, in the years seen. Done Dec 2026 (batch 0): each name from its first sighting, W4 changing in 2024. Not yet built: NÜTRL on W3 and the Coca-Cola sign on W5 (2024). |
| B12 | **W5 1040-42 form** (done; heights corrected in "Waveland row measured") | `LOOK` 826048746: 'flat', brown, a plain 3-storey box (`1955-U` LF crop, behind trees). | 1978 (`1978_lf-bleachers-rooftops_780819a.jpg`, colour #823f1c in a yellow-cast print): a dark red brick 3-storey double flat. **Two full-height projecting bays**, one at each end, each about a quarter of the front, with a recessed centre about 3/8 of the front. Each bay is topped by a **pediment gable** whose apex is level with the parapet top. Triple windows in each bay on every floor, single windows in the centre, small white ornaments in the parapet frieze. 2006 and 2010: the gable faces painted red with brown shingle roofs. | Add the two bays (about 3 ft deep, UNKNOWN) with pediment gables. Brick about #7a3e2e (the print colour corrected for cast; estimate). Add the stand (B5). |
| B13 | **Build years on Waveland** (`context.ts:36-41` BUILT) | 1038 (W4) 2001; 1048 (W7) 2003. | W4 has a datestone "**1999**" (`ov_169955121`, crop `c/v169955121_ds.png`). W7 has a datestone "**1996**" (`ov_169954834`). W6 "BRIXEN IVY" stood by June 2006 (model 2005: agrees). | W4 from 1999; W7 from 1996, and end the frame house on that lot in 1995. W4 form: narrow 4-storey red brick, big glass windows, light stone ground floor (not 'cream'). W7: 4-storey red brick, limestone pedimented entry, green-railed recessed balcony. W8: 4-storey red brick with rusticated limestone pilasters and balconies. W6: cream precast frame with full-width recessed balconies. |
| B14 | **People on bare roofs before 1988** | None. | 1914 (KWF crop): people standing on the Sheffield roofs (S4 and others). 1978: about 10 people sitting on W3's roof. | Game-day figures along the roof edges: Sheffield S4-S9 from 1914 and W3 by 1978. Counts per era UNKNOWN beyond these. |
| B15 | **S4 3643-45** | 'brown', hip, 1.7 storeys. | 1914: a low 2-storey brick front with tile-roofed bays and people on the roof. 1988: red-brown 2-storey with gabled roof and porch. 2009 (`ov_3614953812`): red-brown brick with **two bay towers under small hipped roofs**, porches. | Add the 2 bay towers with hipped caps and the porch. Storeys 2-2½ (agrees roughly). |
| B16 | **W9 firehouse** (`context.ts:473` 'inst', red brick) | Red brick, 2 storeys. | 2017 (`ov_34097114982`): 2-storey **dark tan-brown brick** (sunlit side #9b8362, shaded front #4a4038), limestone trim and a central crest, "CITY OF CHICAGO FIRE DEPARTMENT", a large **red-framed apparatus door**, red awning. | Brick #9b8362; add the red door frame and red awning. **Done Dec 2026 (batch 2E):** tan-brown brick (atlas row 14, `instTan`); the door, name board and awning were already drawn. |
| B17 | Right in the model | Gas station at the NE corner of Waveland/Sheffield, 1930-75, white, 1 storey (`context.ts:93`). Murphy's 1 storey before 1985, 2 storeys after. 3627 and 3621-25 'stone'. 3637 'red'. W3 'buff'. Frame houses on W4-W8 lots before the rooftop buildings. | 1951 aerial: white 1-storey station with 3 bays; Murphy's lot a 1-storey building with a dark sloped roof. 2007 (`ov_957989232`): Murphy's buff brick, 2 storeys, blue awnings. 1978: front-gabled frame houses either side of W5. 2022: W3 buff #e6d1a7 with a brown brick base #957c63. | Keep. Murphy's front in 2007 is buff brick; the model's face for 31136054 was not checked in a render. |
| B18 | 1955 street views | `1955-WAV`: W1 red-brown, a closed tree canopy over the whole north side. `1955-SHF`: plain flats, no turret on 3639, no Fox Head board, yellow RF pole, closed tree canopy. | See A1, A2, B1, B6, B8. | As those rows. |
| B19 | 3627/3631/3633 in 2025 | `LOST` to 2024, so all three are gone in 2025. | Text (`neighborhood.md`): demolished 2025-26. | The month in 2025 is UNKNOWN. If they stood through the 2025 season, set `to: 2025`. |

---

## Specification for new work, era by era

### Sheffield east side (S1-S14)
- **1905-1914 to c.1970.** North to south from S4:
  - S4: low red-brown brick front with tile-roofed bay towers.
  - S5: corner turret with a pyramidal slate roof and finial; arched windows; balustrade.
  - S6: 3-storey flat; 1914 front light (UNKNOWN), red brick from 1954.
  - S7: front with a shaped gable over an arched bay.
  - S8: light greystone flat carrying the billboard (B1).
  - S9: greystone/brown front with a pediment gable, balustrade and front stoop (1914 only; later views show a greystone with a central bay and a heavy cornice).
  - Fronts were soot-dark in 1954 and 1970, so use darker values in those years: UNKNOWN amounts.
- **1970s-1987.** No turret on S5 and no gable on S7 by 1988. Torco board on S8. Bare roofs; game-day watchers on roofs.
- **1988-2003.** S7 deck with chairs from 1988; S9 6-8-row blue bleacher from 1993; S10 railed deck (1994). Torco board until the early 2000s (text).
- **2004-2024.** 2-level stands: green steel, blue seats on S5-S7; white-posted 2-level on S9 (SKYBOX ON SHEFFIELD.com). Miller Lite board on S8 (2008-09). EAMUS CATULI and AC counter on S7. Glass 2-level boxes on cream S11-S12 (from 2006).
- **2025.** S7-S9 gone at some point in 2025-26 (B19).

### Waveland north side (W1-W9)
- **W1** (all years): buff brick #ceb182, stone base #c2b79c, 3 storeys over a raised basement, U-plan, recessed porch stacks. 2004 on: steel stand. By 2022: large 2-level, blue seats. **Model, 26 Dec 2026:** the Sheffield front is drawn window by window from the 2022 photograph; its Waveland side has no close photograph, so its windows are made up.
- **W2**:
  - 1951: turret at the west end; two roof billboards ("CLARK").
  - 2006-08: white walls, red turret roof, red Budweiser roof. Measured: the siding is a light greige, about 85% of the white
  trim's brightness and warmer (`ov_957133331`, overcast). The turret is an eight-sided tower built into the corner (flat faces
  with white corner boards), a window on each floor of the face that looks out from the corner and none on the faces either
  side, its spire starting at the eaves; the spire is about 1.4 times as tall as
  its base is wide and a little over half the tower's height, about 17.5 ft (`ov_957133331`, `ov_2393743488`). The real
  roof is a steep front gable, taller than the model's hip roof.
- 1951 (measured on `1951_aerial_waveland.jpg`): the house walls read the same tone as the brick building next door (grey
  108-133 against 123-139; white frame houses 177), so the house is not light-toned; the spire reads lighter (155) than every
  roof around it (109-128).
- 2022: light off-white siding (about 90% of the white roof next door), a plain gabled roof, no turret.
  - 2009 on: other sponsors (text). 2016 (`research/img/p2/interior/2016_lf-board-wintrust_img2431.jpg`, over the left-field bleachers): the turret still stands, its spire pale grey-white, and the red roof slope reads "ADVERTISE HERE" in white capitals on two lines. 2022: light purple/blue painted roof sign, not legible.
- **W3**: buff 3-storey over a raised basement (2006: limestone bands, 6 windows per upper floor).
  - 1951: flagpole in front.
  - 1978: people on the bare roof.
  - 1996 (model) on: bleacher, about 5 rows in 2006.
  - By 2016: big 2-level stand.
  - 2016-2022: green WRIGLEYROOFTOPS.COM sign along the parapet.
- **W4**: front-gabled white frame house until 1998; red brick 4-storey from 1999; railed deck in 2006; "773-248-ROOF" in 2016.
- **W5**: twin-bay, twin-pediment red brick 3-storey (B12) in all years; blue stand by 2006; steel stand by 2010.
- **W6, W7, W8**: frame houses (grey-white, front-gabled), then 4-storey rooftop buildings: W7 1996, W8 1999 (model), W6 by 2006. Railed decks in 2006; stands and signs by 2010-2016 (B11). **Model, Dec 2026 (batch 2E):** W4, W6, W7 and W8 are 4 storeys (OSM gave 3); W6 is the cream precast front (`ov_169954834`, `ov_169955121`, `ov_34097114982`). The old 'panel' override had been put on W7, which is red brick. **Model, 26 Dec 2026:** the four fronts are drawn window by window (`KNOWN` in `context.ts`):
  - W8 2006: a stack of balconies between rough stone piers, glazed doors behind; 2012 and 2017: brick porches in their place (drawn from 2010: "Waveland row measured").
  - W7 2006: door on the left under a white hood, a wide window beside single ones, the top floor an open porch, a cream parapet.
  - W6 2006: a cream frame, each floor an open porch the width of the front.
  - W4 2006: a cream ground floor, two floors of open porches, wide glazing at the top.
  - The rough stone and the hood are simplified: stone courses and the common door surround.
- **W9**: firehouse, tan-brown brick, red door frame (B16).

### Signs not to build
- **Coca-Cola**: none on any Waveland or Sheffield building in the photos of 1914-2022 viewed. On 28 Sep 2024 a red neon "Coca-Cola" script with a bottle stands on a frame above W5 (1040-42 W Waveland), seen from the third-base stand (`measure/c27_3b_stand_lf_corner_3840.jpg`). It is not on the Kenmore roof (W2), which that photo does not show. It is there in 2025 too. **Built from 2024**, the first year seen (28 Dec 2026).
- **Baby Ruth**: the c.1954 postcard shows a red board with white script on a tall building far behind the RF bleachers. It is not legible and its location is UNKNOWN. Do not add it until it is identified.

---

## Waveland row measured

28 December 2026. Built in `src/scene/waveland.ts` and the fronts block of `context.ts`; compared at the same cameras with two photographs:
`research/img/realism-new/Wrigley_Field_left_field_rooftops_2012.JPG.jpg` (from the upper deck, about 22 px per foot, the best source) and
`public/photos/grandstand-after-game-2025.jpg`. The June 2022 aerial (`research/img/1988-2025/Wrigley_Field_in_line_with_home_plate.jpg`) gives the roofs.
Plans are OpenStreetMap's. Heights are feet above the field, about ±1.

| Building | Parapet | What stands there |
|---|---|---|
| W8 1050 | 47.4 | Open brick porches on three sides, pale bands, slender white posts on the top floor under a striped awning, dentils. Glass-railed deck, stand, box lettered WRIGLEYVIEW.com |
| W7 1048 | 45.3 | Salmon brick, one wide glazed opening with a rail; blue benches on steel, nearly empty in 2012 |
| W6 1044 | 45.8 | Pale frame, floors open the full width, rough pier to 48.6 on the west |
| W5 1040-42 | 46.5 | Brown-red brick. Eaves of the bay gables 40.5, apex 44.5 (2 ft **under** the parapet). Three white diamonds. Recess with four small openings at odd heights |
| W4 1038 | 48.6 | Salmon brick, two wide openings in stone frames, blue benches |
| W3 1032 | 44.5 | Pale buff. The west half is blank but for two wide dark openings |

Median brick colours in the 2012 photograph (sRGB, hazy and bright, so compare hues and not levels): W7 185,131,112; W8 183,121,104; W4 202,134,104; W5 153,100,88;
W5's gable face 80,47,57; W3 224,200,175; W6 210,192,177. They are now walls of their own in `houses.ts` (`salmon`, `umber`, `sand`).

**Left-field corner, 2025** (same photograph):
- GRAINGER faces the infield over the end of the seats, y 21.9-27.7, lettering toward the pole, underlined. It had been drawn on the wrong side of the terrace.
- JIM BEAM fills the ribbon's first 13 ft from the pole. YETI is on the side wall. The letters nüTRL stand on posts on the bleachers, not on W3; HORIZON stood there in 2022.
- Side wall in front of the seats: 14.3 ft at the pole, 11.7 at 9 ft from it, 10 at 35, 8.2 at 54, 6.7 at 78, 5.2 at 98, 3.6 at 123.
- Dark green screens on the stepped end of the stand, to about 43 ft; three posts to 57-60 ft with rows of boards seen from behind (left blank).
- The foul pole is white up to the top of the wall.

**Assumptions**: first years of the W5 awnings and the W8 porches (drawn from 2010, first seen 2012); GRAINGER back to 2015; screens and posts only from 2025;
W6's entrance, W3's ground floor and the doors behind W8's porches are guesses; W5's recess is held for all years.

**Still different**: trees stand in front of W5 in the 2025 photograph; the flats and trees behind the row are too plain and too green.

## Unknown

- The faces on the S8 billboard for 1915-1928 and 1930-1953, and from 2010 to 2024. The year each face changed: Atlas to Fox Head, Fox Head to Schlitz, Schlitz to Torco, Torco to Miller Lite.
- The first year of the EAMUS CATULI sign and counter (after Apr 1994, before 2008). The size and wording of the 3633 sign after 2011.
- The W2 roof wording for 2009-2025 (text: Horseshoe Casino 2009, then United and others). The left 1951 billboard on W2. The colour of W2's walls before 2006. W2's storeys.
- The year S5's turret came off and the year S7's gable came off (between 1954/1970 and 1988).
- Row counts and the first year of the tiered stands on W4, W6, W7 and W8. The first year of W5's stand.
- The exact hex of the slate roofs of 1914 (B/W photos), and the brick colours of 1914-1951 (B/W).
- The CF scoreboard face 1923-36. Ivy cover 1938-1953. Foul pole height. Whether the poles had wings 1979-2005.
- The 1954 red script sign (possibly Baby Ruth) and the water tank seen behind Sheffield in 1954 and 1970: their position.
- Whether the turret of W2 survives in 2022-25. **Settled for 2022:** the 2022 aerial shows the house as a plain gabled
  house with no turret at either corner (a 13-ft spire would be about 30 x 40 px there). The model leaves it off from 2013,
  the year the roof is first drawn as in that aerial; the year it came down is UNKNOWN.
- Which building carries the 2009 "WRIGLEYVILLE ROOFTOPS" sign.
- The 2025 demolition month for 3627-3633.

## Corrections to other notes

- The 1929 Kaufmann & Fabry panorama crops in `research/img/1923-1936/` have swapped names. The panorama was taken from centre field looking at home, so its left end is RF/Sheffield.
  - `...crop-lf-bleachers-waveland-flats.jpg` shows Sheffield: the turret building and the ATLAS SPECIAL board.
  - `...crop-rf-bleachers-sheffield.jpg` shows Waveland: frame houses and a light flat.
  - `...crop-lf-jurybox-waveland-wall.jpg` shows the south end of the RF bleachers and Sheffield near Addison, with billboards ("$22.50...").
  - `...crop-rf-bleacher-sheffield-wall.jpg` was not checked.
- `early.md` line 188 ("ATLAS SPECIAL" on Waveland roofs) should read Sheffield, on 3631.
- `ov_3614953812` is titled "Waveland Ave." on Flickr but shows Sheffield.
- `ov_13503760654` is 2011 (counter AC0265102), not 2010.

## Sheffield's roofs in June 2022 (`public/photos/aerial-from-center-field-2022.jpg`), south to north
| Building | On the roof | In the model |
|---|---|---|
| 3617-19 | silver benches on dark green steel, two aisles | from 2017, assumed |
| 3621-25 | silver benches in two blocks on dark decking, behind a furnished front terrace | stand from 2017, assumed; terrace not drawn |
| 3627 | folding chairs in blue, white and orange blocks on pale decking | from 2017, assumed |
| 3631 | no stand; back of the billboard is a white lattice with a blue top edge | truss still dark |
| 3633, 3637, 3639 | dark green benches on tan decks | from 2017, assumed (blue in 2008-11) |
| 3643-45 | flat roof, about 3.1 storeys; one large silver stand, pergola, umbrella | building and stand from 2016, assumed (low hipped roof in 2010) |
| 3649 | brick, flat front, about 3.6 storeys; small silver stand; grey shingle slope at the back | from 2016, assumed (white frame house in 2010); slope not drawn |
| 3651 | white membrane, small roof garden, orange tile coping; no stand | white roof only |
| corner of Kenmore and Waveland | wide, nearly flat platform with blue benches and black chairs, over a grey roof with a fire pit | platform from 2017, assumed |
