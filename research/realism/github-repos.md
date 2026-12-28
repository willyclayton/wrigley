# Public GitHub projects that could help the realism

Searched 27 December 2026: 20 queries on GitHub's public repository search (top 8 by stars each), plus web searches.

**How far this went.** Repository search results (name, stars, licence, description) were read for everything below. Code was opened only for the
packages also published on npm, marked **npm, opened**. The session could not attach other people's repositories, so for the rest the
description is the author's claim, not something checked. Nothing has been added to the project.

## Is there already a Wrigley model?
None found. "wrigley field" returns 10 repositories; the ones seen are wind, weather, scores and event trackers. "wrigley 3d" returns none.
`agko227/WrigleyField1953to2021` has no description or licence and was not opened. Models of Wrigley exist on shops (TurboSquid, 3DModels.org) and
as a print on MakerWorld. They are not used: each shows one date at best, and would need its own licence check.

## Worth using
| Project | Licence | What for | Verdict |
|---|---|---|---|
| `takram-design-engineering/three-geospatial` (`@takram/three-clouds` 0.7.6) | MIT; npm, opened | Lit volumetric clouds | Works without React. Too heavy to ship as it is (2.1 MB noise volume, 0.7 MB weather map, and it needs the atmosphere package). Study its cloud lighting and adapt the parts that help into the sky we already bake in `src/scene/sky.ts`, with the MIT notice. |
| `N8python/n8ao` 2.1.2 | CC0; npm, opened | Contact shade in corners, under decks and cars | Plain three.js pass, 0.3 MB before minifying. Try only if the current shading in `post.ts` looks worse beside it. |
| three.js `examples/jsm/csm`, `lights/SunLight*` | MIT; already installed | Sharp shadows near and far | No download. Compare with the current shadow set-up first. |
| `gkjohnson/three-gpu-pathtracer` 0.0.31 | MIT; npm, opened | A reference picture of correct light and bounce | Needs three 0.187 or later, which we have. A development tool only, never shipped. Heavy for this Mac, so run it alone. |

## Worth reading for method (code not opened)
| Project | Licence shown | Why |
|---|---|---|
| `StarKnightt/night-street` | MIT (from a search summary) | Closest to the look asked for: a procedural city street at golden hour. Its summary describes a sky with three cloud decks baked once into a cube that is both backdrop and light source. Has a `docs/TECHNIQUE.md`. |
| `TonyFyled/weathered-shaders` | MIT | Rust, peeling paint, wet stone, grimy glass, ivy |
| `hxtnv/citygen` | MIT | Junctions, sidewalks and lane markings |
| `vladi21k/3DSceneRenderer` | MIT | Photoreal tram ride through a procedural city |
| `SkyeShark/Eanpa-Sky`, `Michalogene/cloud-atlas` | MIT | Clouds and day cycle |
| `koerye/foliage-mass-prototype` | unclear, so do not copy | Foliage masses |
| `AllStreets/Chicago-Open-World` | MIT | Chicago buildings "at true height and colour" from real data; its data sources could help check today's neighbours |
| `forexms78/miriview` | none, so do not copy | Nine Korean ballparks seen from the seats |

## Rejected
- `@takram/three-atmosphere`: its tables are 8.4 MB each (three of them), too large for a phone.
- `@dgreenheck/ez-tree` (MIT, opened): a 4 MB file with photo bark and leaf textures built in. Our trees are drawn in code.
- `0beqz/realism-effects`: last published May 2023, written for much older three.js.
- `erichlof/THREE.js-PathTracing-Renderer`: superseded for us by three-gpu-pathtracer, which takes ordinary three.js scenes.

## Rules for borrowing
1. MIT and similar licences: keep the copyright notice next to the adapted code. No licence shown means no copying.
2. A borrowed technique changes how things look, never what stood there. Dated facts still come from photographs.
3. Judge by a render beside a photo, and record draw calls and download size before and after.

## Named by the technique research (licences not checked)
`KhronosGroup/ToneMapping` (Neutral tone curve), `Merlinryr/octim-baker` (flat stand-ins for distant trees), `pmndrs/sky` and `hoffstadt/pl-sky`
(sky reading), `simongeilfus/GroveApp` (fog). Check the licence before using any code. See `techniques.md`.
