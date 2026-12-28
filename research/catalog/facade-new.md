# Grandstand street exterior after the 1060 Project, 2015–2025 (KEY facade-new)

Images: `research/img/p2/facade-new/` (33 files) plus files already in `research/img/exterior`, `research/img/1988-2025`
and `public/photos`. Catalogue: `facade-new.json`.

**Limits of this survey.** Wikimedia was rate-limited to about one file a minute and Openverse's daily quota was
spent, so only 26 new photographs were fetched (about 110 more relevant titles were identified but not downloaded:
see "Open questions"). Coverage is good for the marquee corner and the west side, thin for the straight Addison
elevation (aerial and distant views only) and for 2015–2016 construction states. Heights are scaled from people
(5.8 ft) and doors in wide-angle phone pictures: treat every height as ±10% and every plan distance as ±15 ft
unless stated. Anything not seen in a photograph is marked UNKNOWN.

Photo short names used below: **N25** = `2025_marquee-corner-front_nov25.jpg`; **M19** = `2019_marquee-corner-from-clark_47996783347.jpg`;
**W06** = `2024_west-elevation-tickets-grilles_8506.jpg`; **W03** = `2024_west-grilles-stairtower_8503.jpg`;
**G17** = `2017_sunburst-grille-close_184827b.jpg`; **T17** = `2017_west-tickets-grilles_185032.jpg`;
**S24** = `2024_west-north-end-sandberg_54288845405.jpg`; **A22** = the three `2022_aerial-crop-*` files;
**B16** = `img/exterior/2017_grandstand_exterior_2326.jpg` (really Aug 2016).

---

## 1. Plan: where things are

Reference: the Clark & Addison property corner (the point of the block under the marquee) = station 0. "Addison
+N" = N feet east along Addison; "West +N" = N feet along the west face going north from the same corner (the
west face is parallel to the third-base line, about 45° to Addison, not parallel to Clark). Basis: the 480 ft
Addison frontage given in the task, bay counts from A22, and the 19–20 ft corner bay from `exterior.md`.

| Stretch | Bays | Length | What it is |
|---|---|---|---|
| Curved main-entrance corner | 8–9 bays (A22 marquee crop: 9 column lines between the west tile-canopy end and the Addison tangent) | arc ≈ 165 ft, ≈ 19 ft per bay on the outer face | Gate 3 / Marquee Gate; the marquee covers the 2 centre bays |
| Addison straight | ≈ 16 bays (A22 Addison crop; count is ±2 because the far end is foreshortened) | ≈ 290–300 ft, ≈ 18 ft per bay | 2-storey stucco wall with slit windows, tile-capped band, grilles above |
| Right-field corner addition | — | ≈ 100 ft along Addison × ≈ 65 ft along Sheffield (EST from the 2022 steel frame: 6 × 4 column bays) | DraftKings Sportsbook (2022–23), then the Wintrust Right Field Gate pavilion north of it on Sheffield |
| West side straight | ≈ 14 bays from the end of the curve to the left-field end (S24 + W06 + A22; ±2) | ≈ 260 ft | ticket windows, grilles, premier entrances, west (Gallagher Way) gate, stair tower |

Addison stations (EST): 0–100 curve; 100–390 straight grandstand wall; 390–480 sportsbook; Sheffield corner at 480.

---

### Wall outline and bays, remeasured December 2026 (replaces the counts above)

- **Outline**: OpenStreetMap way 1265638385 (ODbL), moved into the model's feet by the transform in `scripts/build-context.mjs`. It is
  `STREET_WALL` in `src/scene/park.ts`. The older offset line was up to 3 ft too far out on the west side and 6.6 ft too far in at Clark and Addison.
- **Length and bays**: 1083 ft in 56 bays of 19.34 ft. Bay 0 is the Waveland end, the numbers run past Clark/Addison to Sheffield. On the
  August 2022 aerial (`Wrigley_Field_NE.jpg`) eleven corner columns come out 0.97 to 1.04 bays apart. Dormer south corners stand on lines 3, 9 and 17.
- **Cameras** (model feet; position, look-at, horizontal field of view, roll):
  2018 lawn photo (-396.9, 107.7, 6.0), (-217.2, 189.6, 38.0), 53.04, 0.60, misses up to 3.3 px at 1280 wide;
  2024 north-end photo (-362.0, 116.5, 5.8), (-198.9, 228.8, 33.9), 38.26, 0.52, rms 2.3 px;
  2022 aerial (-408.2, -410.4, 223.5), (197.3, 190.6, 0), 65.9, 0.1, about half a bay low near bays 8 to 11.

### The plaza deck, 2017 on (`src/scene/westDeck.ts`)

