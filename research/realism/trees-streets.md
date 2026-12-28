# Trees and streets: realism round

Branch `realism-trees`. Judged in renders beside the photographs. Everything the photographs do not show is marked as an assumption or as generic.

## What changed

| Subject | Change | Evidence |
|---|---|---|
| Near trees (`src/scene/trees.ts`, new) | Leaf sprays on limbs, with trunks, forks and gaps. Three round, three elm and two column shapes | Crown look: `public/photos/aerial-clark-addison-2022.jpg`. Column form: `west-facade-gallagher-way-2024.jpg`. Leaf, twig and bark detail is generic |
| Elms until the 1970s | High, wide, thinner crowns | Species is an assumption |
| Season | Leaves open from late April, yellow from mid September, are gone by mid November, by the date of the game | General climate, an assumption |
| Far trees (`far.ts`) | Ragged crowns with holes, wide spread of sizes, muted olive | 2022 aerial |
| Asphalt (`streetwear.ts`, new) | Patches, sealed and open cracks, oil, tyre tracks; worn paint | Generic wear, no particular patch is claimed |
| Clark and Addison crossing | Two worn lines rather than bars until 2010; slim signals on short arms | 2007 marquee photograph, 4515957620.jpg (2010) |
| Lamp banners, 2024 on | Player figure over repeated CUBS, in rough shapes | `west-facade-gallagher-way-2024.jpg` |
| Gallagher Way kerb, 2024 on | Square brown planters with fountain grass; lilies removed | Same photograph. That they continue south of the plaza is an assumption |
| Cars | Duller paint, road film from the sills, less reflection; muted colours 1964-87 and from 2004 | Generic, except the colours of 1977 |
| Car mix | 1972-79 mostly sixties bodies; 2005-09 sedans and SUVs rather than eighties cars | 1977 Sheffield frames for the first; the 2005-09 shares are an assumption |
| Sheffield, 1970-85 | Low pipe rail round the far verge; round poles with a two-rod arm and cobra head (lamp type 1956-99) | loc1977-17 to -26 (6 August 1977). Years on either side are an assumption |
| Clark, park side, 2017 on | No street trees; three brick beds with a tree each, by the pylon (there had been eight beds, six trees and a row of kerb trees) | 42488187655 and 43344242442 (2018), 2024_west-curve-looking-north_8465, 54299887611 (2024). The third, northern bed is read from a tree at the edge of one 2024 view |
| Clark, hotel side, 2018 on | No street trees between about 60 and 260 ft north | 43344242442 (2018); the ends are estimated, and holding it after 2018 is an assumption |

## Cost

One frame at 1280 px wide, `engine.cost`, the build before this round against this branch. The count includes the shadow maps on frames that redraw them, so each figure is the largest of four frames with a shadow redraw forced. A frame that skips it can cost much less: the 1951 aerial falls to 567 calls and 4,282,769 triangles.

| View | Calls before | Calls now | Triangles before | Triangles now |
|---|---|---|---|---|
| South-west aerial, 2022 (measured before the Clark trees went) | 1,246 | 1,245 | 5,266,522 | 5,403,242 |
| West front, 2024 | 1,304 | 1,314 | 5,841,908 | 6,004,826 |
| Marquee corner, 2007 | 1,356 | 1,395 | 7,372,781 | 7,593,276 |
| Aerial, 1951 | 849 | 859 | 5,097,560 | 5,279,952 |
| Sheffield Avenue, 1977 | 774 | 777 | 4,520,961 | 4,490,662 |

Frame times were not measured: the machine was too busy for them to mean anything. Pages for 1937, 1951, 1978, 2007 and 2024 load without errors.

## Checked and not checked

- Seen in renders of the finished branch: Clark in 2018 and 2024. Seen on slightly earlier builds: the 2022 and 1951 aerials, the 2007 corner, Sheffield in 1937 and 1977.
- Not seen in a render: spring and autumn leaves, night, a phone, and years between those listed.
- The cameras for the 2018 and 2024 views from Clark are guesses, so positions along the kerb are matched by order and by neighbours, not measured.

## Still looks fake, worst first

1. Car bodies: 2007 and 2024 shapes are plain, the glass flat, the wheels simple. There is no 1970s coupe, though the 1977 frames show several.
2. Far trees still read as solid, yellowish lumps from a middle-height aerial (1951), and the change from the near trees shows.
3. The banner figures are cut-outs, not likenesses.
4. The verge is a flat green sheet with no blades, bare earth or edge.
5. Asphalt has no height: patches and cracks are drawn, not sunk.
6. Plain cobra-head lamps stand between the ornate ones on Clark in 2018 and 2024; the photographs from there show only ornate ones. Not changed.

## Open questions and next steps

- The 2007 photograph shows black acorn-globe posts of about 14 ft along the park's kerb, and no tall davit at the corner. The model has green davits with purple banners there, from 2007-10 photographs. Not changed; it needs a dated photograph of the corner.
- A pole stays at the south-west corner because a 2010 photograph shows one. That the 2007 photographer stood nearer than it is an inference.
- 1977 Sheffield, seen but not drawn: the second rail along the house side of the walk, stained and cracked walk squares, low-forking thin trees, coupes.
- Leaf cards add triangles. A flat card tree beyond about 600 ft would win most of them back.

## Requests for other files

- `src/scene/engine.ts` (edited here, please merge): passes the date of the game to `buildContext` and `buildFar`, for the season.
- `src/scene/props.ts` (edited here): the old trees are gone; lamp kinds `scrollBare` and `cobraRod` are new.
