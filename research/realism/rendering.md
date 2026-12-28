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