Bay, then feet out from the wall; heights in feet. Plan from the map, heights and order from
`2018_west-from-plaza-lawn_43344192702.jpg` and `2024_west-north-end-sandberg_54288845405.jpg`.

| Part | Measured |
|---|---|
| Outer edge | (11.35, 25.3) (12.57, 24.8) (13.8, 23.9) (14.3, about 22) |
| Deck | floor 27.4, underside of girder 24.8, rail top 31.7 |
| Legs | bays 11.4, 12.45, 13.55, about 24 out; a fourth at the south end is assumed |
| Mid level | beam 12.3 to 14.3 on the leg line, mesh rail to about 19; depth back to the wall assumed |
| Gates | on the leg line, two leaves a bay, top about 9.6; star bands at top and foot |
| Brick pier (2018) | from the north leg to about bay 11.9, about 11 high; not drawn |
| North stair | low landing bays 10.35 to 10.8, floor 7.3 on brick; flight south to the mid level at the north leg; flight back north to a landing 20 (2024) to 22 (2018) up; flight south to the deck. How the low landing is reached is not seen |
| South stair | landing bays 14.7 to 15.55, 12 to 21 out, 18 to 20 up; the rest repeats the north stair, an assumption |
| Sign | globe bays 12.74 to 13.09, 13.5 to 17.2 up; letters 13.22 to 14.33, capitals 14.0 to 16.6 |
| Roofed stands | two, roofs 35.5 up; bays good to about half a bay (aerial drift) |

## 2. Vertical bands (sidewalk to roof)

### 2a. Marquee corner (curved, Gate 3) — N25, M19, `2024_marquee-cubs-win_54300316640.jpg`

| Band | Height (ft) | Description |
|---|---|---|
| Ground storey | 0 – 9.5 | Cream stucco piers ≈ 4 ft wide × 9 ft high with a 6 in projecting plinth ≈ 1.5 ft high. Between piers, openings ≈ 15 ft wide × 8.5 ft high filled with dark green ornamental gates (§4). The piers stand forward of the gates by ≈ 3 ft and carry the canopy. |
| Canopy / pent roof | 9.5 – 12.5 | Red clay tile (Ludowici, per Wikipedia) pent roof, pitch ≈ 25°, projecting ≈ 5 ft. It is NOT one straight strip: over each gate group it steps forward as a separate **hipped canopy** (hips at both ends, flat cream stucco fascia ≈ 10 in deep with a thin drip edge), with the continuous lean-to roof behind and ≈ 1 ft higher. N25 shows three such hipped canopies across the corner. Tiles: interlocking flat "French" pattern, ≈ 9 in exposure, 4–5 courses visible on the slope, ridge/hip rolls. |
| Mezzanine wall | 12.5 – 23 | Smooth cream stucco. Two windows per bay, ≈ 2.7 ft wide × 5.3 ft high, sills ≈ 15 ft, one-over-one double-hung, **dark green frames**, projecting cream/limestone-colour sill ≈ 4 in × 3.5 ft. Directly behind the marquee the bay has 4 windows (two pairs). |
| Brick band | 23 – 25.5 | Red face brick, running (stretcher) bond with a soldier course at the top edge (`img/exterior/2024_marquee_july4_8461A.jpg`, `2024_west-curve-premier-entrance_8467.jpg`). ≈ 11 courses ±2 (2.5 ft). Variegated orange-red to brown, light grey-buff mortar. Runs between the green columns, not across them. |
| Beam | 25.5 – 28 | Dark green riveted steel plate girder ≈ 2.5 ft deep, rivet rows visible; the green columns (≈ 1.5 ft wide, riveted, built-up) run full height from sidewalk to fascia at every bay line and stand in front of the stucco. |
| Open concourse level | 28 – 41 | Open: dark interior, ramps and pipes visible. Green pipe railings ≈ 3.5 ft high with black/green mesh infill panels, 2–3 panels per bay. The wayfinding signs hang on these railings (§5). |
| Fascia | 41 – 45 | One long **cream panel per bay** (≈ 16 ft × 2.5 ft) framed in dark green steel, with a green cornice line above. |
| Roof terrace | 45 – 49 | Green ornamental railing ≈ 3.5 ft (vertical pickets with a lattice-and-ring frieze like the gates; M19). Flagpoles ≈ 18 ft, one per bay, on the roof edge. Behind: flat-roofed cream stucco boxes (club/terrace rooms with ribbon windows, M19 top left and centre), and at the east end of the curve an **arched-roof stucco dormer** (segmental roof with green edge trim, arched opening with green railing). |

### 2b. West side (Gallagher Way) — W06, W03, T17, G17, S24

