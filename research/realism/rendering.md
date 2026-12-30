# Rendering: what we found

Written 28 December 2026. This gathers what the realism pass learned about drawing the park: why things floated, how renders are checked against photographs, what the numbers say, and what still looks wrong. Every figure here was measured in this pass; guesses are marked.

Other notes from the same pass: `light.md` (sun, sky, dusk, night), `inside.md` (field and stands), `trees-streets.md`, `neighbourhood.md`, `techniques.md` (what other projects do), `github-repos.md`, `new-photos.md`, and `YEAR-AUDIT.md` (each year against its photographs). Scripts and solved cameras are in `tools/`.

## 1. Why things floated

**Cause.** `ribbon()` and the seat steps make one skin with no back. Drawn from the front only, the skin is not there from behind, and the posts, rails and copings on it hang in the air. The report was the 1952 Rooftop view, but it happened in many years.

**Fix.** Those shapes are tagged `userData.sheet`, and `twoFaced()` in `park.ts` draws them from both sides. A ribbon with words on it is wrapped in `lettered()`, or the words read backwards from behind.

**What the fix does not cover.** Write these with care:

| Shape | What to know |
|---|---|
| `Kit.wall`, `panel`, `slab` | One face only. Add the inside face yourself: swap `s0` and `s1`, plain material, never the lettered one. |
| `Kit.box` | `out` is the BACK face; the front is at `out + d`. |
| Open cones and tubes | Need an inside skin. |
| `GB.quad`, `poly` | Flat ones face one way. Check which. |
| A row of things in a bed | Check the last one against the bed's end. Three plaza flamingos stood past it, 2.8 ft up. |
| A thing made of several parts | Check that the parts touch. The same flamingos had necks clear of their bodies, and the check below did not say so. Only an enlarged render did. |

**The check.** `node scripts/holes.mjs [year ...]` builds a year without a browser and lists surfaces that vanish from behind and pieces joined to nothing. It ran on all 112 years. After the hotel and the plaza were rebuilt it was run again on 2016 to 2025: no holes, and nothing loose but the edge entries below. What it gets wrong:

- **Pictures with see-through parts count as thin**, so a solid-painted sign over a one-faced shape is reported as a hole. The hotel's drum roof was one. Put a plain solid shape just under it.
- **Pieces cut off by the edge of its grid** (u = -329 or 488) are listed as loose. They are not.
- **Parts within about a foot of each other count as joined.** Small gaps get past it.
- It says nothing about how a thing looks. Render as well.

## 2. How a render is checked against a photograph

1. **Freeze a build** and serve it on its own port. Compare the checksum of `assets/app.js` from the server and from the folder: a port already in use once served an old build.
2. **Solve the photograph's camera** (section 3), then draw the model from it. `tools/cmp.cjs` puts the photograph above the model at the same size.
3. **Compare crops at the same scale, and pixel samples as medians.** The impression of a scaled-down picture was wrong several times.
4. **Match the sun first.** Set the minute with `&t=`, from the shadows or the file's own time. Colours in shade and sun can't be compared.
5. **From the air, flatten both** the photograph and the render to a plan (`tools/ortho22.py`) and lay them side by side.
6. Look for page errors as well. A shader that fails to compile removes its object and the page still loads.

One Chrome with tabs is enough: `cmp.cjs` and `chk.cjs` use a shared one, take a lock and draw one picture at a time. `scripts/shot.cjs` and `scripts/errors.cjs` start their own.

## 3. Solving a camera, and the traps

Solved cameras are in `tools/solved.json`; the views used for comparison are in `tools/shots.json`.

- **A camera solved with an assumed height cannot prove that height.** The first camera for the 2018 Banks photograph held the office at 72.6 ft and was 45 to 60 pixels out elsewhere. Solved again with only mapped positions held, the same photograph gives 76.2 ft.
- **Level lines fix the tilt, not the distance.** Check the scale with a second photograph or an object of known size.
- If all verticals lean the same way in what is left over, the roll is wrong. Let the ground slope and hold the verticals.
- If verticals are parallel, the lens was shifted: fit a level camera with a moved frame (the 2007 corner). The centre of a cropped picture is not the centre of the lens.
- Fix the focal length to the likely lens, and check that the camera lands at eye height.
- Do not measure at the edge of a frame, outside the points the camera was fitted to.
- A position read along a wall needs the distance out from it. One sight line is not enough.
- The foot of a tall thing comes from where its top reads; its height comes from its shadow.
- Check which picture size the camera was solved for before feeding it pixels.

