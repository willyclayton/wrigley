# Clark Street, Waveland to Cornelia, 1914-2025 (KEY `clark`)

Conventions.
- `s` = feet along the Clark centreline from the Addison crossing at field (-215.2,-236.9). +s is north (toward Waveland) and -s is south. Each building's frontage is given as s-from…s-to. The lists below run north to south.
- `off` = perpendicular offset from the centreline, + west.
- Grid boxes `G(e0,n0,e1,n1)` use the same grid feet as `src/scene/context.ts`.
- Footprints and levels come from `public/data/context.json` (OSM id in brackets). Frontages were computed with a script in my scratch directory.
- Waveland centre is at s≈+762, so its south property line is at about s+716. Eddy St joins from the west at s≈-306. Cornelia meets Clark at s≈-683. Modelled blocks end at about s-390; the procedural city starts beyond that.
- Camera 1 (-330,20) sits at s=+281, off -4, i.e. on the centreline 281 ft north of Addison, looking straight down Clark. Camera 2 (-230,-215) sits at s=+26.

Renders (W=900 H=560, frozen copy, 9 taken) are in `/tmp/claude-0/s/860497610773/scratchpad/clark/r/`:
- `YEAR-clarkS.png`: (-330,20,6)→(-130,-420,12) for 1925, 1975, 1995 and 2025
- `YEAR-addisonS.png`: (-230,-215,6)→(-100,-480,12) for the same years
- `2025-aerialS.png`: (-250,-700,300)→(-200,-300,0)

Photos cited:
- `img/p2/clark/*.jpg`, listed in `clark.json`
- `img/p2/flickr/33922350116.jpg`: 1935, CTA, looking north up Clark from an upper floor about 150-250 ft south of Addison
- `img/p2/flickr/4515947878.jpg`: 2010, east side of Clark south of Sports World
- `img/neighborhood/loc_1951_aerial_crop_addison_south.jpg`: 1951 Grogan aerial
- `img/p2/facade-old/1958_aerial_clark_addison_14892326362.jpg`: 1958 aerial

Hex values are medians of sunlit areas unless marked otherwise.

## Model against photographs

Ordered by how much of the two street views each defect affects.