| Band | Height (ft) | Description |
|---|---|---|
| Ground storey | 0 – 9.5 | Cream stucco wall with plinth. Divided by flat piers ≈ 3 ft wide at each column line. South part: **four ticket bays**, each with 4 windows (§6). North of the tickets: blank stucco with three shallow recessed rectangular panels ≈ 3 × 5 ft per bay and an accessible ramp with dark grey picket railing (W03). Further north: a "DRINKS" concession under the tile skirt, then red-brick lower wall around the external stair (S24). |
| Tile skirt | 9.5 – 12 | NOT a projecting roof here: a steep (≈ 70°) red tile **mansard skirt** 3 tile courses high on the wall face, with a taller 4–5 course tile-clad **cap at every pier** stepping up ≈ 1.5 ft and forward ≈ 6 in (G17, W06). Thin metal coping on top. |
| Grille level | 12 – 24 | Open bay filled with the sunburst grille (§3). Behind it the concourse; in several bays a pale grey-green corrugated/board wall ≈ 6 ft high stands behind the grille (W06, W03). |
| Beam | 24 – 26.5 | Green riveted girder as above. |
| Open ramp level | 26.5 – 40 | Two tiers of green pipe-and-mesh railings following the sloping ramps (the lines are not level: W06). Black fabric wind screens fill two bays in S24. |
| Fascia | 40 – 44 | 2016–2018: **exposed cream/white diamond-lattice truss** (B16, T17, `2018_west-from-plaza-lawn_43344192702.jpg`). By 2024: cream panels in green frames as on the marquee corner (W06, S24). Change date between 2018 and 2024: UNKNOWN. |
| Roof | 44+ | Flag row, arched stucco dormers (two on the west side: A22 west crop; all eight are placed by counting flags, see facade-old.md 7.7), plain stucco elevator tower ≈ 12 × 12 ft rising ≈ 20 ft above the fascia (S24, cream, no windows on the west face), roof terrace with green kiosks. Upper-deck rear wall beyond: green steel with glazed/mesh bays, white light towers on top. |

One bay near the middle-north of the west side is solid instead of grille: cream stucco with **6 small dark-green windows** and the brick band above (S24, between the grille bays and the stair). Just north of it the green external **stair tower**: a steel stair in two flights with mesh guards rising from the plaza to a bridge at the upper concourse, the full height in dark green (S24, W03, `2018_west-toyota-booth-stair_42488180875.jpg`).

### 2c. Addison straight — A22 Addison crop, `img/exterior/2021_addison_sheffield_51484052613.jpg`

Same order of bands as the west side but with a solid lower wall: cream stucco ≈ 0–16 ft with **narrow slit windows**
(≈ 1 × 4 ft, 3–4 per bay, at ground level) in the eastern bays and paired mezzanine windows in the bays nearest
the marquee; then a **red band with a raised cap at every pier** (reads as the tile skirt/brick band, ≈ 16–19 ft);
sunburst grilles in the bay above (arches visible in every bay in A22); beam; open concourse; cream fascia panels;
flags on the roof edge (blue), one arched dormer near the middle and one at the east end. A hipped tile canopy over
a door marks the first bays east of the curve. Close street-level photographs of this stretch were not obtained:
exact window and door positions are UNKNOWN.

---

## 3. Sunburst grille (G17, W06, B16)

One panel fills each bay between columns: ≈ 16 ft wide × 9 ft high rectangular field, with a central arch
rising to ≈ 12 ft.

- Rectangular field: three horizontal zones. Top and bottom friezes ≈ 1.3 ft high made of square units
  ≈ 1.3 × 1.3 ft, each a square frame with both diagonals **and** a diamond (so an 8-pointed star) and a ring
  ≈ 5 in across at the centre. Middle zone ≈ 6 ft of plain vertical square bars at ≈ 5 in centres.
- Vertical posts ≈ 3 in square divide the field into 4 panels each side of the arch (≈ 1.5–2.5 ft wide); posts end
  in small square caps standing ≈ 8 in above the top rail.
- Central feature ≈ 6 ft wide: an outer round arch (flat bar ≈ 3 in) springing from the top rail, an inner arch
  ≈ 3.5 ft wide. Between the two arches **about 30 straight radial bars**; ≈ 13 of them continue ≈ 1 ft beyond the
  outer arch and end in small square studs (the "rays"). Inside the inner arch a second fan of ≈ 17 short rays
  springs from a small half-rosette (scalloped semicircle ≈ 1 ft wide) sitting on a transom. Below the transom
  the arch is filled with two star-and-ring units, then vertical bars, then two more units at the bottom.