## 4. What makes a surface look right

- **Steel needs dark sides.** Flanged columns and beams looked like painted boards until each face was shaded by the way it points: front 1, top 0.9, sides 0.2, underneath 0.24, back 0.3 (`shadeByFacing` in `exterior.ts`). From samples of the 2024 west wall: column front (126,159,149), column side (17,33,32).
- **Sample a paint against the material beside it**, not alone: tile against stucco, paving against its kerb. That cancels the light. Tile over stucco on the 2024 west wall works out near `#ae6b5e`.
- **A material with `vertexColors` on a shape without colours draws black.** Inside a `Kit` the colours are added; elsewhere they are not.
- **Textures drawn in code are kept by key.** Change the key when the drawing changes, and put the era in it when a sign differs by year, or one year shows another's sign.
- **Shader changes need a new `customProgramCacheKey`** (`modern-v2`, `roof-v2` today).
- **Glass is the hardest thing left.** What a window shows depends on its coating, the curtain and what stands opposite. Tall low windows mirror dark buildings; high ones mirror sky.

## 5. Photograph against model, in numbers

Middle colour (sRGB) of the same patch in the photograph and in the render. The render is the code committed as `cb0bb0c`.

| View | Patch | Photo | Model |
|---|---|---|---|
| Hotel from the air, June 2022 | Clark's asphalt | (154,150,138) to (181,176,159) | (86,61,51) to (110,108,105) |
| | hotel sidewalk | (195,195,183) | (171,165,155) |
| | lawn | (116,131,73) | (80,111,51) |
| | planted podium roof | (138,139,56), (149,138,69) | (183,181,77), (184,181,85) |
| | planted strip on the main roof | (138,117,77) | (186,185,96) |
| Office and Banks, 2018 | glass at the front's left end | (108,129,143) | (18,23,32) |
| | upper windows | (101,126,144) | (61,78,105) |
| | tall windows | (65,87,95) | (21,26,34) |
| | bronze cladding | (79,77,75) | (73,66,62) |
| | clock tower | (143,170,175) | (119,132,137) |
| Hotel from the plaza, 2018 | floor bands | (146,147,151) | (79,83,84) |
| | brick band | (194,135,101) | (169,106,75) |
| | pylon head | (161,184,184) | (192,204,197) |
| | curtained glass | (113,132,137) | (104,110,110) |
| | paving | (217,174,146) | (182,151,126) |

What it shows: coated glass is much too dark, Clark's asphalt is too dark and too brown, planted roofs are too yellow and too bright, and the bronze is right. The hotel's floor bands are too pale from the air and too dark from the ground, which points to the shading rather than the paint (not proven). Brightness for five wider views is in `light.md`.

## 6. What still looks wrong

This is not finished. The years do not yet match their photographs everywhere.

- **Office on Gallagher Way.** The measured heights are not in the model yet: front 76.2 ft (72.6 now), set-back floor 92.2 (84), roof box 108.3 (100), good to about 2 ft. The clock tower is a three-sided glass prism about 123 ft high. The model has another shape.
- **Hotel Zachary.** Lettering too small, balcony fins too thin, terraces show lit brick where the photograph is dark and open.
- **North of the hotel, 2022.** Gabled houses and lawns where the photograph has brick flats, concrete, parked cars and a lot with cabanas. The far city is too evenly brown.
- **Light.** The 2022 center-field view, the 2024 west arcade and the 2021 dusk view are darker than their photographs. The night sky is too light. The upper facade at Clark and Addison is nearly black at night.
- **People and plants.** The crowd is too regular, the ivy too even, the tree leaves by the plaza too large and dark.
- **Cars** are plain and there are too many near the marquee in 2007.
- The full list, with file and evidence for each, is `YEAR-AUDIT.md`: 43 differences, some now fixed. 49 of the 112 years have no photograph and carry the last state seen, which is an assumption.

## 7. Not checked

- Safari and Firefox. All renders come from Chrome.
- How long a frame takes after these changes, on a computer or a phone.
- Rain and dawn, and most drawing-quality steps other than Full.
- Every year in a picture. All 112 went through the hole check; only some were rendered.

## 8. Next, in order

1. The office rebuilt to its measured size, with brighter, bluer glass.
2. The hotel's lettering, bands and planted roofs; Clark's asphalt.
3. The 2022 terrace over the west wall, then the marquee corner by year.
4. The rest of `YEAR-AUDIT.md`, nearest to the eye first.

## Shade, sky fill and bounced light (28 December 2026)

