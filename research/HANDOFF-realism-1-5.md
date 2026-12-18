# Handoff: realism fixes 1–5

Written 18 Dec 2026 for whoever picks this up next. These are the first five items from the realism audit, which rendered the nine preset views in 11 years (1914–2025) and compared them with the dated photographs in `research/`. All five are small, self-contained jobs on the existing model.

Before starting, read `CLAUDE.md` and `research/LEARNINGS.md`. The rules that matter most here:
- Every visible change is dated from a photograph or document. Name it in a code comment and update the object's `note` and `source` in `src/data/features.ts`.
- Where no photo settles a year, hold the last state seen and say in the comment that it is an assumption.
- Check every change in a render from a frozen build, never by reading the code.
- Edit `app.html` and `src/` only. `npm run deploy` writes `index.html` and `assets/`.
- Work on the branch `claude/vibrant-darwin-mx3ycz`. Push to `main` only when the user says yes.

## What changed since the audit

Before writing this plan I re-checked each finding. Two of the audit's claims were wrong.

**Item 1 (camera presets).** The audit sweep placed the camera with raw coordinates (`shot.cjs`). The view buttons go through `engine.setView`, which already moves several views for years before 1923. Rendered through the real buttons (`scripts/views.cjs`, added with this plan):

| View | Year(s) | What you see | Status |
| --- | --- | --- | --- |
| Home plate | 1914 | Behind the catcher, clear view | Fine. The audit was wrong. |
| Upper deck | 1914–1922 | Under the single-deck roof, with a dark column filling the middle of the frame | Broken |
| Upper deck | 1923–1926 | Standing on top of the grandstand roof: black roof fills the lower two-thirds | Broken. The upper deck was built in 1927 (third-base side) and 1928. |
| Bleachers | 1914 | Floating 22 ft over the outfield grass, no stand underneath | Broken |
| Bleachers | 1923–1936 | Hovering above the outfield bleacher crowd | Check it. It may be acceptable. |
| Rooftop | every year | The cone of the 3701 N Kenmore turret sits in the lower middle of the frame | Broken. Item 3 is the cause. |

**Item 5 (video-board backs).** The audit said the 2022 aerial shows the backs clad in black. It does not. In `public/photos/aerial-from-center-field-2022.jpg` both backs are light grey panels with dark seams, which the model already draws. Only small differences remain (see item 5), so item 5 can be dropped or kept as a quick touch-up.

**Item 2 (street paint).** The "parking-space lines" the audit saw in 1937 and 1950 are crosswalk bars meeting at the Clark and Addison corner. The model draws no parking stalls before 1960, and the 1951 aerial shows none: cars stand in loose rows on cinder lots. The real problems are on the centre lines and residential corners (see item 2).

## Suggested order

1. **Item 3, the Kenmore turret.** The Rooftop camera in item 1 depends on its shape. About half a day.
2. **Item 1, camera presets.** About half a day, including the render sweep.
3. **Item 4, the 1937–2005 bleacher back.** The largest of the five, about a day.
4. **Item 2, street paint.** About half a day. Most of the time goes on reading photos.
5. **Item 5, video-board backs.** One or two hours, or drop it.

Commit each item on its own, so any one can be reverted.

## Setup and checks (all items)

```sh
# a frozen build: renders break if Vite hot-reloads mid-shot
scripts/snapshot.sh /tmp/snap 5210
(cd /tmp/snap && python3 -I -m http.server 5210 --bind 127.0.0.1 &)
export BASE=http://127.0.0.1:5210/app.html G=5

# raw cameras: year[@minute]:name:u,v,h,lookU,lookV,lookH[,vfov]   (field feet, plate at origin, +u along RF line, +v along LF line)
W=1100 H=620 node scripts/shot.cjs /tmp/out "1951:aerial:-620,-560,620,170,170,0,38"
# the presets as the buttons show them (applies the pre-1923 shift and any era overrides)
node scripts/views.cjs /tmp/out 1914 plate upper bleachers waveland
# page errors only
node scripts/errors.cjs 1914
npx tsc --noEmit
```

