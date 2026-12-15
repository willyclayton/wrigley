# Wrigley Field exterior: marquee and street facades, 1914–2025

Research notes for the 3D model. Nothing here has been applied to code.

**Confidence tags:** `[DOC]` documented in a written source (URL given) · `[PHOTO]` read or measured from a dated photo saved in `research/img/exterior/` · `[EST]` estimate, basis stated · `[UNVERIFIED]` could not be checked in this session.

**Access limits that shape this file.** Only Wikipedia, Wikimedia Commons, loc.gov and archive.org were reachable. The City landmark report (chicago.gov), MLB/Cubs pages, DNAinfo, Signs of the Times, SAH Archipedia and the Tribune could not be opened; facts attributed to them come from web-search result summaries only and are marked `[DOC-search]`. The best written source turned out to be Sam Pathy, *Wrigley Field Year by Year* (2016), read through archive.org full-text snippets (https://archive.org/details/wrigleyfieldyear0000path); snippets do not show page numbers and the year of each entry is inferred from the surrounding text, so those are marked `[DOC-Pathy, year inferred]`.

**No published dimensions of the marquee were found anywhere.** All marquee sizes below are measured from photos.

---

## 1. Marquee

### 1.1 Timeline

| Date | Fact | Source / confidence |
|---|---|---|
| 1934 | Marquee hung above the main entrance at Clark & Addison. "Originally light green, complementing the park's green exterior. It was also not originally lighted." | `[DOC-Pathy]`; year also https://en.wikipedia.org/wiki/Wrigley_Field#Main_entry_marquee |
| 1934 colour | Sources disagree on the name of the green: "light green" (Pathy); "fern green" (Jacob & Benzkofer, *10 Things You Might Not Know…*, Chicago Tribune book, https://archive.org/details/10thingsyoumight0000jaco); "Mallard Green with gold trim" (Benjamin Moore, for the 2014 throwback repaint) `[DOC-search]`; one CBS piece says "more of a bluish color" `[DOC-search]`. All but the last agree it was green. | conflict, see §5 |
| 1934 wording | Original lower line read "Home of the Cubs" / "Home of 'The Cubs'"; changed to "HOME OF / CHICAGO CUBS" by 1939. | `[DOC]` Wikipedia (citing MLB.com, Kruth); confirmed `[PHOTO]` `marquee_pastpaint_52358841455.jpg` (Sept 1939) |
| 1938 | "Painted the park's famous marquee a bluish-gray. (It was originally green.)" Same year the exterior went from green to gray and the trim from cream to orange-red. Wikipedia says "dark blue a few years after it was installed". | `[DOC-Pathy, year inferred from the scoreboard-yardarm entry]` |
| Bears seasons (to 1970) | Sign reworded for football season. | `[DOC]` Wikipedia (citing MLB.com). No photo found. |
| 1960 or 1965 | Repainted red. Wikipedia: "March 23, 1960" (flagged there as needing a better source). Several press pieces: 1965. | conflict, see §5 |
| 1982 | Two-line changeable-letter board replaced by an electronic message board; a backlit advertising panel added below it. | `[DOC]` Wikipedia |
| 1983 | A beer ad hung from the marquee (Budweiser on the lower panel, per Wikipedia). | `[DOC-Pathy, year inferred]` |
| Nov 2010 | Temporarily painted purple with Allstate logo for Northwestern–Illinois football. | `[DOC]` Wikipedia |
| 2014 | Temporarily repainted green and gold for the centennial. | `[DOC-search]` |
| Aug 2015 | Toyota logo on the lower panel. | `[DOC]` Wikipedia (Crain's) |
| Nov 2015 – 5/6 Apr 2016 | Removed for the first time and restored by South Water Signs (Elmhurst): decades of paint stripped from the porcelain-enamelled steel, new paint, new neon made to the exact size and shape of the old, new full-colour LED display. Back of the sign painted green. | `[DOC]` Wikipedia; `[DOC-search]` DNAinfo, Signs of the Times; `[PHOTO]` |

### 1.2 Shape (all eras)

It is not a rectangle. Read from the 2007 Library of Congress photo and confirmed in 1939, 1997, 2016 and 2025 photos, the sign is a flat single-faced board made of three stacked parts:

1. **Head** (the only part that has existed since 1934 unchanged in outline): a panel whose top edge is a shallow segmental arch. At each top corner the arch ends in a small raised "ear" with a painted and neon scroll. Below the ears the sides step outward in three small ziggurat steps; each of the lower steps carries three horizontal white "speed-line" stripes (neon).
2. **Message board**: a rectangle the full width of the sign, with red margins left and right.
3. **Advertising panel** (1982 onward only): a plain rectangle the full width, separated from the message board by a band of two horizontal neon tubes.

**One face only.** The back is not a sign face; since 2016 it is painted dark green with gold line-work and cream lettering and is visible from the concourse (`2017_marquee_side_from_grill_2607.jpg`). `[PHOTO]`

**Mounting.** Flat and vertical, parallel to the chord of the curved corner wall (it does not project perpendicular to the wall like a theatre blade sign, and it is not V-shaped). It stands off the facade on a steel frame: horizontal outrigger beams bolted to the building columns with diagonal braces, carrying a vertical ladder-like frame to which the sign is fixed (`2017_marquee_side_from_grill_2607.jpg`, `loc_2007_highsmith_crop_marquee.jpg`). Standoff from the wall is roughly 4–6 ft `[EST from the side-view photo, no scale object]`. Nothing supports it from below.

### 1.3 Size and outline in feet (measured)

Source: `loc_2007_highsmith_crop_marquee.jpg` (Carol M. Highsmith, 2007, near square-on, verticals corrected). Scale 29 px/ft, set from a man standing at ticket window 26 (taken as 5 ft 9 in), cross-checked against ticket-counter height (3.2 ft) and a 6 ft 8 in gate leaf. **Uncertainty about ±8%**; the sign sits a few feet in front of the wall used for scale, so true sizes are probably 2–3% smaller than listed.

- Overall width **36 ft**; overall height in the 1982–2015 form **23 ft**. `[PHOTO-measured]`
- Underside **≈19 ft** above the sidewalk; top of arch **≈42 ft**. `[PHOTO-measured]`
- It spans just under two structural bays (bay ≈ 19–20 ft at this corner).

Outline as points, origin at bottom centre of the sign, x to the right, y up, feet. Mirror for the left side.

```
1982-2015 / 2016-present (with ad panel), total height 22.9
( 0.0, 22.9)  crown of arch
( 4.0, 22.6) ( 8.0, 21.6) (11.0, 20.6) (12.8, 20.0)   arch (rise ~2.9 ft)
(15.2, 20.0) -> ear: small raised corner block about 1 ft higher than the arch end, 2.4 ft wide
(15.2, 16.2)  side of top tier
(16.4, 16.2) (16.4, 13.9)   step 1
(17.4, 13.9) (17.4, 12.5)   step 2
(18.0, 12.5) (18.0, 11.4)   step 3 = full width
(18.0,  0.0)  bottom corner
```

Horizontal divisions (height above the sign's bottom edge):

| Part | From | To | Notes |
|---|---|---|---|
| Ad panel | 0 | 4.1 | full width, 36 ft |
| Neon band (two tubes) | 4.1 | 4.8 | full width |
| Message board | 4.8 | 11.4 | display itself 31.2 ft wide × 6.6 ft; red margins ≈2.4 ft each side |
| Head | 11.4 | 22.9 | stepped/arched outline above |

**Before 1982** there was no ad panel. The sign was the head plus a changeable-letter board of about the same height as the later message board, so total height ≈ 18–19 ft `[EST: 22.9 − 4.1, consistent with the 1939 and 1951 photos where the sign ends just below the board]`. Whether the underside then sat at the same height or higher is not established.

### 1.4 Lettering (head) — same layout 1939–2025

| Line | Text | Cap height | Width | Layout |
|---|---|---|---|---|
| 1 | WRIGLEY FIELD | ≈3.3 ft | ≈27 ft | follows the arch (letters fan along the curve) |
| 2 | HOME OF | ≈1.7 ft | ≈12 ft | straight, centred, wide letter-spacing |
| 3 | CHICAGO CUBS | ≈3.1 ft | ≈28 ft | straight |

`[PHOTO-measured, 2007]`. Relative cap heights ≈ 1 : 0.5 : 0.95.

Typeface: not a named font. Hand-drawn bold sans-serif sign capitals of the 1930s with slightly flared stroke ends; the R has a straight diagonal leg, the G has a spur, the C's are near-circular. Letters are white, each traced by exposed neon tubing. At night only the neon reads; Wikipedia says the neon is red. The 2011 night photo shows white-hot letters with a red glow, red border tubing and red stripes (`1986_save_ferris_marquee.jpg`, misnamed, actually 1 Oct 2011). `[PHOTO]` A thin white painted line and neon tube follow the head outline a few inches inside the edge.

Pathy says the neon letters "outlining the words WRIGLEY FIELD HOME OF THE CHICAGO CUBS" were added later than 1934; the snippet cut off before the year. `[DOC-Pathy, date missing]`

### 1.5 Spec by era

**A. 1934 – c.1938** — Green body ("light"/"fern"/"mallard" green; suggest `#3F6B4F`–`#4A7A55`, `[EST]`, no colour photo exists in the sources reached), gold trim `[DOC-search]`, unlit. Wording "WRIGLEY FIELD / HOME OF / THE CUBS" (exact line breaks not seen in any photo) `[DOC]`. Changeable-letter board below. **No photograph of this era was found**; outline assumed to be the same head as 1939.

**B. c.1938 – 1960/65** — Body "bluish-gray" (Pathy) or "dark blue" (Wikipedia). In the 1939 and 1951 black-and-white photos the body is much darker than the cream wall and close in tone to the roof, which favours a dark blue or dark blue-grey; suggest `#2B3A55` `[EST]`. The Tichnor linen postcard (1930–45) paints it white-on-dark-blue-grey, but linen-card colours are hand-applied and not evidence. White letters. Board: two lines of white changeable letters on a dark ground, e.g. "PLAYING HERE / CINCINNATI SEPT. 9-10" (1939), "BUY YOUR TICKETS EARLY / PITTSBURGH APRIL 22-24" (1951). Stepped sides with horizontal stripes already present in 1939. A small separate sign reading "CINN. / CUBS" hung on the wall to the right in 1939. `[PHOTO]`

**C. 1960/65 – 1981** — Red body, white letters, changeable-letter board. **No photograph of this era was obtained** (none on Commons or LoC); treat as B with red paint.

**D. 1982 – 2015** — Red, sampled `#96111D` (lower panel, sunlit) and `#8C1E37` (head) in the 2007 photo; these are photographic values, nominal colour is a slightly blue-leaning signal red, suggest `#B01525` `[PHOTO-sampled / EST]`. Letters `#F5F4F7`. Message board: black field `#111216` with a matrix of amber incandescent lamps in six side-by-side modules (clearly visible 1997: "CUBS WIN!"; 2007: "WELCOME TO / WRIGLEY FIELD", two lines, amber `#E8A030` `[EST]`). Wikipedia calls it an "LED" board from 1982; the 1997 photo shows discrete bulbs, so model it as an amber lamp matrix at least until the late 1990s. Band of two neon tubes under the board. Ad panel: backlit in the 1980s (Budweiser), plain red by 2007, Toyota logo from Aug 2015. Typical messages: "WELCOME TO WRIGLEY FIELD", "CUBS WIN!", next opponent and game time.

**E. April 2016 – 2025** — Same outline and lettering, repainted a brighter, more orange red: sampled about `#E8432E`–`#F04A32` in sunlit 2016 and 2025 photos, suggest `#D8352A` `[PHOTO-sampled / EST]`. New neon. Full-colour LED video display in the old board opening (black field, white serif text in most photos: "WELCOME TO / WRIGLEY FIELD", "MADE IN CHICAGO SINCE 1893", "ANGELS VS. CUBS / 7:05 P.M."). Ad panel red with white Toyota mark and wordmark, centred. Back painted green with gold outline. The infill panels behind it were removed in 2015–16, so the sign now hangs in front of open steelwork and the open concourse.

### 1.6 What is behind and below it

- **1939–1951**: behind the sign, the open third level (ramps/concourse) with thin posts and pipe railings; below it, a cream wall with small windows and, at the sidewalk, ticket booths with tile roofs. `[PHOTO]`
- **2007**: behind, stucco-faced infill panels with a strip of chain-link above; below, four small windows in a grey-beige stucco wall, then a dark green steel beam with a small "G" (Gate G) and, under it, ticket windows 10–16 in shallow segmental-arched recesses to the left and steel roll-down gates to the right. A pylon sign reads "gate F" a bay to the right. `[PHOTO]`
- **Nov 2015**: with the sign off, the diamond-lattice steel truss behind the panels and concrete-block infill are exposed. `[PHOTO]` `2015_marquee_removed_01.jpg`
- **2016–2025**: below, a band of red brick, cream stucco with dark-green-framed windows, a continuous red clay-tile pent roof, and under it dark green ornamental metal gates between cream stucco piers. Signs "GATE 3" hang under the windows; by Nov 2025 wall signs read "GATES 1 & 2 ADDISON & SHEFFIELD →" and "GATES 4 & 5 WAVELAND AVENUE". `[PHOTO]`

---

## 2. Facades

### 2.1 Documented chronology of the exterior

| Year | Change | Source |
|---|---|---|
| 1914 | Single-deck steel-and-concrete grandstand, Zachary Taylor Davis; brick wall along Sheffield. | `[DOC]` https://en.wikipedia.org/wiki/History_of_Wrigley_Field |
| 1919 | "The exterior was painted bright green." | `[DOC-Pathy, year inferred]` |
| 1922–23 | Grandstand cut in three and moved; "Stucco and wrought iron grillwork covered the outside." Before the marquee, a rooftop sign read "CHICAGO NATIONAL LEAGUE BASEBALL CLUB". Caretaker's six-room bungalow built on Waveland. | `[DOC-Pathy]`; Wikipedia caption; `[PHOTO]` |
| Oct 1923 | Bomb at the Addison & Sheffield entrance destroyed ticket booths. | `[DOC]` Wikipedia |
| 1925 | "Repainted—green with red and white trim." | `[DOC-Pathy, year inferred]` |
| 1927 | After repainting, "the park's color scheme was cream, green, and red." Upper deck built on third-base side only. | `[DOC-Pathy]` |
| 1927–28 | Upper deck (Graham, Anderson, Probst & White per SAH): rear wall with segmental-arched openings; projecting street-level ticket booths with clay tile roofs; decorative iron grilles in upper openings. SAH also places the porcelain marquee in this campaign, which conflicts with 1934. | `[DOC-search]` SAH Archipedia |
| 1930 | "The seats were still dark green and the exterior cream colored." | `[DOC-Pathy, year inferred]` |
| c.1932–33 | "Traditional color scheme—green and cream." | `[DOC-Pathy, year inferred]` |
| 1937–38 | Bleachers and scoreboard (Holabird & Root); 11-ft brick outfield walls; P.K. Wrigley had "special ticket windows designed for the bleacher section — cupolas". | `[DOC-search]`; Shea 2004 snippet, https://archive.org/details/wrigleyfieldunau0000shea |
| 1938 | "Repainted the exterior and the underside of the upper deck from the traditional green to gray. The trim color inside and out changed from cream to an orange-red." | `[DOC-Pathy]` |
| 1950 | New aluminum awnings over the ticket windows. | `[DOC-Pathy, year inferred]` |
| 1955 | Lower exterior repainted. | `[DOC-Pathy, year inferred]` |
| 1959 | "Extensive renovation": aluminum-faced ticket windows on Addison; "precast concrete panels replaced stucco and wire fencing". | `[DOC-Pathy]` |
| 1960 | Finished: new ticket booths at Clark & Addison with revolving gates; precast panels continued along Clark. "First major cosmetic updates since 1938, sheathing much of the exterior in precast concrete panels." | `[DOC-Pathy]` |
| 1961 | "The main entrance exterior was painted dark blue. It remained that way until at least the late 1970s." | `[DOC-Pathy, year inferred]` |
| 1968 | Roof repaired and painted, "renovated ramp dormers on the exterior". 1968–70 upper-deck concrete replaced with precast. | `[DOC-Pathy]`; Wikipedia |
| 2005–06 | Bleachers expanded; exterior bleacher walls moved eight feet onto the sidewalk; original outer walls taken down. | `[DOC-Pathy]`; `[DOC-search]` |
| 2010 | Precast slabs at the right-field corner replaced with fencing; brick wall down the left-field line replaced. | `[DOC-Pathy, year inferred]` |
| 2014–19 | 1060 Project: precast and chain-link removed; stucco, brick, sunburst-pattern steel grillwork, Ludowici red clay tile roofing "from the same Ohio company that supplied the original"; aim was the pre-1960s (1930s) look. West wall and marquee in the 2015–16 phase. | `[DOC]` https://en.wikipedia.org/wiki/Wrigley_Field (Kamin, Tribune); `[DOC-search]` |

The city landmark report (per search summary) describes the Waveland and Sheffield elevations before 2005 as "a continuous one-story wall, roughly half its length is brick; the remainder is formed by concrete panels." `[DOC-search]`

### 2.2 Vertical bands at the Clark & Addison corner

**2007 state (measured, ±8%)** from `loc_2007_highsmith_crop_clark_side.jpg`, 23.2 px/ft:

| Band | Height above sidewalk | What it is |
|---|---|---|
| Ground storey | 0 – 10 ft | Grey-beige stucco; ticket windows in shallow segmental-arched recesses (counter at 3.2 ft); steel roll-down gates; dark green steel lintel beam 8–10 ft with a thin concrete ledge on top |
| Mezzanine | 10 – 25 ft | Stucco wall, two small one-over-one windows per bay (≈2.5 × 5 ft, sills ≈14 ft), white frames, stone-colour sills; globe lamps on brackets at column lines; green beam at 24–25 ft |
| Panel band | 25 – 42 ft | Flat stucco-finished infill panel per bay, upper ≈4 ft left open with chain-link; further along Addison the whole band is chain-link over the ramps |
| Fascia | 42 – 45.5 ft | One long white panel per bay framed in dark green steel |
| Terrace | above 45.5 ft | Open deck with a white lattice railing; set back behind it the upper-deck rear wall with blind segmental arches and a strip of windows at the top |

The 2013 zoning application independently gives 44 ft 6 in for a three-storey addition whose floors "approximately align with the adjacent Concourse, Mezzanine and Bowl Levels". `[DOC]` https://archive.org/details/696050-part-3

Bay width at the corner ≈ 19–20 ft between green columns `[PHOTO-measured]`. Column lines are expressed as dark green riveted steel on the face of the wall.

Colours sampled from the 2007 photo: stucco in sun `#BBB8B4`, in shade `#969694`; fascia panels `#D1D1D4`; steel very dark green, sampled nearly black `#1C1B1C` in shade, suggest `#1F3A2C`. `[PHOTO-sampled]`

**1951 state** (`loc_1951_aerial_grogan_crop.jpg`), same structural levels, different skin `[PHOTO]`:
- Ground: light wall; a ticket booth projecting onto the sidewalk between each pair of gate openings, each with its own small hipped tile roof; a continuous pent roof links them.
- Mezzanine: light (cream/white) wall with pairs of small windows.
- Third level: open, dark, with thin posts and railings; ramps visible. On the west side and the east half of Addison the frame is open for its full height with no wall at all.
- Above: a pitched dark roof rising from the outer wall to the upper-deck rear wall, interrupted by cross-gabled ramp dormers with a segmental-arched front (three on the west, one right of the marquee, two or three on Addison).
- Upper-deck rear wall: light, with a row of tall segmental-arched openings (about eight left of the central dormer, six or more right), flat roof with a railing and flagpoles.

**2016–2025 state** `[PHOTO]`: ground storey of cream stucco piers and green ornamental gates under a red clay-tile pent roof; cream stucco mezzanine with dark-green multi-pane windows; a course of red brick below the green beam; open concourse above with green railings; white fascia panels in green framing retained at the top; green railing on the terrace.

### 2.3 Street by street

**Clark/Addison corner** — covered above; best documented.

**Addison Street**
- 1951: west half as the corner; east half open steel frame above a two-storey light wall. `[PHOTO]`
- 1959: precast concrete panels and aluminum-faced ticket windows. `[DOC-Pathy]`
- 2007: chain-link over the ramps in the upper band, stucco mezzanine with windows, "GATE F" lettered on the green beam, roll-down gates. A rounded gabled dormer with a chain-link-filled arch survives on the roof. `[PHOTO]` `loc_2007_highsmith_crop_addison_side.jpg`
- 2021–25: restored; gates renumbered ("Gates 1 & 2 Addison & Sheffield"). `[PHOTO]`

**West side (old Seminary Avenue, railroad and coal yard until the 1960s)**
- 1923: bare steel frame, no wall. `[PHOTO]` `1923_relocation_clark_addison.jpg`
- c.1953–57 colour photo: open multi-level steel frame painted white/cream with ramps and pipe rails, an orange-red horizontal band at the lowest floor line and a red-brown base; cream arched dormers above. This is the only colour evidence for the 1938 "orange-red trim". `[PHOTO]` `1950s_milwaukee_road_tracks.jpg`
- 1960: precast panels continued along Clark. `[DOC-Pathy]`
- 2015–16: west facade rebuilt in the first restoration phase. `[DOC-search]`

**Sheffield and Waveland (bleachers)**
- 1914: brick wall along Sheffield. `[DOC]`
- 1937: new bleachers inside brick outer walls. Pre-2005 the outer wall was one storey, about half brick and half concrete panels `[DOC-search, landmark report]`; a 1977 photo shows common-bond brown-red brick with louvred vents and the concrete bleacher deck oversailing it on steel brackets, chain-link above. `[PHOTO]` `1977_cubs_win_flag.jpg`
- 2005–06: walls rebuilt eight feet out over the sidewalk. `[DOC-Pathy]`
- 2015: bleachers rebuilt again with the video boards; exterior detail in §4 photos.

**Bleacher entrance, Waveland & Sheffield** — 1937 ticket "cupolas" `[DOC-Shea]`; 2006 "new bleacher entrance, complete with an elevator" `[DOC-Pathy]`. See §4 for what the photos show.

### 2.4 1914 and 1923

- 1914: photos reached show only the field side: a single deck with a low-pitched roof on thin posts and a small rooftop press box. **No photograph of the 1914 street facade was obtained**, and no written description of its materials, openings or any "Weeghman Park" lettering. Do not model lettering for 1914–22 without a source.
- Jan 1923 (`1923_relocation_clark_addison.jpg`): the relocated segments seen from Clark & Addison. Exposed steel frame of two tiers, about a dozen bays visible; a two-storey white-painted block with eight small windows fills four bays at the right (offices); two small gabled dormers on the roof; rooftop sign in open letters "CHICAGO NATIONAL LEAGUE BALL CLUB" (the Wikipedia caption gives "…Baseball Club"). No stucco yet.

### 2.5 Gate names

- 2007: letters. "G" at the marquee, "F" one bay east on Addison. `[PHOTO]`
- 2016–25: numbers. "Gate 3" at the marquee; "Gates 1 & 2" Addison & Sheffield; "Gates 4 & 5" Waveland. `[PHOTO]`
- Positions of gates D, K and the rest of the lettered series: **not established**.

### 2.6 Statues and caretaker's house

- Harry Caray: unveiled 1999 on Addison near Sheffield; later moved to the bleacher gate at Waveland & Sheffield. `[DOC-Pathy]`, `[DOC-search]`; photo 2005 at the Addison site.
- Ernie Banks (2008, under the marquee), Billy Williams (2010), Ron Santo (2011): dates `[UNVERIFIED]`, from general knowledge; Pathy confirms Santo's was the fourth statue.
- Fergie Jenkins 2022; Ryne Sandberg 23 June 2024. Since 2022 the player statues stand on "Statue Row" on the north side of Gallagher Way. `[DOC-search]` MLB.com
- Caretaker's house, 1053 W. Waveland, north-west corner: built in the 1922–23 rebuilding for about $6,000, six rooms, for groundskeeper Bobby Dorr (lived there to 1957); moved off site Nov 2014, returned June 2015. `[DOC-Pathy]`, `[DOC-search]` MLB.com, DNAinfo.

---

## 3. Colour summary

| Element | Era | Colour | Basis |
|---|---|---|---|
| Exterior | 1919–c.1926 | bright green; red and white trim from 1925 | Pathy; no hex possible |
| Exterior walls | 1927–1937 | cream, green steel and trim, some red; suggest cream `#E9DFC2`, green `#2F5A40` | Pathy for names; hex `[EST]` |
| Exterior walls | 1938–1958 | gray paint (walls read very light in 1951), orange-red trim; suggest `#D9D6CC`, trim `#C8502E` | Pathy; 1950s colour photo |
| Precast panels | 1959–2015 | unpainted light grey concrete; described as "gray concrete panels" | `[DOC-search]` |
| Main entrance wall | 1961–late 1970s | dark blue | Pathy; no photo |
| Stucco | 2007 | `#BBB8B4` | sampled |
| Steel | 2007–2025 | dark green `#1F3A2C` | sampled/est |
| Stucco | 2016–2025 | cream `#D9D2BC` | `[EST from photos]` |
| Clay tile | 2016–2025 | `#B4502F` | `[EST from photos]` |
| Brick | 2016–2025 | red-orange `#A8563A` | `[EST from photos]` |
| Marquee | see §1.5 | | |

---

## 4. Reference images (`research/img/exterior/`)

Commons images are at 1600 px; LoC images were reduced from the master TIFFs.

| File | Date | Author / licence | Proves |
|---|---|---|---|
| 1914_weeghman_construction.jpg, 1914_weeghman_park_1914.jpg | Mar–Apr 1914 | Chicago Daily News, PD | Field side of the single deck only |
| 1914_opening_day_federal_league_postcard.jpg | 1914 | unknown, PD | see addendum |
| 1922_cubs_park_rendering.jpg | 1922 | Chicago Daily News, PD | see addendum |
| 1923_relocation_clark_addison.jpg | Jan 1923 | unknown, PD | Street side at Clark & Addison: bare steel, office block, rooftop sign |
| 1930s_tichnor_postcard_aerial.jpg | 1930–45 | Tichnor Bros / Boston Public Library, PD | Massing after 1937; marquee position; hand-coloured, colours unreliable |
| marquee_pastpaint_52358841455.jpg | Sept 1939 | "still just me", CC BY-SA 2.0 | Marquee in its dark scheme, "HOME OF CHICAGO CUBS", changeable board, stepped striped sides, arched upper-deck wall, open concourse |
| loc_1951_aerial_grogan.jpg (+ _crop, _crop_marquee) | 1951 | Grogan Photo Co., LoC https://www.loc.gov/item/2024687346/ (rights not evaluated by LoC) | Whole exterior in 1951: bands, dormers, booths, marquee text |
| 1950s_milwaukee_road_tracks.jpg | c.1953–57 | unknown, PD-not renewed | West side in colour: cream open frame, orange-red band |
| postcard_nby_10175.jpg, postcard_nby_3630_aerial.jpg | 1950s | Newberry Library, PD | see addendum |
| 1977_cubs_win_flag.jpg | 1977 | Baseball Bugs, PD | Bleacher outer wall brick and bracketed deck |
| 1997_marquee_19970905.jpg | 5 Sep 1997 | David Wilson, CC BY 2.0 | Close view: lettering, neon tubes, scrolls, lamp-matrix board |
| pre2005_waveland_scoreboard_exterior.jpg | before 2005 | Googie man, CC BY-SA 3.0 | see addendum |
| 2005_harry_caray_statue.jpg | 15 Jun 2005 | Exile on Ontario St, CC BY-SA 2.0 | Caray statue at Addison site |
| exterior_marquee_triangle_lot.jpg | 2007 | Towpilot, CC BY 3.0 | see addendum |
| loc_2007_highsmith.jpg (+ three crops) | 2007 | Carol M. Highsmith, LoC https://www.loc.gov/item/2020722070/ , no known restrictions | Primary measuring photo for marquee and 1982–2015 facade |
| 2007_waveland_bleachers_070602.jpg | 2 Jun 2007 | Baseball Bugs, PD | see addendum |
| 2008_addison_st_36298981171.jpg | 13 Jul 2008 | David Wilson, CC BY 2.0 | see addendum |
| 2009_exterior_caretaker_house_3224074739.jpg | 21 Sep 2008 | David Brossard, CC BY-SA 2.0 | see addendum |
| prereno_exterior_ramp_concourse.jpg | 12 Jun 2009 | wisley, CC BY 2.0 | see addendum |
| 1986_save_ferris_marquee.jpg (**misnamed: taken 1 Oct 2011**) | 2011 | André Natta, CC BY 2.0 | Night appearance: which elements are neon |
| 2012_bleacher_entrance.jpg | 13 Apr 2012 | Ron Cogswell, CC BY 2.0 | see addendum |
| 2015_marquee_removed_01.jpg | 6 Nov 2015 | Buster7, CC BY-SA 4.0 | Wall behind the marquee; lattice truss; mezzanine windows |
| 2016_marquee_1022.jpg | 22 Oct 2016 | Arturo Pardavila III, CC BY 2.0 | Restored marquee, new colour, open steel behind |
| 2017_marquee_grandstand_IMG_2339.jpg, 2017_grandstand_exterior_2326.jpg, 2017_bleachers_scoreboard_exterior_2276.jpg | 10 Aug 2016 (file prefix "2017" is wrong) | SecretName101, CC BY-SA 4.0 | Restored gate, tile roof, brick band |
| 2017_marquee_side_from_grill_2607.jpg, …_inside_2605.jpg | 10 Aug 2016 | SecretName101, CC BY-SA 4.0 | Mounting frame and green-and-gold back |
| 2021_addison_sheffield_51484052613.jpg | 12 Jun 2021 | Joe Passe, CC BY-SA 2.0 | Addison/Sheffield corner from a distance |
| 2024_marquee_july4_8461A.jpg | 4 Jul 2024 | SecretName101, CC BY 4.0 | see addendum |
| 2025_grandstand_exterior_nov.jpg | 10 Nov 2025 | Spatms, CC BY-SA 4.0 | Current state, gate numbering |

---

## 5. Open questions and conflicts

1. **Marquee dimensions are unpublished.** 36 × 23 ft is a photo measurement with about ±8% error. A single surveyed dimension (for example the LED display size from the sign contractor) would fix the scale.
2. **Year it turned red**: 23 March 1960 (Wikipedia, weak source) versus 1965 (several press pieces). Pathy says the *entrance wall* went dark blue in 1961 and stayed so into the late 1970s, which would have set a red sign against a blue wall. No dated colour photo from 1960–81 was found to settle it.
3. **Original green**: light, fern or mallard, with gold trim; one source says bluish. No colour image.
4. **Second colour**: "bluish-gray" from 1938 (Pathy) versus "dark blue" (Wikipedia). Photos show only that it was dark.
5. **1934 wording layout** ("Home of the Cubs") never seen in a photo.
6. **Bears-season wording** not found.
7. **When neon was added** — Pathy has the answer but the snippet was cut off. Other search results mention lighting planned for 1942 and shelved for the war.
8. **Message board 1982–2015**: lamp matrix or LED, and whether it was replaced between 1982 and 2015.
9. **SAH Archipedia** attributes the marquee, tile-roofed ticket booths and iron grilles to the 1927–28 campaign; other sources date the marquee to 1934 and Pathy puts stucco and wrought-iron grillwork in 1923.
10. **1914–1922 street facade**: no image or description. **1960–1981 marquee and facade**: no image.
11. **Gate letter positions** other than F and G; date of the switch from letters to numbers.
12. **Band heights before 2007** are assumed equal to the 2007 measurements because the steel frame is the same; not independently measured.
13. The City landmark designation report, the Kamin column and the Signs of the Times restoration article would likely resolve items 1, 9 and 11; those hosts were not reachable.

---

## 6. Addendum: images marked "see addendum" in §4, and what they add

| File | What it shows |
|---|---|
| 1914_opening_day_federal_league_postcard.jpg | Interior only (tinted). Roof painted green in the tint; no street facade. Confirms nothing about the 1914 exterior. |
| 1922_cubs_park_rendering.jpg | Architect's rendering of the 1922–23 scheme from above Clark & Addison. Two-tier arcaded facade the whole length of Addison and round the corner: a low ground storey with small windows and gate openings; above it one tall round-arched opening per bay filled with radiating (fan/sunburst) grillwork; an open top tier with posts and railings; low hipped roof with small gabled dormers. No marquee. **A rendering, not a record of what was built**, but it is the origin of the "stucco and wrought iron grillwork" of 1923 and of the sunburst grilles recreated in 2015–19. About 30 bays are drawn along Addison. |
| postcard_nby_10175.jpg | 1954, interior only. Not exterior evidence. |
| postcard_nby_3630_aerial.jpg | Curt Teich linen aerial, 1940s, same viewpoint as the 1951 photo. Walls tinted tan/orange, roofs dark green, marquee dark. Linen-card tints are not reliable; useful only for massing. |
| pre2005_waveland_scoreboard_exterior.jpg | Outer bleacher wall before the 2005–06 rebuild: red brick, about 11–12 ft high `[EST against the truck and doors]`, plain with brick pilasters at regular intervals and small vents, chain-link fence on top, steel-framed bleachers and scoreboard rising behind. |
| 2007_waveland_bleachers_070602.jpg | Left-field corner on Waveland, 2007. The grandstand end is clad in **exposed-aggregate (pebble-finish) precast panels**, grey-buff, one panel per ≈4 ft with visible joints, over a smooth painted base with small windows; a red brick gate pier with a dark green lattice gate; the 2006 bleacher stair in green steel. This is the only close view of the 1959–60 precast. |
| 2008_addison_st_36298981171.jpg | Addison sidewalk looking east, 2008: rough-textured painted stucco, white-framed windows, green steel band over the gates, bracketed globe lamps. |
| 2009_exterior_caretaker_house_3224074739.jpg | West side from the old parking lot, Sept 2008: open steel frame with ramps, glazed top strip, two arched dormers, a one-storey cream service building along the base. The caretaker's house is not clearly identifiable in this frame. |
| exterior_marquee_triangle_lot.jpg, prereno_exterior_ramp_concourse.jpg, 2005_harry_caray_statue.jpg, 2024_marquee_july4_8461A.jpg | Saved but **not examined** before the session ended. |
| 2012_bleacher_entrance.jpg | Bleacher gate at Waveland & Sheffield, 2012 (the 2006 build): rounded corner, exposed cream-painted steel, dark green picket gates at the sidewalk, "Budweiser BLEACHERS" sign over the gate, a grey sheet-metal drum above carrying a navy pennant lettered "CHICAGO CUBS", Harry Caray statue on the corner, red brick wall with pilasters running down Sheffield. |
| 2017_bleachers_scoreboard_exterior_2276.jpg | Same corner, Aug 2016, after the 2015 rebuild: same drum and pennant sign, a curved green-railed deck over the gate. |
| 2017_grandstand_exterior_2326.jpg | Restored facade, Aug 2016, with the Ernie Banks statue. **Best record of the grillwork**: in the level above the tile roof each bay has dark green metal screens, a tall round-headed panel whose top is a sunburst of radiating spokes, flanked by rectangular panels of small star/lattice units with a row of circles. Above, open concourse with green pipe-and-mesh railings; at the top a white-painted steel truss with diamond lattice. Below: red clay-tile pent roof stepped in two heights, cream stucco, ticket windows under raised metal letters "TICKETS", brick band, dark green windows. A stucco ramp dormer with a segmental-arched, mesh-filled opening survives on the roof. |

Additional points for §2:

- The **sunburst grillwork is not continuous**. In the 2016 photo it fills the level directly above the tile roof on the rebuilt west/Clark side. Directly behind the marquee and along Addison in the 2025 photo that level is stucco wall with windows and the level above is open with railings. Map grilles to the west side and check each bay against photos before repeating them round the building.
- The **white diamond-lattice truss** at the top of the concourse level is original steel. It was hidden by the white fascia panels (2007) and is exposed again where panels were removed (2015–16 photos); in Nov 2025 the fascia panels are still in place around the marquee corner.
- **Precast (1959–2015)** came in two finishes: exposed-aggregate panels (Waveland end, 2007) and smooth painted or stucco-finished panels (Clark/Addison corner, 2007).

## 7. Note on colour samples for the restored marquee

Sampled values: `#F93F31` (Oct 2016, sun), `#E6463E` (Aug 2016, low sun), `#FD7C75` (Nov 2025, wide-angle phone image, washed out). The 2025 image also shows the paint visibly faded and streaked compared with 2016. Use about `#D8352A` for 2016 and a slightly paler, pinker red for 2025. Tile `#B45D3F`/`#AE624C`, stucco `#DAD5C2` (overcast) to `#D4BB89` (low sun), gates `#1D241D`, all sampled.
