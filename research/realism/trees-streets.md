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

COSTS

## Still looks fake, worst first

1. Car bodies: 2007 and 2024 shapes are plain, the glass flat, the wheels simple. There is no 1970s coupe, though the 1977 frames show several.
2. Far trees within a few blocks still read as solid lumps from a middle-height aerial (1951).
3. The banner figures are cut-outs, not likenesses.
4. The verge is a flat green sheet with no blades, bare earth or edge.
5. Asphalt has no height: patches and cracks are drawn, not sunk.

## Open questions and next steps

- The 2007 photograph shows black acorn-globe posts of about 14 ft along the park's kerb, and no tall davit at the corner. The model has green davits with purple banners there, from 2007-10 photographs. Not changed; it needs a dated photograph of the corner.
- A pole stays at the south-west corner because a 2010 photograph shows one. That the 2007 photographer stood nearer than it is an inference.
- 1977 Sheffield, seen but not drawn: the second rail along the house side of the walk, stained and cracked walk squares, low-forking thin trees, coupes.
- Leaf cards add triangles. A flat card tree beyond about 600 ft would win most of them back.

## Requests for other files

- `src/scene/engine.ts` (edited here, please merge): passes the date of the game to `buildContext` and `buildFar`, for the season.
- `src/scene/props.ts` (edited here): the old trees are gone; lamp kinds `scrollBare` and `cobraRod` are new.