- **Before you change anything,** render every acceptance camera below from a snapshot of the current `main`. That gives you "before" images to compare against.
- **After each change,** take a new snapshot. The old one does not update.
- **Run errors.cjs for the years the change touches:**
  - item 1: 1914, 1923, 1927 and 2025;
  - item 2: 1935, 1951, 1971 and 1990;
  - item 3: 1951, 2007 and 2013;
  - item 4: 1937, 1977 and 2005;
  - item 5: 2015 and 2025.
- **Compare against the photos side by side, not from memory.** Photos are references only and are never overlaid on the model. Downloaded images go in `research/img/` (gitignored).

---

## Item 1: camera presets that work in every era

### Problem
See the table above. Also, when a user is on a view and moves the year slider, the camera stays put (`main.ts:341`, `goView` is only called on click). Example: someone on Upper deck in 1930 who slides to 1925 ends up standing on the roof.

### Code
- `src/scene/park.ts:1334` `VIEWS`: `{ label, pos, look, orbit?, street?, from? }`.
- `src/scene/engine.ts:181` `setView`. It rejects a view if `viewYear < v.from`. Before 1923 it moves field-relative views into the early diamond frame (`EARLY_FRAME`). It also hard-codes three early overrides: `upper` → `[-88,-88,44]`, `bleachers` → `[150,300,22]`, and `marquee` before 1923.
- `src/main.ts:337-341`: builds the buttons with `data-from`. `renderViews()` hides them by year. `goView()` handles clicks.
- **Early stands, for picking camera spots** (early-frame grid coordinates):
  - 1914 "jury box" bleachers against the Sheffield wall: `parkEarly.ts:226`;
  - 1915 left-field wooden bleachers: `parkEarly.ts:240`;
  - 1923 steel bleachers: `research/catalog/early.md` §3.2 and §4.2;
  - the 1923 single-deck roof posts are 64 ft in front of the rear columns: `park.ts:859`.

### Change
1. **Move the hard-coded overrides out of `setView` into the data.** Give each view an optional list of era overrides:
   ```ts
   eras?: { to: number; pos?: [number, number, number]; look?: [number, number, number]; label?: string }[]
   ```
   The first entry whose `to` is at least the year wins. Keep positions in the frame the view already uses, so pre-1923 field views still go through `EARLY_FRAME`. Add `to?: number` alongside `from` if a view must disappear in a period.
2. **Upper deck.**
   - **Minimum:** `from: 1927`. Check that 1927 actually has deck behind the plate, because only the third-base side existed that year (`park.ts:565-569`). If 1927 is wrong, use 1928.
   - **Option, if the user wants a button in early years:** an era entry labelled "Grandstand" that places the camera in the back row of the single-deck stand, between two roof posts, with a clear line to the plate. For 1914–1922 use the early grandstand; for 1923–1926 use the 1923 stand. `renderViews()` must then also set the label.
3. **Bleachers.** One spot per era, a top-row seat plus about 4 ft of eye height, each taken from the stand geometry:
   - **1914:** the jury-box bleachers in right-centre against Sheffield (`early.md` §1.5, removed before 1915).
   - **1915–1922:** the wooden left-field bleachers.
   - **1923–1936:** the steel bleachers. From August 1925 most of the left-field stand was gone, leaving the "jury box" (`early.md`, "August 1925"). Pick a spot that exists in every year of the era, or split the era.
   - **1937 onward:** keep `[150,352,30]`, but check 2006 and 2015, because the stands moved outward both times.
4. **Rooftop.** Do item 3 first, then render the view in 1914, 1937, 1990, 2007 and 2025.
   - If the turret is still in frame, move the station. Stand on a real rooftop: one of the roofs in `STAND_FROM` (`context.ts:116`), at the roof height plus about 5 ft, or plus the stand rows in years that have stands.
   - Before 1988 the model shows fans on flat roofs without stands (`context.ts:819`). That makes "Rooftop" truthful in early years too.
