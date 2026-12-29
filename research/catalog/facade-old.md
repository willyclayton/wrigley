# Grandstand street exterior, Clark & Addison, 1923-2014 (KEY `facade-old`)

Photos are in `research/img/p2/facade-old/`; the catalogue is `facade-old.json`. Every statement cites the photo
it was read from. `[P]` = seen in the photo. `[M]` = measured from the photo (basis given). `[D]` = from the earlier
written notes (`research/exterior.md`, mostly Pathy's book), not re-verified here. `UNKNOWN` = not visible in any photo
I obtained.

**Coverage warning.** The survey was cut short: Wikimedia and Openverse were rate-limited for most of the session.
I obtained **no photograph of the street facade from 1924-1938 or from 1959-1996**. The 1960-87 "precast era" at the
main corner is therefore reconstructed from 2003-2014 photos plus `[D]` text, and is the weakest part of this file.
The best evidence is: 1951 and 1958 aerials (whole 1937-59 state), and the 9000-px 2007 Library of Congress photo
(whole 1988-2014 state at the corner), plus 2003-2014 street photos.

Orientation used below: the facade is described walking **clockwise as seen from the street**, i.e. from the north end
of the west (Clark) side, south to the Clark & Addison corner (marquee), then east along Addison to Sheffield.

---

## 1. Bay rhythm and plan (all eras; the steel frame did not change)

- Structural bays are marked by one steel column on the wall face per bay. Bay width at the corner **19-20 ft**
  `[M: 2007 photo, 29 px/ft from a 5 ft 9 in man at window 26; also 4 ticket windows + margins per bay]`
  (`2007_clark_ticketwindows10-21...`, `2007_clark_addison_overall...`).
- The corner is not a point: the facade is a continuous curve from Clark round to Addison. The marquee hangs on the
  chord of that curve, spanning just under 2 bays.
- **Bay counts** `[M: counted on 1951_aerial_grandstand_grogan.jpg and its three crops; ±2 each]`:
  - West side, from the north (Waveland) end to the start of the two-storey "office" wall near the corner: **about 22
    bays** of open frame (`1951_west_side_crop_grogan.jpg`).
  - Curved corner with the two-storey light wall and projecting ticket booths: **about 13 bays**, the marquee over
    bays 6-7 counted from the west end of that wall (`1951_marquee_corner_booths_crop_grogan.jpg`).
  - Addison, from the east end of that wall to the right-field end of the stand: **about 17 bays**
    (`1951_addison_east_half_crop_grogan.jpg`).
  - Total about 52 bays, i.e. roughly 1,000 ft of facade. Treat as ±4 bays.
- Ramp dormers on the lower roof, 1951 `[P]`: **four on the west side, one directly right (east) of the marquee, two on
  Addison** (seven in all). In 2007 the one east of the marquee and the west-side ones still exist (`2007_addison_side
  _bands_dormer...`, `2007_aerial_west_side_towpilot.jpg`).
  - CORRECTED (batch 2): re-reading `1951_aerial_grandstand_grogan.jpg` gives **eight**: four on the west side, one just
    east of the marquee and **three** on Addison, the last near the right-field end. The model places them at upper-deck
    stations t = 0.07, 0.17, 0.27, 0.38, 0.53, 0.62, 0.76, 0.90 (t = 0 at the left-field end, 0.5 at the marquee).

## 2. Vertical bands (heights above sidewalk)

Measured on the 2007 photo `[M, ±8%]`; the steel levels are the same in 1951 by eye, so use these for every era.

| Level | Height | Steel member |
|---|---|---|
| Ground storey | 0 - 10 ft | lintel beam 8.3-10 ft, 1.7 ft deep; thin concrete ledge on top projecting ~1 ft |
| Mezzanine | 10 - 25 ft | beam at 24-25 ft |
| Concourse/ramp band | 25 - 42 ft | |
| Fascia | 42 - 45.5 ft | top chord; a white panel 3 ft high per bay |
| Lower roof / terrace | 45.5 ft | |
| Upper-deck rear wall | rises ~22 ft above the terrace, set back ~35-40 ft `[M: 1951 aerial, roof width ≈ 2 bays]` | |

---

## 3. Era 1923-1926 (single deck after the move)

Evidence: one photo, January 1923, mid-construction (`1923_relocation_clark_addison_popmech.jpg`).
- Two-tier bare steel frame, about 12 bays visible round the corner; columns continuous from ground to roof;
  a floor line at about 1/3 height and another at about 2/3 `[P]`.
- A **two-storey white block with 8 small upright windows in 4 bays (2 per bay)** already fills the mezzanine level at
  the right (Addison side of the corner). This is the origin of the later mezzanine office wall `[P]`.
- Low-pitched roof with **two small gabled dormers**; between them, on the roof edge, an open-letter sign
  **"CHICAGO NATIONAL LEAGUE BALL CLUB"** in one line, letters roughly 3 ft high, spanning about 6 bays `[P, wording
  partly legible; Wikipedia caption gives "...BASEBALL CLUB"]`.
- Finished cladding (stucco and iron grillwork, green paint) `[D]`; **no photo, UNKNOWN in detail**. Gates, ticket
  booths, colours: UNKNOWN.

## 4. Era 1927-1936 (upper deck added)

**October 1929, street photographs found 29 Dec 2026** (Chicago History Museum, seen as Getty Images previews; copies in
`research/img/1929/`, private reference only):
- `484084413`, Addison looking west from the Sheffield end `[P]`: a **lawn** between the sidewalk and the stand, right up to a
  hip-high (about 3.5 ft) **black iron fence** along the sidewalk and across the Sheffield end, bars about 5 in apart standing above
  the top rail, no heavy posts; a light strip at the foot of the wall; pale base wall with narrow upright windows; a dark open storey
  above it with bunting on its rail; two trees (about 32 and 40 ft) and two wooden poles at the kerb, the near one with climbing steps;
  no globe lamps on this kerb, one bracket lamp far down.
  - Camera: grid (371, -203), 5 ft up, looking 13.7 degrees south of west, 33 degrees across. Set by the fence line, the street's
    vanishing point and the three-storey flats at grid e 119-157, which then come out at three storeys, as measured in 1951. The
    two-storey row at e 215 falls on the dark roof at the picture's left edge.
  - Drawn in `src/scene/addisonLawn.ts`, 1923-34. Held back to 1923 and on to 1934 (assumptions); parked cars stand here in the
    1935 aerial (early.md 4.1). The lawn's edge toward the right-field gate is not in the picture.
- `484076377`, `567442071`, `484084275`: the outside of a tall temporary timber stand over the street, with the builder's sign
  "ERECTED BY THE PATENT SCAFFOLDING CO."; `484083629`: a narrow plank ticket booth built into it, chicken wire behind;
  `529323931`: raking timbers and chicken wire at its foot. World Series only, not drawn (early.md 4.4).
- Still unseen: the Clark and Addison corner itself between 1924 and 1938.

Model as the 1937-59 state below (the 1939 and 1951 photos show fabric that is 1927-28 work: arched upper-deck wall,
ramp dormers, tile-roofed ticket booths `[D: SAH]`), with these differences: no marquee before 1934; marquee green
1934-37 `[D]`; walls cream, steel green `[D]`. Rooftop sign after 1927: UNKNOWN (not present in 1939 or 1951 `[P]`).

## 5. Era 1937-1959 (best documented early state)

Sources: `1939_marquee_corner_52358841455.jpg`, `1951_*` (four files), `1958_aerial_clark_addison_14892326362.jpg`,
`1950s_west_side_colour_tracks.jpg`.

### 5.1 Corner (the ~13 bays with the two-storey wall)
- **Ground storey `[P 1951]`:** a row of **small projecting ticket booths standing on the sidewalk**, each about
  10 ft wide x 6 ft deep x 9 ft high `[M: against the 19 ft bay]`, light-coloured walls, each with **two small
  square windows on its street face** and its own hipped roof. Booths stand in pairs; between the pairs are the gate
  openings (dark, about one bay wide each). A **continuous dark pent awning/roof** about 5 ft deep runs above the
  booths and openings along the whole corner, stepping up slightly over each booth. I count **6 booth pairs
  (12 booths)** round the corner in 1951, **±2**. Awning colour UNKNOWN (dark in B&W; `[D]` says clay tile in 1927-28,
  aluminium awnings added 1950).
- **Mezzanine:** flat light wall (reads near-white), **two small upright windows per bay** (about 2.5 x 4.5 ft,
  one-over-one), sills at about 14 ft. Columns expressed as slightly darker vertical lines.
- **Concourse band:** **open**, no wall: thin posts, a pipe railing about 3.5 ft high, people visible standing at
  the rail; the diamond-lattice truss is visible behind the marquee in 1939. A solid light spandrel about 3 ft high
  forms the parapet.
- **Fascia:** continuous light band at the roof edge, with one short flagpole per bay standing on it (about 10 ft
  poles) `[P 1951, 1958]`.
- **Lower roof:** dark, pitched up toward the upper-deck wall.
- **Upper-deck rear wall:** light stucco, **tall segmental-arched openings, one per bay**: open (dark) where ramps
  land, glazed/blind with a pair of small windows elsewhere. Behind the marquee: 8 open arches left of the centre
  dormer, then a run of 5-6 blind arches with paired windows, then 3 open, on Addison `[P 1951]`. Flat roof edge
  with railing and more short flagpoles.
- **Ramp dormers:** stucco box about 1 bay wide projecting over the lower roof, front with a **segmental-arched
  opening** under a curved (bell-shaped) parapet; light walls, dark roof.

### 5.2 Addison east of the corner wall (CORRECTED 29 December 2026 on an enlarged copy of the 1951 aerial)
- The ground wall is **one storey**, not two: three small windows to the bay, light grey, with a sloping ledge on top.
- The mezzanine and the storey above it are both **open**. The ramps show in the dark as long pale lines, two at a time, crossing slowly.
- **Bays 48-51** have a near-white mezzanine wall with three small windows each. Three separate cloth awnings hang at bays 47-49.
- From bay 52 to Sheffield a long pent roof runs over dark openings, with a small booth under it at about 52 and 54.
- Bay numbers are counted from the marquee (27 and 28) and agree with the dormer fronts at 31, 38, 47 and 54. That count leaves one
  bay more at the Sheffield end than the model's 56. Not settled: a fitted camera cannot tell, as the view is almost parallel.

### 5.3 West side
- Open steel frame over a low wall with small windows and a sloping ledge. **Bays 5-7** have a near-white mezzanine wall with three windows each.
- CORRECTED: the "X patterns" and "braces" are **shadows** of the columns and beams, falling on a pale wall or ramp behind the frame.
  No diagonal steel is to be drawn there.
- The floor beam is pale in 1951, so the red band of the colour slide is started in 1953 (an assumption).
- Colour, c.1953-57 (`1950s_west_side_colour_tracks.jpg`): frame and rails **cream/off-white**; a **red-orange band
  at the first floor line** (CORRECTED in batch 2: scaled from the base wall and the cars, the band is about 24 ft up,
  about 15 ft over the top of the base, i.e. on the mezzanine floor beam, not at 10 ft); **red-brown base wall** about 8 ft high; dormers cream with the same curved parapet.
  Sampled values in that faded slide are unreliable (cream reads #6d5d65 in shade); suggest cream `#E6DDC4`, band
  `#B8442E`, base `#7A4A3C` `[EST]`.
- At the foot of the west side near the corner: a **parking strip for about 25 cars** (players' lot) bounded by a low
  white kerb/wall with a rounded south end, then railroad tracks and the coal yard `[P 1951, 1958]`.


### 5.3a What the 1939 snapshot settles for the corner (`1939_marquee_corner_52358841455.jpg`)
- Columns **pale**; one unbroken white fascia under a **thin dark eave**; the mezzanine floor beam **dark**.
- The rear wall of the upper deck **stops short of the main roof**: an open strip with a post on every bay and a pipe rail runs over it.
  The two pale lines along the top of the wall in the 1951 aerial are this rail, not a rail on the roof.
- The arches are tall, with square shoulders and a flat curved head, about two thirds of the bay wide. A blind arch in relief stands beside the dormer.
- Dormer: thick white surround, low arch, a rail across the opening, greyer side walls, dark roof edge. No green moulding.
- Small **flags fly** on the roof poles (also on the c.1938 card); in 1951 and 1958 the poles are bare.

### 5.3b The ground outside, measured on the 1951 aerial (29 December 2026)
Grid feet, from a camera fitted to the street-wall columns. The foot of the stand's wall, projected the same way, falls 2 to 6 ft from the model's.
- **Kerb wall**: white, leaves the stand at n 45, turns south in a round corner at e -227, runs to about n -78. Pale walk behind it.
- **Cars**: 13 angled against it from n 31 to -76, a second short row at e -250 near Clark, a few between n 45 and 90 and around n 135 to 215.
- **Boxcars** on the track nearest the park (e -270), the last one at n -13.
- **Trees** in square pits on Addison at (199,-207), (235,-194), (270,-181), (283,-170).
- **Tones** (0 to 255, film contrast is high): open ground 215, gravel roofs 200 to 221, Addison 74 to 81, stand roof 45 to 69. So the ground and most
  flat roofs belong near the top of the scale, and the street near the bottom.
- 1958: the strip is packed with cars in several rows on a football Sunday; no tracks can be made out under them.

### 5.3c A camera for the 1939 snapshot
pos (-355.6, -259.2, 5.2), look (-261.9, -224.4, 5.6), hfov 29.4, roll 0.004. Fitted to eight points on the fascia at bay lines 27 to 31, with the
model's heights 43 and 48.1: no point is off by more than 5 px of 2,000. That is an independent check of both heights and of the bay numbers. The same camera puts the dark floor
beam at 24 to 27.5 ft (model 25 to 26.9).

### 5.4 Marquee 1939-58
- Dark body, white letters "WRIGLEY FIELD / HOME OF / CHICAGO CUBS", stepped striped sides, two-line changeable-letter
  board: "PLAYING HERE / CINCINNATI SEPT. 9-10" (1939); "BUY YOUR TICKETS EARLY / PITTSBURGH APRIL 2?-24" (1951) `[P]`.
  The 1951 board is about 150 px wide in the 3369 px scan, and the LoC master TIFF (1d01026u.tif, 22 MB) is the same
  resolution, so the first date's second digit (2 or 3) cannot be read. Retrosheet has the Reds at Wrigley on 9-10 Sept.
  1939 and the Pirates on 23 and 24 April 1951 (no game on the 22nd); the model uses 23-24. The 1951 board also shows a
  third row of small light panels below the two lines, unlettered.
  No advertising panel; the sign ends at the bottom of the board.
- 1939: a small dark sign "CINN. / CUBS" (two lines, white letters, about 4 x 3 ft) on the concourse parapet one bay
  east of the marquee `[P]`.
- Directly beneath in 1951: two mezzanine bays (4 windows) and a booth pair with the gate opening between them.

## 6. Era 1960-1987 (precast panel era) - NO PHOTO from these years

What can be said from later photos of surviving fabric plus `[D]`:
- The projecting booths and awnings were removed (1959-60 `[D]`); ticket windows were set into the wall plane with
  aluminium faces `[D]`. The 2003-2014 arched recesses (section 7) may be later (UNKNOWN when).
- **Precast panels** survive in 2003-2012 photos in two forms:
  1. **Vertical-ribbed panels**: tall narrow units about 2 ft wide, each with a raised centre rib, buff-tan
     (`#BAB19B` sunlit, sampled `2010_gateD_addison_sheffield...`), stacked in two tiers per storey, filling the
     mezzanine and concourse bands at the **right-field end (Gate D)** and in patches on the west side by the Banks
     statue (`2003_gateD_rf_corner...`, `2012_banks_statue_precast...`, `2007_addison_gateF_corner...` far right).
  2. **Exposed-aggregate (pebble) panels**, brown-buff river gravel about 1 in. stones
     (`2016_exposed_aggregate_column_28696200891.jpg`).
- Main entrance painted dark blue 1961-late 1970s `[D]`; marquee red from 1960 or 1965 `[D]`. Neither seen. UNKNOWN:
  which surfaces were blue.
- Chain-link over the open ramp bands: present by 2003; date of installation UNKNOWN (`[D]` 1959 says precast
  "replaced stucco and wire fencing", so wire fencing predates 1959 somewhere).

## 7. Eras 1988-2005 and 2006-2014 (same facade; differences listed in 7.8)

Primary source: the 2007 LoC photo and its eight full-resolution crops; 2003-2014 street photos.

### 7.1 Clark side, ground storey, north to south toward the corner (`2007_clark_groundstorey...`, `2007_clark_ticketwindows...`)
Each bay is stucco between dark green steel columns (column face about 1 ft wide), under the green lintel beam.
1. **Blank bay with the Cubs roundel**: painted logo about 5.5 ft diameter, centre 5 ft above the sidewalk: royal
   blue ring `#1F4FA8`, white inner ring, red "C" and red "UBS" `#C8102E` `[colours EST from photo; photo is in shade]`.
2. **Bay with ticket windows 27, 26, 25, 24** (numbers descend toward the corner). Above this bay on the beam, in
   gold/yellow script-style letters about 1 ft high: **"Advance Tickets"**, widely spaced, about 10 ft long. The dark
   beam runs on across the Cubs roundel bay and over windows 10-21 (model: 1990-2015, the start year assumed). A black notice board "ADVANCE TICKET
   SALES HOURS" hangs at the top centre of the recess. Window 24 is lower (wheelchair counter at about 2.3 ft) with
   the blue accessibility symbol beside it; a seating-chart poster to its right.
3. **Windows 23-19** (bay and a half), 4. **windows 18-14**, 5. **windows 13-10**. Last before Gate G.
   So **18 windows, numbered 10 to 27**, in about 4.5 bays `[P]`. (Windows 1-9: UNKNOWN location; not on this side.)
- **Recess shape:** each group sits in a shallow recess about 17 ft wide with a **flat segmental (very shallow) arch
  head**, springing at 7 ft and crowning at about 8 ft, outlined by a dark green painted moulding 3 in. wide that
  turns down the sides to the counter.
- **Each window:** dark frame about 1.7 ft wide x 3 ft high, head at 6.6 ft; small roll shutter behind glass with a
  round speak-hole and a dished cash tray at the bottom; black placard "OPEN"/"CLOSED" in white capitals across the
  top; the number in black 6-in. numerals on the stucco above. Between windows, portrait price/seating posters
  (lavender with coloured bars).
- **Counter:** one continuous stainless/galvanised shelf per recess, 8 in. deep, top at **3.2 ft**.
- Small bullet floodlights hang under the lintel at each column.

### 7.2 Gate G (`2007_gateG_gateF_rollgrilles...`, `2014_marquee_gateG_tickets...`)
- Directly under the west edge of the marquee. A single white letter **"G"**, 1 ft high, on the green beam.
- Opening about 9 ft wide, 8 ft high, between cream piers; a **white-painted steel picket swing gate** about 3 ft
  wide x 7 ft high stands at its left jamb (vertical bars with one mid-rail). In 2014 the opening is in use as an
  entrance with a header sign over it: dark green panels reading "TICKETS" and "BAG INSPECTION" in white capitals.

### 7.3 Gate F (`2007_gateG_gateF...`, `2007_addison_gateF_corner...`, `2010_gateF_*`)
- The main gate: **six roll-down grille openings**, one per half-bay or bay, running from Gate G east round onto
  Addison: 3 bays under and east of the marquee, each bay one grille about 16.5 ft wide x 7.5 ft high, then a group
  of three narrower grilles (about 9 ft each) in the next bay and a half `[M]`.
- **Grille type:** overhead coiling open grille: horizontal rods at 2-in. centres with staggered vertical links at
  9 in. (brick pattern), galvanised/dark; reads nearly black from the street (`2010_rollgrille_close...`). The last
  opening on Addison has a **solid slatted steel shutter** instead.
- **Lettering:** "**GATE F**" twice on the green lintel beam (once per group), plain white sans-serif capitals
  (Helvetica-like medium), cap height 1 ft, about 6 ft long.
- **Pylon sign** on the sidewalk in front: two cream square posts 8 in. x 8 in. x 10 ft high carrying a dark green
  panel 3 ft wide with an arched top, lettered "gate" (lower case, white) over a large "**F**"; below it a framed
  "Welcome to Wrigley Field" map/information board 3 x 4 ft.
- Behind the grilles: the concourse with turnstiles and, in 2010, a "GIFT SHOP" storefront sign
  (`2010_concourse_inside_gateF...`).
- East of Gate F on Addison: **two blank stucco bays** at ground level, then ribbed precast, then the open ramp frame.

### 7.4 Gate D and the right-field corner (`2003_gateD_rf_corner...`, `2010_gateD_*`)
- **Gate D is at the east (right-field) end of the grandstand, facing the Addison/Sheffield corner plaza**, not on
  Clark. "GATE D" in white capitals (cap height 1.5 ft) on a green beam (`#56645B` sampled in flat light; nominal
  dark green) at 10-12 ft.
- Three openings between cream square piers, each about 9 ft wide, with **solid dark roll-down steel shutters**
  (2010) and an inner white picket fence; a green hanging sign "BAG INSPECTION" (white capitals) at the left opening.
- Above: two storeys of **vertical-ribbed buff precast** (6 bays across the stand end, 2003), a white fascia in green
  framing, then the stucco upper-deck end with one large segmental-arched window under a curved green hood moulding.
- Adjoining to the east along Addison/Sheffield: a **one-storey cream building** (the cafe: Friendly Confines Cafe,
  renamed later) with **five segmental-arched window bays** (dark red awning-like infill in the arch heads), a
  flat roof with a pale green fascia, and a roof terrace with pipe rails added by 2010.
- **Harry Caray statue** (1999) stood on the sidewalk in front of Gate D at the corner in 2003 `[P]`; moved to the
  bleacher gate later `[D]`.
- Gates K, N and others: not in my area / not seen. UNKNOWN.

### 7.5 Mezzanine band, 10-25 ft (`2007_clark_mezzanine_panelband...`, `2010_gateF_sign_close...`)
- Rough trowelled stucco, light warm grey: **`#B9B6B0` sunlit**, about `#8E8D8A` in open shade (2007); reads
  cream-white `#D8D4C8` in 2014 sun after repainting.
- The top 3 ft of the band, under the beam, has the **texture of painted brick** (about 13 courses visible, running
  bond) with a projecting 3-course band at its base `[P]`; so the mezzanine wall is brick or block, stuccoed below.
- **Windows:** two per bay, 2.5 ft x 5 ft, one-over-one, white frames, plain projecting stone-coloured sill 3.5 ft
  wide; sill height 14 ft. Under the marquee there are four in two bays.
- Some bays have a metal louvre (4 x 2.5 ft) near the top instead of a window (Addison, east of Gate F).
- **Wall lamps:** on every second column (corrected 27 Dec 2026 from the full 2007 picture), a black cast bracket
  carrying a white acorn globe, the globe at 24.1 ft. One small bullet floodlight in mid bay at 23.9 ft.
- **Flag poles:** silver poles angled out from the columns at mezzanine level, seen 2005-2014, feet at 16 and 32 ft,
  tilted about 37° from upright (measured on the 2007 picture), carrying team/blue pennants
  (`2009_addison_chainlink_flags_wisley.jpg`).

### 7.6 Concourse band, 25-42 ft
- **Clark side of the corner** (4-5 bays north of the marquee): flat **stucco-finished infill panels**, same grey,
  with a horizontal joint at 2/3 height; the top 4 ft left open with chain-link. One bay is all chain-link.
- **The model from 27 Dec 2026** draws the band bay by bay from `2007_clark_addison_overall_highsm64239.jpg`: stucco panel,
  sheet metal, or chain link on pale pipe frames with the ramps' stucco parapets behind, over a pale ledge.
- **Behind and east of the marquee, and all along Addison:** **chain-link fencing** the full height of the band,
  galvanised, on a frame of 2-in. pipes dividing each bay into 2 columns x 4 rows; the ramps and their solid grey
  parapets show through as diagonals (`2007_addison_chainlink_fascia_dormer...`).
- **West side (north of the corner):** open frame with chain-link in every bay, three levels of ramps visible,
  painted steel green; top strip glazed (`2007_aerial_west_side_towpilot.jpg`, `2012_banks_statue_clark_wide...`).

### 7.7 Fascia, terrace and upper wall
- Fascia: one **white panel per bay, 3 ft high**, framed in dark green steel (`#D9D9DC` sunlit `[EST]`).
- Terrace (upper-deck patio over the corner): **white steel railing 4.5 ft high**: square balusters at 6 in. with a
  top frieze of X-in-square panels (`2007_upperdeck_rearwall_terrace...`). White flagpoles 12 ft high at every bay.
- Upper-deck rear wall: grey stucco with **blind segmental arches, one per bay** (dark green hood line), and above
  them a continuous strip of **sliding aluminium windows** (2 lights per bay, 4.5 ft high) under a dark green eave.
  A dark green timber-boarded shed sits on the terrace against the wall. Chain-link fills the top strip where
  there are no windows.
- **Ramp dormer** east of the marquee: stucco box 20 ft wide x 16 ft high above the fascia; segmental-arched opening
  12 ft wide x 9 ft high filled with chain-link; **bell-curved parapet** with a dark green metal coping.
- **Dormer places** (counted, all years): over bays 1, 7, 16, 22, 31, 38, 47 and 54 of 56, counted from Waveland. The June 2022
  aerial has a flag on every column between two dormers: 4, 7, 4, 7, 5, 7 and 5 of them. The 1951 aerial has the same eight in the
  same order. Open question: the 2018 west photograph and the 1951 aerial seem to show two bays north of the first dormer; a wall of
  56 bays leaves one.
- **Light towers (1988 onward):** white-painted steel frames on the upper-deck roof, three banks on each side
  (`2007_aerial_west_side_towpilot.jpg`).
- Steel colour everywhere: very dark green, sampled `#1E2221` (shade) to `#39382F` (sun); nominal `#1F3A2C`.

### 7.8 Marquee, 1982-2014 (`1997_...`, `2003_marquee_night...`, `2005_*`, `2012_...`, `2014_*`)
- Red body; sampled `#A03444` (1997 slide, overcast), `#D73647` (2014, sun). Suggest `#C0202E`.
- Message board: amber/white **lamp matrix** in 1997-2005 ("CUBS WIN!"; "MARLINS 0 / 5TH INNING / CUBS 1" in 2003;
  line score in 2005). By 2010-2014 a finer amber LED board with serif text ("WRIGLEY FIELD TOURS / CUBS.COM/TOURS"
  2012; "FOLLOW THE CUBS ON TWITTER: @CUBS" 2014).
- Messages read, by year (the model shows the first listed for each year; others are kept here):
  - 1986 "SAVE FERRIS" (`exterior/1986_save_ferris_marquee.jpg`): a still from a film, not used.
  - 1987 "JUVENILE DIABETES", one amber line in the board's upper half (Flickr 30124670243).
  - 1997 "CUBS WIN!!", lamp letters the full height of the board (`exterior/1997_marquee_19970905.jpg`,
    `1997_marquee_close_6027355407.jpg`). Retrosheet: Cubs 8, Mets 3 on 5 Sept 1997.
  - 2003 "MARLINS 0 / 5TH INNING / CUBS 1" in three columns, pale letters, at night (`2003_marquee_night_commons.jpg`).
    The only 2003 regular-season night game against the Marlins (7 July) does not fit, so probably the October playoffs.
  - 2005 "MARLINS 15 / BOTTOM 8TH / CUBS 5", small white letters in three columns (`2005_marquee_commons.jpg`, the same
    image as `2005_marquee_tickets_19753731.jpg`). Retrosheet: 15 June 2005, a day game; the Cubs' five runs in the 7th.
  - 2006 "WRIGLEY ... / OFFICIAL GUM & MI..." with a Tigers flag across it (`2006_marquee_gateF_pylon_169879460.jpg`):
    not used, half the words are covered.
  - 2007 "WELCOME TO / WRIGLEY FIELD": small "WELCOME TO", larger "WRIGLEY FIELD", amber
    (`exterior/loc_2007_highsmith_crop_marquee.jpg`). Also 2007 a blank board (`2007_marquee_gameday_1325528894.jpg`).
  - 2008 "LOG ON TO AAA.COM / FOR MORE INFORMATION OR / CALL 866-968-7222", three amber lines
    (`2008_marquee_addison_2705598522.jpg`).
  - 2010 "CUBS WIN", heavy gold letters, no punctuation (`2010_marquee_night_neon_4784636571.jpg`).
  - 2012 "WRIGLEY FIELD TOURS / CUBS.COM/TOURS" (`2012_marquee_6949200756.jpg`).
  - 2014 "FOLLOW THE CUBS ON / TWITTER: @CUBS", dim gold serif (`2014_marquee_100years_14667520656.jpg`). Also 2014 a
    blank board (`2014_marquee_gateG_tickets_14690252942.jpg`) and a half-readable "... CHICAGO ATHLETIC CLUBS / TODAY"
    (`2014_marquee_wraps_wide_14503890848.jpg`, not used).
  - Years with no photo show the 2007 "WELCOME TO / WRIGLEY FIELD": an assumption, since the message changed daily.
- Ad panel: plain red 1997-2012; **"CELEBRATING 100 YEARS"** in white condensed capitals in 2014.
- Night: letters and stripes glow red-orange neon (`2010_marquee_night_neon...`).
- 2014 only: the panel band left and right of the marquee is covered by **royal-blue mesh wraps** with huge red-and-
  white chenille-style numerals "1914" (left) and "2014" (right), and a white banner on the fascia reading
  "... PARTY OF THE CENTURY" in red capitals (`2014_marquee_wraps_wide...`).

### 7.9 Sidewalk and Clark side north of the corner
- Sidewalk: grey concrete in 2007 at the corner; **red brick pavers in herringbone/running pattern** on the Clark
  plaza and at Gate D by 2008-2010 (`#91766E` sampled overcast) and at the corner by 2010-2014.
- Street lamps: black fluted cast posts 14 ft high with a single white acorn globe, at about 40 ft spacing, along the
  **park's kerb only**. Seen 17 Dec 2005 (`realism-new/flickr473079285.jpg`), 2007, June 2014
  (`flickr14688144454.jpg`) and 27 Oct 2016 (`Wrigley_Field_at_dusk`). Two stand on Clark 41 ft apart and six on Addison
  in the 2007 picture, placed by bearing on the model's kerb; tops come out at 13.2 ft. The green davits are on the far sides.
- Corner furniture, 2007: Gate F frame about 10 x 2.4 x 1 ft, cream, turned halfway between Clark and Addison (its
  south side shows beside its face from the west; the Dec 2005 picture sees it edge-on). Gone by June 2014. Red hydrant
  with a yellow band, blue-headed bus sign, dark litter bin, two sign posts seen from behind.
- **Ernie Banks statue (2008)**: on the Clark Street plaza **north of the ticket windows, in front of the open ramp
  frame**, not under the marquee. Bronze figure about 7 ft, batting stance, on a **black polished granite plinth
  about 4.5 ft cube**, inscribed "ERNIE BANKS / "MR. CUB"" on the west face and ""LETS PLAY TWO"" on the south
  face (so spelt on the stone, without an apostrophe, as photographed). Behind it a **curved red-brick planter/seat wall** 2 ft high (running bond, dark red `#7A3A2E` `[EST]`,
  limestone-coloured cap), then a natural **wood board fence** 6 ft high screening the base of the ramps
  (`2008_banks_statue_*`, `2012_banks_statue_*`).
- West side further north (`2007_aerial_west_side_towpilot.jpg`): surface parking lot (about 60 cars) between
  Clark and the stand; a **one-storey flat-roofed cream service building** about 100 ft long against the base of the
  stand at its north end; a small one-storey building with a hipped roof on the Clark frontage (car wash/donut
  site, context only). Cubs offices door on Clark: UNKNOWN (not identified in any photo).
- Cubs store, Stadium Club entrance, Will Call sign: UNKNOWN from the photos obtained.

### 7.10 Differences between 1988-2005 and 2006-2014
- 2003/2005 photos show the same windows, beam, panels and chain-link as 2007 `[P]`. I found no visible change at
  the corner in 2006 apart from: angled flag poles and gate pylon signs (both already there on 17 Dec 2005, `flickr473079285.jpg`), brick pavers (2008-10), Banks statue (2008), stucco repair and repaint (March 2010,
  `2010_gateF_scaffold...`), centennial dressing (2014).

---

## 8. What changed when

- **Jan 1923**: frame re-erected; two-storey office block with paired windows at the corner; rooftop sign
  "CHICAGO NATIONAL LEAGUE BALL CLUB" `[P]`.
- **1927-28**: upper deck; arched rear wall, ramp dormers, tile-roofed booths `[D]`; all visible by 1939 `[P]`.
- **1934**: marquee `[D]`. **1939**: dark marquee, "HOME OF / CHICAGO CUBS", changeable board `[P]`.
- **1951, 1958**: projecting ticket booths with pent awning, open concourse, open ramp frames west and east `[P]`.
  Nothing differs between the 1951 and 1958 aerials at this scale.
- **1959-60**: booths removed, precast panels, flush ticket windows `[D]`; ribbed and aggregate panels survive in
  2003-2016 photos `[P]`.
- **1961 - late 1970s**: main entrance dark blue `[D]`, unseen.
- **1987** (Flickr 30124670243, Clark and Addison): walls whitewashed, steel frame painted **pale blue**, a navy
  beam over the ground storey lettered in white "...BS TICKETS" and "CLARK STREET-GATE F", dark open grille gates at
  Gate F, chain-link screens in blue frames over the ramps `[P]`. Green trim by the 1990 grandstand-end photo `[P]`.
- **1982**: electronic board and ad panel on the marquee `[D]`; lamp matrix seen 1997 `[P]`.
- **1988**: light towers `[P 2003, 2007]`.
- **1999**: Caray statue at Gate D corner `[P 2003]`.
- **by 2003**: chain-link over all ramp bands, stucco infill at the corner, Gate D/F lettering `[P]`.
- **2006-07**: gate pylon signs, angled flagpoles `[P]`. **2008**: Banks statue and brick plaza on Clark `[P]`.
- **March 2010**: stucco repairs at Gate F and Gate D `[P]`.
- **2014**: centennial wraps and "CELEBRATING 100 YEARS" `[P]`.

## 9. Open questions

1. **1960-1986 at the main corner**: no photograph (1987 is now covered, see section 8). Dark-blue entrance, original aluminium ticket windows, red
   marquee date, whether the arched ticket recesses are 1960 or later, all unverified.
2. **1924-1938 street facade**: only the Addison side from its Sheffield end, October 1929 (section 4); the corner, grillwork and booths before 1939 are unseen.
3. Booth count (12 ±2) and bay counts (22 / 13 / 17, ±2 each) come from one oblique aerial; a plan would fix them.
4. Awning/pent roof material and colour over the booths in the 1950s (tile or aluminium).
5. Addison base wall east of the corner in 1951: brick or dark paint.
6. Ticket windows 1-9, Will Call, Cubs store, Stadium Club door and the offices door on Clark: not located.
7. Gate letters other than D, F, G were not seen (K and N are outside this subject area).
8. Colour samples from the 2007 photo are from a shaded elevation; sunlit values are given where available, others
   are marked `[EST]`.
9. About 80 further candidate Commons photos (2005-2013 exterior views, listed in the session working folder) were
   identified but not downloaded because of rate limits.