- Colour: the same dark green as the steel. Chain-link is fixed behind it.

Where: every west-side bay except the 6-window bay, the stair bays and the Gallagher Way gate; every Addison
straight bay (A22). NOT on the curved marquee corner (stucco and windows there).

---

## 4. Gates

| Gate | Where | Evidence |
|---|---|---|
| **Gate 3 = Marquee Gate** | curved corner, Addison/Clark, station 0 ±50 ft | Plaques "GATE 3" (N25, M19); Commons captions "Marquee Gate"; Wikipedia: former Gate F renamed Gate 3 |
| **Gates 1 & 2** | "Addison & Sheffield" (sign). Gate 1/2 split UNKNOWN. The glass pavilion on Sheffield just north of the sportsbook is lettered **"WINTRUST / RIGHT FIELD GATE"** (4921, 4923) | signs |
| **Gates 4 & 5** | "Waveland Avenue" (sign). On Waveland at the left-field end: **"LEFT FIELD GATE"** (`2018_leftfield-gate-waveland_43344228102.jpg`); the bleacher gate is the other agent's subject | signs |
| West / Gallagher Way gate | west side, north part, ≈ West +200 ft; in 2018 a large white sign "Gallagher Way" with the globe-G logo over it (`2018_west-from-plaza-lawn_43344192702.jpg`) | number (6?) UNKNOWN |
| Door 3A | glazed doors at the west end of the Gate 3 group, small pier sign "3A" (M19) | premier/club entrance |

Old letters: in 2016 construction signs still read "GATE F →  ← GATE K" (`Wrigley_Field's_Triangle_Plaza_Bldg_Under_Construction.JPG`); numbers appear by 2019 (M19). Aug 2016 photos show no GATE 3 plaques.

**Gate 3 metalwork (N25 crops).** Each opening has **4 hinged leaves** (two bi-fold pairs), each leaf ≈ 3.6 ft wide ×
8.5 ft high: steel frame; top panel ≈ 1.4 ft high of two star-and-ring units (same unit as the grille); middle
≈ 5.4 ft of vertical pickets at ≈ 4 in centres with one mid rail; bottom panel ≈ 1.4 ft of two star-and-ring
units. One leaf per opening carries a white Cubs roundel medallion ≈ 10 in across at ≈ 3 ft height. Colour dark
green, gloss. Three gate openings across the corner in N25 (one under the west canopy, two under the centre and
east canopies) plus one more at the right edge; total across the curve ≈ 5 (EST). On game days a line of walk-through
metal detectors stands in front, in 2016 under green vinyl banners "WELCOME TO THE FRIENDLY CONFINES" (cream
capitals) (`2017_marquee_grandstand_IMG_2339.jpg`).

West end of Gate 3: a pair of glazed double doors in dark green frames with long vertical stainless pulls, then
dark storefront glazing ≈ 8 ft high in green mullions (N25 left; 8465, 8467: gold lettering on the glass, partly
legible "C.D. PEACOCK … PREMIER ENTRANCE"). The names "American Airlines 1914 Club", "Maker's Mark Barrel Room",
"W Club", "Catalina Club" were NOT legible on any exterior sign in the photographs obtained: UNKNOWN.

Plaques: on the pier between the first and second gate openings west of the marquee, two bronze plaques, a small
one ≈ 1.5 × 1.5 ft above a larger ≈ 2.2 × 3 ft (landmark plaques; text not legible) (N25).

Lamps: no globe lamps on brackets were seen on the restored wall. Ticket bays have small dark **gooseneck/shade
wall lamps** at ≈ 8.5 ft on each pier (T17). Flood lights on arms above the marquee.

---

## 5. Signs

- **GATE 3 plaque**: dark green rectangle ≈ 2.7 ft wide × 3.5 ft high, thin white border line, white serif capitals
  "GATE" (≈ 7 in) over a large white numeral "3" (≈ 22 in) with a small white down-pointing triangle beneath.
  Fixed to the stucco between window pairs, bottom edge at the canopy ridge. Two flank the marquee (N25); M19
  shows a third further east.
- **Wayfinding, west of marquee** (concourse railing, first bay west of the marquee bays): "GATES 4&5" (white, wide
  bold serif capitals, the "&" small) over a white arrow-shaped band pointing LEFT containing dark green
  "WAVELAND AVENUE". Board ≈ 14 × 3.5 ft, dark green, thin white border.
- **Wayfinding, east of marquee** (second bay east): "GATES 1&2" over a white arrow band pointing RIGHT containing
  "ADDISON & SHEFFIELD". Same size and style.