Measured with `tools/var.cjs` (one page, several light settings), `tools/patch.py` (patch medians) and `tools/pct.py` (brightness percentiles). sRGB, 0 to 255.

2018 plaza, `42488187655`, sky fill as a multiple of the old `hemiI` 0.42:

| Patch | Photo | Old fill | x2 | x3.2 | x4.5 |
|---|---|---|---|---|---|
| Shaded paving | 58 60 69 | 32 25 27 | 37 32 35 | 45 39 44 | 54 48 52 |
| Sunlit paving | 192 156 129 | 183 153 127 | 183 153 129 | 183 154 132 | 184 156 134 |
| Shaded ticket-wall stucco | 29 28 25 | 66 70 71 | 77 81 84 | 89 93 98 | 101 106 110 |
| Park steel in shade | 24 27 28 | 3 7 10 | 4 9 13 | 5 11 14 | 5 13 16 |

(x2 used sky colour 0.56, 0.72, 1.0; the last two used 0.50, 0.66, 1.0. All four columns include the bounce change below.)

- **Photographs disagree about shade.** The Banks picture wants several times more fill. The 2022 aerials want less: 5th percentile 12 in both photos, against 31 (`sw22`) and 23 (`hz22`) in the model before any increase. Do not tune shade to one photograph. Chosen: x2 and bluer.
- **Bounce ignored shadow.** `light.ts` lit walls from the ground as if the sun were always on it. `sunnyGround` now looks at the sun's shadow map in front of upright surfaces (desktop only). Ticket-wall stucco: 88 87 82 before, 66 70 71 after, at the old fill.
- **Still wrong:** shaded stucco is over twice too bright and the x2 fill makes it worse; shaded steel is too dark. More sky fill cannot fix both. Next to check: how much sky `skyvis.ts` gives a wall under eaves, and the two surface colours.
- `engine.hemi.intensity` is overwritten on every draw by `aimRig`; set `engine.hemiI` when trying light settings from a page script.
- three.js multiplies the reflected sky by `environmentIntensity`. Office glass in `modern.ts` undoes that; glass in `cars.ts`, `houses.ts` and `shops.ts` only has hand-set boosts.
- Thin letters on a transparent canvas vanish at a distance through the smaller mip levels: paint the board's colour into the canvas.
- The real plaza rises toward Clark about 2 ft per 100 ft. The model keeps it level; place things by plan position and height above local ground.
- Not measured: frame time of the five extra shadow lookups, and dusk, overcast and other years with this fill.
- Match the weather before comparing: `8506` (`t24`) and `west-facade-gallagher-way-2024.jpg` (`w24`) are overcast, so render them with `&w=overcast`. Percentiles taken from them against a sunny render mean nothing.
- With x2 fill, brightness percentiles 1/5/25/50/75/95/99, photo then model: `bk18` 13 22 56 110 191 207 227, 4 11 41 107 179 205 209; `py18` 20 32 80 139 178 202 239, 8 19 61 117 154 194 208; `o07` 1 9 55 83 126 198 230, 12 21 94 139 164 226 233 (the 2007 scan is printed dark, with a much deeper sky).

## The June 2022 aerial, crop by crop (28 December 2026)

`research/img/1988-2025/Wrigley_Field_NE.jpg` (same picture as `public/photos/aerial-clark-addison-2022.jpg`). All colours are sRGB medians, photograph | model.

**Before comparing**

- EXIF: 17 June 2022, 10:55:07. Clear. Render with `&t=655&w=sunny`. Older notes said August 2022, and older `ae22`, `sw22` and `hz22` comparisons used an afternoon under cloud: their colour numbers are void.
- The lens bends the picture (radial k 0.1667); renders have no such bend. Things at the right edge looked misplaced for this reason only. `tools/warp22.py` makes straightened crops.
- The model's sun was checked for that minute (altitude about 59.6 degrees, azimuth about 118) and is right.

**Light and haze**

| Test | Photo | Before | Chosen |
|---|---|---|---|
| Whole view, percentiles 1/5/25/50/75/95/99 | 5 13 54 104 173 209 243 | 8 19 49 97 156 212 218 | thinner haze, 0.55 of the old on a sunny day (no haze at all: 5 15 48 96 156 213 219) |
| Dark openings under the decks | 7 10 18 | 25 33 39 | deep-shade floor 0.25 by day, 0.45 by night (`engine.ts` `draw`) |