5. **Year changes.** After `setYear` in `main.ts`, if `state.view` is a standing view:
   - re-apply it with `engine.setView(id, true)` when the current year falls under a different era entry;
   - fall back to `aerial` when the view does not exist that year.
   Do not re-apply orbit views or walking mode.

### Dating
Comment each era entry with its source:
- the upper deck 1927/1928: already in `park.ts:565`;
- the 1914 jury box: `early.md` §1.5 and `1914_kwf-pano_crop-rf-bleachers-sheffield.jpg`;
- the 1915 bleachers and the 1925 removal: `early.md`.

These are camera positions, not model content, so `features.ts` needs no change.

### Acceptance
```sh
for y in 1914 1915 1922 1923 1925 1926 1927 1928 1937 1990 2006 2015 2025; do
  node scripts/views.cjs /tmp/out/views $y aerial plate infield upper concourse bleachers marquee wavelandSt sheffieldSt waveland wrigleyville
done
```
- Every visible button shows a clear, plausible view: no roof, column or wall filling the frame, and no camera inside geometry or floating where no stand existed.
- Hidden buttons are hidden in `renderViews()`.
- A click test (DOM `.click()` via `evaluate`; `p.click` hangs under swiftshader) covers two cases:
  - Upper deck in 1930, then slide to 1925: the camera moves or falls back.
  - Bleachers in 1914, then 1916, then 1937: the camera follows each era.

---

## Item 2: street paint by era

### Problem
Before 1971 the model paints a centre line on every main street (Clark without tracks, Addison, Sheffield, Racine) from 1935, drawn as short strips per street piece. It also paints two-bar crosswalks at every corner near the park from 1935, residential corners included. The 1951 aerial shows something different.

### Evidence (all in the repo; the full aerial is high-resolution enough to read paint)
- **`research/img/neighborhood/loc_1951_aerial_grogan_full.jpg`** (3369×2205, Grogan Photo Co., 1951, Library of Congress):
  - **Addison:** one continuous solid white centre line along the whole frontage. Crop: x 1900–3369, y 1350–1950. It is also visible west of the marquee (x 700–1950, y 1650–2150).
  - **Clark and Addison:** two parallel white crosswalk bars across Addison at Clark. Same crop.
  - **Clark:** streetcar tracks and no centre line, which matches the model.
  - **Sheffield along the bleachers:** dark asphalt, parked cars, and no visible centre line (x 2350–3300, y 550–1250). Addison's line shows at a smaller scale, so a line here would show too.
  - **Waveland, including the Kenmore corner:** no centre line and no crosswalk bars visible (x 750–1700, y 550–1000).
  - **Lots west of Clark, south of Addison and at Sheffield and Addison:** cars in loose rows, no stall lines.
- `research/img/p2/streetwalls/1951_aerial_waveland.jpg` and `1951_aerial_sheffield.jpg`: the same aerial, cropped.
- **Later years.** No photo has been read for paint yet. The places to look:
  - Clark: `research/catalog/clark.md`, which notes a double yellow centre line in 2025 (photo 42675599654).
  - Sheffield and Addison: the street photos in `research/img/p2/streetwalls/` for 2003–2021.
  - `public/photos/left-field-rooftops-1978.jpg`.
  - The 1935 Clark photo 33922350116 (`clark.md` row 1) may show the 1935 state.

### Code
- `src/scene/context.ts:368-389`:
  - centre lines from 1935: white before 1971 as `line(pc, 0, 0.45, white, 0.1, f1)`, double yellow from 1971;
  - parking-lane lines from 1985 and bike lanes from 2012;
  - crosswalks: two bars before 1990 at every node, zebra on main roads from 1990; stop bars from 1960.
- Main roads are set at `context.ts:217`: Clark, Addison, Sheffield and Racine.
- None of the years 1935, 1960, 1971, 1985, 1990 or 2012 has a cited source.
- Parking stalls: `LOTS` (`context.ts:107`, all from 1963 on), `context.ts:507` and `context.ts:1046` (from 1960). These already match 1951. Leave them.

