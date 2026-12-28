# Tools of the realism pass

Working scripts, kept so that the measuring can go on. They are rough: most hold one photograph's points in the code.

- They were written to run from the repo root and read each other from `/tmp/wrig`. Copy this folder there first: `mkdir -p /tmp/wrig && cp research/realism/tools/* /tmp/wrig/`.
- The `.npy` cameras they load are in `solved.json`. Save a list back with `numpy.save` if a script asks for its file.
- The photographs are in `research/img/` (not in git); `research/catalog/` and `new-photos.md` give their addresses.
- `cmp.cjs` and `chk.cjs` need Playwright in `/tmp/wrig/pw` and a Chrome listening on 127.0.0.1:9333.

| File | Use |
|---|---|
| `build.sh`, `cmp.cjs`, `chk.cjs` | Build and serve; photograph beside model (`shots.json`); page errors for a year |
| `loose.mjs`, `loose2.mjs`, `what.mjs`, `all3.sh` | What stands near a point, what is loose, the hole check over all years |
| `ortho22.py`, `osmplan.py`, `plan22c.py` | An aerial flattened to a plan; mapped outlines at the same scale |
| `crop.py`, `cols.py`, `rect.py` | Enlarge, sample colours, flatten a wall |
| `fitbk*.py`, `rd7*.py`, `rdbk.py`, `rd22.py` | The 2018 Banks photograph: camera, then the office's measures |
| `zfit*.py`, `zach.py`, `drum.py`, `hcam.py`, `hz22*.py`, `hzread.py`, `shopfr.py`, `let.py` | Hotel Zachary |
| `fit07b.py`, `t17fit.py`, `t24fit.py`, `w18fit.py`, `s24fit.py`, `fit22c.py`, `bay22.py`, `t18ray.py` | Cameras for the west wall, the corner and the aerials |
| `bkpose.mjs`, `bkp2.mjs`, `bkfit.mjs`, `lamp18.py`, `mast.py`, `st.py`, `hb.py`, `fitpy.py` | Statue pose, lampposts, masts, stage, pylon |
| `osm.json`, `osmfit.py` | Map data, [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL |

Added 28 December 2026 (light and shade):

- `var.cjs`: one camera, several versions of the light, set by a script in the page. Set `engine.hemiI`, not `engine.hemi.intensity` (it is reset on every draw).
- `patch.py`: median colour of named patches, photograph against renders. Look at the crops first: a patch must sit on the same surface in both.
- `pct.py`: brightness percentiles of a whole view against its photograph.
- `pairc.py`: photograph and render side by side, with a crop.

Added later on 28 December 2026 (June 2022 aerial):

- `warp22.py`: straightens a piece of the aerial and saves it as `research/img/1988-2025/ne22_<name>.jpg`, with its camera in `crops22.json` (now `crops22` in `shots.json`).
- `cmp2.py`: medians and percentiles of a box in a crop, photograph and render. `pr.py`: where a point of the park falls in a crop, and back. `shd.py`, `gl.py`: shade and glass bays on it.
- `tw.py`: which tower is where in the `city` crop. `slabfit.py`: a tower's true width.
- `shots.json` lists `all`, `crops22` and `side` carry the right hour and weather for each photograph.