- **TICKETS**: individual dark green/black steel letters ≈ 14 in high, widely spaced, standing on the front edge of
  a thin flat green steel canopy ≈ 12 ft long × 1.5 ft deep at ≈ 9 ft, one per ticket bay (W06, T17).
- **Sportsbook**: "DRAFTKINGS" with a crown over the D and "SPORTSBOOK" below, cream-white internally lit channel
  letters ≈ 2 ft high on the green beam between the storeys, on both the Addison and Sheffield faces (4929, 4923).
- **WINTRUST / RIGHT FIELD GATE**: white letters, "WINTRUST" ≈ 2 ft serif capitals, second line ≈ 8 in, over the
  glazed entrance of the north pavilion (4921, 4923).
- 2016–17 only: "The Park at Wrigley" on the plaza building and sandwich boards (`2017_plaza-office-videoboard_185029.jpg`).

---

## 6. Ticket windows (west side) — W06, T17, `2018_ticket-windows-close_43344250662.jpg`

Four bays south of the stair, each: 4 windows ≈ 2 ft wide × 4 ft high, sill ≈ 3.5 ft, in plain stucco reveals,
dark frames, projecting stone-colour sill/counter ≈ 2.5 ft wide; a framed poster case (≈ 1.5 × 2.5 ft, black frame)
on the wall between each pair of windows; an LED strip header inside each window reading "SALES", "SCANNING",
"MOBILE" or (2016) "WILL CALL", "VIP W/C", "PLAYER". Canopy and TICKETS letters as §5. Bay 4 (southernmost,
on the start of the curve) is the same. In 2016 (B16) a further ticket bay stood where the storefront glazing is
in 2024: UNKNOWN whether it was replaced.

---

## 7. Marquee 2016–2025