### Change
1. **Centre lines:**
   - **Addison, before 1971:** one continuous solid white line. Draw it from 0 to 1 on each piece, or stop it a fixed number of feet short of each crossing, rather than at 10–90 % of each piece. That 10–90 % rule is what makes the dashes.
   - **Sheffield and Racine:** no centre line in 1951. Hold "no line" back to 1935 as an assumption. Start the line in the first year a dated photo shows one.
   - **Year boundaries:** keep 1935 for Addison and 1971 for the change to double yellow, each labelled an assumption, unless a photo moves them.
2. **Crosswalks before 1990:** two bars only where two main roads cross (Clark and Addison, Sheffield and Addison). No paint at residential corners such as Waveland and Kenmore.
   - The zebra start in 1990 and the 1960 stop bars need a photo each. If none is found, keep them and mark them as assumptions in the comment.
3. **Lane lines and bike lanes (1985, 2012):** check them against one photo each from the 2000s and the 2010s. Change only what a photo contradicts.
4. **features.ts `streets`:** add the 1951 aerial to `source`. Add a sentence to `note` on what paint is shown by era and which dates are assumptions.

### Acceptance
```sh
W=1100 H=620 node scripts/shot.cjs /tmp/out/paint \
  "1951:aerial:-620,-560,620,170,170,0,38" \
  "1951:addison:-330,-330,140,-120,-280,0,40" \
  "1951:sheffield:520,60,90,380,330,0,45" \
  "1951:wavKenmore:-40,470,60,120,390,0,45" \
  "1937:marquee:-262,-262,6,-161,-161,27,60" \
  "1937:sheffieldSt:406,40,6,392,330,16,60" \
  "1975:sheffieldSt:406,40,6,392,330,16,60" \
  "1995:marquee:-262,-262,6,-161,-161,27,60" \
  "2025:marquee:-262,-262,6,-161,-161,27,60"
```
(The middle three cameras are starting points. Adjust them until the crossing fills the frame.)

What to check:
- **The 1951 aerial render beside the photo:**
  - a solid white line on Addison;
  - two bars at Clark and Addison;
  - nothing on Sheffield or Waveland;
  - no bars at Waveland and Kenmore.
- **1975 and 1995:** double yellow, unchanged from now.

---

## Item 3: the 3701 N Kenmore turret

### Problem
From Waveland the turret reads as a free-standing silo. In 2006–08 it is a white cylinder as tall as the house, plain and without windows, with a red cone on top. The photo shows a corner turret engaged with the house, with windows, its cone rising from the eaves. Its cone also blocks the Rooftop view in every year (item 1).

### Evidence
- **`research/img/p2/outfield/ov_169955121.jpg` (Waveland, 2006–08):**
  - The house is white-sided, with a steep front gable and pink-red trim.
  - The turret is at the corner, part of the front wall, with windows.
  - The red cone starts at the eaves and its tip rises above the ridge.
  - The matching camera is `2007:wav:-70,392,5.5,130,470,28,52`; the model render from it is `cmp/2007-wav.png` in the audit scratchpad.
- **`research/img/p2/streetwalls/1951_aerial_waveland.jpg` and the full 1951 aerial (x 750–1700, y 550–1000):**
  - A pointed turret at the corner of a light-toned house.
  - The turret is engaged, and the cone starts at roof level.
  - Note: the house reads light-toned in 1951, but the model makes it brick brown before 2006 with no cited source. Check this, and if it holds, make the house light before 2006 as well, as an assumption back from 1951.
- **`research/LEARNINGS.md`, "3701 N Kenmore":** the Budweiser roof painting (1994–2008, start year assumed), Horseshoe Casino from 2009, and white siding from 2006.

### Code
- `src/scene/context.ts:766-798`:
  - `W2_ID` (the building id), `STOREYS`, `BUILT`;
  - the painted roof slope;
  - the turret: `CylinderGeometry(6.5, 6.5, h + 3.7, 8)`, centred 4.5 ft in from both faces, from the ground to `h + 3`;
  - `ConeGeometry(7.4, 17, 8)` at `h + 3 + 8.5`;
  - colours `twhite`/`tbrick`, `tred` (1994–2008)/`tslate`.
