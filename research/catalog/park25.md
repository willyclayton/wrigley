# park25: the inside of the park 1988-2025 (weighted 2015-2025): model against photographs

KEY park25. Research only. Coordinates are field feet: origin at home, +u along the right-field line, +v along the
left-field line, h up. Photo paths are relative to `research/img/`. Renders are in
`/tmp/claude-0/s/860497610773/scratchpad/park25/r/` (900 x 560). They were made from the frozen snapshot of 15:16;
`/data/*.json` was served from `public/data` so 2025 would load.

**The source changed during this survey.** `src/scene/park.ts` was edited at 15:39 and 15:46. It now builds dugouts,
retired-number flags, "Hey Hey" planes and a 2018+ thin backstop that the renders do not show. Every row below gives
**both**: what the render showed, and what the live code (read at 15:47) still does wrong.

Photo dates: from the file name or title, or (for `ov_*`) from the Flickr photo id. Details are in `catalog/park25.json`.

## Model against photographs

Priority: P1 is seen from every seat or is the owner's named fault; P2 is clear from many views; P3 is detail.

### 1. Dugouts

| # | P | Where | Model (render / code) | Photos (file, date) | Fix |
|---|---|---|---|---|---|
| 1.1 | P1 | 3B (-48, 72..146); 1B (72..146, -48), 2018-25 | Render `2025-dug3b`, `2025-dug1b`: **no dugout**. A continuous 3.6 ft brick wall with a rail runs from home to the corner. Live code now cuts an opening at [72,138] | `1988-2025/Wrigley_Field_2018_-_42195054760.jpg` (2018 pano); `measure/fb_topdown_2024_1280.jpg` (2024) | Keep the opening. Length **about 74 ft**: a main lettered roof of about 64 ft plus a plain end box of about 10 ft at the outfield end (top-down, 2.43 px/ft). Live code has 66 ft, so add 8 ft at the outfield end. The home-end start of 72 ft is UNKNOWN (not measured). |
| 1.2 | P1 | same | Live code puts the dugout floor at h 0.04 (field level). Bench, back wall and rail stand on the field | `p2/park25/ov_36454601265.jpg`, `ov_36454602235.jpg` (2008-07-13): players step **down** 2-3 concrete steps at the end; heads are at roof level | Sink the floor to **h -2.0** (2-3 steps of about 8 in; exact depth UNKNOWN). Roof front edge at about h 4.5 above the field. The bench seat is about 1.5 ft above the sunk floor, against the back wall. Put steps up to the field at both ends. |
| 1.3 | P1 | roof top, 2016-25 | Live `dugoutRoofTexture` 'g16': green `#2f6b3f`, "CHICAGO  CUBS", roundels at 16 % and 84 % | 2018 pano; `measure/booth_outfield_2015_1280.jpg` (24 May 2016) | Dark green roof with white "CHICAGO CUBS" running **lengthwise**, and **one** Cubs roundel at the home end. The roundel at the far end is not seen. |
| 1.4 | P2 | roof top, 2005-11 | 'w05' "WELCOME TO THE FRIENDLY CONFINES..." | `ov_36454601265.jpg` (2008) | For 2008 the roof reads one large white block **"CHICAGO"** with a Cubs roundel. Front edge band: green with a red stripe, white "State Farm" and "cubs.com". Fascia below: white with red State Farm logos. The years of the 'w05' wording are UNKNOWN; do not use it for 2008. |
| 1.5 | P2 | front of dugout | Live rail `#47683a`, 0.9-3.3 ft | 2008: chain-link panels in green pipe frames, top rail with sponsor strips, about 3.5 ft. `p2/interior/2021_fascia-nuveen_51331256578.jpg` (2021): a green **padded** rail that players lean on | 1988-2017: chain-link in green pipe frames, 3.5 ft. 2018-25: padded green rail, 3.5 ft. The colour `#47683a` matches `measure/c33_stand_behind_plate_1280.jpg` (2024). |
| 1.6 | P2 | edge band of roof | Live: plain edge material | 2021: dark green band with small repeated white sponsor logos (visitors' dugout) | Edge band about 1.5 ft (estimate), dark green, with repeated small white logos. |
| 1.7 | P3 | home end of each dugout, 2018-25 | none | 2021: a camera well with seated photographers at the home end of the visitors' dugout | Camera well about 8-10 ft long (estimate) at the home end, sunk like the dugout, with a low rail. |
| 1.8 | P2 | between home and the dugouts, 2018-25 | render: wall only | 2018 pano | Seats with a low brick wall in front fill the old dugout space (v 44..72). That is right in the live code once the opening moves. |

### 2. Centre-field scoreboard and batter's eye

| # | P | Where | Model | Photos | Fix |
|---|---|---|---|---|---|
| 2.1 | P1 | below the scoreboard face, h 57.6 | `scoreboard.ts` line 110: a black `BoxGeometry(30,5,1.5)` message board at Y0-2.9 for **every year from 1982**. Render `2025-sbfront` shows it | `ov_29888041032.jpg` (2016), `ov_32795428898.jpg` (2016), `ov_36546137113.jpg` (2017), `measure/c26_scoreboard_bleachers_1280.jpg` (28 Sep 2024), `p2/scoreboard/2025_front_sharp.jpg` (2025): **none** | Change the test to `year >= 1982 && year <= 2014` (`scoreboard.md`: removed 2015). |
| 2.2 | P1 | centre field below the board, about (283,283), h 11..60 | Render `2025-sbfront`: one huge dark green **sloping plane** over most of the centre-field bleachers. Live code: 'eyeGlass' lounge ribbon `#1d4a38` | c26 (2024); `ov_32795428898.jpg` (2016); 2025_front_sharp | 2015-25, from the wall up: (a) **batter's eye box** about 75-85 ft wide and about 17 ft above the 11.3 ft ivy wall (h 11..28). It is two-level: a lower band of dark tinted windows about 7 ft, a green sloped canopy, then an upper window strip. It reads near black (`#101113` in overcast). (b) Above it an **LED ribbon fascia** across the whole centre field (2024: "tastytrade · Advocate · 0:15 · GRAINGER · Budweiser"; 2025: "YETI · tastytrade · 0:14 · GRAINGER"). (c) Above that, **8-10 rows of bleacher benches with people**, running up to the scoreboard base between **dark green, solid, sloped side walls**. There is no single sloping green plane. |
| 2.3 | P2 | scoreboard base | Legs only | c26 (2024) | Add a gallery or platform at the base of the face, h about 60, with a pipe railing about 3.5 ft. Four slender green legs: the model is right. |
| 2.4 | P3 | mast | Code mast 44 ft | c26, 2025_front_sharp: about 38 ft above the top. `scoreboard.md`: about 40 | Mast **40 ft**. Yardarm 24-26 ft, 3 strings of 5 pennants, US flag at the masthead: the model is right. |
| 2.5 | P3 | top edge | 8 floods from 1988 | `ov_34946291253.jpg` (2017), `ov_42634022825.jpg` (2018), c26 | 2015-25: a row of **small white fixtures** (LED floods and cameras) on a light frame above the top edge. The count is UNKNOWN. |
| 2.6 | — | face, clock, back | Face 75 x 27 (2.67:1), clock 10 ft, bowed back `#cfcdc2` / navy pennant | `measure/fb4a_scoreboard_rear_1280.jpg`, `p2/scoreboard/2018_back_gate_axial_day.jpg` | **The model is right.** Render `2025-sbback` makes the back look flat only because of the view angle. |

### 3. Roof: light towers, flags, floating elements

| # | P | Where | Model | Photos | Fix |
|---|---|---|---|---|---|
| 3.1 | P1 | 6 banks on the roof, 3 per side | Render `2025-roofB`, `2025-roofA`: big lamp panels **tilted 0.5 rad** on spindly, part-transparent lattice that **leans forward** (code `TOP=34, FWD=17`, about 27°). From the first-base side they **hover past the roof edge**. This is the owner's "lights hovering in the right-field top section" | `p2/interior/1997_grandstand-from-rf_19970628-03.jpg` (28 Jun 1997); `ov_45094636684.jpg` (2018); `ov_42634015735.jpg` (2018); `p2/interior/2024_rf-pole_53838869111.jpg` (2024); `measure/c27_3b_stand_lf_corner_3840.jpg` (2024); night `ov_28073039254.jpg`, `ov_30009235283.jpg` (2016) | **Vertical** planar frames, no lean (`FWD = 0`), standing on footings on the roof deck back from the front edge. Posts at **20-25 ft** bays (about 5 bays on the long banks). Each bay has a **semicircular arch** under the top beam and V diagonals. Height about **40 ft** above the roof (±8). A **catwalk** with railing runs at about one third of the height (1997) and under the lamp rack. Lamp rack at the top: round lamps in pods of about 3 rows by 4 per bay, 60-70 lamps per bank, rack face tipped only slightly toward the field (about 0.2 rad, estimate). Use **solid** light grey/white steel, not alpha lattice. Ladders on the posts. Six banks, 3 per side: **the count is right**. The same frames apply 1988-2014. |
| 3.2 | P1 | roof ends at the LF corner (Waveland) and RF corner (Sheffield) | Nothing under the roof end; the tower above it reads as floating | `measure/south_drone_1280.jpg` (2022) for LF; `ov_42634015735.jpg` (2018) for RF | Under each roof end, a big **X-braced steel frame** from the roof end down to the corner structure, painted like the towers. The roof end and the last tower stand on it. |
| 3.3 | P2 | back edge of the roof | Render `2025-roofA`: 5 dark grey **arched boxes** (code "dormers", ExtrudeGeometry ramp housings at CONC+0.4, 9 places) that read as floating on the roof | south_drone (2022): a flat grey roof deck with towers and no arched boxes | Remove them from roof level. If they are the street-side ramp housings, they belong below the roof line on the outside. |
| 3.4 | P2 | roof front edge | Code: triangular pennants in plain palette colours on 11 ft poles every 5th station | 1997: small **rectangular** flags (red, red/white, green) on white poles at the front edge, about one per tower bay. 2024 (c27, `measure/c36_3b_stand_side_1280.jpg`): rectangular flags reading "1918" (white, blue text), "1910" (red, white text), "1908" (light blue) | Rectangular flags, not triangles, on white poles 10-12 ft, about 30 ft apart. 2024 flags carry **years** (championship and pennant years). The full list and order are UNKNOWN. Flag size is about 5 x 3.5 ft (estimate from the pole). |
| 3.5 | P2 | roof front edge | not seen in renders | 1997; c27 (2024) | A continuous **guardrail about 3.5 ft** along the roof front edge. Add it if missing. |
| 3.6 | P3 | roof soffit | Very dark, plain | c27, c36 (2024); 2021_fascia | Speaker boxes hang under the soffit about every 30 ft. A camera dome at the roof tip. A "Chicago CUBS" banner (2024). The dark soffit colour is right (dark in 1997 too). |
| 3.7 | — | press box | Glazed band at the back of the upper deck behind home (`2025-home`) | night 2016 photos | **The model is right.** |

### 4. Backstop netting

| # | P | Where | Model | Photos | Fix |
|---|---|---|---|---|---|
| 4.1 | P1 | behind home, 1988-2017 | Live code: screen to 30 ft, then **sloping back** to (upF-1.6, upY0-6), dark `#20241f`, opacity 0.5 (2000-17). This is the owner's "dark net sloping back to the upper deck" | `p2/interior/2006_pano-from-home_169873529.jpg` (2006); `ov_32795428898.jpg` (2016); `ov_36070583260.jpg` (2017) | **No slope.** A **vertical** curtain whose free top edge hangs on a catenary cable at about **40-45 ft** (2006 estimate), with sky above it. Guy cables rise from the top cable to the upper deck and roof. 3-4 vertical cables or poles. From the lower boxes behind home (2016) the **mesh is invisible**; only the cables show, as thin dark lines. Mesh grey (about `#6b6f6b`), opacity **0.06-0.10**. Cables black, 1 in. |
| 4.2 | P1 | behind home and along both dugouts, 2018-25 | Live: thin curtain h 3.6-32, opacity 0.22, cable at 32 ft, then along the dugouts from 32 down to 18 ft | c26, c27 (2024): tall netting to the far end of each dugout, cables to the roof, top cable high (30-40 ft estimate), seen only as a faint grey haze | Extent to the **outfield end of each dugout**: right. Top about 32-40 ft along the whole run, with **no fall to 18 ft** (none seen). The top-cable height along the dugouts is UNKNOWN. Opacity **0.08-0.12**, grey, not dark. |
| 4.3 | P3 | pre-2000 poles | Poles drawn | 1997 photo: not resolved | UNKNOWN. Keep. |

### 5. Video boards, Budweiser and other signs (2015-25)

| # | P | Where | Model | Photos | Fix |
|---|---|---|---|---|---|
| 5.1 | P1 | "Budweiser" on the RF board, h 64..75 | Render `2025-rfboard`: a small flat **30 x 7.5 ft** italic text plane, centred, floating. This is the owner's "floating and 2D" | `p2/interior/2015_rf-videoboard_rfvb2015.jpg`, `p2/interior/2015_rf-videoboard-budweiser_20150920-12.jpg` (2015); `ov_42634015735.jpg`, `ov_43260963331.jpg` (2018) | **3D red channel letters** in script, **about 66 ft wide** (89 % of the board). Cap B about 9.7 ft, x-height about 4.8 ft, letters about 1 ft deep. Face `#c8102e` with lighter returns (photo median `#d2515f`). The i-dot is a separate piece. They stand on a **dark steel frame**: 2 horizontal rails and 6-7 posts, with **1.3-2 ft clear** above the board top; about 11 ft overall. Seen edge-on (2018) the letters are thin and sit plainly on the frame. |
| 5.2 | P1 | RF board, about u 372-377 | Code `vb('videoRF', [377,80], [372,13], 34, 30)`: **67 x 34 ft**, south end at v 13 | rfvb2015 and the 2018 pano: from behind home its south end lines up with the RF pole. Ratio 2.3:1 | South end at **v ≈ 3**, width **about 76 ft** (74-78), height 33-34 ft, bottom at 30 ft. That is ends [377,79] → [374,3]. Under it: a standing patio with a rail, then an LED ribbon about **81 x 8 ft** (2015), then ivy and a green gate. |
| 5.3 | P1 | "WINTRUST" on the LF board | Render `2025-lfboard`: a **40 x 6.5 ft** flat serif plane near the **west end** (`-w/2 + sw/2 + 4`). From behind (`2025-sbback`) it reads mirrored | `ov_32795428898.jpg` (2016): letters span **49 %** of the board, centre 3 % east of the board centre. `ov_29607536185.jpg` (2016); `measure/c26_scoreboard_bleachers_1280.jpg` (2024); `measure/south_drone_1280.jpg` (2022, from behind) | **3D blue serif channel letters** with white/silver returns and outline, about **48 ft wide** and 8-9.5 ft tall, **centred** on the board, standing on thin posts at the front edge of the board top. Blue reads `#313a5f` in overcast; code `#1f4e9c` is brighter. From behind, show the backs of the letters (not mirrored text). |
| 5.4 | P2 | back and ends of the LF board | Render `2025-sbback`: a dark green-black box (`#3c454e` with a grid) | south_drone (2022); `p2/scoreboard/2015_videoboard_back_waveland.jpg` | The back is a **panelled grey box**: about 4 columns (alternating narrow and wide) by 5 rows of panels with dark seams `#0a131c`. The shaded back reads `#535c62`; the sunlit flat top reads `#c8cac9`. So the paint is light/mid grey, not dark green; use about `#9aa0a2` (estimate). The **east end is chamfered**. The top is flat with small equipment boxes. |
| 5.5 | P2 | east end of the LF board | none | c26 (2024) | A tall light grey **louvred speaker stack**, 4 modules, full board height. |
| 5.6 | — | LF board size and place | 94 x 42 ft, bottom 44 ft, [133,373.5] → [227,365.5] | c26 (2024); `ov_32795428898.jpg` (2016): ratio 2.1:1 | **The model is right.** |
| 5.7 | P3 | top of the LF bleachers, 2016-21 | none | `ov_32795428898.jpg` (2016), `ov_36070583260.jpg` (2017), 2021_fascia | Lowercase serif **"nuveen"** in cream/white letters on a tan frame on top of the LF bleachers. A green "WRIGLEYROOFTOPS.COM" fence sign above. "JIM BEAM" on the bleacher fascia (2016, 2024). |
| 5.8 | P3 | 2016, west end of the LF board | none | `ov_29607536185.jpg` (2016) | A vertical line-score panel with the two team logos stacked (visitor over Cubs). |

### 6. Foul poles

| # | P | Where | Model | Photos | Fix |
|---|---|---|---|---|---|
| 6.1 | P1 | screens on both poles | Render `2025-pole`: yellow mesh for the **full height**, no wording. Live: mesh 2.4 ft wide from **22 to 100 ft**, plus separate "Hey Hey" planes 2.0 x 32 ft centred at 30 ft | `p2/interior/2024_rf-pole_53838869111.jpg` (2024, from behind); c27 (2024, front); `ov_32795428898.jpg` (2016) | A **welded-mesh panel in a steel frame**, about 2-2.5 ft wide, fixed to **one side** of the pole, from about **21 ft to about 58 ft** only. Above it, bare yellow pole to a gold ball finial. Field side: red **"Hey Hey"** (serif H, lowercase e and y), letters **stacked vertically**, each about 2.1 ft. Below a gap, the distance in red digits stacked vertically, each about 2.1-2.5 ft: **"355"** (LF), **"353"** (RF). From behind: the mesh reads as a white grid with dark cut letters (mirrored). Shorten the screen to 21-58 ft and put the lettering **on** it. |
| 6.2 | P1 | retired-number flags | Render `2025-pole`: 3 plain cream/navy/cream rectangles. Live: 6 x 4 ft white flag with blue pinstripes and the **number only** | `p2/interior/2008_rf-foul-pole_rfp08.jpg` (2008); `ov_32795428898.jpg` (2016) | White flag with thin blue pinstripes, the **name in blue block capitals above** large blue numerals (2008: "SANDBERG" / "23"). The flags fly on halyards near the top, just below the finial. |
| 6.3 | P1 | flags by year | Live: LF 14 (1982), 10 (2003), 31 (2009); RF 26 (1987), 23 (2005), 31 (2009) | 2008 RF: two flags, the lower "SANDBERG 23". 2016 (`ov_32795428898.jpg`): 2-3 white flags at the top of the LF pole. 2018 (pano, `ov_42634015735.jpg`): **two** flags on each pole. **28 Sep 2024 (c27): no flags on the LF pole** | The 2008 Sandberg flag on the RF pole confirms that pole. The count per pole for 2009-23 is UNKNOWN (photos show 2, code has 3). 2024: no flags on the LF pole. 2025: UNKNOWN. |
| 6.4 | P3 | pole height | Code H = 100 | c27 (2024), people scale: about 110-115 ft | Conflicts with the code comment ("about 100 ft by three methods"). UNKNOWN; leave at 100. |
| 6.5 | — | "355" on the wall | Yellow "355" on a brick patch (`2025-lfcorner`) | c27 (2024): yellow "355" painted on the ivy wall | **The model is right.** |

### 7. Left-field corner (and right-field corner)

| # | P | Where | Model | Photos | Fix |
|---|---|---|---|---|---|
| 7.1 | P1 | end of the 3B grandstand at the pole and Waveland, (-5..-70, 355..376), 2015-25 | Render `2025-lfcorner`: the seats end against a **tall red brick wall** (about 25-30 ft) with a **flat grey slab on top** (the owner's "sidewalk"). Only Waveland houses behind | c27 and `v/c27corner2` crop (2024); c36 (2024); south_drone (2022); `ov_36070583260.jpg` (2017); `ov_32795428898.jpg` (2016) | **No brick end wall and no slab.** The lower seats run right to the pole: a lower section, a cross-aisle with a rail, then a steep upper section. Behind the top rows is a **corner terrace** at about bleacher-top height, with a green steel railing and a bar ("COCKTAILS"). A "GRAINGER" panel faces the field (dark green with white text, about 14 x 5 ft), with a dark walkway under it. Above is a tall **dark green steel frame and wall** ("WRIGLEYROOFTOPS.COM" on a green fence), then the end of the upper deck with its ribbon ("HOMESTAND"). Under the roof end is the X-braced frame (3.2). The bleachers start immediately on the other side of the pole, behind the "JIM BEAM" fascia. |
| 7.2 | P2 | field wall at the LF pole | — | c27 (2024) | The field wall steps up near the pole to about 8-10 ft: brick with green pads and ads. |
| 7.3 | P2 | RF corner by Sheffield, 2015-25 | not rendered | `p2/interior/2023_rf-pole_52812489182.jpg` (2023); `ov_42634015735.jpg` (2018) | Corner seats run to the pole; a bleacher stair with green railings; an X-braced frame under the roof end. |
| 7.4 | P3 | LF corner 1988-2014 | — | 1997, `ov_36039343110.jpg` (2008) | Seats run to the pole. The end treatment is UNKNOWN. |

### 8. Bullpens

| # | P | Where | Model | Photos | Fix |
|---|---|---|---|---|---|
| 8.1 | P2 | along the foul lines until 2016, mounds at (-7,200), (-7,232), (200,-7), (232,-7) | Mounds only | `p2/interior/2010_visitors-bullpen_jun10b.jpg` (2010); `p2/interior/2003_lf-bullpen_aug03-b.jpg` (2003); 1997 | Positions are **plausible**: 2003 shows two mounds one behind the other along the LF wall. 2010 RF: each mound sits on a dirt strip that runs from the foul line to the wall, about **16 ft wide** (people scale). Pitchers throw toward home; a plate 60.5 ft nearer home has a dirt cut-out. There is a portable screen (pipe frame about 8 ft) and a bench by the wall. A **blue tarp roll** lies along the wall (3B side 1997 and 2003; RF corner 2010). |
| 8.2 | P2 | under the bleachers, 2017-25 | none | `p2/interior/2017_lf-board-well-bullpen_20170915-39.jpg` (15 Sep 2017) | The foul-line pens are gone. The canopy and glazed box in this photograph are the batter's-eye lounge seen end-on from the right-centre bleachers (crop checked 2026; interior.md, batter's eye 2006-2025), with a grass strip at its foot behind the ivy; it is not a bullpen. The pens under the bleachers do not show from the field in any photograph here. Which team, the doors and the windows are UNKNOWN; nothing is modelled for them. |
| 8.3 | P3 | old pen space near the corners, 2017+ | — | c27 (2024) | The field wall steps up near the poles (7.2). How far it juts out is UNKNOWN. |

### Other

| # | P | Where | Model | Photos | Fix |
|---|---|---|---|---|---|
| 9.1 | P1 | suites band under the upper deck, all of t 0.12..0.88 | Renders `2025-home`, `2025-dug3b`, `2010-home3b`: **bright pale blue glass with white mullions**, the brightest thing in the stand | 2021_fascia; night 2016 photos; c27, c36 (2024) | **Dark tinted glass**, set back in shadow, with warm interior lights. Glass about `#1e2a30` with low reflectance. Mullions dark, not white. |
| 9.2 | P2 | upper-deck fascia | none | c27, c36 (2024): "Welcome to WRIGLEY FIELD" (script) / "WELCOME TO WRIGLEY FIELD" / "HOMESTAND 13 SERIES 1". 2021_fascia: blue "nuveen" and a black scoring ribbon ("▼3RD 0 3 BÁEZ AVG .248 OPS .796 B S O") | An LED ribbon along the upper-deck fascia (2015+; start year UNKNOWN), dark, with white/blue text. Height about 3 ft (estimate). |
| 9.3 | P3 | seats | — | c33 (2024) reads `#46555e`; 2012 reads `#3c5450` | Dark green seats. |
| 9.4 | P3 | "IDEAL SUITE LEVEL" sign | none | 2021_fascia | Sign at the suite level. Size UNKNOWN. |

## Specifications for new building

### A. Dugouts
- **2018-25.** Down the lines; the outfield end is about 74 ft from the home end. The home-end distance is UNKNOWN (code 72).
  - Main roof about 64 ft, plus a plain end box about 10 ft at the outfield end.
  - Floor sunk about 2 ft, with steps at both ends.
  - Roof: dark green, white "CHICAGO CUBS" lengthwise, one Cubs roundel at the home end. Edge band dark green with small white logos.
  - Front: green padded rail at 3.5 ft. Camera well at the home end.
  - Seats with a low brick front wall fill v (or u) 44..72.
  - Netting above, as in 4.2.
- **1988-2017.** Near home (code [44,110]; not measured).
  - Same sunk floor and steps.
  - 2008: roof green with "CHICAGO" and a roundel. Edge band green with a red stripe, white "State Farm" / "cubs.com". White fascia with red logos. Chain-link panels in green pipe frames, 3.5 ft. Bench at the back. Fans sit directly behind the roof.
  - Other years: UNKNOWN.

### B. Centre field 2015-25 (below the scoreboard)
From the ivy wall up:
- batter's eye box, about 80 ft wide, h 11..28: dark tinted windows, a green canopy, then an upper window strip;
  its position along the wall (batch 2A.7, 2026-12): seen square-on from behind the plate in `2025_front_sharp.jpg` and in
  the c26 crop, the box is centred under the board on the line from the plate, which runs about 5 deg right of dead centre
  (the box spans about 34-45.5 deg from the right-field line). The older note "a little left of dead center" was wrong.
- LED ribbon fascia;
- 8-10 rows of benches with people;
- the scoreboard platform at about h 60 with a pipe rail;
- the face 75 x 27, bottom h 60.5.

Dark green solid sloped side walls flank the benches. There is no message board.

### C. Light towers 1988-2025
- Six banks, 3 per side, on the roof deck.
- Each is a vertical portal frame: posts 20-25 ft apart, an arch in each bay, V braces, ladders.
- About 40 ft tall above the roof, with a catwalk and rail at about one third of the height and under the lamps.
- Lamp rack at the top: about 3 rows of round lamps, nearly vertical.
- Colour light grey/white, solid members.
- At the corners: X-braced frames carry the roof ends.

### D. Backstop
- **1988-2017.** A vertical curtain to about 40-45 ft (2006) on a catenary top cable, with guy cables to the deck and roof. No slope back.
- **2018-25.** Thin knotless netting from the wall to about 32-40 ft, running to the outfield end of each dugout. Cables to the roof.
- **All eras.** The mesh is almost invisible (opacity 0.06-0.12, grey). The cables carry the visual.

### E. Boards and signs 2015-25
- **RF board.** 76 x 33 ft, bottom 30 ft, ends [377,79] → [374,3].
  - "Budweiser": 3D script about 66 x 10 ft on an 11 ft steel frame.
  - Under the board: a standing patio, then an 81 x 8 ft LED ribbon.
- **LF board.** As modelled.
  - "WINTRUST": centred, 48 x 9 ft, 3D, on posts.
  - Back: grey panels; chamfered east end.
  - East end: speaker stack.

### F. Foul poles (1999+ lettering; flags from the years in code)
- **Screen.** 2-2.5 ft x 37 ft (h 21..58) on one side of the pole.
  - "Hey Hey" stacked over "355" / "353", red, letters about 2.1 ft.
  - Gold ball finial on the pole top.
- **Flags.** About 6 x 4 ft, white with blue pinstripes, NAME above the NUMBER in blue. Just below the finial.
  - 2024: none on the LF pole. 2025: UNKNOWN.

### G. LF corner 2015-25
Seats to the pole, then:
- the corner terrace with a green rail and bar;
- the GRAINGER panel;
- a dark walkway;
- a dark green steel frame and fence wall;
- the upper-deck end;
- the X-braced frame under the roof.

### H. Bullpens
- **1988-2016.** As in 8.1: a dirt strip from the line to the wall, mound and plate 60.5 ft apart, a screen, a bench, the tarp roll.
- **2017-25.** Under the bleachers, behind the ivy wall in the left-centre well. Details UNKNOWN.

## Unknown
- Dugout ends measured from home, in both eras. Dugout depth, and floor depth below the field.
- Dugout roof wording for 1988-2004 and 2009-15.
- Batter's eye 1997-2014: form and size.
- Number and positions of scoreboard top fixtures, 2015-25.
- Roof-flag list, order and size, by year.
- Top height of the backstop net, 1988-2017 (40-45 ft is an estimate from one 2006 pano) and along the dugouts, 2018-25.
- Retired-flag count per pole, 2009-23 (photos show 2, code 3). Flags in 2025. Pole height (100 vs 110-115).
- Bullpens 2017-25: which team uses which side, the doors and windows, the RF pen.
- How far the walls jut out near the corners after 2017.
- LF corner end treatment, 1988-2014.
- Start year of the upper-deck LED ribbons.
- LF board depth.
