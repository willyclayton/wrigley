# Photogrammetric check of the modern park's heights

Heights are feet above the playing field unless stated. Photos are in `img/measure/`
(authors and licenses in `img/measure/CREDITS.md`). Scripts are in `tools/`.

## Limits of this check

- Wikimedia rate-limited everything except cached 1280-px thumbnails (HTTP 429). Only two photos
  are better than that: `c27` at 3840 px and the `ne` drone original at 4000 px. At 1280 px one
  pixel is 0.3–1 ft at stadium distances.
- No photo is a true elevation. Every number depends on a reference in (or corrected to) the same
  plane, and the error bars include that correction.
- Not measured, because the resolution or geometry did not allow it: number of lower- and
  upper-deck rows, height of the upper deck's last row, exterior wall height on Waveland/Sheffield
  other than at the bleacher gate, RF and CF bleacher back heights taken separately.
- The street was treated as level with the field. Wikipedia says the LF corner of the field is
  "several feet" below street level, so exterior heights carry an extra ±3 ft.

## Methods

**A. Same-plane ruler, `c27` (3840 px, Nikon Z6 III, 40 mm, so f = 4267 px).**
Two people stand at the base of the LF wall beside the foul pole: 53 px tall. Taking 5.9 ft gives
9.0 px/ft. The masonry wall there is 98 px, which is 10.9 ft, so the scale is self-consistent with
an 11–11.5 ft wall. Wall base is at row 1420.
For the LF end of the upper deck (about 3% farther from the camera) the scale is 8.7 px/ft and the
field row is 1416.

**B. Two-drone resection, `inline` and `south` (DJI Mini 2, 24 mm equivalent).**
Camera pose solved from field points with known coordinates (home, mound, 1B, 2B, 3B, infield-arc
corners) plus the two foul poles as vertical lines of one unknown height. Focal length fixed from
EXIF (923 and 955 px at 1280 width). Fit RMS 2.1 px, worst residual 8 px. Solved cameras:
`inline` at (566, 577, z 252), `south` at (−66, 706, z 207). Points seen in both photos were
triangulated; the two rays miss each other by 3–5 ft. Varying f by ±5% moves heights by ±1.5 ft.
Infield points alone do **not** fix the focal length (RMS is flat for f ±20%), which is why EXIF
and the poles are needed.

**C. Horizon method from the seats, `c26` and `booth`.**
Height = camera height + (horizon row − feature row) / local scale, with the local scale from a
reference at that depth (11.5-ft wall, 27-ft scoreboard, 42-ft LF board) and the horizon row from
the wall base. The result is nearly independent of the assumed camera height.

## Results