- `context.ts:60` gives the building's style (`flat`, `brown`, `hip: true`).
- Hip roof numbers (`rise = hs*0.62`, eaves `ov = 1.2`) are in `emit()` (LEARNINGS "Hip roofs").

### Change
1. **Engage the turret.** Put its centre on the corner diagonal with at least half the cylinder inside the house, an inset of about 0.6 × radius. Keep the 13 ft diameter.
2. **Give it the house's storeys.** Use a texture with one window per storey on the street faces, matching the house's window rows and sill heights, plus a trim band at each floor and at the eaves.
3. **Start the cone at the eaves line.** Use the house's `h`, not `h + 3`. Size the cone so its tip clears the ridge (`h + rise`) by about what the 2006–08 photo shows; measure it against the storey height in the photo. Use 12–16 sides unless the photo shows an octagon.
4. **Colours.**
   - Cone: red 1994–2008, which is already the rule. Before 1994 and from 2009, slate grey, held as an assumption.
   - Body and house: white from 2006 (photo). Before 2006, follow the 1951 check above.
5. **Re-render the Rooftop view** (item 1, step 4).
6. **features.ts:** under `blockOld`, add the 2006–08 photo and the 1951 aerial to `source`. Note in `note` that the turret is drawn from them.

### Acceptance
```sh
W=1100 H=620 node scripts/shot.cjs /tmp/out/turret \
  "2007:wav:-70,392,5.5,130,470,28,52" "1951:wav:-70,392,5.5,130,470,28,52" "2013:wav:-70,392,5.5,130,470,28,52" \
  "1951:aerial:-620,-560,620,170,170,0,38"
node scripts/views.cjs /tmp/out/turret 1950 waveland
node scripts/views.cjs /tmp/out/turret 2007 waveland
```
- In a side-by-side with `ov_169955121.jpg`, the turret reads as part of the house, with windows and a cone rising from the eaves.
- The cone is red in 2007 and grey in 1951 and 2013.

---

## Item 4: the back of the bleachers on Sheffield and Waveland, 1937–2005

### Problem
Above the street wall the model shows a smooth, solid, sloping sheet (`backSteel`) from the wall top up to the back of the top row, with a 6 ft band of chain-link above. From the street in 1937–2005 it reads as a plain blue-grey slope. The photos show something different:
- the rim of the raked concrete seating, carried on open steel brackets and columns, with the seating underside visible between them;
- a tall chain-link fence on posts along the rim;
- on Waveland, near the scoreboard, a much taller chain-link screen.

### Evidence
- **`research/img/p2/scoreboard/1977_end_sheffield_wall_winflag.jpg` (1977, Sheffield at the scoreboard):**
  - the brick wall;
  - over it the concrete rim of the seating on pale steel brackets;
  - a tall chain-link fence on posts, about 8 ft, climbing with the rake to the scoreboard.
- **`research/img/p2/streetwalls/pre2005_waveland_wall_scoreboard.jpg` (c.2000–2004, Waveland looking east to the board):**
  - the brick wall, about 11.5 ft, with pilasters at about 9 ft centres and a small vent slot high in each bay;
  - on top, a galvanised chain-link fence about 6 ft near the scoreboard;
  - further west, a chain-link screen on steel posts with horizontal rails, about 20 ft above the wall top;
  - the green bleacher steel visible through the mesh.
- **`research/img/p2/scoreboard/2003_back_from_L_train_crop.jpg` (2003, the centre-field corner):**
  - the upper tier carried on an open pale-grey steel frame, about 7 column lines, with Y-shaped knee braces under raking concrete beams;
  - the grey-brown underside of the seating slab;
  - inside, a curved cream ramp wall about 10 ft high;
  - chain-link along the raking rim.