- The floor was tried at 0.45, 0.25 and 0.10. 0.25 gives the near-black depths of the 2012 picture without losing the seats.
- Sky light and reflected sky each add a lot to a shaded wall. Shaded tower face, photo 66 73 77: model 117 121 120, without sky fill 88 90 90, without reflected sky as well 64 57 42. What is left is ground bounce, and it is brown.
- One light setting does not suit the far city. It has its own: trees, walls, flat roofs and towers each with their own ambient and gain (`far.ts`).

**Result on builds b31 to b33**

| Patch | Photo | Model |
|---|---|---|
| Plaza lawn | 132 145 76 | 124 149 67 |
| Paving setts in shade | 16 18 27 | 21 13 14 |
| Hotel drum roof | 185 218 239 | 186 220 232 |
| Outfield grass | 103 122 55 | 109 132 59 |
| Low city | 88 93 71 | 80 85 51 |
| Near trees | 62 75 43 | 52 71 30 |
| Park Place Tower | 83 91 98 | 97 102 103 |
| The Boardwalk | 96 98 105 | 72 83 93 |
| Low sky | 171 198 217 | 189 215 230 |

**Surfaces**

- Asphalt: Clark reads 160 155 141 from the air; the model had 115 115 113. Paler, smooth, few patches from 2017 (`recent`). Tone before 2017 is not checked.
- Brick paving: the brick-to-brick contrast was about half the photograph's, and the bands are only a shade darker than the field.
- Steel green: 54 68 55 beside stucco 169 168 149 in the same sun. The lighter green used before was read from a glancing view.
- Tree leaves: many overlapping leaves on one flat card read as one huge lobed leaf. Small twisted cards of three or four separate leaves cure it (about 4000 a tree, seven trees; cost not measured).
- Wind turns leaves over and shows pale undersides. An earlier "lilac" reading of the plaza trees was this.
- Glass: a bend that varies with height makes the level pools seen in the office's panes.
- People in the street are drawn in detail to 150 ft (62 ft before); in the photographs they never turn into pegs.

**Mistakes worth not repeating**

- A duplicate key in `towers.json` makes the last entry win without a word. Search for the id first, and check the generated `towers.ts`.
- "GATES 4&5", "GATES 1&2" and "GATE 3" boards are green (2019, 2024 and 2025 photographs). A note here once denied it from one enlarged crop: check a reading against other years.
- `mdls` dates are download dates.

**Still different, by crop**

- `west`: caretaker's house slightly red and without its west windows; light-tower struts too few and thick; plaza crowd too loose; the shade on the plaza reaches 6 to 10 ft too far west, cause unknown; firehouse too light.
- `club`: no people or furniture behind the glass; big green unit without ducts; mezzanine windows too large; terrace rail on a solid band where the photograph has a light lattice.
- `add`: no vehicles, white barriers or people at the works; Sports World's roof needs to be whiter with stains; the board's face a greyer gold; the crane should be a large white truck crane.
- `city` and `field`: a large dark red-brown block at the right of the skyline is missing from the data; the lake's green edge is flat; walls are too evenly brown.

**Not measured**: frame time after the longer people reach, denser trees and club furniture. 2018 and 2024 took 24 to 32 s to load, other years 5 to 8 s; the cause is not known. The thinner haze is not yet checked under overcast, at dusk or in the 1995 outfield view.

**Scoreboard and center bleachers (28 December 2026)**

- Fit the camera before judging a shape. The pavement photograph of the board's back was first set 150 ft away; three fits put it near
  70 ft, and the board that had seemed too high was right. Its bow was the real error: 11.5 ft, not 6.
- A crowd in straight columns gives a stand away at once. Seats were spaced alike in every row, so people lined up. Each bench row is now
  shifted along by up to a third of a seat and each person by a fifth more (`seating.ts`); chairs get a tenth. No extra cost.
- White ribs on distant towers came from the light window tint on thin geometry: ribs now carry their own kind in `far.ts`.
- Capping a curved wall below a box needs two faces: from the walk the gap between them shows the cap's inside (`holes.mjs` found it).
- Still different: the sky behind the board is darker and more violet-blue than the 2025 photograph; too many salmon shirts; the 1995 view has
  cumulus where the photograph is clear, solid green panels beside the upper stand where it has chain-link, and lighter grass.
- Readings from the older shots still to act on: 1970, the row on Sheffield should be dark red-brown; 2016 at dusk, the rear wall and arches
  are too white; 2024, the road is too dark and brown (photograph about 166 165 162).

## Measuring the stand: methods and traps (28 December 2026)