Removed 2 Nov 2015, re-hung 5 Apr 2016 (Wikipedia). Shape and lettering unchanged (see `exterior.md` §1 for
measured geometry, ≈ 36 × 23 ft). Field **red** (#fa2b36 in sun 2019; visibly faded and pinker by 2024–25,
#e8605c–#fd8f8a); white neon-outlined letters "WRIGLEY FIELD / HOME OF / CHICAGO CUBS"; a black full-colour **LED
board** ≈ 26 × 6.5 ft across the middle (text varies: "ANGELS VS. CUBS 7:05 P.M.", "CUBS WIN!", "WELCOME TO
WRIGLEY FIELD"; by year, below); two white neon lines below it; bottom panel red with a **white square containing the red Toyota
emblem followed by white "TOYOTA"** (2019 onward: M19, N25). In Aug 2016 the panel had the white Toyota oval emblem
and wordmark directly on red, no white square (`2017_marquee_grandstand_IMG_2339.jpg`). Changeover between 2016
and 2019: UNKNOWN.
Mounting: stands ≈ 4–6 ft off the wall on green steel outriggers; bottom edge ≈ 19 ft, top ≈ 42 ft (covers the
brick band, beam and concourse level of 2 bays). Behind it the concourse is open with a dark screen panel (N25).
Four angled flagpoles ≈ 25 ft long project at ≈ 60° from the columns either side at beam level, with gold ball
finials (N25); flags seen: City of Chicago, Cubs "C" blue, red/white, state flags (2016).

LED board messages read, by year (the model shows the first listed for each year):
- 2016 "ANGELS VS. CUBS / 7:05 P.M.", white bold capitals (`exterior/2017_marquee_grandstand_IMG_2339.jpg`, August
  2016; Retrosheet: Angels at Wrigley 9 and 10 Aug 2016, night games). Also October 2016 "MADE IN CHICAGO SINCE 1893"
  in white serif capitals (`exterior/2016_marquee_1022.jpg`).
- 2019: small text too small to read (M19), not used.
- 2024 "PHILLIES VS. CUBS / 1:20 P.M." (`exterior/2024_marquee_july4_8461A.jpg`; Retrosheet: 4 July 2024, a day game).
  Also "CUBS WIN!" in white bold capitals (`2024_marquee-cubs-win_54300316640.jpg`).
- Nov 2025 "WELCOME TO / WRIGLEY FIELD", small and larger white serif lines (N25). Years with no photo show this, as an
  assumption.

---

## 8. Right-field corner: DraftKings Sportsbook (4921, 4923, 4924, 4929, 2022 frame photo)

- June 2022: bare steel frame, 2 storeys, 6 × 4 column bays, on the former corner plaza (`Wrigley_Field_NE_(construction_of_DraftKings_Sportsbook).jpg`). Before that (Sept 2021) open corner with trees and statues (`2021_addison_sheffield_51484052613.jpg`).
- Finished state (winter 2024–25): 2 storeys ≈ 32 ft high, **dark green painted steel frame** (same green as the
  park) expressed as columns and deep beams, infilled with floor-to-ceiling **grey-tinted glass**, each bay
  3 panes wide × 2 high per storey; the Addison/Sheffield corner is **curved** in glass; flat roof with a roof
  terrace railing; low green base ≈ 3 ft. Addison face ≈ 4 bays visible in 4923 between the curve and the
  grandstand end.
- North of it on Sheffield a second 2-storey green-and-glass pavilion carries WINTRUST RIGHT FIELD GATE, with the
  open steel grandstand end (ramps, an arched grille) between and above them and the arched stucco dormer on the roof.
- Temporary chain-link fencing with black screen and a planted bed with red twigs at the corner in winter.

## 9. Left-field corner at Waveland (`2018_leftfield-corner-waveland_42488159445.jpg`, `2018_leftfield-gate-waveland_43344228102.jpg`)

The upper deck simply stops: an open raking end of white/cream-painted steel trusses and columns with the light
tower above; concrete vomitory walls unpainted grey. At street level a red-brick wall (running bond, ≈ 11 ft)
and black/dark green steel picket fence ≈ 8 ft with gates; a green steel stair with mesh guards rises from the
bleacher deck. LEFT FIELD GATE: dark green lintel ≈ 40 ft long with white capitals "LEFT FIELD GATE" between two
red-brick kiosks ≈ 14 ft wide × 12 ft high, the right one with a TICKETS window and green TICKETS sign;
ornamental green gates under the lintel; a "mastercard" panel on the gate in 2018.

---

## 10. Gallagher Way plaza and surroundings

- **Name**: "The Park at Wrigley" in 2017 (`2017_plaza-office-videoboard_185029.jpg`); "Gallagher Way" by mid-2018
  (`2018_plaza-office-banks-statue_42488187655.jpg`).
- **Office building** (north side of the plaza, Clark & Waveland): 6 storeys. Street sides clad in red-brown
  terracotta/brick with dark ribbon windows; plaza (south) face mostly dark glass curtain wall with a dark metal
  top storey band. A **glass stair tower** at the Clark/Waveland corner rises ≈ 3 storeys above the roof and
  carries a **minimalist clock** (white dot markers and white hands, no numerals, ≈ 15 ft across) on at least two
  faces. So "clock tower" is correct, but it is a glass slab, not a masonry tower
  (`img/1988-2025/Chicago_Cubs_Administrative_Building.jpg`). Signs on the plaza face: 2017 a Cubs roundel only;
  2018+ "Gallagher" with globe-G logo (white on dark, ≈ 5 ft letters) at top left, Cubs roundel top right, and
  "Gallagher Way" over the ground-floor terrace. Ground floor: Starbucks at the west end, restaurant terrace
  with red umbrellas, Cubs Store.
- **Video board**: on the office building's plaza face at its east end, ≈ 35 × 25 ft, bottom ≈ 25 ft up
  (Toyota 2017, Wintrust 2018, messages 2024).
- **Lawn**: rectangular artificial/real turf ≈ 100 × 70 ft in the north-west of the plaza (S24, A22).
- **Paving**: clay pavers ≈ 4 × 8 in, mixed red/brown/plum, laid herringbone in large fields and running bond in
  others, divided by buff/tan soldier-course bands one or two bricks wide forming rectangles and diagonals;
  a cast-iron **trench drain** ≈ 1 ft wide between two flush concrete curbs follows the building curve ≈ 10 ft out
  from the wall (8489, 8465, N25).
- **Street furniture**: black Chicago "gaslight"-style lamp posts with a single acorn lantern on a scrolled arm,
  ≈ 25 ft, each with two vertical blue player banners (≈ 2.5 × 8 ft); terracotta-coloured rectangular planters
  ≈ 6 × 2.5 × 2.5 ft along the Clark/Addison curb acting as bollards (M19); red-brick raised planters with stone
  caps in the plaza; columnar trees; a dark pylon ≈ 22 ft high lettered "Gallagher Way" vertically on a brick base
  at the south entry (`2018_gallagher-way-pylon-zachary_43344242442.jpg`); tall plain light masts in the plaza.
- **Hotel Zachary** (west side of Clark, opened spring 2018): 7 storeys, red-orange brick and glass with a
  horizontally ribbed brick upper block, ground-floor shops (Wintrust Bank, restaurants), name in thin capitals
  near the top north corner.
- Old 2-storey dark red brick building with green windows at the north end of the west wall (S24 left): retained.
- No ivy on the west grandstand wall in any photograph; planting is in beds and planters only.

**Statues (as photographed)**
- Ernie Banks: Aug 2016 on the west curve in front of the ticket windows, on a black granite plinth (B16);
  mid-2018 in a planted bed at the south end of the plaza near Clark, plinth lettered "ERNIE BANKS / 'MR. CUB'"
  (`2018_plaza-office-banks-statue_42488187655.jpg`).
- Ryne Sandberg: Sept 2024 at the north-east edge of the lawn in front of the old brick building, black plinth
  lettered "RYNE SANDBERG / 'RYNO'" (S24). (Dedicated June 2024: from general knowledge, not from the photo.)
- Billy Williams, Ron Santo: at Addison & Sheffield until the sportsbook took the corner (Wikipedia; trees and
  plinths visible Sept 2021). Their 2022+ "Statue Row" positions on Gallagher Way, and Fergie Jenkins (2022):
  not seen in any photograph obtained: UNKNOWN.

**Roof flags**: marquee corner roof edge, one pole per bay. 2019: alternating red and white flags (M19).
2024–25: blue swallow-tail pennants with white names: "HARTNETT", "HERMAN", "JENKINS", "KELLY", "MADDUX" legible
(N25, `public/photos/marquee-cubs-win-2024.jpg`). West and Addison roof edges: blue flags in rows of ≈ 8 (A22).

---

## 11. Colours (median of 10×10 px patches; lighting stated)

| Element | Sun | Overcast / shade | Use |
|---|---|---|---|
| Stucco | #eae3d1 (M19), #dcd7c4 (N25) | #c3c0b9 (W06), #a9aaa2 (8467), pier in shade #b9b5a7 | base ≈ #ded8c6 (warm grey-cream, not yellow) |
| Fascia panels | #fbf8f3 (M19), #e5e2d5 (N25) | #e3e4e6 | slightly whiter than the stucco: #ece8dc |
| Steel green (columns, beams, rails) | #487355, #51786c (M19, sun, saturated phone image) | #273b32 (8467), #5e695f (N25 skylit) | base ≈ #2f4a3a, semi-gloss, reads lighter and bluer in skylight |
| Gates and grilles | — | #2b2e25 (N25 shade) | same paint as the steel |
| Brick band | #cb9075, #a87762 (N25) | #72544b (8467), #80574e (S24), #5d3637 (M19 in shadow) | range #8a4f40 – #b87a60, mortar ≈ #b9ada0 |
| Clay tile | #e2856e (M19), #b2644f (N25) | #a26259 (W06), #955247 (S24) | base ≈ #b0604a, matte, tile-to-tile variation ±8% |
| Window frames | dark green as steel | | glass reads near-black |
| Sills | #d3d5d0 | | pale stone |
| Marquee red | #fa2b36 (2019) | faded 2024–25 ≈ #e8605c | |
| Pavers | #9f877b field, #786e66 dark band (W06) | #69585c in shade (N25) | plus buff band ≈ #c9a07a (by eye) |
| Curb planters | #bc7a59 | | terracotta-coloured concrete |
| Old brick building N end | | #4b3935 | dark red-brown |

---

## 12. What changed when

- **Nov 2014 – 2015**: phase 1 (bleachers, west lots excavated). Grandstand street wall still the 1960s precast/stucco state; marquee in place until 2 Nov 2015.
- **Nov 2015 – Apr 2016** (phase 2): west side and the west half of the main-entrance curve rebuilt: tile, grilles, ticket windows, brick band, new windows. Marquee back 5 Apr 2016, repainted red with LED board and Toyota panel.
- **Aug 2016** (B16, IMG_2339, on disk): west curve finished at street level; the top of the concourse level shows the bare white diamond-lattice truss (no fascia panels); Banks statue on the west curve; office building is a steel frame; gate signs still letters (F, K). A cream arched dormer with a bell parapet, green coping and a chain-link opening with green bars stands on the roof over the west ticket bays (B16): the dormers were kept, not removed (four after the rebuild: two west, one at the east end of the curve, one mid-Addison, A22 and `2018_west-from-plaza-lawn_43344192702.jpg`).
- CORRECTED (batch 2): the August 2016 photographs (IMG_2339, B16) and `exterior/2016_marquee_1022.jpg` (October 2016) show the
  **whole corner** rebuilt, not only its west half: stucco, paired green windows, brick band, tile canopies and green gates
  under the marquee and on past it to the east. The lattice truss is bare round the corner too in October 2016. So in the
  model 2016 has the west side and corner (bays 0-34) new and only the Addison straight (35-55) in its 2015 state.
- **Nov 2016 – Apr 2017** (phase 3): "south facade and main entry gate restored" (Wikipedia), i.e. the Addison side. Office building and plaza ("The Park at Wrigley") open April 2017.
- **June 2017** (T17, G17, 185029): west side complete at street level; lattice truss still exposed on the west; plaza in use; Toyota video board.
- **2018**: Hotel Zachary opens; plaza renamed Gallagher Way with signs; Banks statue in the plaza; premier-club entrances (1914 Club opened 2018).
- **2019** (M19): gate numbers in use (GATE 3 plaques: three, one west of the marquee and two east of it; GATES 1&2 / 4&5 signs); storefront glazing west of door 3A where B16 has a fifth ticket bay; cream fascia panels on the marquee corner; roof terrace boxes complete; Toyota panel with white square. Last project phase ended 2019.
- **Sept 2021**: Addison & Sheffield corner still open plaza.
- **June 2022**: sportsbook steel frame up. **2023**: sportsbook open (date from the task brief; not confirmed by a dated photo here). Billy Williams/Santo statues moved (not photographed).
- **June 2024**: Sandberg statue. **2024**: west side fascia now panelled (was lattice in 2018).
- **Nov 2025** (N25): current state; marquee red faded; blue name pennants on the roof.

## 13. Open questions

1. Straight Addison elevation at street level: door and gate positions, whether a "Gate 2" exists mid-block, exact window pattern. Titles to fetch: "20161108 32 Addison St. @ Clark St (42399506620)", "Wrigley Field at Sheffield and Addison", "Wrigley Field 2016 World Series Game 4 …", "Cubs 0xx (30…)" series, "2016-WS-G4 IMG 44xx".
2. Which numbered gate is which beyond Gate 3 (1 vs 2, 4 vs 5, the Gallagher Way gate number).
3. Exterior signs of the premier clubs (none legible). Only "…PREMIER ENTRANCE" lettering on glass was seen.
4. Statue Row positions 2022+ (Williams, Santo, Jenkins); Harry Caray is the bleacher agent's subject.
5. Settled December 2026: 56 bays, see "Wall outline and bays" in section 1.
6. Brick course count and bond confirmed only from two oblique close-ups; a square-on close photo is needed.
7. 2015 and early-2016 scaffolded states: titles identified but not fetched ("Wrigley Field construction, Chicago (16399661309)", "20150716 09 Wrigley Field", "20150920 05 Wrigley Field", "20160413 10 Wrigley Field", "Wrigley Field marquee removed for renovation 02", "Triangle Plaza construction IMG 23xx/25xx/26xx" series, Aug 2016).
8. When the west-side lattice truss was covered with fascia panels (2018–2024) and when the Toyota panel changed (2016–2019).
9. Date the sportsbook opened and its exact footprint.
10. Photo credits/licences for the Sept 2024, June 2017 and "Frozen Confines" files were not read from Commons (API throttled); the JSON marks them "verify".


## 14. Upper rear, club terrace and roof from the air (17 June 2022, added December 2026)

Source: `Wrigley_Field_NE.jpg`, camera solved with its lens distortion. Bays are the wall's 56 counted from Waveland. Places are good to about 2 to 5 ft.

| Thing | Measured | Model |
|---|---|---|
| Club's glass | bays 24 to 33 | same, from 2019 (2019 to 2021 assumed) |
| Terrace edge, feet in from the wall | 14.4 (bay 9.1), 10.7 (13.3), 12.6 (15.7), 11.9 (17.7), 10.4 (19.8), 12.7 (21.9) | follows these |
| Foot of the deck's rear wall, feet in | 48.2 (6.6), 35.4 (13.8), 36.7 (15.1), 38.9 (17.7), 34.9 (20.5), 32.5 (22.1); top about 68 ft up | 34 to 42 ft in |
| Huts on the terrace | bays 9.0-9.9, 15.6-16.7, 17.6-18.6, 19.5-20.5, 21.2-22.1; 12 to 26 ft in | same |
| Hut lettering | ends in "BEER", the rest hidden | not drawn |
| Roof over the club | near-black sheet | from 2019 |
| Front guardrail over the club | none, only a pale strip | left out 2019 to 2022, back from 2023 (assumption; seen in 2024) |
| Six angled poles at the marquee | flags in 2022; bare in June 2019 and November 2025 | plain cloth on game days from 2022 |
| Huts under the plaza deck | north e -222 to -212, n 168 to 187; south e -228 to -214, n 107 to 130 | two open huts from 2022 |

Colours in sun: rear wall 169 168 149; dormer face in shade 66 73 78; terrace floor 208 208 197; grey roof sheet 154 153 146; barrel roof 130 131 124; dormer roof 160 160 149; hut green 24 41 37; steel green 54 68 55; canopy tile about 200 85 50.

The gate boards are green, checked in 2019, 2024 and 2025 photographs.