- **`research/img/p2/streetwalls/2003_bleacher_corner_sheffield_from_L_crop.jpg` (2003):** Sheffield, with the brick half and the concrete half and a chain-link screen above.
- **`research/img/p2/streetwalls/2005_bleachers_from_upper_deck_12490960514.jpg` (2005):** a tall dark screen along the back of the right-field bleachers on Sheffield.
- **1951 aerial (`1951_aerial_waveland.jpg`, `1951_aerial_sheffield.jpg`):** the main-tier rows run right up to the wall top. Nothing tall stands above the wall on Waveland, so the tall Waveland screen came later, date unknown.
- **The write-ups of these photos:** `research/catalog/streetwalls.md` §1a, and `research/catalog/scoreboard.md` §4.1 and §6.1.
- **1937–1976:** there is no street-level photo. Hold the 1977 state back to 1937 as an assumption, except the tall Waveland screen, which the 1951 aerial rules out for that year.

### Code
- `src/scene/park.ts:446-455`, the `else` branch for years without the 2006 deck:
  - the wall ribbons (`outerMat` brick and `oldConcM` concrete, split by `isBrick`, to `BRK = 12`);
  - for runs where the seating rises above the wall (`tall`), the solid slope `backSteel` and a 6 ft chain-link band (`T.chainLinkTexture`).
- Materials and helpers in the same block:
  - `backSteel` (`park.ts:384`), `greenRail`, `soffitM`, `steelMat`;
  - the `blUnderFrame` texture used for 2006–14 (`park.ts:443`), a good model for the open-frame look;
  - `ribbon(run, profileFn, uvScale, flip?)`, where profiles are `[D, height]` pairs across the stand.
- **The centre-field tier from behind (1937–2005).** The branch at `park.ts:426` that draws the back of the tier (`seated(s) && seatTop > topH + 1`) runs only inside `if (deckW)`, that is 2006 on. Before 2006, `topH` returns the upper-tier height where the tier is two-tiered, so the corner gable is covered by the same `tall` slope and changes with steps 1–2.
- **features.ts `bleachers`:** the `note` already describes the walls by era.

### Change
1. **Replace the solid `backSteel` slope** with:
   - a concrete rim band, about 1.5 ft deep, along the back edge of the top row (`topH`), following the rake;
   - pale steel brackets or columns every 8–10 ft, from the wall top up under the rim;
   - the dark, open underside of the seating between them (an open ribbon with an alpha frame texture, or the `blUnderFrame` approach).
   From the street you should see through to dark structure, not a sheet.
2. **Chain-link along the rim:** about 8 ft (1977 photo), on posts at about 10 ft centres with a top rail. Reuse `T.chainLinkTexture` and `alphaMat`; replace the current 6 ft band.
3. **The tall Waveland screen:** about 20 ft above the wall top, on steel posts with two or three horizontal rails, along the western part of the Waveland wall (pre-2005 photo).
   - **Years:** from the first photo that shows it to 2005.
   - Look for the start year first: `public/photos/left-field-rooftops-1978.jpg` covers the left-field end, and `research/catalog/outfield.md` may list more.
   - If nothing earlier turns up, start it at the first photo (c.2000), say so in the comment, and note in the summary that it is probably older.
4. **The centre-field corner gable:** it comes from the same `tall` runs, so steps 1–2 reach it. Give it the 7-column pale frame, the knee braces and the curved cream ramp wall from the 2003 L-train photo.
5. **Leave the wall itself alone:** brick and concrete halves, height and colour are already dated.
6. **features.ts `bleachers`:** add the 1977 and 2003 photos to `source`. Add to `note`: what stands above the wall 1937–2005, which parts are seen (1977 and later), and which are held back as an assumption.