| Quantity | Estimate | ± | Photos, reference, pixels | Code (`park.ts`) | Recommended |
|---|---|---|---|---|---|
| Roof front edge, LF end of upper deck | 89 | 5 | c27: tip at row 640, field row 1416, 8.7 px/ft | `roofY` ≈ 88.6 at the ends | keep ~88 |
| Roof front edge, RF end of upper deck | 87 | 5 | inline (246.4, 281.4) + south (460.7, 255.7), triangulated to (320, −71, 87) | 88.6 | keep ~88 |
| Roof front edge, along the lines and behind home | not measured directly; the edge reads as one level line in c36, inline and ne | – | – | 89.6 behind home, up to 97 where D = 187 | hold the roof edge level at ~88; do not let it rise to 97 |
| Roof thickness at the front edge | 1.7 at the lip; truss zone ~9 deep behind it | 0.5 / 2 | c27: 15 px lip, ~80 px truss | 1.2 | 1.5–2 lip, add truss depth if modelled |
| Upper-deck front (ribbon board), LF end | 48.6 bottom, 51.3 top | 3 | c27: rows 993 and 970 | fascia 32 to 39.6 (`upY0` = 37) | **`upY0` ≈ 49** |
| Upper-deck front, RF end | 49 | 5 | inline (254.3, 336.4) + south (458.6, 295.7), triangulated | 32–39.6 | same |
| Upper-deck front edge, plan setback from the field wall | 61–69 | 8 | triangulation gives 61–65 at RF end; top-down `fb` gives 69 near third base after parallax correction | `upF` = 0.47·D ≈ 74–88 | `upF` ≈ 0.40·D |
| Roof front edge, plan setback | ~65, directly above the upper-deck front | 8 | triangulation (320, −71) against wall at v ≈ −6 | `rf` = `upF` + 14 ≈ 88–102 | `rf` ≈ `upF` + 0…5 |
| Lower-deck back row | 26 | 4 | c27: row 1197 at ~527 ft, 8.05 px/ft | `lowTop` 26–28 | keep |
| Upper-deck last row | not measured | – | – | `upTop` 75–84 | see note 1 |
| Light bank top above roof edge | 32 | 4 | c36: 95–112 px at ~3.55 px/ft gives 28–32; inline ray/plane fit puts the bank top at z ≈ 122 | frame top ≈ 41 above roof | lower by ~9 ft |
| Light bank length | 98 | 8 | inline ray/plane at z 115–125 gives 97–104; top-down `fb` gives ~95 (rough) | 60 | **~95–100** |
| Light banks per side | 3 | 0 | ne, inline, south | 3 | keep |
| Foul pole top | 100 | 6 | c27: ball finial at row 520, base 1420, 9.0 px/ft gives 100; drone fit gives 98; yellow section starts at wall top | 45 | **~98–100** |
| LF corner wall (masonry + ivy), 2024 | 10.9–11.5 | 0.7 | c27: 98 px at 8.5–9.0 px/ft | `cornerH` = 15 | 11.5 for 2015 on; 15 before |
| Sign panel above the LF corner wall, top | 18.1 | 1 | c27: row 1257 | none | add a ~6.5-ft non-playing panel for 2015 on |
| Scoreboard bottom edge | 59 | 5 | c26 horizon method: 58; drone two-corner fit: 66 but ill-conditioned (±10) | 55 | 58–59 |
| Scoreboard top edge | 86 | 5 | c26: 85; drone: 95 (±10) | 82 | 85–87 |
| Scoreboard face aspect (w/h) | 2.60 | 0.05 | c26: 197.5 × 75.75 px; booth: 141 × 54.25 px | 75 × 27 = 2.78 | see note 2 |
| CF bleacher top platform under the scoreboard | 49 | 4 | c26: row 300, 2.85 px/ft | ~51 | keep |
| LF bleacher back row | 36 | 4 | c26: row 340.7, 2.75 px/ft | ~33, plus 3.5 rail | keep |
| Bleacher rear deck rail above the street, Waveland/Sheffield gate | 24 | 3 | inline: street point (530.4, 685.2), rail (530.4, 636.1) on the same vertical | not modelled separately | use as the outer concourse level |
| LF video board, height × width | 42–45 × 95–99 | 3 | aspect 2.18 (booth) and 2.32 (c26); scale matches bleacher wall in c26 | 42 × 94 | keep |
| LF video board, bottom edge | 45 | 3 | c26: 44; booth: 46 | 46 | keep |
| RF video board, height × width | 30 × ≥67 (probably 75) | 3 | booth: 78.6 × 178.6 px at 2.66 px/ft, aspect ≥ 2.27 | 36 × 67 (aspect 1.86) | **30 × 75** |
| RF video board, bottom edge | 30 | 5 | booth: 80 px above the RF wall base, depth-corrected | 44 | **~30–32** |
| Marquee, height × width | ~27 × ~45 including the lower sponsor panel | 5 | ne: 174 × 284 px at 6.2–6.6 px/ft (people and door clearance as ruler); fz4955 gives ~49 wide | 15 × 34 | enlarge; see note 3 |
| Clark/Addison façade, cornice above the plaza | 61 | 7 | ne: 379 px at 6.2 px/ft | `facH` = `roofY` − 3 ≈ 86 | stop the front wall at ~60; see note 3 |
| Roof column bay spacing | ~39 | 6 | south: columns 42 px apart at 1.07 px/ft | every third station | weak; do not act on it alone |

## Notes

1. **Upper-deck rake.** With the front at 49 ft and the roof edge at 88 ft, the code's rake of 0.52
   over an 85-ft-deep deck would put the last row at 93 ft, above the roof. Either the real rake is
   nearer 0.40–0.45 or the roof rises toward the back. I could not measure the last row, so this
   needs a section drawing or a higher-resolution side view before changing `upTop`.
2. **Scoreboard size.** Two near-frontal photos agree on an aspect of 2.60, not the nominal
   75 × 27 (2.78). That means about 75 × 29 or 70 × 27. The drone fit gives a rear-panel height of
   29.4 ft at 75 ft width, which favours 75 × 29, but the rear panel may be taller than the face.
3. **Marquee and façade** rest on people as rulers in one oblique drone photo, with a street-level
   phone photo as the only cross-check. Treat both as ±20%.
4. **Rows.** Not countable at 1280 px. `c27` at 3840 px shows roughly 22–25 upper-deck rows at the
   LF end, which is an impression, not a count.

## Corrections, in order of size

1. Foul poles: 45 ft in code, about 100 ft in photos.
2. Upper-deck front edge: `upY0` 37 in code, about 49–50 in photos; set back about 0.40·D, not
   0.47·D; the roof edge sits directly above it, not 14 ft behind.
3. Light banks: about 98 ft long and topping out about 32 ft above the roof, against 60 ft long
   and 41 ft in code.
4. RF video board: 30 × 75 with its bottom at about 30 ft, against 36 × 67 at 44 ft.
5. Corner walls for 2015 on: 11.5 ft plus a sign panel, against 15 ft.
6. Roof: about 88 ft and level. The code's value is right at the ends but climbs to 97 ft where
   the stand is deepest.
7. Scoreboard: raise about 4 ft (bottom ~59, top ~86).
8. Marquee and Clark/Addison façade: marquee about 45 × 27, front wall cornice about 60 ft
   (low confidence).
