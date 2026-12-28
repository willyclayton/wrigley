# Getting a photographic look from code: what applies here

Researched 27 December 2026 for three.js r187. No renders were made for this note. Suggestions come from sources and from reading our code, so each needs a before and after render beside a photograph.

Labels: **opened** = page read. **summary** = seen only in a search result or a second-hand report. **inference** = my reasoning.

## 1. The Manhattan clip ("anmoltukrel on X")

**What the author said** (summary; x.com refuses access, so the posts were read through search results and press)
- Launch post: https://x.com/anmoltukrel/status/2135147978532737435. A swarm of 100+ agents recreated Manhattan in code; "best on desktop".
- Small jobs worked best. A robot cyclist tested the result. Two agents working on speed cut loading from 48 s to under 20 s.
- More detailed people would add delay and limit what else could be drawn.

**What the credits say** (summary, second-hand)
- three.js r186 with WebGPU.
- OpenStreetMap, Overture Maps, the NYC tree census, Lyft dock locations and other NYC open data.
- Poly Haven and ambientCG skies and surfaces, photographed textures, 3D vehicle and food models, scanned clothing, motion capture, recorded sound. Shop names were invented.
- So "in code" does not mean without scanned or photographed material. We draw everything ourselves and may not invent sign wording, so the two looks are not reached the same way.