Results are in `inside.md`; this is how they were got.

- **Check a picture's shape first.** The 2007 corner photograph (Highsmith 64239) is squeezed about 8% vertically: its round Cubs logo measures 25.15 by 27.76 px (0.906) where the solved camera predicts 0.832. A fit with square pixels gave a 44.45 ft wall and a 74 ft eave, both wrong. With a free vertical scale of 0.924 the fit is good to 1.08 px and gives 48.1 ft. Use a known circle before trusting heights.
- **Do not blame the camera for a height that disagrees.** The north-east aerial kept giving a lower roof; the wall was stretched to cover the gap, and the render then showed a blank band the photograph lacks. Refitted with walls of 43.0 and 48.1 ft its error fell from 7.45 to 6.83 px.
- **Meet the ray with the right plane.** A dugout or a deck sign read at an assumed height lands feet away. Intersect with the vertical face it hangs on.
- **Rows of seats give the slope.** Fitting many rows together, with their direction free, gave 1.0 px and a rake of 0.192; station lines from the plan gave wrong rakes.
- **Two photographs beat one**: the light banks come from 2012 and June 2022 together.
- **Seams**: `seam.py` turned the dark roof section's edges in several crops into places round the stand (0.410 and 0.583).
- **Not usable**: the 1997 view (would not solve twice; only what is seen counts), the sides of the August 2018 panorama, the 1970 slide for the third-base side. The 1988 and 1995 cameras solve to heights that fit only if they stood nearer (about 135 and 85 ft): unproven, so the 1988 view cannot be compared.

### Faults found on the way

- **Gold stripe on heads.** Hair is lit a little past the edge of shade, but the shadow was looked up only on the sunlit side. `SUN_EDGE` in `light.ts` and `humans.ts` now sets both.
- **Sun leaks**: `scripts/sunleak.mjs <year>` looks for sunlit slivers. Eight years checked: 0.1-0.3 ft at a wall joint and some deck ends. No fix needed.
- **No daylight behind the lower stand**: a two-sided sheet filled the back up to the wall's top. Opening it showed the wall's top beam had only one face; it now has an inside one.
- **A sign cut short or blank**: (1) the deck depth is stored per station, so a station made in between must be given its depth or the piece slides behind the rim; (2) a texture that does not repeat needs coordinates within 0 to 1.
- **A face colour that would not take**: buildings dated 1990 or later were styled before the `LOOK` table was read. The table now wins.
- **A back porch driven through the neighbour**: the generic timber porch goes on the wall that faces no street. On a building whose other walls touch neighbours that can be a party wall, and the porch of 1032 W Waveland ran through the front of 1038. It is now left out when its outer edge falls inside another footprint (`context.ts`, `free`).
- **A changed footprint that did not change**: `analyse()` remembers outlines by key. A building given a new outline needs a new key.
- **Brick hue**: do not recolour a wall with the vertex tint. It also colours the glass, frames and trim. Add a wall to `KS` in `houses.ts` and raise its shader key.
- **What does a pixel show?** `research/realism/tools/pick.mjs <shots.json> <name> x,y` lists the surfaces behind a pixel of a render. It found both faults above.
- **`holes.mjs` since the back was opened** reports the facade's dark back wall (`facade.ts`, colour 141a19) and `back16`. Those are the daylight openings. "Floating" pieces at u -329 or 488 are the edge of its grid. Run on 1925, 1970, 1997, 2007, 2012, 2022 and 2025: nothing else but 65 px at the edge of the 1970 scoreboard.

The haze hides whether Hawthorne House stands beside the clubs in the 2012 photograph, so it is kept.

## The far city against the 2022 aerials (28 December 2026)

Measured on `Wrigley_Field_in_line_with_home_plate.jpg` (view `g22`, looking south-west). "Pale" is brightness above 170, mostly white roofs.

| Band | Photograph | Model before | Model after the first pass |
|---|---|---|---|
| Rows 66-110 | 110 120 122, green 13%, pale 13% | darker, green 47%, pale 4% | 102 116 111, green 21%, pale 7% |
| Rows 110-170 | 111 116 109, green 33%, pale 18% | green 52%, pale 9% | 90 99 86, green 51%, pale 7% |
| Row 60, last of the ground | 118 142 165 | 109 122 115 | 115 136 140 |

The "before" bands were cut slightly differently, so read that column as a guide.

- **What changed (`far.ts`, `daylight.ts`)**: trees thin out from 1,600 ft and are halved by 3,200 ft; one dark roof in ten became white from 2008; the
  painted ground beyond the blocks is less leafy; the haze keeps more of its blue (0.12 taken out, was 0.35).
