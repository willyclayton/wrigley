# Astra tasks

Written 21 Dec 2026 for Astra (GPT 6.3) and brought up to date on 22 Dec 2026. It matches `main` at 8adf430 (the marquee walk, the `#demo` tour, the concourse) plus the drawing-quality work of 22 Dec 2026.

This is every open task on the Wrigley Field model that needs pictures: reading photographs, rendering the model and looking at the result, or both. Work that needs neither is left out.

Almost all of it is already described in the repository. Treat this file as an index: each row says what to do in one line and where the full description, the evidence and the code location are. Read the place a row points to before you start it.

## Contents

1. Where things are documented
2. Rules for every task
3. Setup: photographs and renders
4. The tasks
   - A. Set up first
   - B. Check the viewer on a real screen
   - C. Details the photographs already show
   - D. Larger builds
   - E. Whole-scene realism
   - F. Photo research: questions that need a photograph found or read again
   - G. Checks to run after any batch
5. Ask the user before these
6. Finishing, and what to hand back

---

## 1. Where things are documented

| Read | For |
| --- | --- |
| `CLAUDE.md` | The project's rules. Short. Read it first. |
| `research/LEARNINGS.md` | The working notebook. §1 the method that works. §2 sources ranked by trust. §3 what the photographs settled, by area. §4 traps in the code (mirrored text, floating objects, cameras that land inside buildings). §5 the render and deploy commands. §6 open questions. |
| `research/HANDOFF-realism.md` | The full plan this list is drawn from. Part 1: how to work, the photo folder prefixes, cameras that match the app's photos. Batches 0–6: one row per item with its evidence photo, code location and size. The status notes after each batch say what was done, in which commit, and where the photographs disagreed with the plan. "Finishing" says how to close a batch. |
| `research/catalog/<subject>.md` and `.json` | Evidence per photograph, by subject: interior, scoreboard, streetwalls, outfield, facade-old, facade-new, early, clark, gallagher, bars, park25, towers, uniforms, visitors-A to D, details-2026. Each `.md` ends with an "Open questions" or "Unknown" section. Each `.json` row has the photo's `file`, `sourceUrl`, `viewpoint` and licence. |
| `research/catalog/BRIEF.md`, `BRIEF3.md` | The format for a new photo survey. Reuse it. |
| `research/era-*.md`, `exterior.md`, `neighborhood.md`, `sanborn.md`, `dimensions.md`, `heights.md` | The notes each era was built from. Each has its own open-questions section. |
| `README.md` | The layout of the code, and the coordinate system. |
| `src/data/features.ts` | Every clickable object's `note`, `source` and accuracy tier. Users see these. |
| `public/data/photos.json` | The app's own 36 photographs, with licence and viewpoint. |

**Row IDs.** IDs such as 3B.2, L.1, S12 and Q.5 are the handoff's own. To find a row, search `research/HANDOFF-realism.md` for `| 3B.2 |`. The status note after that batch may have changed the row, so read it too.

**Line numbers in the handoff** are as of commit e97c408 and have drifted. Search for the function or texture name instead.

---

## 2. Rules for every task

These come from `CLAUDE.md` and part 1 of the handoff. Where this summary and those files differ, those files are right.

- Every visible change is dated from a photograph or document. Name it in a code comment, and update the object's `note` and `source` in `src/data/features.ts`.
- Where no photograph settles a year, hold the last state seen and say in the comment that it is an assumption.
- Never invent sign wording. Where a sign can't be read, leave it plain.
- Check every change in a render from a frozen build, side by side with its photograph. Reading the code is not a check.
- Photographs are references only. Never overlay one on the model. Downloaded images go in `research/img/` (not in git). What a photograph shows goes in `research/catalog/<subject>.md`.
- Edit `app.html` and `src/` only. `npm run deploy` writes `index.html` and `assets/`.
- Work on a branch, one commit per item or per area. Push to `main` only when the user says yes.
- Use a generic User-Agent (`wrigley-model-research/1.0`) and put no personal details in any request.

---

## 3. Setup: photographs and renders

### Photographs