**What the live page shows** (opened: https://bikearoundnyc.com)
- Its file list names `light-ambient-light-worker`, `green-trees-shape-worker`, `core-cull-shape-worker` and `far-plain-worker`, and images `far/photo-near.avif` (about 2.2 MB) and `far/photo-west.avif`.
- Inference: ambient light, trees and culling are worked out off the main thread, and the far view is a picture.

**Not found:** any statement by the author on lighting or rendering, any public repository, or any write-up. The code files and credits page would not load. Digg says it did not verify the claims.

Coverage: [browsergaming.com](https://browsergaming.com/games/ride-a-bike-through-new-york/), [cellcog.ai](https://cellcog.ai/blog/claude-agents-rebuilt-manhattan/), [invenglobal.com](https://www.invenglobal.com/articles/30341/100-claude-opus-56-agents-rebuild-manhattan-and-you-can-bike-through-it), [lavx.hu](https://news.lavx.hu/article/anthropic-staffer-uses-100-claude-opus-5-6-agents-to-build-rideable-3d-manhattan), [digg.com](https://digg.com/ai/pg5k0nvq).

## 2. The five changes likely to matter most here

### 1. Let shade stay dark
- **Evidence:** full daylight is 100,000-130,000 lux and open shade 6,000-25,000. Two tests quoted in [this Unreal thread](https://forums.unrealengine.com/t/lighting-ratio-using-physically-based-light-with-skyatmosphere/2651660) (opened) give 121,000 lit against 11,000 shaded, and about 115,000 against 12,900: roughly 9:1 to 11:1. Epic's rule of thumb quoted there, sky at 20% of the total, is 5:1.
- **Ours:** `dayLight()` uses sun 4.4 and hemisphere 0.78, about 5.6:1 before environment light and bounce, which lower it.
- **Inference:** the ratio is inside the published range, at its soft end. The eye adaptation in `post.ts` then lifts shaded views by up to 2.1x, and the contrast power is only 0.055. Those later steps are the likelier cause of a flat look.
- **Try:** lower the daylight adaptation ceiling (2.1 to about 1.4), then a stronger contrast step, then less environment light, one at a time. Judge against "Wrigley Field - Chicago 9" (west wall, low sun, 2008).
- **Phone cost:** none; numbers only. **Risk:** views under the stand may go too dark.

### 2. Contact shade on phones without a new pass
- **Ours:** ambient occlusion and the near shadow map are both off at every phone step, so walls, cars and trunks have the least grounding on the device that matters most.
- **Try:** darken vertices at wall bases, under sills, cornices, awnings and cars when the geometry is built; add a soft dark card under each car and tree.
- **Then maybe:** a near sun map on phones, redrawn only when the sun, year or viewpoint settles. Its draw cost must be measured: our iPhone figures are about 0.01 ms a draw and 3.4 ms per million triangles.
- **Phone cost:** baked shade is close to free. Soft cards add a few merged draws.

### 3. Leaves that keep their mass with distance
- **Evidence:** cut-out textures lose coverage as they shrink, so foliage thins. The fix is to rescale alpha at each smaller size so that coverage holds: [Computing Alpha Mipmaps](http://the-witness.net/news/2010/09/computing-alpha-mipmaps/), [lisyarus](https://lisyarus.github.io/blog/posts/exploring-ways-to-mipmap-alpha-tested-textures.html), [foliage atlases](https://tobis.vision/notes/alpha-to-coverage-foliage-atlases) (summaries).
- **Ours:** `planting.ts` already uses alpha to coverage. A search of `src/` finds no hand-built smaller sizes for leaf textures, so coverage is probably being lost.
- **Try:** build those smaller sizes when the canvas texture is drawn. Sharpen alpha by its screen-space rate of change, as Ben Golus describes ("Anti-aliased Alpha Test", Medium).
- **Phone cost:** a little load time, nothing per frame.
- **Far trees:** octahedral impostors ([forum](https://discourse.threejs.org/t/octahedral-impostors-for-three-js/80318), [200,000-tree demo](https://discourse.threejs.org/t/a-forest-of-octahedral-impostors/85735)) only if trees prove to be a large share of the triangles. They take texture memory and can pop.

### 4. Wear and variation inside the existing wall and roof shader
- **Ours:** facades and roofs are already worked out in feet and fade with distance. Roof kits are generic from 1972.
- **Try:** streaks below sills and copings, soot under cornices, paler repointed patches, a tone shift per building, damp and patches on flat roofs, parapet caps, chimneys. Vary by building number so a year always looks the same.
- **Match to:** the 1977 Sheffield row, the 1966 slide from the L, the 1999 aerial and the 2008 west wall in `new-photos.md`.
- **Phone cost:** no draws. Keep to one or two noise reads and drop them with distance. **Rule:** general wear is our assumption and must be labelled so; a particular patch or sign needs a photograph.

### 5. Test the tone curve
- **Evidence:** the [Khronos notes](https://github.com/KhronosGroup/ToneMapping/blob/main/PBR_Neutral/README.md) say ACES shifts hue and desaturates; AgX shifts hue less but desaturates noticeably; Neutral keeps hue and is made for product colour (summary). See also the [three.js overview](https://discourse.threejs.org/t/tone-mapping-overview/75204).
- **Ours:** ACES is wired into `aces()`, `untone()` and `hazeLight`. Changing the curve means refitting all three.
- **Try:** still renders first: red marquee, ivy, brick and sky, under ACES, AgX and Neutral. If the gain is only colour balance, put a small correction in the existing final pass and leave the curve alone.
- **Phone cost:** close to nothing either way.

## 3. Other techniques checked

| Technique | Finding for r187 | Verdict |
|---|---|---|
| Cascaded shadows, [`SunLight`](https://threejs.org/docs/pages/SunLight.html) (opened) | Built for large open scenes, poor for small bounded ones. Refits to the camera (local source). | **No.** It would undo our cached sun map and clash with the two-light shader patch (inference). |
| `examples/jsm/csm/CSM.js` | WebGLRenderer only, three cascades by default | Same objection, more draws. |
| Temporal anti-aliasing, [`TRAANode`](https://threejs.org/docs/pages/TRAANode.html) (opened) | Needs multisampling off, plus depth and velocity; node pipeline only. `TAARenderPass` accumulates only while still. | **No** for motion. An accumulated still is possible at rest, but conflicts with the lighter drawing we do then. |
| Screen-space bounce light, god rays, subsurface nodes | Node pipeline only | No; would need a renderer change. |
| `GTAOPass` | Docs: better quality than `SSAOPass`, more expensive | Desktop comparison only, against our 14-tap pass. |
| Aerial perspective | Haze that yellows toward the sun: [Quilez](https://iquilezles.org/articles/fog/) (summary). Full model: [Hillaire 2020](https://onlinelibrary.wiley.com/doi/abs/10.1111/cgf.14050) (summary) | We already have the first. The second is not worth its tables at our distances. |
| Camera look | We already have vignette and grain | Add no lens effects by default. A lower eye height and a longer lens in the saved views cost nothing. |
| `LUTPass`, `SMAAPass`, `FXAAPass` | Available for WebGL | A colour table belongs in the existing final pass, not a new one. |
| [Release notes](https://github.com/mrdoob/three.js/releases) (summary) | r188 lists cross-fading detail levels and a multi-bounce occlusion option | Look again after upgrading. |

## 4. Repositories met on the way
Licences were **not** checked; check before copying anything.

| Repository | Use |
|---|---|
| [`KhronosGroup/ToneMapping`](https://github.com/KhronosGroup/ToneMapping) | The Neutral curve, for the comparison in change 5 |
| [`Merlinryr/octim-baker`](https://github.com/Merlinryr/octim-baker) | Baking and loading octahedral impostors for far trees |
| [`pmndrs/sky`](https://github.com/pmndrs/sky) | Sky after Hillaire; WebGPU, so reading only |
| [`hoffstadt/pl-sky`](https://github.com/hoffstadt/pl-sky) | Another Hillaire sky, reading only |
| [`simongeilfus/GroveApp`](https://github.com/simongeilfus/GroveApp) | `Fog.glsl`, haze reference |