- **The horizon** is not sky-coloured ground. In the photograph the last of the ground is blue haze about a third darker than the sky above it. The painted
  land now fades to that first, and to the sky only beyond 45,000 ft.
- The tree thinning is measured in 2022 only and applied to every year: an assumption for the others.
- **Trap**: the shot tool gives way to the other job on this Mac and prints `SKIP`. Check for it before reading a folder of pictures.

## The street side of 1927-59 against the 1939, 1951 and 1958 photographs (29 December 2026)

Evidence is in `research/catalog/facade-old.md` 5.2 to 5.3a. The 1939 view was rendered on 29 December 2026 from the solved camera and matches: board, rail, arches and words.

| Part | Model before | Now |
|---|---|---|
| Addison mezzanine | walled, three windows a bay, all along | open, but for bays 48-51 |
| West mezzanine | open all along, red band from 1938 | white wall at bays 5-7; red band from 1953 |
| Columns, 1938-59 | dark green on the corner and Addison | pale everywhere |
| Fascia, 1938-59 | panels in dark frames | one white band under a dark eave |
| Rear wall of the deck | solid to the roof, rail on the roof edge | open strip with posts and a rail, 1927-87 |
| Dormers to 1959 | green moulding | white surround, tar roof over the edges |
| Main roof, 1938-59 | mid grey, blotched | near-black |
| Roof poles | bare from 1938 | flags to 1949, then bare |

- **Trap: shadows read as steel.** Regular dark diagonals behind a frame may be the frame's own shadow. Look for a pale surface behind them and compare the
  slope from bay to bay: a shadow keeps the sun's angle.
- **Trap: a camera fit cannot number repeating bays** in a long-lens aerial. Shifting the count by one changed the error only from 8.3 to 6.3 pixels. Use fixed
  things instead: the marquee and the dormers.
- **Check without a browser**: `scripts/headless.mjs` can build a year in Node. It caught a merge failure that would have stopped every year from 1927 to 1959.

## The 1914-22 stand, and faults of the renderer (29 December 2026)
Compared with all three 1914 photographs from solved cameras: the roof line, columns, press box, gable, hall and scoreboard fall in place.
The plan and its error bars are in `research/catalog/early.md` 1.8. Rules that came out of it:
- **Convert the frame.** Cameras fitted in the 1914 park's own frame must be turned into field coordinates before a shot is taken.
- **A black or brown frame means the camera is inside something.** Look for the wall before looking for a rendering fault.
- **A texture edit that shows nothing** usually means another path draws the object. Eliza Hall has its own floor layout, so it takes its
  brick from `BRICK` in `context.ts`, not from the old picture atlas.
- **Stripes on far surfaces** came from depth precision: the near plane now moves out with the camera's height,
  clamp((y - 150) x 0.25, 1, 30) ft, every frame.
- **Grain in soft shadows** came from three.js turning its shadow samples by a random angle per pixel. `light.ts` fixes the angle. It
  looks for one line of the library's source, so check it after an upgrade.
- **A pale blank strip at the bottom of a shot** can be the near clip of that shot's own camera, not missing ground.

### The far city, second pass
Mean colours, photograph against model, June 2022 aerial (R G B, 0-255; green and pale are shares of pixels):

| Band | Photograph | Model |
| --- | --- | --- |
| Horizon (row 60) | 118 142 165 | 116 136 142 |
| Far | 110 120 122, 13% green, 13% pale | 105 117 113, 17%, 8% |
| Middle | 111 116 109, 33% green, 18% pale | 91 100 88, 47%, 7% |
| Left | 99 103 104, 9% green, 18% pale | 80 84 79, 25%, 8% |

Still too green and too few pale roofs in the middle and left bands, and the horizon lacks blue.

### Checks across the years after the shared changes (29 December 2026)
Stand interiors and street fronts of 1930, 1951, 1970, 1988 and 2012 rendered in sun: no sky through solid walls, no floating pieces, steady
shadows. 1914, 1922, 1939, 1951, 1970, 2012 and 2022 load without a page error. A pale curved shape under the upper deck before the
suites is the inside of a roof dormer lit through its arch, not a fault. In 1914-22 the stair openings started exactly on the column lines,
so half a column stuck through the stair wall; they now start 1.3 ft clear of it.