### Acceptance
```sh
W=1100 H=620 node scripts/shot.cjs /tmp/out/wall \
  "2003:wavEast:170,374,5.5,330,330,40,50" \
  "1977:sheffNorth:376,170,5.5,340,330,40,50" \
  "2003:fromL:520,120,28,370,370,30,45" \
  "1951:aerial:-620,-560,620,170,170,0,38" \
  "1937:wavelandSt:40,406,6,330,392,16,60" "1990:sheffieldSt:406,40,6,392,330,16,60" "2005:sheffieldSt:406,40,6,392,330,16,60"
node scripts/views.cjs /tmp/out/wall 1990 bleachers   # from inside: the new fence must not block the seats' view
```
(The first three cameras are starting points for matching the three photos. Adjust until the scoreboard sits where it does in each photo.)

What to check:
- **Side by side with the 1977, c.2000 and 2003 photos:** open steel under a concrete rim, chain-link along the rim, and the tall screen on Waveland near the board.
- **1951 aerial:** no tall screen.
- **2006:** unchanged, since that branch is not touched.

---

## Item 5: video-board backs, 2015 on (optional)

### Problem
Smaller than the audit said. The 2022 aerial from centre field shows both backs as light grey panels with dark seams, which the model already has. Remaining differences on the left-field board:
- the model's grey is darker and cooler;
- it has 5 panel rows where the photo shows about 6;
- there is no darker band along the bottom;
- the roof is not a separate darker slab;
- the speaker stack at the centre-field end is a louvred box, where the photo shows four stacked rounded modules.

The right-field board has about 4 panel rows, and its south end face is a darker grey than its back.

### Evidence
- `public/photos/aerial-from-center-field-2022.jpg` (2022). The left-field back is at about x 0.6–0.8 and y 0.5–0.75 of the frame; the right-field back at about x 0.13–0.24 and y 0.45–0.66.
- The speaker stack is already dated from a 2024 photo (`park.ts` comment).
- `public/photos/aerial-clark-addison-2022.jpg` shows the board fronts, not the backs. That is probably where "black" came from.

### Code
- `src/scene/park.ts:478-523`:
  - `vb()`: the back is a `BoxGeometry(w, h, 6)` with the `vbBackTex2` canvas texture (`#9aa0a2`, seams at x = 0, 0.12, 0.5, 0.62, 1 and 5 rows);
  - the bezel, the screen, the channel-letter sign on top, legs, braces and the speaker stack;
  - `vb('videoLF', …)` and `vb('videoRF', …)` at the bottom.

### Change
1. **Give each board its own back texture.** Use the panel grid counted from the 2022 aerial, a lighter warm grey sampled from the photo in sunlight (expect about `#b0aea6`, but measure), and a darker band along the bottom of the left-field board.
2. **Roof:** a separate thin box on top, in darker grey.
3. **Optional:** the speaker stack as four rounded light-grey modules.
4. **features.ts:** add the 2022 aerial to `source` for `videoLF` and `videoRF`.

### Acceptance
```sh
W=1100 H=620 node scripts/shot.cjs /tmp/out/vb "2022:vbcf:560,560,330,60,60,0,40" "2022:vbclose:330,560,140,200,380,60,30" "2025:vbclose:330,560,140,200,380,60,30"
```
Compare side by side with the crops of the 2022 aerial.

---

## Finishing

1. Run `npx tsc --noEmit` and `scripts/errors.cjs` for the years listed above. Every acceptance render must be checked against its photo.
2. Update `research/LEARNINGS.md` with anything that will matter next time:
   - the view-era mechanism and `scripts/views.cjs`;
   - the 1951 paint findings;
   - the bleacher-back rule.
3. `npm run deploy`, then commit `src/`, `research/`, `index.html` and `assets/` on `claude/vibrant-darwin-mx3ycz` (one commit per item is easiest to review) and push that branch.
4. Send the user a before/after sheet for each item and a short summary. The summary should say which dates are seen in photos and which are held as assumptions.
5. **Ask before pushing to `main`.** Approval is per batch.

## Open questions to raise with the user if they come up
- Upper deck before 1927: hide the button, or offer a "Grandstand" view in its place?
- The tall Waveland screen has no start year: start it at c.2000, the first photo, unless an earlier one turns up?
- Item 5 is cosmetic. Do it, or drop it?