| # | Where | What the model shows | What the photos show | Fix |
|---|---|---|---|---|
| 1 | Clark roadway at s -206…-253, years 1923-1980 (`addisonRow`, `G(-100,-492,47,-438)`, sign 'STORAGE') | A 5.5-storey brick "STORAGE" warehouse stands in the street. Its west corners are 8-35 ft WEST of the centreline, so it closes the vista in 1925-clarkS, 1925-addisonS, 1975-clarkS and 1975-addisonS. | The 1951 aerial shows the "CUBS PARK STORAGE CO." warehouse BEHIND the 1-2-storey Clark-frontage shops and behind the Addison row. Its west wall carries a painted sign and rises above the shop roofs. The 1958 aerial shows the same block with cars parked in front. The 1935 photo (33922350116) was taken from about s-150…-250, looking north. It shows open roadway with streetcars directly below the camera, which is where the model's box stands. | Move it to `G(-20,-415,80,-355)` (±30 ft). That puts it at s≈-170…-276, with the west face 73-105 ft east of the centreline, i.e. 40-72 ft behind the east property line. The north face sits about 20 ft south of 1031-35 W Addison. Make it 5 storeys, ≈58 ft to the parapet, flat roof, five rows of windows on the W and S faces. Paint a sign high on the west wall: "CUBS PARK STORAGE CO." over "MOVING" / "STORAGE" (further lines illegible), light letters on a dark field. Clark must be open in every year. Build and demolition years are UNKNOWN (it stands in 1951 and 1958); keep 1923-1980 only as placeholders. **Done Dec 2026 (batch 2E):** G(6,-415,106,-355), 26 ft east of the spec to clear the gabled building (trimmed to e≤4); 4.6 storeys ≈58 ft. Sign re-read on the 1951 crop: CUBS PARK / STORAGE CO. light on the dark brick, then a LIGHT panel with dark MOVING / STORAGE and a third line not legible (left plain). |
| 2 | West side s+91…+442, Hotel Zachary [424621447], 2018-2025 | 2025-clarkS and 2025-aerialS: a 7-storey red brick block with a uniform punched-window grid and rounded corner, running the whole right side of the view. | 42675599654 (2018) shows 6 storeys. Base: 2 storeys (~30 ft) of red-orange brick #a46e57 with black storefronts and white-on-black fascia signs "McDonald's" (Addison corner) and "WINTRUST BANK". A roof terrace on the base has a timber pergola. Above: 4 storeys of continuous ribbon glazing (glass #486176, light grey frames #9ca2a6, dark balcony rails). An orange brick volume #c18866 runs full height and carries bronze letters "HOTEL ZACHARY" near the top. A grey-purple brick pier #857876 marks the entrance. | Make it 6 storeys, ~78 ft. Use a 2-storey brick base with storefronts, then 4 recessed glass ribbon floors, with orange brick end and top volumes. Keep the rounded corner at Addison. Show nothing here before 2018 (see #12). |
| 3 | SW corner Clark/Addison, Cubby Bear [210328542], s-31…-94 (63 ft on Clark), all years | All addisonS renders 1925-2025: dark red brick, 2 storeys, generic green-and-white striped awnings and "GROCERY" signs (generic shop row). | 4515957620 (2010) and 29521809218 (2016) show 2 storeys, ~30 ft to the coping. Walls are buff brick #c4a069, with a chamfered corner entrance and green sheet-metal coping #7c989b. A dark sign band runs between the floors, the 2nd-floor windows are in groups, and stone tablets read "GUS G. LOUKAS" on both faces. Red/white/blue diamond "THE CUBBY BEAR CHICAGO" logos sit on the façade, an LED scroller reads "WELCOME TO THE WORLD FAMOUS CUBBY BEAR", and the shop windows are large with neon. A steel rooftop billboard has a ~48×14 ft face starting ~12 ft above the roof (top ≈56 ft): 2010 Coors Light "WE HAVE REFRESHMENT DOWN COLD"; 2016 "Behind the Mac" (OUTFRONT). | Use buff brick and green coping in every year the building stands (it is present in 1951; build year UNKNOWN). Drop "GROCERY". Signs by era in the spec below. Add the billboard for 2007-2016+ (start year UNKNOWN). |
| 4 | SE corner, Sports World [210329811], s-61…-111 (50 ft), all years | All addisonS renders: generic red brick 2-storey shop row (HARDWARE/BAKERY-type fronts), identical 1925-2025. | 1935 (33922350116): 2-storey brick corner store with a stepped brick gable at the corner, a glazed upper bay, canvas awnings and a projecting "Coca-Cola" sign. 1951 aerial: 2 storeys, flat roof, awnings. 2007-2018 (957963902, 4515963344, 42488204465): ~24 ft, upper wall WINDOWLESS tan split-face concrete block (#71605c / #5e4e48 in shade). Blue awnings (#1092d8 sunlit; #0f254e in shade) carry white letters "SPORTS WORLD", "SOUVENIRS & GIFT SHOP", "FAN APPAREL SOUVENIRS", "SHIRTS HATS JERSEYS". On the roof, a billboard frame of large horizontal pipe beams (#857875) on rust-brown steel columns carries two stacked faces (2007: "Discover wireless where you matter most" US Cellular over "Keep your phone number. Just pay less to use it." Comcast) or one face (2018: "Go Cubs", xfinity). Settled Dec 2026: the frame had two faces. 957963902 (looking south from the park's Clark side) shows the north face, Comcast, with the US Cellular board on a taller frame further back; 957941254, uploaded the same day from the Addison side looking east, shows a west face toward Clark: Jack Daniel's "OLD No 7 BRAND / DRINKING RESPONSIBLY IS A BLACK AND WHITE ISSUE." The 2018 "Go Cubs" face is the west one. | 1914-c.1975: brick corner store as in 1935. From the Sports World era (start year UNKNOWN, see Unknown): block wall, blue awnings and the rooftop frame (top ≈60 ft). Keep it in 2018-2025: it survived the Addison & Clark scheme. |
| 5 | East side s-135…-511, Addison & Clark [445947686], 2018-2025 | 2025-addisonS and 2025-aerialS: a full-height blue glass curtain-wall box over the whole frontage, rising straight behind Sports World. | Only under construction in my photos (42488204465, 2018: yellow sheathing and, misread until 29 Dec 2026 (it is a scaffold frame with a short boom), a crane behind the old buildings). Text sources describe a brick-clad, 3-level retail base (cinema) with apartments above. I obtained no photo of the finished façade. | Replace the blue glass with masonry (brick-coloured) cladding for the base at least. Colours, storey count (OSM 7, listings 8) and setbacks are UNKNOWN until a photo is found. Opening 2018-19. **Done Dec 2026 (batch 2E):** 2016 fenced dig (groundbreaking 4 Aug 2016); 2017-18 yellow-sheathed shell with a scaffold frame on its roof (a tower crane until 29 Dec 2026, a misreading; 2017 held from the July 2018 photo, an assumption); finished from 2019. |
| 6 | East side s-111…-510 before mid-2016 | 1975-addisonS and 1995-addisonS: after the corner building, only trees and void on the left. [445947685] is gated to 2018 by `BUILT`. | 1935: south of the corner store, a 1-storey Mission-style shop with three stepped, curved stucco gables and a flat sign "EMRICH …"; then a taller brick building and an ivy-covered yard wall. 2010 (flickr/4515947878, 4515963344): 1-storey tan brick building next to Sports World (yellow "CUBS TICKETS" trailer in front). Then Bar Louie: 2 storeys, black grid-tile front, round black sign with white script "Bar Louie", white panel "Bar Louie WE DELIVER 773-296-2500", rooftop billboard "MAY 7". Then 2-4-storey red brick fronts with a red vertical blade sign and a vertical "GOOSE" sign. 2018 (42488204465): [445947685] is a 1-1.5-storey brown brick building with a Cubs-player mural. Next is a 2-storey dark red brick building with glass-block ground-floor windows and signs "TICKETS HERE!" (blue letters, red arrows, white panel), a "BOX OFFICE TICKETS BUY/SELL 773 404 9999" lightbox and a blue banner "TicketsAlways.com (773) 404-9999". | Remove `BUILT` 2018 from [445947685] and draw it in all years: 1-storey, ≈18 ft parapet. Fill s≈-135…-510 before 2016 with a continuous 2-4-storey row on ~25 ft lots: Bar Louie 3545, iO Theater 3541 (1995-2014), Salt & Pepper Diner 3537 (1996-2016), Goose Island 3535 (1999-2015), Mullen's 3527, Red Ivy 3525. Lots were demolished Jun-Aug 2016. The ticket building (~s-135…-175) still stands in 2018; its fate after that is UNKNOWN. |
| 7 | Rooftop billboards, 2000s-2018+ | None anywhere on Clark in any render. | 2007-2018 photos: Cubby Bear (#3); Sports World (#4); the Bar Louie roof ("MAY 7", 2010); a Clear Channel pole billboard on the west side north of Addison, "BUD LIGHT" + Cubs "Always Worth It" (957976020, 2007); a big painted side-wall billboard on 3658 N Clark; a second truss billboard over the buff building east of Sports World on Addison (2018). | Add flat billboard faces (~48×14 ft) on steel frames ~12 ft above the roofs at those positions for 2000-2018. Start years before 2007 are UNKNOWN. |
| 8 | West side s-94…-194 (no footprint in context.json) | 2025-aerialS: lawns between Cubby Bear and Sluggers. addisonS renders: the generic shop row simply continues. | 29521809218 (2016), 4515957620 (2010): immediately south of Cubby Bear is a 3-storey dark brown brick building (#3a322b, overcast) with a stepped/rounded parapet, a row of round medallions in the top band, a green awning and a projecting "Cubby Bear" blade sign. The 1935 photo's left edge shows a 3-storey brick building with a round medallion on this stretch. 4515963344 (2010): further south, a 2-storey building with a red sign band "Old Style \| Authentically WRIGLEY \| Old Style" and a fenced patio with small flowering trees. | Add a 3-storey (≈36 ft) dark brown brick building at s≈-94…-140 for 1914-2016+ and a 2-storey (≈26 ft) building with a patio at s≈-140…-194. A directory lists "Vines on Clark" at 3554 N Clark, but which building that is has not been confirmed. Whether both still stand in 2025 is UNKNOWN (OSM has no footprints there; no 2020s photo). |
| 9 | Street trees at Clark/Addison, 1985-2025 | 1995-addisonS, 2025-addisonS: large canopy trees on both corners and down both sidewalks south of Addison. | 4515963344, 4515957620 (2010), 42488204465 (2018): no street trees on either side for at least 200 ft south of Addison. The only trees are small flowering trees inside the patio fence at s≈-150. The park side north of Addison has no trees, only brick planters with shrubs (42675599654). | Remove trees for s 0…-200 on both sides in all years. Further south: UNKNOWN. |
| 10 | Roadway and overhead, 1914-1957 | 1925 renders: red brick paving kerb to kerb, two tracks, two trolley wires, bracket-arm poles only on the west side, round globe lamps. | 1935 (33922350116): two tracks in the centre. The track allowance is paved in lighter granite setts; the outer lanes are darker brick/block. Sidewalks are concrete. Tall tapered poles stand at BOTH kerbs and carry span wires, with one trolley wire per track (two wires is right). An ornamental multi-globe lamp post stands at the SE corner. Cars park at both kerbs, and a line of 5+ arched-roof streetcars with roof ventilators stands on the northbound track. | Pave the track allowance (≈4 ft outside each outer rail, ~18 ft total) in light grey setts (#9a968c is an estimate; the photo is B&W) and keep brick outside it. Poles on both kerbs every ~100 ft with span wires. Two wires is correct. **Done Dec 2026 (batch 2E):** brick outer lanes and an 18-ft sett strip 1914-57, plain kerb poles every 100 ft with span wires at 21.8 ft (the bracket arms are gone). |
| 11 | 1031-35 W Addison [210328599], visible at the left of addisonS | `STOREYS` override 1.2, buff shop. | 1951 aerial: 3-4 storeys with a big sign on the west wall. 2018 (42488204465): 3-storey buff brick (#8c7e67, shaded) with arched upper windows and a truss billboard on the roof. | 3 storeys (~38 ft) buff brick for 1914-2018+. |
| 12 | West side north of Addison (s 0…+442), 1920-2016 | 1925 and 1975 clarkS: open ground. 1995-clarkS: lot and low distant buildings. The model's McDonald's (1980-2015) stands west of the camera, outside the frame. | 1935: Collins & Wiese silos and tipple just north-west of the corner. 1951: parking lot at the corner with a small polygonal-roof kiosk, and a "SAHARA COAL" board fence. 2006-2015: McDonald's golden-arches pole sign (169916610). 3703236272 (2009): 1-storey McDonald's with a red mansard roof (#e94659), white/yellow trim, red-and-white striped awnings, white piers with red bands, and a parking lot. 16746931027 (2015): a former gas station in English-cottage style on Clark facing the park; dark green asphalt-shingle hip roof (#2c3633), white half-timbered gable, dark clinker brick (#483c36-#5a5047) with patchy white render, a white souvenir tent beside it. | McDonald's should run to Mar 2016 (closed Mar 1, razed from Mar 21 2016). Add a tall red pole sign with golden arches at the Clark kerb, and the Bud Light pole billboard (#7). Add the cottage station: ~30×20 ft, eaves ~10 ft, ridge ~20 ft, gable facing Clark. Its position along s+91…+442 and its years are UNKNOWN (seen 2007?-2015). |
| 13 | Lamps and banners 2000-2025 | 1975/1995 renders: grey poles with davit cobra heads. 2025: black globe lamps on the park side, grey davits on the west. | 2007-2010 (4515963344, 957976020, 957978570): Chicago-green steel poles with curved davit arms and cobra heads, a lower white acorn pedestrian lantern, and "Central Lake View" / Cubs banners. 2018 (42675599654, 42488124325): black ornamental poles with scroll arms and acorn lanterns on both sides, paired Cubs player banners ("LA STELLA 2", "HEYWARD 22", "EVERYBODY IN") on the park side, red brick pavers and brick planters on the park sidewalk. | 2000-2015: dark green (#2f4a3a is an estimate) davit poles with pedestrian lanterns and banners. 2016-2025: black ornamental poles with paired banners. The model's 2025 park side is close to right; make the west side black as well. Pole type for 1960-1999 is UNKNOWN. **Done Dec 2026 (batch 2E):** green davits with a lower acorn and purple banners 2007-15; black with red banners 2016-17 (2016 photo `fl/23967798635` on Addison); from 2018 a tall black post with a finial and one scroll-braced arm, lantern at ≈22 ft (`42488124325`: above the 12-14 ft signals), paired blue banners, alternating with bare black davits. No banner words drawn. Before 2007 the cobras are held. **27 Dec 2026:** the park's own kerb at the corner has 14 ft black globe posts from 2005 to 2017, not davits (facade-old.md 7.9). |
| 14 | Model right | The 1925 two-track, two-wire layout; asphalt with a double yellow centre line in 2025 (seen in 42675599654); the general 2-3-storey scale south of Sluggers. | | No change. |

## Specification by building and era

Positions are s from-to (ft), frontage, side. "Storeys" heights: 10-11 ft per upper storey, 12-14 ft for a shopfront storey. Unless stated, a building not listed for an era is UNKNOWN for that era, not absent.

### West side, north of Addison (in front of camera 1 on the right)

**W1. 3700 N Clark, NW corner of Waveland** [210329969], s+825…+886, 61 ft, 2 storeys. This is behind both cameras.
- 2015-25 (42488124325 2018, 51815296556 2022): cream/buff brick. A square corner tower carries a pyramid roof (top ~40 ft), the upper windows are arched, and the cornice is corbelled.
- 2018 signs: "rockit BURGER BAR"; red awning "3700 N. CLARK"; "Wrigleyville Sports".
- 2022 signs: Raising Cane's, red awnings with white "Cane's" and a round "Cane's" sign.
- Earlier eras: UNKNOWN.

**Clark north of Waveland, for reference.**
- Metro at 3730 was built 1927. It was Stages Music Hall 1979-82, Cabaret Metro 1982-92, then Metro, with Smart Bar in the basement.
- Gingerman Tavern at 3740 dates from 1977 (formerly Grand Slam Tavern) and was renamed GMan after 2012.
- Wrigleyville Dogs at 3737: dates UNKNOWN.
- None of these is visible from either camera.

**W2. Bernie's, 3664, SW corner of Waveland** [158622286], s+707…+727, 20 ft, 2 storeys.
- "Bernie's Tavern", later "Bernie's Tap & Grill".
- It stands on the footprint of the 1894 frame store.
- Façade by era: UNKNOWN (no photo viewed).

**W3. 3662** [158622322], s+682…+707, 25 ft, 3 storeys. Façade: UNKNOWN.

**W4. 3660** [158622308], s+655…+682, 27 ft.
- Campeche Cantina, then Brother Joey's to 2004, then Casey Moran's from June 2004.
- Storeys and façade: UNKNOWN.

**W5. 3658** [158622318], s+631…+653, 22 ft, 4 storeys. Brick, with a large painted or billboard north side wall in 2007. Colours: UNKNOWN.

**W6.** [1019650755], s+557…+631, set back 48 ft. Built 2020 per the model. Details: UNKNOWN.

**W7. 3600 block, s+91…+442, the camera-1 right-hand side.**
- 1914-1919: open coal yard and sheds (Connors yard on the 1894 map). The C&E rail spur crosses Clark just north of Addison.
- 1920-1961: Collins & Wiese yard. Five concrete silos (~68 ft) and a tipple lie north of the corner, with a board fence on Clark. The 1951 fence sign reads "SAHARA COAL". By 1951 the corner itself is a parking lot with a small polygonal-roof kiosk at the NW corner of the intersection.
- 1961-c.1980: surface parking with 1-storey businesses (a donut shop and car wash are reported); the kiosk is still present in 1958.
- c.1980-Mar 2016: McDonald's at 3620 (fabric in #12) with its parking lot and drive-thru, a Cubs Store next door (razed Feb 2016), and the cottage former gas station used as a souvenir shop. A Clear Channel pole billboard stands on Clark (2007: "BUD LIGHT" / Cubs "Always Worth It"). Vendors' stands line the lot edge on game days.
- Mar 2016-2017: construction.
- 2018-2025: Hotel Zachary (#2), 173 rooms, opened Mar 28 2018.

### West side, south of Addison (camera 2 right-hand side; camera 1 vista right)

**W8. Cubby Bear, 1059 W Addison** [210328542], s-31…-94, 63 ft on Clark plus the Addison front. 2 storeys, ~30 ft to the coping.
- 1914-29: the lot was vacant in 1894. The building date is UNKNOWN.
- 1930-59: a 2-storey flat-roof building is present in 1951. A bar has operated here since 1953 (Cubs Tap / Cubs Pub / Cubs Grill / Cubby Bear Lounge sequence); signs UNKNOWN.
- 1960-84: Cubby Bear Lounge; a punk/rock venue from the 1980s. Signs UNKNOWN.
- 1985-2025 fabric (2010/2016 photos): buff brick #c4a069; green coping #7c989b; chamfered corner door; a dark sign band between the floors.
- 1985-2025 signs: "THE CUBBY BEAR CHICAGO" diamond logos (red/white/blue), an LED scroller "WELCOME TO THE WORLD FAMOUS CUBBY BEAR", stone tablets "GUS G. LOUKAS", and neon in the shop windows.
- 1985-2025 rooftop billboard: 2010 Coors Light; 2016 "Behind the Mac".
- After 2016: UNKNOWN.

**W9.** s≈-94…-140, 3 storeys (~36 ft).
- Dark brown brick #3a322b (overcast), a stepped/rounded parapet, and a band of round medallions under the parapet.
- 2010-16: green awning and a "Cubby Bear" blade sign.
- A 3-storey building with a medallion stands here in 1935.
- 2025: UNKNOWN.

**W10.** s≈-140…-194, 2 storeys.
- 2010: a red sign band "Old Style | Authentically WRIGLEY | Old Style" and a mural panel. In front, a fenced patio with a black iron fence and small flowering trees.
- Possibly "Vines on Clark", listed at 3554 (unconfirmed).
- Other eras and 2025: UNKNOWN.

**W11. Sluggers, 3540** [210329767], s-194…-267, 74 ft, 2 storeys.
- Tan brick, green awnings, and Cubs pennants on the façade (2010). Batting cages upstairs.
- Opened about 1984-85 (exact year UNKNOWN). Earlier tenants: UNKNOWN.

**Eddy St**, s≈-270…-334, joins from the west. It is not a building gap.

**W12. 3524-3530** [210329700], s-334…-420, 85 ft, 2 storeys. John Barleycorn Wrigleyville at 3524 opened 2000; closing year UNKNOWN. Façade: UNKNOWN.

**W13. Moe's Cantina, 3518** [210329669], s-420…-467, 47 ft, 1 storey. Façade and dates: UNKNOWN.

**W14. 3516** [210329663], s-467…-493, 26 ft, 3-storey apartments. Façade: UNKNOWN.

**W15. 3506** [310616049], s-493…-593, 100 ft, retail. Old Crow Smokehouse. Dates: UNKNOWN.

**W16. Chick-fil-A** [1002191522], s-595…-648, 53 ft. Dates: UNKNOWN.

Cornelia meets Clark at s≈-683.

### East side (camera-1 left beyond the park; camera 2 left)

**E0. Ballpark Clark façade**, s+716…0: not part of this brief. The marquee is at the corner.

**E1. Sports World, 3555** [210329811], s-61…-111, 50 ft.
- 1914-c.1951 (1935, 1951 photos): 2-storey brick corner store with a corner entrance, a stepped corner gable, a glazed upper bay, canvas awnings and a projecting "Coca-Cola" sign. The neighbourhood file dates it 1895-1951.
- Later: Sports World, ~24 ft, windowless split-face block upper wall, blue awnings with the wording in #4, and the rooftop billboard frame (top ≈60 ft).
- The Sports World start year is UNKNOWN. A partner said in 2018 that the business was about 40 years old, which suggests c.1978; that is not confirmed.
- It stands in 2025.

**E2.** [445947685], s-111…-135, 24 ft, 1-1.5 storeys (~18 ft).
- 1935: Mission-style front with three stepped, curved gables (light stucco) and a flat sign "EMRICH …". It may be wider than 24 ft.
- 2010: tan brick; a yellow "CUBS TICKETS" trailer stands in front.
- 2018: brown brick with a Cubs-player mural ("FREEDOM", xfinity).
- 2025: UNKNOWN.

**E3. Ticket building**, ≈s-135…-175, 2 storeys (~26 ft).
- 2010: Bar Louie (3545?): black grid-tile front and the round "Bar Louie" sign, with a rooftop billboard.
- 2018: dark red brick, glass-block ground floor, ticket-broker signs (#6).
- Identity of the 2010 and 2018 fronts as one building: probable, not confirmed. After 2018: UNKNOWN.

**E4. Row, s≈-175…-510, 1914-mid-2016.**
- 1935: behind E2 is a taller brick building and an ivy-covered yard wall. The Cubs Park Storage warehouse stands behind (#1).
- 1990s-2016 tenants: iO Theater 3541 (1995-Jul 2014; red brick, 3-4 storeys, red vertical blade sign), Salt & Pepper Diner 3537 (1996-May 2016), Goose Island Wrigleyville 3535 (1999-Dec 2015; vertical "GOOSE" sign), Mullen's on Clark 3527, Red Ivy 3525.
- Individual frontages and heights: UNKNOWN. Use ~25 ft lots, 2-4 storeys, red/brown brick, awnings.
- Demolished Jun-Aug 2016.

**E5. Addison & Clark** [445947686], s-135…-511, 2018/19-2025. See #5. Groundbreaking Aug 4 2016.

**E6. Irish Oak, 3511** [210329640], s-513…-541, 28 ft, 2 storeys. Façade: UNKNOWN.

**E7.** Lots s-586…-791 [310616048, 210329601, 210329600 (1 storey), 210329597, 210329596, 210329594]: UNKNOWN.

### Street by era

**1914-29.**
- Two streetcar tracks in the centre: setts in the track allowance, brick outside, concrete walks (1935 evidence).
- Span-wire poles on both kerbs; one wire per track.
- Ornamental globe lamps.
- The C&E/Milwaukee Road spur crosses Clark just north of Addison (1894 map).
- Chicago Surface Lines cars: arched roof with ventilators.

**1930-59.**
- As above until streetcars on Clark ended (Sept 8 1957, per neighborhood.md).
- The 1958 aerial shows buses with light roofs at Clark/Addison and crowds in the street.
- Cars park at both kerbs.

**1960-84.**
- Asphalt over the tracks (date UNKNOWN); buses.
- Lighting and signals: UNKNOWN.
- Parking lots on the west side north of Addison.

**1985-99.** UNKNOWN beyond a 1995 bus-windshield view (5376211095) showing dense traffic.

**2000-14.**
- Chicago-green davit poles with pedestrian lanterns and banners.
- Green signal mast arms.
- CTA "22 Clark" bus-stop signs at Addison (2010).
- Green street-name signs.
- No street trees near the corner.
- Rooftop billboards on the corner buildings.

**2015-25.**
- Black ornamental poles with scroll arms and acorn lanterns, and paired Cubs banners.
- Park side: red brick pavers and brick planters with shrubs.
- Double yellow centre line with dashed white lane lines.
- Dark signal mast arms.

**'L':** the North Side main line crosses Clark roughly 1,500 ft south of Addison (s≈-1500) on a steel deck-girder bridge. `context.ts` draws the elevated only east of Sheffield. From camera 1 it would appear as a thin girder line across the far end of the vista. The colour has not been sampled.

### What a person at (-330,20) looking SSE sees

**1920**
- Left: the ballpark's single-deck Clark grandstand runs down to the corner.
- Right: the coal yard fence and low sheds.
- The rail spur crossing is underfoot.
- Ahead across Addison: the 2-storey brick SE corner store (left) and the SW corner building (right; date UNKNOWN).
- A sett-and-brick street with two tracks, span wires and a streetcar or two.
- Far left of the vista: the storage warehouse's top above the east-side roofs (only if it was built by 1920; UNKNOWN).

**1945**
- As 1920. The silos with their tipple stand behind the camera's right shoulder.
- The corner lot is parking.
- Streetcars, with cars parked at both kerbs.
- The warehouse's painted west wall shows left of centre, set back.

**1970**
- No tracks or wires; asphalt.
- Parking lots with a kiosk and 1-storey businesses on the right.
- The SE corner is still a 2-storey brick store (Sports World conversion date UNKNOWN).
- The warehouse is probably still there (end date UNKNOWN).

**1990**
- McDonald's (red mansard) and its lot on the right, with the golden-arches pole sign.
- Cubby Bear (buff, green coping) at the right corner and Sports World (block wall, blue awnings) at the left.
- The Sluggers row down the right side.
- The warehouse is gone (end date UNKNOWN).

**2005**
- As 1990, plus the cottage souvenir shop and the Bud Light pole billboard on the right.
- Rooftop billboards on both corner buildings.
- Green davit poles with banners.
- On the left, the Bar Louie/iO/Goose Island row.

**2024**
- Right: Hotel Zachary's 6-storey glass-and-brick wall to the corner, with its rounded corner.
- Left: the park plaza edge with brick planters and black banner poles.
- Ahead: Cubby Bear right and Sports World left with its rooftop frame.
- Behind Sports World: Addison & Clark (7-8 storeys, masonry base) running 375 ft down the left side.
- No street trees near the corner.

## The storage warehouse and what stood round it, 1951 (29 December 2026)
Read off the 1951 aerial with the camera fitted to the whole picture: position (-2429.8, -3772.3, 2065.4) in field feet, hfov 9.94 deg,
roll -1.64 deg. Good to about 6 ft where the foot of a wall shows. Grid e, n, ft. All of it is in `LOST` in `context.ts`.

| Building | Grid e, n | Height | Notes |
| --- | --- | --- | --- |
| Cubs Park Storage | -9,-512 / 73,-505 / 68,-462 / -37,-457 | 5 floors, 58 ft | mid-grey common brick, lighter than the flats; pale roof |
| Its painted sign | west wall, 27 to 52 ft up | | CUBS PARK / STORAGE CO. on the brick, then a pale panel MOVING / STORAGE; a further line cannot be read |
| Against its north corner | e -38 to 19, n -455 to -427 | 28 ft | pale roof, low pale front on Clark |
| South of it | e -8 to 150, n -556 to -489 | about 20 ft | wide pale roof; runs out of the picture |
| East of it, two sheds | e 109-156, n -490 to -456; e 164-211, n -510 to -449 | about 14 and 18 ft | pale roofs |
| West of Clark | e -409 to -382, n -193 to -156 | one storey | corner store, pale trim round the parapet |
| Block at e 119, west wall | n -319 to -293 | 18.5 to 34 ft up | white panel, words not legible, left blank |

- The open lots at the corner are near white, so they are gravel, not cinder. Clark has no street trees from the park to the warehouse.
- Houses west of Clark on Addison (210328673, 210328679) have dark gabled roofs.
- **Assumptions**: everything is held from 1914 to 1977-80 unless another year is given; the trees' gap 1930-69, the pale lots 1930-59, the
  white panel 1938-59, the corner store to 1960.
- **Seen, not drawn**: a lower pale roof strip behind the stuccoed front (e -47 to -5, n -420 to -401, 20 ft up); the stepped street parapet
  of the block at e 119.
- This replaces rows 1, 4 and 6 and E1/E2 above where they put the warehouse further north or a store on the corner itself.

## Unknown

- The 1923 and 1950 Sanborn sheets have not been obtained (not digitised). Without them, building years for W8-W16 and E1-E4, lot lines and storey counts before 1951 remain UNKNOWN.
- Cubs Park Storage warehouse: exact footprint (±30 ft), construction year, demolition year, and full sign text.
- Cubby Bear building construction year. Sign wording before the 1980s.
- Sports World opening year and the year of the block re-facing.
- W9/W10 identities and whether they stand in 2025. W3-W6 and W12-W16 façades and colours.
- Façades of the E4 row by lot. Whether the E2/E3 buildings survive after 2018.
- Addison & Clark finished materials, colours and storey count.
- The cottage gas station's position along s+91…+442 and its build year. The Cubs Store's position.
- Lamp, signal and pole types for 1960-1999. Kerb-to-kerb width and lane layout before 2018 (ROW is 66 ft; the walks look ~12 ft each).
- When the streetcar tracks were paved over. When the rail spur was removed (neighborhood.md: about 1973).
- Rooftop billboard start years before 2007.
- 'L' bridge colour and exact s position. Whether it is visible at 900 px.
- Taco Bell (closed 2017) was on Addison, not Clark; address UNKNOWN. 7-Eleven and Starbucks were at the Sheffield end. Hi-Tops is 3551 N Sheffield. None of these is on Clark.