### Sheffield from the air in June 2022 and from a roof in 2024 (29 December 2026)
Photographs: `public/photos/aerial-from-center-field-2022.jpg` and `rooftop-view-sheffield-2024.jpg`. Views `g22` and `r24`: field
coordinates, look point, field of view and roll are g22 (602.45, 610.26, 255.4) to (-66.51, -65.96, -53.18), 65.8, 0.89 and r24
(457.82, 170.96, 42.74) to (361.40, 196.09, 34.29), 68.07, 1.15. r24 is fitted with the wall some 14 ft too near the field, so girders sit
30-70 px (of 1280) low; refit it with the wall at grid e 387 before measuring heights from it.

**Depth bias drew the road over the walks, in every year.** `groundMat` pulled each ground layer forward by a whole
`polygonOffsetFactor` step. The factor multiplies the depth slope, so from the air one step is worth more than the half foot between
roadway and curb: the road (2) and its wear (3) won over the walk (1) and the curb (0). It showed as brick fading into asphalt toward
Addison and as curbs missing altogether. Steps are now 0.3, the wear layer moves in step, and since 2015 the wear stops at the new curb.
Checked in 2022 from the air and at eye level, and in 1960 the same way. A ray cast down (which knows nothing of the bias) gave the
right order, so when a ray and a render disagree about ground, look at the offsets.

**A floor that climbs through a wall.** `ribbon()` joins neighbouring stations point by point. Where a cross-section changes kind from
one station to the next (no upper rows, upper rows, upper rows at full height) the join is a slab 12 ft high, seen as pale triangles in
the green wall beside the batter's eye, 2015 on. `floors()` in `park.ts` now draws each kind as its own run. Look for the same fault
wherever a profile function returns early for some stations.

Colors in r24, photograph / model before / now: deck floor 179 192 198 / 180 179 170 / 189 194 199; girders 74 98 92 / 24 64 55 / 72 97 93;
columns 64 85 80 / 23 60 52 / 67 92 88; wall beside the batter's eye 42-55 76-91 71-88 / 18 44 33 / 48 80 75; wall brick 122 89 84 /
73 42 35 / 87 58 53, still too dark. In g22 Sheffield's brick walk was 198-207 164 140 / 159-168 133-146 118-130; redder now, not measured again.

Far city in g22, photograph then model: far 110 120 122 / 112 123 119; middle 111 116 109 / 97 103 94; left 99 103 104 / 83 86 81.

Still different: the dark green box tower and the canopied bar on the corner terrace, the open stair with mesh rails beside the wall,
planters on the rail; people and stands on the lower deck; the gate has no pale strip or Budweiser panel in June 2022; the billboard
truss at 3631 is white with a blue top edge; the terraces, umbrellas and roof garden of 3621 to 3651, and the shingle slope at the back
of 3649; a concrete slab across the walk by the right-field board; the siren stack on Waveland; trees paler than the photograph's.

## Where a visitor stands: the view buttons (29 December 2026)

The user opened the live site on a telephone, pressed Rooftop in 2025 and saw the underside of a grandstand. Every check up to then had been made from cameras solved from photographs, never from the buttons a visitor presses.

- **Cause.** The Waveland stands were measured again on 28 December and W3's rose 3.6 ft. The Rooftop station was a number typed in by hand and stayed where it was, now under the boards. It is computed from `W3_STAND` (`waveland.ts`) now. A station on something that may be measured again must be taken from that thing.
- **The same fault elsewhere**, found by `scripts/views.mjs`: 1915-95 Rooftop stood inside a brick party wall (the roof had gone up to 41.9 ft); 1996-2009 Rooftop was 1 ft over solid coloured steps; Bleachers 1937-2014 was up to 10 ft above the benches, because one station served stands of three heights (back walk 19.6 ft to 2005, 22.7 ft for 2006-14, 24-25 ft from 2015).
- **`scripts/views.mjs`** builds a year without a browser and asks of each view: is there a floor 2.4 to 9 ft under the eyes, is there a roof within 3 ft overhead, is more than a quarter of a telephone's picture blocked within 9 ft. It exits 1 on a fault. It does not judge framing: look at pictures for that.
- **Framing on a telephone** (390 wide; about 43 degrees across at the 68 degree setting). What a view is named for has to fit in 43 degrees:
  - Home plate stood behind the umpire. From (-9, -22), turned to 58 degrees, it holds umpire, catcher, batter, pitcher and the hand-operated scoreboard.
  - Marquee aimed left of the sign, which was cut off. It aims at the middle of the sign.
  - Upper deck stood six rows back, and near-black heads hid home plate. It stands in the front row, where `upper-deck-panorama-2018.jpg` was taken.
  - Concourse to 2024 stood on the line of the columns, with one in the middle of the picture. It stands a step toward the food stands.
