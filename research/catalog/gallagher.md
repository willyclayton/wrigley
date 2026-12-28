# West triangle, Clark & Addison corner and Gallagher Way, c.1990–2025 (KEY gallagher)

Coordinates are model GRID feet (e east, n north), the frame used by `G()`/`gp()`/`rotBox()` in
src/scene/context.ts (field = e*GE + n*GN, GE=(0.9964,-0.0842), GN=(0.0842,0.9964)). Landmarks in this frame:
marquee (-147,-174); park west line e=-226 (PARK_BLOCK); Waveland south edge n=366; Clark east sidewalk edge
`clarkEdge(n)`. Plan positions for c.2002 come from the USGS orthophoto
(research/img/1988-2025/Wrigley_Field_(USGS).png), georeferenced with 5 control points (residuals ≤6 ft); near
the marquee corner the fit is worse (±15 ft), so the lot tip there is also checked against facade bays.
Overlays: research/img/p2/gallagher/model/analysis_usgs2002_overlay.png (cyan OSM, yellow/orange model TRI_N/TRI_S,
red model DEE, green model car wash/shop/McDonald's) and analysis_usgs2002_lot_tip.png.
Model renders (W=900 H=560): research/img/p2/gallagher/model/render_*.png.

## Model against photographs (most visible first)

| # | Where | Model shows (render) | Photos show (files, dates) | Fix |
|---|---|---|---|---|
| 1 | Office 1101 W Waveland, 2017+ | One all-glass stepped "ziggurat" of 3 tiers, blue-grey glass on every face, no podium, signs, clock or board (render_2019-aerialW/-aerialSW, render_2025-plazaN) | Plaza (south) face: 1-storey shop podium with a roof terrace, then 3 floors of dark-framed glass in large bays, then a set-back glass 5th floor with terrace trees, then a dark ribbed metal penthouse band. Street faces (Clark, Waveland) are NOT glass: red-brown terracotta panels with horizontal grooves and ganged ribbon windows over a red-brick ground and 2nd floor. Glass stair tower at the Clark/Waveland corner rises above the roof with a clock (2018_plaza-office-banks-statue 2018; Chicago_Cubs_Administrative_Building 2017-06-16; 51816013785 2022; Gallagher_Way_1 2022) | Keep the OSM part outlines. Plaza face: podium 16–18 ft with shopfront glazing, terrace rail, red and grey umbrellas; glass #5f6a6d with dark mullions (~#2d2a28) every ~15 ft; penthouse band #27282d. Clark and Waveland faces: terracotta ≈#94583f (photo median #6f4937 under overcast), red-brick ground. Clock tower: glass, ~20×20 ft, top ≈105–110 ft (est.), clock with 12 white dot markers and white hands, no numerals, on the plaza face and the street face. Penthouse: white "Gallagher" + blue globe logo on the W half, white Cubs roundel at E end. |
| 2 | Plaza signs and board, 2017+ | None | Video board on the E part of the south face, bottom ≈20–25 ft up, ≈35–45 ft wide × 22–25 ft (Wintrust "CUBS CHECKING" 2018; Cubs/Gallagher panels 2022). White "Gallagher Way" + logo letters on the terrace fascia, centre. Tall green-grey vertical panel "Gallagher Way" + logo on the SW corner of the office, ≈10 ft wide, to roof height (2018_plaza-office-banks-statue). | Add board (emissive), the terrace sign and the vertical corner panel. Name in 2017 was "The Park at Wrigley" (exact 2017 wording on the building UNKNOWN); "Gallagher Way" from 2018. |
| 3 | Plaza layout, 2017+ | Uniform brick over the whole triangle with straight dark grid lines; trapezoid lawn n 72–206 reaching within 14–30 ft of the Clark sidewalk (~134×70–131 ft); trees in rows at n=216 and along Clark (render_2025-plazaN, render_2019-aerialSW) | Lawn smaller and further north: ≈100 ft E–W × 70 ft N–S, square-cut with a rounded SE corner, north edge ≈35 ft south of the podium, east edge ≈35 ft from the park line (Gallagher_Way_1 2022, 2018_plaza-office-banks-statue). Paving red-brown clay pavers with BUFF (not dark) soldier bands that curve with the park wall and office face, dark charcoal paver rectangles, grey setts around the old brick building at the N end of the west wall. No tree row across the lawn edge; low concrete-edged beds with shrubs and grasses. | Lawn ≈ e -362..-262, n 142..212 (±20 ft), SE corner radius ≈15 ft, colour #82924c (2022 aerial median). Paving #ac8c72 (aerial median; sunlit close-up #ddb194), bands buff ≈#c9a07a 1.3 ft wide, arcs concentric with the park's west curve; grey setts #54555a in the strip e -253..-226, n 250–360. Remove the young-tree row at n=216; put trees only in the raised brick planters on the Clark edge (see 5). **Lawn corner done Dec 2026 (batch 2E):** e -362..-262, n 142..212, the rounded corner (r 15) moved to the south-east. |
| 4 | Hotel Zachary, 2018+ | Single dark-brick 7-storey block with punched windows, rounded south end in the same brick (render_2019-aerialSW) | 7 storeys. Red-orange brick shop podium with big black-framed windows; level 2 terraces under timber pergolas; 5 room floors in horizontal bands of grey-framed, green-grey glass with grey fascia bands, interrupted by recessed red-orange brick bays with stacked glass-railed balconies; at the N part a solid red-tan brick top volume with horizontal grooves and dark letters "HOTEL ZACHARY / AT GALLAGHER WAY"; hotel entrance in a charcoal-grey brick tower (~3 storeys) with a "Z" emblem. South end at Addison is a full-height GLASS drum; its roof is light blue with a huge dark "Gallagher" + globe logo (2018_gallagher-way-pylon-zachary 2018; Wrigley_Field_NE 2022; Gallagher_Way_1 2022) | Clark face: alternate glass bands (glass #5f6a6d-ish, fascia #979c9f) with brick bays #c48c6c (sunlit median); podium brick ≈#a96844; entrance tower #918480. Drum: glass with horizontal mullions per floor, roof #a8d5eb with "Gallagher" lettering. Shop signs S→N (2018): WINTRUST BANK, WESTTOWN BAKERY + TAP, hotel entrance, "BRICK…" (rest unreadable), "BBQ SMOKE…" (rest unreadable), BIG STAR. |
| 5 | Plaza edge on Clark, 2017+ | Open edge, two grey cobra lights (render_2025-plazaN, render_2019-plazaEye) | Raised red-brick planters ≈3 ft high with stone caps, flowers and pairs of columnar flowering trees; black steel picket gates ≈3.5–4 ft between planters; pylon: black box ≈5–6 ft wide × 22–25 ft on a red-brick base with stone cap, frosted-glass top panel with logo, bronze side fins, vertical pink-white "Gallagher Way" (2018); in 45819183211 (2018 or later) a vertical "American Air…" panel; by 2024 it carries an LED panel ("CUBS WIN") and vertical "Advocate" (2024_west-from-clark). Black acorn posts ≈16–18 ft with spiked finials and Cubs player banners along Clark; terracotta planters on the curb about every 25 ft (45819183211), also all round the marquee corner (Wrigley_Field_NE 2022). | Add planters (brick ≈#a96844, cap ≈#b36b45), gates, pylon near the lawn's SW corner on the Clark edge, acorn posts every ~60 ft, curb planters ≈6×2.5×2.5 ft #bc7a59. |
| 6 | Office north sliver, all years | A long pink 5-storey windowed building at the triangle's north end in 2000, 2010 and 2016 (render_2000-aerialSW, render_2010-aerialSW, render_2016-aerialSW) | Nothing stood there before 2017: open lot to the Waveland sidewalk (USGS c.2002; exterior_marquee_triangle_lot c.2007) | OSM part 1265765908 (grid e -475..-253, n 376–389) has centroid v≈409, so `classify()` misses it (`c[1] < 400`). Classify it as 'gallagher' (date 2017) or widen the test to v<420. |
| 7 | Triangle south part, 1990–2014 (owner's "lot almost to the marquee") | Bare grey concrete apron (TRI_S, n -138..60) flush with the sidewalk, no cars, its tip 87–104 ft from the marquee; cars stop at n=60, ~250 ft from the marquee (render_2000-aerialSW, render_2000-clarkEye, render_2010-aerialSW) | The lot really did run south almost to the corner, but full of cars and fenced off: two stall rows (nose-in along the park side, one row along the Clark curb) narrowing to a point where the park-side walkway meets the Clark sidewalk, ≈113 ft (≈6 facade bays) north-west of the marquee. At the tip a ≈4.5 ft concrete pier/wall and a ≈3.5 ft black steel picket fence along the sidewalk; a low concrete wall with pipe rail separates the lot from a concrete walkway along the park wall. South of the tip: plain concrete sidewalk widening into the corner forecourt, no cars (957955348 2007; exterior_marquee_triangle_lot c.2007; USGS c.2002) | Replace TRI_S with: lot polygon ending at a tip ≈ (-235,-100) (±15 ft), stalls + cars in two rows from n=60 down to the tip; a 10–15 ft concrete walkway (#cfcac0-ish, like other sidewalks) along e=-226 from the forecourt to n≈290, with a 3.5 ft wall/rail on its lot side; black picket fence along the lot's Clark edge for the last ~60 ft; concrete forecourt south of the tip. This makes the corner read as sidewalk, not lot. |
| 8 | West of Clark lot, 1960–2015 | DEE lot runs west to e=-552, over the alley and the back yards of the buildings on Addison and Clark (render_2000-aerialSW, render_2010-aerialSW) | Lot plus McDonald's filled only the wedge between Clark and the diagonal alley (alley centre grid (-421,-255)→(-427,-181)→(-481,-87)→(-565,61)); that wedge is the Hotel Zachary OSM footprint 424621447. Corner lot south of McDonald's had diagonal stalls; lot north of it had islands (USGS c.2002; 3703236272 2009; 957966722 2007) | Clip DEE to the hotel footprint 424621447 (plus the strip to the Clark sidewalk); keep buildings and yards west of the alley. |
| 9 | Car wash on Waveland | Drawn 1965–2013 (features.ts says 1965–2004); roof turns yellow from 2005 (render_2010-aerialSW) | One storey, dark flat roof, at grid e -444..-310, n 308..344 in USGS c.2002 (model position right, ~10 ft). In the c.2007 aerial its site is open paving with parked cars; the yellow seen in that aerial is rows of portable toilets with yellow roofs, not a roof (exterior_marquee_triangle_lot) | Keep the dark roof (#4a4845) for all years; end it by 2005 (Cubs bought it in 2005 per neighborhood.md; exact demolition year UNKNOWN, between 2003 and c.2007). Make LOST and features.ts agree. |
| 10 | Construction 2015–2016 | Flat tan dirt over the whole triangle, no fence, no building (render_2016-aerialSW) | Oct 2014 dig; 2015: ≈8 ft chain-link with dark green camouflage screen on ≈2.7 ft concrete jersey barriers along Clark and Waveland, green construction fence by the marquee (16953356151, 16584846882 2015). Office steel frame with curved south face, ≥5 levels, up by 23 Oct 2015 (Triangle_Plaza_Bldg_Under_Construction). 2016: pale compacted gravel ≈#d6cdb8, cranes, "#LETSGO" banners on the fence (28696202281). | 2015 and 2016: draw the fence on the triangle's Clark and Waveland edges and the office footprint as a dark brown steel frame (floors every ~14 ft) from 2015; the site surface #d6cdb8. How far the cladding got in 2016 is UNKNOWN. |
| 11 | Banks and other statues, 2017+ | None | Ernie Banks bronze (batting pose) on a black granite plinth ≈5 ft ("ERNIE BANKS 'MR. CUB'") at the south-west edge of the lawn in front of a planted bed, 2018 (2018_plaza-office-banks-statue; 42488184315). | Use the unused `statue('batter')` from bleacherStreet.ts on a 5 ft black plinth at the lawn's SW edge (≈(-345,135) ±30 ft), from 2018. |
| 12 | Plaza furniture, 2017+ | None | Row of slim black lamp masts ≈30–40 ft on the park side of the plaza; green faux-ivy kiosk ≈20 ft long × 12 ft high with Cubs roundel and "TOYOTA OFFICIAL VEHICLE" sign by the park wall (2018); white event tents (2018_plaza-office-banks-statue; Gallagher_Way_1 2022). | 5–6 black masts at ~60 ft spacing about 30 ft west of e=-226; the kiosk against the park-side walkway about level with the Banks statue (position ±30 ft). |
| 13 | Street trees by the lot, 1990–2014 | Several big trees around the shop on the Clark side of the lot (render_2000-aerialSW, render_2010-aerialSW) | No trees on the triangle's Clark frontage or in the lot; only wooden utility poles and tall light poles (USGS c.2002; exterior_marquee_triangle_lot c.2007; 957116069 2007) | No trees along the east side of Clark for n -122..366 before 2017. |
| 14 | Corner shop in the lot | rotBox(-332,102,50,50), grey flat box | One storey, about 47×47 ft at the same place (centre (-324,99)); cream walls, pale grey-green shingle mansard fascia, flat dark roof with units, green sign panel facing Clark; next to it on the Clark curb a dark-green sign "CHICAGO CUBS PARKING / RED LOT ENTRANCE" on white posts; yellow-painted curb along the lot (957966722 2007) | Position right. Add the mansard fascia and the sign. Removal date UNKNOWN (gone by the Oct 2014 dig). |
| 15 | McDonald's 1980–2015 | Pale box with a red band (render_2000-aerialSW) | Position right (USGS: 53 ft along Clark × 86 ft deep, centre grid ≈(-399,-42)). One storey; white walls with red band; red shingle mansard with yellow vertical stripes; white "McDonald's" letters; red and white striped patio awning, red steel patio rail along the Clark sidewalk; white pillars with red bands and globe tops; golden-arches pylon "McDonald's BILLIONS AND BILLIONS SERVED"; "DRIVE-THRU" sign (3703236272 2009; 957966722 2007) | Make the band a red mansard with yellow stripes and add the arches pylon. Dates right: open until 1 Mar 2016, razed from 21 Mar 2016. |

Model is right on: car wash and corner shop positions; McDonald's position and dates; hotel footprint and 2018 date;
office opening 2017; 2-storey brick building (caretaker's house) at the N end of the west wall kept after 2017;
PARK_BLOCK apron colour 2017+ close to the paving.

## Specification by era

**1990–2004 (evidence c.2002 onward).** Triangle: one paved lot, pale weathered asphalt. North of the corner
shop a wide open lot between the Clark sidewalk and a safety-yellow pipe rail ≈2.5–3 ft at e≈-300 (±15) from
n≈167 to the Waveland sidewalk (957116069, 2007). [Done Dec 2026, batch 2E: the rail, stalls east of it and open asphalt west of it, 1990-2014.] East of the rail, two stall rows (angled along the rail,
perpendicular against the park walkway), aisle e≈-268. South of the shop the lot narrows to its tip ≈(-235,-100),
≈113 ft from the marquee (row 7). Car wash (dark roof, 1 storey) on Waveland; corner shop; utility poles and tall
light poles; no trees. Corner: concrete sidewalk and forecourt, white globe lamp posts ≈14 ft on black posts (957955348, 2007), a green
"gate F" sign pylon on the Addison side of the corner and red-rope queue stanchions (957963902, 2007). West of Clark: McDonald's in its car park,
bounded by the alley (rows 8, 15).

**2005–2014.** As above without the car wash (row 9). Game days: crowd barricades along Waveland (2008),
event rows of portable toilets. Winter: "The Rink at Wrigley" ice rink in the lot beside the west wall
(6772352427, 2012).

**2015–2016.** Row 10. Office frame from late 2015. McDonald's stands through 2015; west of Clark is a
cleared site from spring 2016.

**2017–2025.** Rows 1–5, 11, 12. 2017: office, plaza and lawn ("The Park at Wrigley"); hotel site still under
construction (state UNKNOWN). 2018 on: Hotel Zachary, "Gallagher Way" name and pylon, Banks statue on the
plaza. Corner of Clark & Addison: red-brown brick forecourt with terracotta curb planters (Wrigley_Field_NE 2022).
2024: pylon LED panel; Sandberg statue at the lawn's NE edge (per facade-new.md; position not measured here).

## Batch 3G findings (Dec 2026)

- Row 2's "tall green-grey vertical panel on the SW corner of the office" is the Clark pylon seen from the south
  (2018_plaza-office-banks-statue_42488187655): its frosted top reads "Gallagher Way" and below it a screen shows
  the Wintrust "CU… / CHECK…" advertisement. No separate panel is drawn on the office.
- The pylon stands in the planter line, a gate's width north of a planter (43344242442: planter, gate, pylon, gate,
  planter). Its south end is a screen in 2018 (Wintrust), in 45819183211 (summer 2018; "American Air…", not drawn)
  and in 2024 (CUBS WIN); its street face reads "Advocate" with the cross in 2024. The north end is not photographed.
- The green box near the hotel drum in the 2022 aerial is not the pylon; it stands near the park walkway south of
  the lawn (a bin or toilet; not drawn).
- Paving, June 2017 (2017_plaza-office-videoboard_185029): 4 × 8 in pavers in running bond, red-brown with some
  charcoal; the bands are a buff soldier course each side of a charcoal strip, about 3.3 ft in all. In the 2022
  aerial the bands run east-west south of the lawn and north-west north of it, which a grid of arcs and spokes about
  home plate reproduces (spacing read, not measured).
- The lamp masts and the Toyota kiosk are already there in June 2017; the kiosk is then an open car display under the
  "TOYOTA OFFICIAL VEHICLE" band. 2018: ivy face with a Cubs roundel. By 2022 (aerial) and in 2024 it is charcoal with
  a red top and a black band ending in the red emblem square and "TOYOTA"; the smaller words are not read.
- Terracotta kerb planters line Clark in front of the marquee in 2019 (2019_marquee-corner-from-clark_47996783347).
- 2015–16: the October 2015 photograph shows the frame's south face curving, which matches the office's footprint
  (OSM 445947684). The fence sits on concrete jersey barriers in 2015; in 2016 its screen is navy with "#LETSGO".

## Unknown

- Exact demolition years: car wash (2003–c.2007), corner shop (2007–2014); 1990–2001 lot layout (no photo
  found; the c.2002 layout is the earliest evidence here).
- Which stalls were the players' lot. The park-side strip is the likely one, but no photo labels it.
- Lot entrances other than "RED LOT ENTRANCE" by the shop; lot surface colour as a hex.
- Office cladding progress in 2016; hotel construction state in 2017.
- Lawn: natural grass or artificial turf after 2018 (natural and patchy in 2018; even green in 2022–2024).
- Exact positions of Banks (±30 ft), Sandberg, Williams, Santo and Jenkins statues on the plaza.
- Clock tower height (≈105–110 ft from one street-level photo); hotel height (7 storeys, ≈80–85 ft if storeys
  are as in the BRIEF; not measured).
- The old gas station on the west side of Clark (rubble-stone walls, steep green shingle roof; 16746931027,
  2015): its exact position and whether the model draws it.
- What exactly stood along the base of the west wall before 2015: in c.2007 a cream-painted building ≈70 ft
  long at the N end (Towpilot aerial), in 2008 a cream 1-storey service building with a red-brick 2-storey part
  (2009_exterior_caretaker_house). Whether these are the caretaker's house painted or a separate building is
  UNKNOWN (facade workers own the wall).
- 2017 signage wording for "The Park at Wrigley".

## Hotel Zachary massing (L.9, December 2026)

Positions are S, feet north along the Clark wall from the start of the rounded corner (OpenStreetMap way 424621447; the
Clark wall is 339 ft long), and depth, feet in from it.

- `research/img/p2/zachary/2022_Hotel_Zachary_Chicago.jpg` (Commons "Hotel_Zachary_Chicago.jpg", Sea Cow, CC BY-SA 4.0,
  17 June 2022; drone over Gallagher Way, looking south-west along Clark). This photo gives the massing:
  - A two-storey brick podium covers the footprint. Its roof along Clark is planted (sedum, green with straw patches).
  - Two terraces are cut to one storey under dark timber pergolas: about S 100–170 and S 205–290, measured with a
    perspective fit along the podium's top edge, ±20 ft.
  - A charcoal brick entrance tower, about one storey above the podium, stands at about S 170–195.
  - The room slab is set back about 25 ft and has five glass floors. From the drum to the tower it stops under a railed
    flat roof. North of that, a band of grooved red-tan brick about 1.5 storeys high tops it, carrying HOTEL ZACHARY /
    AT GALLAGHER WAY near the north end and a "Z" on the north face at the corner.
  - Behind the slab a brick block rises to the band's height. Its face above the railed roof is plain brick with one
    window.
  - A louvred dark box over the machinery stands on the main roof, toward the north.
  - The drum is a full glass cylinder standing on the podium at the Addison corner, as wide as the south end. Its rim is
    a little above the main roof. It has five floor bands and a tall top band. The "Gallagher" on its roof reads
    upside down from the north.
  - OpenStreetMap's outline has only a 22-ft rounded corner there. The model draws the drum as the circle, 84 ft across,
    that touches the Clark and Addison lines 4 ft in.
- `research/img/p2/clark/42675599654.jpg` (2018, up Clark from near Addison):
  - McDonald's (white on black, "McDonald's") is on the two-storey brick block at the south end, under the drum
    (OpenStreetMap node 5834769443, 3610 N Clark).
  - The first terrace begins north of it, over WINTRUST BANK and WESTTOWN BAKERY + TAP; the entrance tower follows.
- `research/img/p2/facade-new/2018_gallagher-way-pylon-zachary_43344242442.jpg` (2018, across Gallagher Way):
  - The brick bay of stacked glass-railed balconies stands over the entrance tower.
  - The grooved band starts just north of it. The brick seen above the low glass to the south is the back block's face.

## Added 24 December 2026: the row of statues
- Places from OpenStreetMap (the statue nodes, turned 1.17 degrees to the model's grid), all on the north edge of the lawn: unnamed -360/199,
  Banks -345/204, Williams -316/208, Santo -301/209, Sandberg -286/209 (grid east/north). The model stands them in one line at n 215,
  in the planter. The unnamed one is taken to be Jenkins: it is the only one of the five without a name on the map.
- `p2/facade-new/2024_west-north-end-sandberg_54288845405.jpg` (September 2024): Sandberg crouched with his glove out, blue cap, collar and
  sleeve ends; the plinth stands flush in a gray concrete planter with plumed grasses and faces the lawn.
- Sandberg unveiled June 23, 2024: https://en.wikipedia.org/wiki/Statue_of_Ryne_Sandberg ; "familiar defensive crouch":
  https://www.ksl.com/article/sports/mlb/cubs-unveil-statue-depicting-hall-of-famer-ryne-sandberg-in-a-familiar-defensive-crouch/51050493
- Jenkins, May 20, 2022: https://www.mlb.com/news/cubs-honor-fergie-jenkins-wrigley-statue (read only as a search summary). No photograph
  on disk, so his pose is taken from the words and his plinth is left plain.

## Added 26 December 2026: the office's fronts, and the plaza on a game day
Places on the plaza are grid feet (east, north), read by eye from `1988-2025/Wrigley_Field_NE_(Gallagher_Way_1).jpg` (2022) by a flat fit on the
lawn's south-east corner: about 10 ft near there, 20 ft at the tents.

| Thing | Seen in | Place and look | Drawn |
| --- | --- | --- | --- |
| Front of the office | 2017_plaza-office-videoboard_185029, 2018_plaza-office-banks-statue_42488187655 | Bronze panels in seven bays, glass for the first 20 ft at the west; tall windows y 32-54, low ones 59-67; set-back glass floor to 84, ribbed box to 100 | 2017 on |
| Clark and Waveland sides | 51816013785 (2022) | Two storeys of brick with tall windows under three of terracotta boards with wide windows, a louver beside each; glass tower with a sloping top | 2017 on |
| Terrace | 2018, 2022 | Deck at about 18 ft, umbrellas red and tan by turns, strings of bulbs on posts in front | 2017 on |
| Signs | 2018 | Globe and "Gallagher" on the box; Cubs emblem in white outline (June 2017 too); STARBUCKS white on black at the brick corner; CUBS STORE in blue (a blue sign there in 2022). A sign partly read as "motorola ... room" and one read as "Jostens" are left out | 2017/2018 on, held |
| Video board | 2022 | Right third: emblem, "Community. / Confidence. / Competitive Spirit.", globe, "Gallagher", one line too small. Left: a picture of the park, words cut off by the edge ("2", "GINS") | 2022 on, held |
| Bar tables | 2022 | High brown tables in a row 8 ft south of the lawn, 14 ft apart; the first four seen, a fifth assumed | 2022 on |
| Picnic tables | 2022 | Four brown ones: -262/103, -277/105, -299/106, -320/102 | 2022 on |
| Water jets | 2022 | A strip of dark paving e -327..-255, n 81..95, a child in swimming trunks on it; number and height of the jets assumed | 2022 on |
| White tent | 2022; two in 2024_west-north-end-sandberg_54288845405 | North-east of the lawn, open sided | 2022 on; second and a blue and black striped one 2024 on |
| Cornhole boards, round tables under shut navy umbrellas, red cooler | same, 28 Sep 2024 | On the lawn; between it and the park | 2024 on |
| People | 2022, 2024 | About a hundred in each picture; in 2022 one knot south-east of the lawn | 2018 on, none in 2020 |
| Hot dog cart | 2024_plaza-hotdog-cart_54288845330 | Beside a brick planter, the park's curve behind it to the left | moved to -350/112 |
| Brick beds | 2018_gallagher-way-pylon-zachary_43344242442; 2024_plaza-hotdog-cart_54288845330 | One narrow upright tree in the middle, about 17 ft in 2018, in leaf almost to the ground; yellow daylilies over broad leaves; hostas and grass in 2024 | 2017 on; growth to 2025 assumed |
| Curb boxes | p2/gallagher/45819183211 (2018), 2019_marquee-corner-from-clark_47996783347 | Terracotta, about 5 ft long and 2.8 ft high, wider foot, rolled lip, behind the curb on the sidewalk; gold flowers in 2018, red over dark leaves in 2019 | 2018 on; red held |

## Added 28 December 2026: from the air, 17 June 2022, 10:55

City grid feet, good to 2 or 3 ft. The picture is `Wrigley_Field_NE.jpg`; rows above that call it August 2022 are wrong about the date.

- **Crowd**: a dense band from (-281,105)/(-252,95) to (-273,123)/(-254,123), and small groups up the lawn's east side. The time of first pitch (1:20) is from memory and not checked.
- **Things**: dark red trailer e -247 to -238, n 155 to 169, 9 ft high; blue bins e -222 to -213, n 230 to 237. Drawn in 2022 only.
- **Paving**: grey setts with dark joints beside the wall, about 5 by 9 inches.
- **Addison & Clark**: podium and third floor 56 to 60 ft; west arm's parapet 65.0 to 69.7 ft. How far south that arm runs is hidden.
- **Addison Street**: worn yellow dashes about 4.5 ft long; lampposts at (-62,-226), (50.7,-268), (125.8,-269.5); no street trees on the south side for e -194 to 130; a zebra across Waveland's mouth at Clark.
- **Works at Addison and Sheffield**: pale steel frame, crane, toilets, barriers, cones, seven planter boxes. The fence sign can only be read in part ("Pepper Construction") and is left out. So is the marquee's "WENDELLA ..." message.
- **Vehicles, not drawn**: white box trucks at e -82 to -45 and -23 to -5, n about -252; white pickup (-102,-246); black SUV (22,-251); tan sedan (47,-250.5); blue sedan (72,-250).
- **Caretaker's house**: corners (-194,356), (-204,288), (-220,288), (-219,357); parapet about 19 ft; west windows 5.7 to 13.3 ft up, not drawn yet.
- **2019** (`2019_marquee-corner-from-clark_47996783347.jpg`): terracotta planters with red flowers, double yellow line on Clark, bare angled poles.