- **The evidence photos are not in git.** `research/img/` is about 450 MB and gitignored. A fresh checkout does not have the files the tables below name. Task A1 rebuilds the folder.
- `public/photos/` (the app's 36 photographs) is in git.
- The short prefixes in the tables (`sb/`, `FO/`, `ov/` and so on) are folders under `research/img/`. The prefix table is in part 1 of the handoff.
- How far to trust each source, and what to watch for (scan dates, wrong file names, crops of the same original): `LEARNINGS.md` §2.
- A photographed board's date can be checked against the schedule data: `LEARNINGS.md` §1, point 4.
- Before any image is added to the app's gallery, check its licence: `LEARNINGS.md` §5, last bullet.
- **Hosts.** The cloud environment used so far reaches loc.gov, tile.loc.gov, archive.org, commons.wikimedia.org, upload.wikimedia.org (it answers 429 to bulk downloads), thumb.wikimedia.org (allowed since 22 Dec 2026; it serves scaled copies of Commons files by name at once: LEARNINGS §7, "The main concourse from 2016"), api.openverse.org, live.staticflickr.com, overpass-api.de, en.wikipedia.org and data.cityofchicago.org. The Cook County Assessor, the ISGS 1938 aerials, the USGS aerials and `exhibits.baseballhalloffame.org` are blocked: see section 5.

### Renders

The commands are in `LEARNINGS.md` §5 and in "Setup and checks" in part 1 of the handoff. In short:

```sh
scripts/snapshot.sh /path/to/snap 5210                 # a frozen build; hot reload breaks renders mid-shot
(cd /path/to/snap && python3 -I -m http.server 5210 --bind 127.0.0.1 &)
export BASE=http://127.0.0.1:5210/app.html G=5

# a raw camera: year[@minute]:name:u,v,h,lookU,lookV,lookH[,vfov], in field feet
W=1100 H=620 node scripts/shot.cjs /path/to/out "1951:aerial:-620,-560,620,170,170,0,38"
# the presets as the view buttons show them
node scripts/views.cjs /path/to/out 1914 plate upper bleachers waveland
node scripts/errors.cjs 1914                           # page errors only
npx tsc --noEmit
```

| Script | Use |
| --- | --- |
| `scripts/snapshot.sh` | A frozen build to render from. Take a new one after each change. |
| `scripts/shot.cjs` | The model from a raw camera, interface hidden. Options for the clock, sky and game time are in its header. |
| `scripts/views.cjs` | The preset views as the buttons give them, with the pre-1923 shift applied. |
| `scripts/match.cjs` | Photo, model and a 50% blend at a photograph's camera. It uses the dev server on port 5173, not `BASE`. |
| `research/tools/resect.py` | Fits a camera to a photograph from known points. A fitted camera can sit inside the stands: `LEARNINGS.md` §4, "Fitted cameras". |
| `scripts/sheet.py` | A contact sheet of renders, for before and after. |
| `scripts/errors.cjs` | Page errors for one year. |
| `scripts/ui.cjs` | The whole page with the interface, at any size, with clicks and key presses. For group B. |
| `scripts/walk-check.cjs` | The marquee walk at five stops, phone and desktop, with a screenshot of each. Give it `BASE` and `OUT`. |
| `scripts/showcase-check.cjs` | The eight-stop demo, its archive photos, year jumps and compare. `LAYOUT_ONLY=1` skips the slow draws. |
| `scripts/quality.mts` | The drawing-quality rule on made-up devices: `node --experimental-strip-types scripts/quality.mts`. Run it after any change to `src/scene/quality.ts`. |
| `scripts/simcheck.cjs` | Counts broken street rules (people in the road, cars overlapping). |
| `scripts/motion.mts` | Counts player-motion glitches in every featured game. |

Things that go wrong:

- **Render "before" images from `main` first.** A snapshot does not update when the code does.
- **Renders are always at full quality.** The page lowers its drawing quality on a slow device, but not in an automated browser. To render a lower step, put `?q=1` to `?q=4` in `BASE` before the `#`: `BASE='http://127.0.0.1:5210/app.html?q=2'`. `LEARNINGS.md` §4, "Drawing quality follows the device".
- **Software WebGL is slow.** Each shot takes 1–3 minutes. Run one shot per command, in the background, and never two batches into one folder.
- **A street camera a few feet off the kerb lands inside a building.** Check the first frame before queueing more. Near Clark, see `LEARNINGS.md` §4, "Cameras near Clark".
- **Before 1923 the park sits in a different place.** Use `views.cjs`, or see `LEARNINGS.md` §4, "Frame-by-frame renders before 1923".
- **Mirrored text is the most common bug.** Look at every sign you touch from the front. `LEARNINGS.md` §4.
- **Matching a photo's viewpoint.** Most catalog `.json` rows give the `viewpoint`. Cameras for the app's own photos are in the table in part 1 of the handoff.

---

## 4. The tasks

Sizes are the handoff's: S is hours, M about a day, L several days.

**Suggested order:** A, then B (short, and it checks work that is already live), then G1 as a baseline, then C area by area. Do an F question when a C, D or E row depends on it.

### A. Set up first

| ID | Task | Where it is documented |
| --- | --- | --- |
| A1 | **The photo fetch script** (the handoff's T1): `research/tools/fetch_photos.py`. It reads every `research/catalog/*.json` and `research/matches/*.json` and downloads each missing `file` from its `sourceUrl`. Many `sourceUrl`s are pages, not image files. Report what could not be fetched. **Status, 22 Dec 2026: written, partly proven.** `python3 -I research/tools/fetch_photos.py --dry-run` lists what is present and missing with no network request; `--resolve` asks the sources without downloading; with neither it downloads. It never overwrites a file. Proven against the live services: a Commons original (SHA-1 checked), Library of Congress items, Flickr photos through a saved Openverse answer. Not proven: Commons scaled copies, the script's own Openverse search, a full rebuild. It cannot rebuild the folder from this environment today: 481 Flickr files need Openverse searches and an anonymous client gets 10 a day; the Commons API answered 429 all day on 22 Dec 2026, but since `thumb.wikimedia.org` was allowed that day the script fetches a Commons file's scaled copy by name when the API will not answer (proven on one catalogued file; originals from `upload.wikimedia.org` are still refused); 794 of the 1,560 files on disk are in no JSON catalog (their sources are in the `.md` catalogs). So keep a copy of `research/img` somewhere durable. The user allowed the repository's public address in the User-Agent for Wikimedia requests on 22 Dec 2026; it turned out not to be needed for the scaled copies and made no difference to the API's 429, so the script still sends only a plain client name. | Handoff, part 1, "Tooling items", T1. |
| A2 | **Baseline renders.** The preset views through `views.cjs` in one year of each build of the park (1914; 1915–22; 1923–26; 1927–36; 1937 on) and in 1951, 1970, 1988, 2007, 2016 and 2025. Keep them: every later row is compared against these. | Handoff, part 2, "What changed since the audit" (which presets were broken, and why `views.cjs` exists). |
| A3 | **Fill in the licence fields** marked "see file page", "verify" or "as posted" in the catalog `.json` files, from each file's source page. Nothing with an unconfirmed licence may go in the app's gallery. | `README.md`, "Photo survey"; `catalog/interior.md`, Open questions 14; `LEARNINGS.md` §5, last bullet. |

### B. Check the viewer on a real screen

The viewer's moves and layout were changed on 21 Dec 2026 (commits 24e69ea and 41e2561). They were checked only under software WebGL, where one frame takes seconds. Layout, the order of events and draw-call counts were confirmed. How it looks and feels in motion was not. These rows need a real GPU, or a recording from one. No photographs are involved.

What was built, and the traps: `LEARNINGS.md` §4, "The shadow map is not redrawn every frame" and "Viewer UI (21 Dec 2026)". The controls are listed in the app under `?`.

Two things came after those commits:

- **The walk and the demo.** A link with no `#` now opens on the walk from the marquee to a seat, and `#demo` runs eight stops. To reach the plain viewer for B1 to B9, open a link with a year, such as `#y=2025`. `LEARNINGS.md` §7.
- **Drawing quality follows the frame rate** (22 Dec 2026). Add `?fps` before the `#` (`…/wrigley/?fps#y=2025`), or press Shift+F, for a readout of frame time, frames drawn a second, script time, draw calls, triangles, canvas size and the quality step. Tap the readout to hold a step. `LEARNINGS.md` §4, "Drawing quality follows the device".

| ID | Check | What right looks like |
| --- | --- | --- |
| B1 | **Flights between viewpoints**, in 2025 and in 1914 (the pre-1923 shift): overview to each street view, and street to street (Waveland Ave to Clark & Addison). | The camera turns the short way round with no roll, and rises over the park on a long move. It never passes through the grandstand or a building, and it ends exactly on the preset. |
| B2 | **Shadows while the camera moves.** Orbit, walk, drag the time of day, change the year, drag the compare divider. | No shadow stays behind when its object moves, and none flickers. A shadow that lags means something moves without setting `shadowDirty`. |
| B3 | **Year changes.** Step with ← →, drag the timeline, pick a year not yet built. | A crossfade, never a flash or a frozen page. An unbuilt year dims the picture and shows "Building 1938" first. A drag builds only where it stops. |
| B4 | **Compare.** Turn it on from 2025, swap sides, step each side, turn it off. | One crossfade per action. The labels on the divider match the two halves. |
| B5 | **Panel and zoom.** Open and close History; wheel zoom while standing; pinch on a phone. | The park slides over with the panel and stays centred in the free space. Zoom eases on the wheel and follows a pinch directly. |
| B6 | **Layout at every width**: 1920, 1440, 1280, 1024 and 900 wide; a phone upright and on its side. In each: panel open and closed, compare on and off, a game playing. | The game caption never touches the top buttons, the compare bar or the header. Era names show on the timeline only where they fit. The viewpoint strip scrolls and fades at its cut edge. |
| B7 | **Phone touch.** Drag the timeline, swipe the viewpoint strip, open the History sheet, tap to stand, use the walking pad. | The first-visit hint goes when the sheet opens. Nothing sits on top of anything else. |
| B8 | **Reduced motion** (the system setting). | Flights, fades and slides are immediate. Nothing is left half-way. |
| B9 | **Other browsers**: Safari and Firefox, desktop and phone. "Copy link" in each, and opening a copied link such as `#y=1938&c=2025&v=marquee`. | The link opens the same year, view and compare year. Where copying is refused, the link shows in a box to copy by hand. |
| B10 | **Frame rate**, read from the `?fps` readout, on a mid-range laptop and a phone. In 2025 with the game playing: at rest on the overview, orbiting, during a flight, with compare on, through the whole walk (`?fps` with no `#`) and through `#demo`. Then the same with the step held at Full (tap the readout) and at Low. | Report for each: device and browser, frame time (middle, 3 in 4, worst), frames a second, script time, draw calls, triangles, canvas size and the step. Nothing was measured on real hardware. Full against Low tells whether pixels or triangles are the limit on that device. |
| B11 | **The quality rule on a real device.** Open with `?fps` and leave it on automatic. Rest for 10 s, orbit for 20 s, rest again, change the year, turn compare on. On a phone, repeat with low-power mode on. | The step settles within about 10 s and then changes rarely. A change of step shows no flash, no blank frame and no jump in the shadows or the crowd. After a rest of a few seconds the picture may sharpen, and it goes back as the view moves, without a stutter. In low-power mode (30 frames a second) the step may dip for about 7 s after loading and then return. A step that keeps flipping, or frames that stay late at Lowest, is a finding: note the readout. |
| B12 | **The walk and the demo in motion**, on a phone and a laptop: the walk from Clark & Addison to the seat, with pause, skip and explore; all eight demo stops; the twilight stop. `scripts/walk-check.cjs` and `scripts/showcase-check.cjs` cover the order of events only. | The camera moves evenly, with no hitch at the stair or where the demo joins two chapters at 177 ft. `LEARNINGS.md` §7 lists what each part should show, and says twice that frame pacing and heat on a real phone are unknown. |

### C. Details the photographs already show

These are the rows of the handoff's batch 3 that were left for later, plus item 5. The evidence photo is already named. Read the row, then the status notes that follow batch 3A–3C and batch 3D–3G, which correct several rows.

| ID | Task | Evidence named in the handoff | Size |
| --- | --- | --- | --- |
| 3A.5 | Bullpens 2017–25: grass berm, dark green ribbed canopy, glazed box in the left-centre well. The right-field pen is unknown (Q.10). | `int/2017_lf-board-well-bullpen_20170915-39.jpg` | M |
| 3B.2 | Scoreboard top edge 1988–2014: about 10 floods and a horn cluster at each corner. The model has 8 and no horns. | `sb/1997_front_cubswin.jpg` | S |
| 3B.5 | Centre-field corner 2006–14: glazed booth with a Cubs roundel, glass lift tower. | `sb/2012_gate_crop.jpg` | S |
| 3B.6 | Centre-field corner 2015 on: four white flagpoles, blue blade signs, a glass-railed club level. The model has green rails. | `sb/2018_back_gate_axial_day.jpg` | S |
| 3B.8 (rest) | Waveland 2016: the second, glazed fascia level near the left-field board. The condenser units are dropped: the 2018 photograph shows none. | `sw/2016_waveland_wall_lf_videoboard_IMG2281.jpg` | S |
| 3B.10 | The Left Field Gate's grandstand end, 2015 on: an open steel frame where the model has a solid block. | `sw/2018_waveland_left_field_gate_1da8ec74.jpg`, `sw/2018_waveland_east_from_lf_gate_c663d0f7.jpg` | M |
| 3C.1 (rest) | Upper-deck rear wall in 1951: open arches where the ramps land. The rest of the row is done. | `FO/1951_marquee_corner_booths_crop_grogan.jpg` | S |
| 3C.2 | Players' lot 1937–59: a strip for about 25 cars inside a low white kerb wall with a rounded south end. | `FO/1951_west_side_crop_grogan.jpg`, the 1958 aerial | S |
| 3C.4 | Roof-edge flagpoles on the street side, all eras: about 10 ft, one per bay (1951, 1958); about 18 ft from 2016, red and white flags in 2019, blue swallow-tails in 2024–25. | `FO/1951_*`, `FN/2019_marquee-corner-from-clark_47996783347.jpg`, `FN/2022_aerial-crop-addison.jpg`, `ph/west-facade-gallagher-way-2024.jpg` | M |
| 3C.5 | Street furniture 2006–14: the Gate F pylon; silver pennant poles at 45° from the mezzanine columns. | `FO/2006_marquee_gateF_pylon_169879460.jpg`, `FO/2009_addison_chainlink_flags_wisley.jpg` | S |
| 3C.7 | Friendly Confines Cafe (seen 2003–10): one storey, cream, five segmental arches, a roof terrace by 2010. Its end year is unknown. | `FO/2003_gateD_rf_corner_2519935821.jpg`, `FO/2010_gateD_rollgrilles_cafe_4436545753.jpg` | M |
| 3C.9 (rest) | Marquee 2016–25: the four poles with gold balls. Where they stand is not settled; settle it from the photographs first. | `FN/2025_marquee-corner-front_nov25.jpg`, `EX/2017_marquee_grandstand_IMG_2339.jpg`, `ph/marquee-cubs-win-2024.jpg` | S |
| 3C.10 | Sportsbook and Right Field Gate: a bare frame in June 2022, then green steel and grey glass with a curved corner; the gate pavilion north of it. Copy sign wording only as photographed. | `FN/2025_addison-sheffield-corner-sportsbook_4921.jpg`, `FN/2025_sportsbook-rightfield-gate_4923.jpg`, `FN/2025_sportsbook-sign_4929.jpg` | M |
| 3D.2 (rest) | 1923–26 cladding: the stucco ground storey. The picket gate and lattice band are done. | `EA/1923_sheffield-ticket-booths-bomb_wpbomb.png` | S |
| 3F.4 | The Sports World corner before about 1978: a 2-storey brick store with a stepped corner gable, glazed upper bay and awnings. | `fl/33922350116.jpg` (1935), the 1951 aerial | M |
| 3F.6 | Ticket building on Clark, 2010–18: 2-storey dark red brick, stepped parapet, glass-block ground floor. | `cl/4515284823.jpg`, `cl/42488204465.jpg` | M |
| 3F.7 | Row south of Sports World, 2010: Bar Louie and Goose Island, held to their closures. | `fl/4515947878.jpg` | M |
| 3F.8 | West side of Clark, to 2016: "Vines on Clark" (fascia left plain: the name is only partly legible) and the dark brick building with the red band and fenced patio. | `ga/4515957620.jpg`, `fl/4515963344.jpg` | M |
| Item 5 | Video-board backs, 2015 on: lighter warm grey, 6 panel rows on the left-field board, a darker bottom band, a separate roof slab, the speaker stack as four rounded modules. **The user has not said whether to keep or drop this.** | Handoff, part 2, "Item 5" (problem, evidence, code, change and the acceptance cameras). `ph/aerial-from-center-field-2022.jpg` | S |

### D. Larger builds

The handoff's batch 4. L.4 (coal yard) and L.9 (Hotel Zachary) are done and not listed.

| ID | Task | Where it is documented | Size |
| --- | --- | --- | --- |
| L.1 | **Waveland and Sheffield fronts.** About 40 buildings are still flat boxes with generic windows. The photographs show bay windows, front gables, pediments, cornices and front steps. One building at a time, each from its own photographs. W5, S4, S7 and W1 are done (3E.1–3E.4). | Batch 4, L.1. Evidence per building: `catalog/outfield.md`. Findings so far: `LEARNINGS.md` §3, "Waveland and Sheffield". | L |
| L.2 | **Rooftop stands by year.** Two-level stands 2008–25; glass boxes on 3617–21 from 2006; a box on W8 in 2017. The model has one tier only. Row counts are not known (Q.5): count them from the photographs first. | Batch 4, L.2. `ov/4515300643.jpg`; the `ov_` series; `m/south_drone_1280.jpg`. | L |
| L.3 (rest) | **Grandstand roof, 2016 on:** the cream elevator tower (about 12×12 ft, rising about 20 ft), the cream club boxes, the green stair tower. The dormers are done. Read the 2022 crops again first (Q.4). | Batch 4, L.3; batch 2 status, "L.3, dormer part". `FN/2022_aerial-crop-west-roof.jpg`, `FN/2022_aerial-crop-addison.jpg`, `FN/2024_west-grilles-stairtower_8503.jpg`. | L |
| L.5 | **Pitched roofs in the neighbourhood.** The 1951 aerial shows many gabled frame houses where the model has flat boxes. | Batch 4, L.5. The 1951 aerial in `research/img/neighborhood/`; `research/sanborn.md` for building types; `LEARNINGS.md` §4, "Hip roofs". | L |
| L.6 | **Front entrance, 1961 to the late 1970s.** The written record says dark blue but not which parts. Needs a photograph first (Q.1). | Batch 4, L.6. `catalog/facade-old.md`, Open questions. | M |
| L.7 | **Dating every building; drawing demolished ones** from their photographs: Bar Louie, Goose Island, Vines, the old Starbucks, the Captain Morgan Club, the Clark row torn down in 2016. The dating half needs hosts that are blocked (section 5). The drawing half overlaps 3F.7 and 3F.8. | Batch 4, L.7. `ga/3163896166.jpg`, `fl/23967798635.jpg`; `catalog/clark.md`, `catalog/bars.md`. | L |
| L.8 | **Gallagher office, 2017 on:** shop podium with a terrace, three glass floors, a set-back fifth floor, a dark penthouse band, grooved terracotta street faces over two floors of red brick. Build it as volumes clipped from the footprint, as the hotel was. | Batch 4, L.8 (colours and photo names). How the hotel was done: `LEARNINGS.md` §4, "An outline is not a massing". | L |
| L.10 | **The Caray statue:** still a simple form. Sculpt it from the photographs used before. | Batch 4, L.10. `catalog/bars.md`; the `caray` sources in `src/data/features.ts`. | M |
| L.11 | **Bars with dates but no photograph viewed:** Bernie's, Casey Moran's, Merkle's, Wrigleyville Dogs, Old Crow, Deuces. 45 Commons candidates are listed with metadata only. Fetch, read, then draw like the others. | Batch 4, L.11. `catalog/bars.json`; `catalog/bars.md`, "What is still UNKNOWN". | M each |
| L.12 | **Cubs uniforms:** the road set of 1914–17, and the open questions at the end of each part of the uniform notes. Needs the Hall of Fame site (section 5). | Batch 4, L.12. `catalog/uniforms.md`, the three "Open questions for the Hall of Fame" sections. | M |

### E. Whole-scene realism

What is left of the handoff's batch 5. Read the row, then the status notes under the batch 5 table: they say exactly what was and was not done.

| ID | Task | Where it is documented | Size |
| --- | --- | --- | --- |
| S1 (rest) | **Skyline.** Fit the towers against `ph/scoreboard-2003.jpg` and `ph/junipers-2005.jpg`, which were not used. Real footprints for the towers at 3550 and 3600 N Lake Shore Drive. Name the mid-rises the c.1954 postcard shows behind right-centre. | Batch 5 status, "S1"; `catalog/towers.md`, "Open"; `LEARNINGS.md` §3, "Lakefront skyline", and §4, "Towers". | M |
| S2 (rest) | **2020's cardboard cut-outs.** The stands are drawn empty. Draw the cut-outs only if a photograph shows where they sat. | Batch 5 status, "S2". | S |
| S4 (rest) | **Night:** the city's glow in the sky. Compare at the 2004 rooftop photograph's camera. | Batch 5, S4, and its status. Camera `2004@1290:x:150,478,64,120,130,0,55`. `LEARNINGS.md` §4, "Night". | S |
| S5 (rest) | **Rain:** falling rain and wet surfaces, for games Retrosheet records as rain. Wind is not used. | Batch 5 status, 19 Dec, "S5" and "Not done". Each game's `precip` (drizzle, rain, showers, snow) is in the schedule files, put there by `scripts/build-weather.mjs`. | M |
| S10 (rest) | **Vehicles:** car shapes by era (1930s, 1950s, 1970s, 1990s, 2010s), taxis, police cars. Cars turning into the lots and garages. | Batch 5, S10; the status notes for S10 and "a moving scene". `LEARNINGS.md` §3, "People and parking" and "Moving streets"; §4, "The car model's front is its `-x` end". Run `simcheck.cjs` after. | M |
| S11 (rest) | **People:** ballhawks on Waveland (needs a dated photograph), vendors, police, and the crowd on Gallagher Way. | Batch 5, S11, and its status. `catalog/gallagher.md`, `catalog/streetwalls.md`. | M |
| S12 | **Season (partly done).** The late-September ivy is in (22 Dec 2026; LEARNINGS §3). Still open: bare vines and bare trees for an April game, needed only if one is featured. April games have bare trees and brown ivy; the ivy reddens in late September. Tie it to the featured game's date. It matters most for 1938's late-September game. | Batch 5, S12; "Peak season by default" in the status. `int/2005_bare-vines-door_apr05.jpg`. | M |
| C1 | **Main concourse, 2017 to 2023.** Mostly done 22 Dec 2026. Commons' category "Wrigley Field grandstand concourses" turned out to hold photographs of 29 October 2016 (old look still in place) and of 4 July 2024, 28 September 2024 and 4 January 2025 (rebuilt: pavers, numbered columns, tiled stands on the field side, the Cubs Store); the walk of 2024-2025 is drawn from them (`src/scene/concourse2024.ts`) and 2016-2023 holds the 2016 look as an assumption. Still wanted: (1) one dated photograph of the main (street-level) concourse from 2018 to 2023, to date the change; (2) photographs of the stretches no picture shows: between columns 8-14, 23-29, 33-36, 39-44 and 49-52; (3) a frame that reads the name of the green stand by column 45, the word after "ADDISON STREE…" by columns 46-47, the first word of the Cocktails band, and the hanging board by column 37 ("200 300L 400L SECTIONS …"); (4) a sharper 2016 view that reads the green aisle boards, and any photograph of the concourse before 1990. Thirteen other files from the same categories (1996, 2009, 2011, 2015, 2016) were downloaded but not read or filed: see the catalogue's Gaps. | LEARNINGS §7, "The main concourse, 2024-2025", "…2016-2023" and "…1990-2015"; `research/catalog/concourse.md` (section 1c lists what could not be read); `features.ts` `concourse`. | M |
| C2 (rest) | **Concourse section.** Done 22 Dec 2026: the walk is 31 ft wide in every year, measured from five photographs of 2024-25 solved together and three read more roughly. Still open: (1) the wider stretch by Third Base Classics (columns 14-16: stand 8 ft behind the columns, another row of columns 28 ft off on the street side); (2) the marquee gates, about 80 ft from the columns in the model and 35-40 ft in IMG 8627; (3) a measured check of the width before 2006, which needs a photograph. Keep the stairs, gates and the 2025 walk working. | `research/catalog/concourse.md`, section 1d; LEARNINGS §7, "The main concourse, 2024-2025". | M |
| S15 | **Banners and street dressing, 2016 on:** blue banners on lamp poles, game-day tents and planters along Clark. Banner text only where it can be read. | Batch 5, S15. `ph/west-facade-gallagher-way-2024.jpg`. The lamp posts are done, some with banners (batch 2 status, "2E.10"): render first to see what is already there. | S |
| S8 (rest) | **Visiting uniforms:** the 1932–33 Phillies have no source and wear plain grey. Logos with no free file are left off. Piping and sleeve bands are not drawn. | Batch 5 status, 20 Dec, "S8". `catalog/visitors-A.md` to `visitors-D.md`; `catalog/visitors-C.md`, "Unknown or weak, in one list". `src/data/visitors.ts`. | M |

### F. Photo research: questions that need a photograph found or read again

Each of these is settled by finding a dated photograph, or by reading one already on disk more closely. Write what you find in the catalog for that subject, in the format of `catalog/BRIEF.md`. Then change the model only as far as the photograph goes.

**From the handoff's batch 6.** Its table names the most likely source for each.

| ID | Question |
| --- | --- |
| Q.1 | The corner and entrance 1960–86: which parts were dark blue; whether the marquee was red from 1960 or 1965; when the ticket recesses date from. (Feeds L.6.) |
| Q.2 | Years for: doors red to green (1981–88), numerals white to yellow (1981–95), the first side-wall pads (1970–96), the basket rail's colour before 2005, the box rail's colour. |
| Q.3 | First year of the upper-deck ribbon (2006–11) and of the auxiliary scoreboards. |
| Q.4 | The grandstand roof after 2016. (Feeds L.3.) |
| Q.5 | Row counts and first years of the two-level rooftop stands; the depth of W5's bays. (Feeds L.2.) |
| Q.6 | When the S5 turret and the S7 gable came off. |
| Q.7 | Whether 3627–3633 Sheffield stood through 2025. The model removes them after 2024. |
| Q.8 | The Kenmore roof 2009–25: any wording after Budweiser. Horseshoe Casino (2009–12) rests on text only. |
| Q.9 | How far left of centre the batter's-eye box sits. |
| Q.10 | The right-field bullpen and doors from 2017; the right-field corner 2015–22; the left-field corner 1988–2014. (Feeds 3A.5.) |
| Q.11 | Dugout home-end distances and the camera well's size. |
| Q.12 | The scoreboard's back before 2003; its 1923–36 face; the Doublemint figures; the temporary bleachers' size. |
| Q.13 | The storage warehouse's footprint, years and full sign. |
| Q.16 | Years of the Vines and Old Style buildings; lot frontages of the row south of Sports World. (Feeds 3F.7 and 3F.8.) |
| Q.17 | Lamp and signal types 1960–99; when Clark's track strip and brick were paved over. |
| Q.18 | The street facade 1924–38; when the exterior was painted bright green (also row 3D.5, which is a note only). |
| Q.19 | Gate numbers, and Gate K's position on the facade. |
| Q.22 | Bay counts of the grandstand facade; the building at the north end of the west wall. |
| Q.23 | The old Starbucks at 1023 W Addison: which footprint. |

**Signs left plain until a photograph is read.** The list is at the end of the handoff's batch 0 status, "Also blocked on wording": the 1914 roof pennants and the 1915 scoreboard advertisement; the 1919–22 Wilson sign; gate letters J and K and GATE 1/2 for 2016–21; the 2014 fascia banner, door advertisements and the 2024 brick-wall sponsor marks; the 1951 roof boards on the Kenmore house; the 3631 billboard faces 1915–53 and 2011–24; the Kenmore roof 2009–25.

**The biggest gaps in the photo record** (`LEARNINGS.md` §6; `README.md`, "Known gaps"):

- No street-level photograph of the exterior for 1924–38, and only one for 1960–96 (Clark and Addison, 1987).
- No photograph of the back of the scoreboard before 2003.
- No colour photograph of the interior for 1937–53 or 1955–69.
- The centre-field scoreboard's face 1923–36; the ivy 1938–53; the foul-pole screen 1979–98.

**Every other open question** is in the last section of its subject's notes. Go through them subject by subject:

| File | Section |
| --- | --- |
| `catalog/interior.md` | Open questions |
| `catalog/park25.md` | Unknown |
| `catalog/scoreboard.md` | Open questions; §2.2 and §5.1 (nothing seen before 2003) |
| `catalog/streetwalls.md` | Open questions |
| `catalog/facade-old.md` | §9 Open questions |
| `catalog/facade-new.md` | §13 Open questions |
| `catalog/early.md` | §6 Open questions |
| `catalog/outfield.md`, `clark.md`, `gallagher.md` | Unknown |
| `catalog/bars.md` | What is still UNKNOWN |
| `catalog/towers.md` | Open |
| `catalog/uniforms.md` | Open questions (three sections) |
| `catalog/visitors-C.md` | Unknown or weak, in one list |
| `research/era-1914-1922.md`, `era-1923-1936.md`, `era-1937-1987.md`, `era-1988-2025.md`, `exterior.md` | Open questions and conflicts |
| `research/neighborhood.md` | §10 Still unknown |
| `research/sanborn.md` | §7 What the maps settle, and what stays unknown |

### G. Checks to run after any batch

| ID | Check | Where it is documented |
| --- | --- | --- |
| G1 | **Photo match.** Render the model at the camera of each of the app's photographs and put the two side by side. Fourteen were done for the handoff; do all 36, and keep the sheet as the baseline. | Handoff, part 1, the camera table; `scripts/match.cjs`; the `viewpoint` and `lookingAt` fields in `public/data/photos.json`. |
| G2 | **Mirrored text.** Every sign you touched, from the front, in each year it shows. | `LEARNINGS.md` §4, "Mirrored text is the most common bug", "Canvas text", "Canvas textures on ribbons run upside down". |
| G3 | **Floating and buried objects.** Every preset, in each build of the park, through `views.cjs`. | `LEARNINGS.md` §4, "Camera presets", "Bleacher stations run obliquely to the street". Handoff, part 2, item 1. |
| G4 | **Night.** Any object that should glow or be lit, at 9:30 pm in a year from 1988. | `LEARNINGS.md` §4, "Night". |
| G5 | **The usual three:** `npx tsc --noEmit`; `scripts/errors.cjs` for each year touched; and after any change to streets or players, `scripts/simcheck.cjs` and `scripts/motion.mts`. | Handoff, "Finishing". `LEARNINGS.md` §3, "Moving streets" and "The game, play by play". |

---

## 5. Ask the user before these

- **Blocked hosts.** The Cook County Assessor, the ISGS 1938 aerials, the USGS aerials and `exhibits.baseballhalloffame.org` have to be allowed in the environment's network settings. L.7 (dating) and L.12 wait on them. Handoff, batch 6, first paragraph.
- **Item 5** (video-board backs): keep or drop.
- **Sound (S13).** Not a picture task, and it needs licensed recordings or synthesis. Do not start it without a yes.
- **World Series temporary bleachers (3D.8).** Left out on purpose: they stood only in October, and every featured game is a regular-season game.
- **Upper deck view before 1927,** the tall Waveland screen's start year, and the other decisions listed in the handoff under "Questions for the user".
- **Pushing to `main`.** Approval is per batch.

---

## 6. Finishing, and what to hand back

The steps are in the handoff under "Finishing (every batch)". In short:

1. Run the checks in G5, and check every change in a render against its photograph.
2. Write what each photograph showed in its `catalog/<subject>.md`, and anything the next person needs in `LEARNINGS.md`.
3. `npm run deploy`, then commit `src/`, `research/`, `index.html` and `assets/` on your branch, one commit per item or area.
4. Mark the row done in this file and in `HANDOFF-realism.md`, with its commit. Where a photograph disagreed with the row, say how.
5. Ask the user before pushing to `main`.

**Hand back, for each batch:**

- a before-and-after sheet, with the photograph beside each pair;
- which dates were seen in a photograph and which are held as assumptions;
- anything you could not check, and why (a blocked host, an unreadable sign, no photograph found);
- for group B, the device and browser each check was run on.