- **Near fans.** A cheering fan with arms up a few feet from the lens fills the picture. Within 16 ft of the viewer nobody stands to cheer, and by 34 ft all do (`cheerUp`, `humans.ts` and `seating.ts`).
- **Dark fans in the deck's shade are right.** `upper-deck-panorama-2018.jpg`, people nearest the camera: navy back 2 2 6, shaded white shirts 51 54 73 and 82 90 122, hair 7 6 6. Model, 2012: white shirt 73 77 84, hair 1 1 1. Only the hair was lifted. Brightening the fans would have made it worse.

### Where a tap puts the visitor (29 December 2026)

- Tapping a spot moves the visitor there. Taps on the back of the bleachers put them in the dark under the benches; taps on a ledge from below turned them a random way. The rule now lives in `src/scene/standing.ts` and is shared by the site and its test.
- The rule: undersides are ignored; a tap on a wall means 7 ft in front of it; there must be headroom; a spot in front of a wall with seats overhead is refused; the visitor faces the side with 12 ft of open view. When no spot qualifies, the visitor stays put.
- **`node scripts/taps.mjs [years]`** taps a grid over every view and exits 1 on a fault (V=1 lists every tap, ONLY=waveland,seat limits the views). No faults in 1914, 1938, 1970 and 2025 on 29 December 2026. Other years are not tried.

### The concourse before 2006 (29 December 2026)

- A search found one photograph: page `v9.17.04.png` in a review of "Wrigley Field's Amazing Vendors" (borg.com, 6 September 2024). It shows a blue-green programme stand, a column painted white, and dark hanging boards. No date is given; the commemorative Wrigley Field programme on sale suggests about 1988.
- So the white walk starts in 1988, not 1990, and the stand is drawn to 1990 with its prices as read (PROGRAM SCORECARD $2.00, YEARBOOK $5.00 SCORECARD 50¢, PENCIL 25¢). The board above it is cut off in the picture and is left out.
- Tubes hung in the walk from 1923. They were first sold in 1938. To 1945 the lamps are shaded bulbs, an assumption.
- Still bare from 1923 to 1987, for want of evidence. An eBay listing (176768303876, "Concessions 1970's") would help; the site refused the request.

### Things that read as unfinished

- **The 2018 tower crane was never there.** `42488204465.jpg` shows a scaffold frame of three lifts with a short boom on the roof of Addison & Clark. The note had read it as a tower crane. Corrected in the model, the feature note and `clark.md`. The plain yellow block now has board joints, print marks and window openings (the openings are an assumption: the one corner in the photograph has none).
- Concourse televisions were black from behind. They hang back to back and show a game with no wording (an assumption).
- The figures on the 2006-09 player banners were flat white cut-outs. They are shaded, in the tones of the print. The names and years are as photographed.
- Billboards with no photographed wording were clean white and drew the eye down Clark in 1995-2009. They are bare weathered panels (an assumption).
- "nuveen" reads backwards from the Rooftop in 2018 because the sign faces the field.


### Wrigleyville view turned toward the park (29 Dec 2026)
- Looking straight down Clark Street, a phone's narrow picture (about 43 degrees across) held almost none of the ballpark. The camera
  stands where it did and now looks at (-190, -150, 17): the park fills the left, Clark runs on to the right.
- No car is parked within 62 ft in front of it (`inClark`, `context.ts`); one filled the foreground in 2025.
- Pressed as the site's own button at phone size in 1925, 1960 and 2025.

### 1925 entrance: no longer flat black behind the steel (29 Dec 2026)
- The back wall of the open storey was one near-black colour. 1923-59 (not the pale west side) it is now a shaded picture of the space
  under the stand: lighter at the floor, dark under the seats, faint columns and beams (`deepTex`, `facade.ts`). No photograph shows
  this space, so it is an assumption.
- That uncovered hard black rectangles: the plain backing in `park.ts` hung 0.2 ft behind the facade's back, and its longer chords cut
  through it round the curve. In 1923-26 it hangs at 10.6 ft. Two backings close together on a curve will always do this.
- Checked as phone pictures: 1925, 1929, 1951 entrance and Wrigleyville; 1925 concourse and plate.
- The "click a spot ... Esc" hint in these pictures is the mouse wording; touch screens get "tap" (`TOUCH`, `main.ts`).
