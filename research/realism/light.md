# Light: what changed and what was seen

Branch `realism-light`, files `src/scene/{engine,light,sky,daylight,post,skyvis}.ts`. `sunmap.ts` and `quality.ts` were not changed. No meshes, lights, passes or packages were added.

## What changed, and the photograph behind it

| Change | File | Evidence |
|---|---|---|
| Sun 5.8 (was 4.4); sky fill .42 (was .78) and environment .26 (was .32) with the sun high; more fill when cloudy or overcast | `daylight.ts` | Sun and shade in `aerial-clark-addison-2022.jpg`, `aerial-from-center-field-2022.jpg`, `first-base-grandstand-2012.jpg` |
| Bluer overhead sky paling to the horizon; haze up to half as bright in full sun and a little bluer | `daylight.ts` | The 2022 aerials and the 2007 Highsmith facade photo |
| Dusk sky bluer; night sky darker | `daylight.ts` | `bleacher-gate-dusk-2021.jpg`, `night-from-rooftop-2004.jpg` |
| High ice cloud, chosen per date; cloud light adapted from @takram/three-clouds 0.7.6 (MIT, full notice kept in the file); night clouds half as bright | `sky.ts` | Streaks and cloud shapes are an assumption per date; only the Retrosheet sky word is known |
| Light left in deep shade .45 (was .52) | `skyvis.ts` | `first-base-grandstand-2012.jpg` |
| Undersides of roofs take light from the ground 12 ft below them | `light.ts` | Same photo: underside 13 to 34 of 255 |
| Dark tones lifted a little by day; saturation 1.06 by day, 1.20 at night; more lamp glow at night | `post.ts` | 2012 and 2004 photos |
| Floodlights about 15% weaker and slightly warmer | `engine.ts` | Turf in `night-from-rooftop-2004.jpg` |

## Measured

Brightness (0 to 255) at the 1/5/25/50/75/95/99th percentiles. "Before" is the build before this round, with other geometry and, for c07, another camera height.

| View | Photo | Before | Now |
|---|---|---|---|
| 2022 from Clark and Addison | 5 12 55 106 174 209 244 | 14 34 73 109 166 220 224 | 8 24 63 107 167 209 215 |
| 2022 from center field | 5 12 55 108 169 221 245 | 19 31 56 92 136 221 226 | 9 17 38 76 142 213 237 |
| 2007 facade | 1 8 55 82 126 200 234 | 11 19 44 141 160 238 242 | 7 16 58 126 161 201 231 |
| 2021 dusk, bleacher gate | 1 5 63 131 148 185 226 | 2 6 27 67 138 171 182 | 4 14 27 91 146 161 198 |
| 2004 night | 1 2 7 22 68 159 251 | 0 1 20 37 115 165 198 | 0 2 21 33 107 156 191 |

- Roof underside, 2012: photo 13 to 34; before about (11,14,18); it fell to (3,4,6) with the stronger sun; now (10,12,14) to (16,18,17).
- Sunlit turf, 2012: photo (136,155,89), now (137,156,89).
- Lower rear seats, 2012: photo (16,20,20) and (10,14,19), now (8,14,22) and (10,18,26).

## Seen in renders

All at `?q=0`, on the final code unless marked. "Beside a photo" means judged against that photograph.

- Beside a photo: 2022 from Clark and Addison, 2022 center field, 2012 first-base stands, 2007 facade, 2021 dusk, 2024 west facade, 2025 stands, and 2004 night (final lamp strength, but before the last roof-underside step).
- Render only: 1914, 1937, 1951 field, 1970, 1988 night, 1995, 2012 bleacher gate, 2018 upper deck, 2024 left field in overcast, 2024 Clark and Addison at night. 2018 lower deck and 2018 west facade were rendered just before the last roof-underside step.
- `ribbon()` surfaces drawn on both sides: at full resolution in 2018 (west facade early afternoon, upper deck, lower stands) there were no light leaks and no shadow speckle. Other years were checked at half size only.
- No page errors in 1914, 1951, 1988 and 2022. `npx tsc --noEmit` passes.

## Cost

2022 center field: 1,361 draw calls and 6,079,962 triangles over two frames, shadow passes included. 2012 stands: 1,201 and 6,019,598. 1914: 543 and 7,681,409. Nothing here adds to them. The shader reads the sky volume once more on surfaces facing down, the sky shader has a few more instructions, and the cloud map takes longer to bake once per date. **Frame time was not measured**, on the Mac or on a phone.

## What got worse, and what still looks fake

- The 2022 center-field view is darker in the midtones than its photo (76 against 108), and darker than before this round (92). Part of that is the dark bleacher sheet below.
- The arcade behind the 2024 west fences is too black: middle value 26 against 53 in the photo.
- 2021 dusk midtones are too dark (91 against 131). The bleacher entrance lacks the photo's warm light.
- The 2007 sky is still paler than the photo: (70,121,196) against (26,45,101).
- Night sky is too light: about (19,20,30) against (9,10,12). Night turf is still less yellow than the photo. Lamp banks burn out to solid bars in the photo and show separate lamps here.
- The upper facade at Clark and Addison goes nearly black at night. No photograph was compared.
- Cloud edges look feathery up close.

## Not seen or not verified

- 1951 from the air (`a51`): last rendered before the final edits.
- 1988 from behind the plate in overcast (`c88`): the camera is shut in by a surface, so its light was never judged.
- Rain, dawn and any quality level other than 0.
- Phones and other browsers.
- n8ao 2.1.2 (CC0) was read only. It was not adopted or compared in a render.

## Proposal: film look per era (not built)

A grade per era in `post.ts`, off by default: black and white with soft highlights to about 1945; warm, lower-contrast colour for the 1950s to the 1970s; mild grain to about 2000; clean after that. The era limits are guesses and need dated photographs.

## Requests for the lead (files I do not own)

1. `park.ts` about line 416, `blUnder`: now that it is double-sided, the underside of the bleachers covers the open deck as a dark sheet in 2021 and 2022. It sweeps `prof`, while the seated deck uses `lower(prof)`.
2. 1988: something now blocks the camera at (-155.2, -83.5, 24.6). It was clear before the merge. Cause not found.
3. 2007: a green column runs in front of the marquee.
4. The "CUBS" neon on the back of the board burns to cream at dusk; the photo is red-orange.
5. The ivy is too bright a green in 1988 at night and in 1995.

## Changed later on 28 December 2026

Deep-shade floor 0.25 by day and 0.45 at night; sunny haze 0.55 of the old; the far city has its own light. Numbers and tests are in `rendering.md`, "The June 2022 aerial, crop by crop". The figures above were taken before this.
